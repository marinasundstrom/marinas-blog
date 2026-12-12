"""Integration check for Processor --watch using a disposable content tree."""
import json
from pathlib import Path
import signal
import subprocess
import tempfile
import time

project = Path(__file__).resolve().parents[1]
subprocess.run(["dotnet", "build", "--nologo"], cwd=project, check=True)
command = ["dotnet", str(project / "bin/Debug/net11.0/Processor.dll")]


def post(title, topics="Projects", draft=False):
    return f"""---
title: {title}
author: Example
published: 2026-01-01
topics: [{topics}]
draft: {str(draft).lower()}
---

{title} text
"""


def check(root):
    pages = root / "content/pages"
    posts = root / "content/posts/2026"
    drafts = root / "content/posts/drafts"
    output = root / "PersonalSite/wwwroot"
    for folder in (pages, posts, drafts):
        folder.mkdir(parents=True)
    (pages / "cv.json").write_text("{}")
    (pages / "about.md").write_text("About")
    for number in range(6):
        (posts / f"p{number}.md").write_text(post(f"Post {number}"))
    (posts / "q.md").write_text(post("Q", "Software engineering"))

    def snapshot():
        return {str(p.relative_to(output)): p.stat().st_mtime_ns
                for p in output.rglob("*") if p.is_file()}

    def expect(action, *files):
        before = snapshot()
        log_offset = (root / "log").stat().st_size
        start = time.monotonic()
        action()
        while True:
            after = snapshot()
            changed = {p for p in before.keys() | after.keys() if before.get(p) != after.get(p)}
            if changed == set(files) or time.monotonic() - start > 5:
                break
            time.sleep(.01)
        elapsed = time.monotonic() - start
        time.sleep(.2)
        assert changed == set(files), (files, changed, (root / "log").read_text()[-500:])
        # Creation can be visible before the first write finishes.
        final = snapshot()
        assert {p for p in before.keys() | final.keys() if before.get(p) != final.get(p)} == set(files)
        events = (root / "log").read_bytes()[log_offset:].decode().splitlines()
        writes = [line for line in events if line.startswith(("Updated ", "Removed "))]
        assert len(writes) == len(files), events
        print(f"{elapsed * 1000:.0f} ms: {sorted(changed)}")

    with (root / "log").open("w") as log:
        proc = subprocess.Popen(command + ["--watch"], cwd=root, stdout=log, stderr=log)
        try:
            for _ in range(500):
                if "Processed 7 posts" in (root / "log").read_text():
                    break
                time.sleep(.01)
            else:
                raise AssertionError((root / "log").read_text())
            page = pages / "cv.json"
            expect(lambda: page.write_text('{"updated":true}'), "pages/cv.json")
            expect(lambda: page.write_text(page.read_text()))
            expect(lambda: (drafts / "draft.md").write_text(post("Hidden")))
            expect(lambda: (posts / "ignored.txt").write_text("ignore"))

            def save():
                temp = pages / ".tmp"
                temp.write_text('{"updated":false}')
                temp.replace(page)
                (pages / "about.md").write_text("Revised")
            expect(save, "pages/cv.json", "pages/about.md")
            assert (output / "pages/cv.json").read_bytes() == page.read_bytes()

            p = posts / "p0.md"
            expect(lambda: p.write_text(post("Revised")), "posts/p0.md", "posts/_catalog.json", "posts/_index-1.json", "tags/projects-1.json")
            tagged = post("Revised").replace("topics:", "tags: [RabbitMQ, RabbitMQ]\nlanguage: sv\ntopics:")
            expect(lambda: p.write_text(tagged), "posts/p0.md", "posts/_catalog.json", "posts/_index-1.json", "tags/projects-1.json", "tags/_tags.json")
            assert json.loads((output / "tags/_tags.json").read_text()) == {"RabbitMQ": 1}
            entry = json.loads((output / "posts/_catalog.json").read_text())[0]
            assert entry["Tags"] == ["RabbitMQ"] and entry["Topics"] == ["Projects"] and entry["Language"] == "sv"
            assert json.loads((output / "tags/index.json").read_text()) == {"Projects": 6, "Software engineering": 1}
            long_post = post("Revised") + " sentence" * 100
            expect(lambda: p.write_text(long_post + " A"), "tags/_tags.json", "posts/p0.md", "posts/_catalog.json", "posts/_index-1.json", "tags/projects-1.json")
            expect(lambda: p.write_text(long_post + " B"), "posts/p0.md")
            expect(lambda: p.write_text(post("Revised", ".NET")), "posts/p0.md", "posts/_catalog.json", "posts/_index-1.json",
                   "tags/projects-1.json", "tags/projects-2.json", "tags/dotnet-1.json", "tags/index.json")
            assert not (output / "tags/projects-2.json").exists()
            assert json.loads((output / "tags/index.json").read_text()) == {".NET": 1, "Projects": 5, "Software engineering": 1}
            expect(lambda: p.rename(posts / "a.md"), "posts/p0.md", "posts/a.md",
                   "posts/_catalog.json", "posts/_index-1.json", "tags/dotnet-1.json")
            expect(lambda: (posts / "a.md").write_text(post("Draft", ".NET", True)), "posts/a.md",
                   "posts/_catalog.json", "posts/_index-1.json", "posts/_index-2.json", "tags/dotnet-1.json", "tags/index.json")
            expect(lambda: (posts / "q.md").unlink(), "posts/q.md", "posts/_catalog.json", "posts/_index-1.json",
                   "posts/_index-2.json", "tags/software-engineering-1.json", "tags/index.json")
            expect(lambda: page.rename(pages / "new.json"), "pages/cv.json", "pages/new.json")
            expect(lambda: (pages / "new.json").unlink(), "pages/new.json")
            nested = pages / "nested"
            nested.mkdir()
            expect(lambda: (nested / "note.md").write_text("Nested"), "pages/note.md")
            expect(lambda: nested.rename(root / "removed"), "pages/note.md")
            expect(lambda: (posts / "a.md").rename(drafts / "a.md"))
            expect(lambda: (drafts / "a.md").write_text(post("New", "Web development")))
            expect(lambda: (drafts / "a.md").rename(posts / "z.md"), "posts/z.md",
                   "posts/_catalog.json", "posts/_index-1.json", "posts/_index-2.json", "tags/web-development-1.json", "tags/index.json")
        finally:
            proc.send_signal(signal.SIGINT)
            proc.wait(timeout=5)

    # A clean build must produce the same file set and bytes as the watched edits.
    output.rename(root / "watched")
    subprocess.run(command, cwd=root, check=True, stdout=subprocess.DEVNULL)
    def contents(folder):
        return {p.relative_to(folder): p.read_bytes() for p in folder.rglob("*") if p.is_file()}
    assert contents(root / "watched") == contents(output)

    pages.rename(root / "missing")
    result = subprocess.run(command, cwd=root, capture_output=True)
    assert result.returncode != 0
    assert contents(root / "watched") == contents(output)


with tempfile.TemporaryDirectory(dir=project / "bin") as temp:
    check(Path(temp).resolve())
