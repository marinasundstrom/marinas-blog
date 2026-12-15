"""Verify the Pages build cannot accept a search before WebAssembly takes over."""
from html.parser import HTMLParser
from pathlib import Path
import sys


class MatchForm(HTMLParser):
    def __init__(self):
        super().__init__()
        self.fieldsets = []
        self.inputs = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "fieldset":
            self.fieldsets.append("disabled" in attributes)
        elif tag == "input" and attributes.get("id") == "interests":
            self.inputs.append(any(self.fieldsets) or "disabled" in attributes)

    def handle_endtag(self, tag):
        if tag == "fieldset":
            self.fieldsets.pop()


page = Path(sys.argv[1]) / "cv" / "match.html"
form = MatchForm()
form.feed(page.read_text(encoding="utf-8"))
form.close()
if len(form.inputs) != 1:
    sys.exit(f"{page}: expected one prerendered Match input, found {len(form.inputs)}")
if not form.inputs[0]:
    sys.exit(f"{page}: Match accepts input before WebAssembly starts, so typed text can be lost")
print("The prerendered Match input is disabled during startup.")
