"""Check public CV work-context references before publishing."""
import json
from pathlib import Path

pages = Path(__file__).resolve().parents[2] / "content" / "pages"


def read(name):
    return json.loads((pages / f"{name}.json").read_text(encoding="utf-8"))


resume = read("resume")
catalog = read("contexts")
roles = resume["experience"]
projects = resume["projects"] + [p for parent in roles + resume["projects"] for p in parent.get("projects", [])]
companies = resume.get("companyContexts", {})
assert set(companies) <= {role["company"] for role in roles}

# Context names double as search terms and stable graph identifiers.
skills = {name.casefold() for group in read("skills").values() for name in group}
skills.update(name.casefold() for item in roles + projects for name in item.get("skills", {}))
assert len({name.casefold() for name in catalog}) == len(catalog)
for name, definition in catalog.items():
    assert name.strip() == name and name and not set(",;|").intersection(name), name
    assert name.casefold() not in skills, name
    assert definition["category"].strip() and definition["description"].strip(), name

for uses in [*companies.values(), *(item.get("contexts", {}) for item in roles + projects)]:
    for name, use in uses.items():
        assert name in catalog, name
        assert isinstance(use, dict) and set(use) <= {"comment"}, name
        if "comment" in use:
            assert use["comment"].strip(), name

role_count = sum(bool(role.get("contexts") or companies.get(role["company"])) for role in roles)
project_count = sum(bool(project.get("contexts")) for project in projects)
print(f"{len(catalog)} contexts, {role_count} roles, {project_count} projects.")
