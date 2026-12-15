"""Set the document language before the browser starts Blazor on GitHub Pages."""
import json
from pathlib import Path
import sys

root = Path(sys.argv[1])
catalog = json.loads((root / "posts/_catalog.json").read_text(encoding="utf-8"))
for post in catalog:
    if post["Language"] != "sv":
        continue
    page = root / "articles" / (post["Slug"] + ".html")
    if page.is_file():
        html = page.read_text(encoding="utf-8")
        page.write_text(html.replace('<html lang="en"', '<html lang="sv"', 1), encoding="utf-8")
