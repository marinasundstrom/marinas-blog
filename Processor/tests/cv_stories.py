"""Check story references and keep the working profile's examples readable."""
import json
from urllib.parse import urlsplit
from pathlib import Path

pages = Path(__file__).resolve().parents[2] / "content" / "pages"


def read(name):
    return json.loads((pages / f"{name}.json").read_text(encoding="utf-8"))


resume = read("resume")
stories = read("cv-stories")
skills = {name: info for group in read("skills").values() for name, info in group.items()}
nodes = {f"skill:{name}" for name in skills}
nodes.update(f"context:{name}" for name in read("contexts"))
projects = {}
for role in resume["experience"]:
    key = f"experience:{role['company']}:{role['startDate']}:{role['title']}"
    nodes.add(key)
    for index, project in enumerate(role.get("projects", [])):
        suffix = project.get("id") or f"{index}:{project['title']}"
        projects[f"{key}:project:{suffix}"] = project
for project in resume["projects"]:
    for entry in [project, *project.get("projects", [])]:
        if entry is not project:
            assert entry.get("id") and "projects" not in entry, entry["title"]
        key = f"independent:{entry.get('id') or entry['title']}"
        assert key not in projects, key
        projects[key] = entry
nodes.update(projects)

samples = read("work-samples")
for key, sample in samples.items():
    assert key.strip() and sample["title"].strip(), key
    assert sample["type"] in {"SourceCode", "TechnicalVideo", "Article", "LiveDemo", "Package", "Presentation"}, key
    url = urlsplit(sample["url"])
    assert url.scheme in {"http", "https"} and url.hostname, key
    assert sample.get("projects") or sample.get("skills"), key
    for target in sample.get("projects", []):
        project_id = target if target.startswith("experience:") else f"independent:{target}"
        assert project_id in projects, (key, target)
        assert sample["url"] != projects[project_id].get("link"), (key, "duplicate project website")
    for name in sample.get("skills", []):
        assert name in skills, (key, name)


portfolio = read("portfolio")
for field, catalog in [("Projects", projects), ("Samples", samples)]:
    selection = portfolio["featured" + field] + portfolio["more" + field]
    assert len(selection) == len(set(selection)), (field, "duplicate selection")
    assert not set(selection).difference(catalog), (field, set(selection).difference(catalog))

for key, project in projects.items():
    repository_skills = project.get("repositorySkills", [])
    if repository_skills:
        assert project.get("repository"), key
        assert len(set(repository_skills)) == len(repository_skills), key
        for skill in repository_skills:
            assert skill in skills and skill in project["skills"], (key, skill)
    for image in project.get("screenshots", []):
        assert image["alt"].strip() and image["src"].startswith("/assets/"), key
        assert (pages.parents[1] / "PersonalSite" / "wwwroot" / image["src"].lstrip("/")).is_file(), image


education_ids = {entry["id"] for entry in resume["education"]}
assert len(education_ids) == len(resume["education"]) and all(education_ids), "Missing or duplicate education ID"

nodes.update(f"education:{key}" for key in education_ids)
languages = resume.get("languages", {})
for name, language in languages.items():
    assert name.strip(), name
    assert isinstance(language.get("includeInCv", True), bool), name
    if "comment" in language:
        assert language["comment"].strip(), name
    if "proficiency" in language:
        assert language["proficiency"].strip(), name

for role in resume["experience"]:
    for name, usage in role.get("languageUse", {}).items():
        assert name in languages and usage.strip(), (role["company"], name)

for study in resume["education"]:
    for course in study.get("courses", []):
        assert course["title"].strip(), study["id"]
        if "language" in course:
            assert course["language"] in languages, course
        names = course.get("skills", [])
        assert len(set(names)) == len(names), course
        for name in names:
            assert name in skills and "Education" in skills[name].get("Contexts", []), (study["id"], course["title"], name)

for key, project in projects.items():
    if "assessmentFor" in project:
        assessment = project["assessmentFor"]
        assert key.startswith("independent:") and project["type"] == "HiringAssessment", key
        assert assessment["company"].strip() and "originCompany" not in project, key
        if "comment" in assessment:
            assert assessment["comment"].strip(), key
    if "educationId" in project:
        assert project["educationId"] in education_ids, (key, project["educationId"])
    references = list(project.get("influencedBy", {}))
    if "integratedInto" in project:
        references.append(project["integratedInto"])
    for target in references:
        assert target in projects and target != key, (key, target)

for key, story in stories.items():
    assert key in nodes, key
    if "next" in story:
        assert story["next"] in nodes and story["next"] != key, key
    assert story["title"].strip(), key
    assert isinstance(story["sections"], list) and story["sections"], key
    for section in story["sections"]:
        assert section["heading"].strip(), key
        assert isinstance(section["paragraphs"], list) and section["paragraphs"], key
        assert all(text.strip() for text in section["paragraphs"]), key

for strength in read("working-profile")["strengths"]:
    assert strength["node"] in stories, strength["node"]
print(f"{len(stories)} CV stories with valid references.")
