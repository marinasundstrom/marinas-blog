"""Validate the public working profile against the Interactive CV."""
import json
from pathlib import Path

pages = Path(__file__).resolve().parents[2] / "content" / "pages"
resume = json.loads((pages / "resume.json").read_text(encoding="utf-8"))
profile = json.loads((pages / "working-profile.json").read_text(encoding="utf-8"))

nodes = {
    f"experience:{role['company']}:{role['startDate']}:{role['title']}"
    for role in resume["experience"]
}
for role in resume["experience"]:
    key = f"experience:{role['company']}:{role['startDate']}:{role['title']}"
    for index, project in enumerate(role.get("projects", [])):
        suffix = project.get("id") or f"{index}:{project['title']}"
        nodes.add(f"{key}:project:{suffix}")
nodes.update(f"independent:{project.get('id') or project['title']}" for project in resume["projects"])

for strength in profile["strengths"]:
    assert strength["node"] in nodes, strength["node"]
    assert strength.get("selfAssessment") in (None, "Established", "Strong", "Defining")
    for field in ("name", "reflection", "example"):
        assert strength[field].strip(), field
print(f"{len(profile['strengths'])} professional strengths with CV references.")
