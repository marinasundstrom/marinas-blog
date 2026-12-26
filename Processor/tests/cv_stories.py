"""Check story references and keep the working profile's examples readable."""
import json
import re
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
experiences = {}
projects = {}
for role in resume["experience"]:
    key = f"experience:{role['company']}:{role['startDate']}:{role['title']}"
    nodes.add(key)
    experiences[key] = role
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

# These records ship with the public CV. Keep the schema limited to professional links.
people = resume.get("people", {})
for person_id, person in people.items():
    assert re.fullmatch(r"person-[0-9]+", person_id), person_id
    assert set(person) == {"roles"} and person["roles"], person_id
    for role, position in person["roles"].items():
        assert role in experiences and isinstance(position, str) and position.strip(), (person_id, role)
for role_id, role in experiences.items():
    if "hiringContext" not in role:
        continue
    hiring = role["hiringContext"]
    assert set(hiring) <= {"summary", "personId", "involvement", "previousExperience", "project"}, role_id
    assert isinstance(hiring["summary"], str) and hiring["summary"].strip(), role_id
    if "personId" in hiring or "involvement" in hiring:
        assert hiring["personId"] in people, role_id
        assert hiring["involvement"] in {"reference", "recruiter", "hiring-manager"}, role_id
    if "previousExperience" in hiring:
        previous = hiring["previousExperience"]
        assert experiences[previous]["startDate"] < role["startDate"], role_id
        if "personId" in hiring:
            assert previous in people[hiring["personId"]]["roles"], role_id
    if "project" in hiring:
        assert hiring["project"] in projects, role_id
        project = projects[hiring["project"]]
        if project.get("type") == "HiringAssessment":
            assert project["assessmentFor"]["experience"] == role_id, role_id

companies = {role["company"] for role in experiences.values()}
for company, profile in resume.get("companyProfiles", {}).items():
    assert company in companies and profile["description"].strip(), company

samples = read("work-samples")
for key, sample in samples.items():
    assert key.strip() and sample["title"].strip(), key
    assert sample["type"] in {"SourceCode", "TechnicalVideo", "Article", "LiveDemo", "Package", "Presentation", "Website"}, key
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
for field, catalog in [("projects", projects), ("samples", samples),
                       ("selected", set(portfolio["projects"] + portfolio["samples"]))]:
    selection = portfolio[field]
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

project_relationships = {
    "influenced", "forkedFrom", "mergedBackInto", "partiallyMergedBackInto", "integratedInto",
    "rewriteOf", "clientCaseFor", "continued",
}
highlight_keys = project_relationships | {f"{name}:reverse" for name in project_relationships}
highlight_keys.update({"assessment", "ledToRole", "origin", "coursework:reverse", "integratesWith"})

for key, project in projects.items():
    highlights = project.get("highlightedRelationships", [])
    assert isinstance(highlights, list) and len(highlights) == len(set(highlights)), key
    assert not set(highlights).difference(highlight_keys), (key, highlights)
    for role, comment in project.get("ledToRole", {}).items():
        assert role in experiences, (key, role)
        assert comment is None or comment.strip(), key
    if "assessmentFor" in project:
        assessment = project["assessmentFor"]
        assert key.startswith("independent:") and project["type"] == "HiringAssessment", key
        assert "originCompany" not in project, key
        assert ("experience" in assessment) != ("company" in assessment), key
        if "experience" in assessment:
            assert assessment["experience"] in experiences, key
        else:
            assert assessment["company"].strip(), key
        if "comment" in assessment:
            assert assessment["comment"].strip(), key
    if "educationId" in project:
        assert project["educationId"] in education_ids, (key, project["educationId"])
    references = []
    for field in ("influencedBy", "integratesWith", "integratedInto"):
        targets = project.get(field, {})
        assert isinstance(targets, dict), (key, field)
        for target, note in targets.items():
            assert note is None or (isinstance(note, str) and note.strip()), (key, target)
            references.append(target)
    for reason, source in (
        ("forkReason", "forkedFrom"), ("rewriteReason", "rewriteOf"),
        ("clientCaseReason", "clientCaseFor"), ("courseworkReason", "educationId"),
        ("originReason", "originCompany"),
    ):
        if reason in project:
            assert project.get(source) and isinstance(project[reason], str) and project[reason].strip(), (key, reason)
    partial = project.get("partiallyMergedBackInto", {})
    assert isinstance(partial, dict) and project.get("integratedInto", {}).keys().isdisjoint(partial), key
    for target, note in partial.items():
        assert isinstance(note, str) and note.strip(), (key, target)
        references.append(target)
    fork_year = project.get("forkYear")
    if fork_year is not None:
        assert project.get("forkedFrom") and isinstance(fork_year, int) and 1000 <= fork_year <= 9999, key
    for target, year in project.get("mergeYears", {}).items():
        assert isinstance(year, int) and 1000 <= year <= 9999, key
        assert target in partial or target in project.get("integratedInto", {}), key
        if target == project.get("forkedFrom") and fork_year is not None:
            assert year >= fork_year, key
    for field in ("forkedFrom", "rewriteOf", "clientCaseFor"):
        if field in project:
            references.append(project[field])
    for target in references:
        assert target in projects and target != key, (key, target)

award_targets = set(experiences) | set(projects) | {f"education:{key}" for key in education_ids}
for award in resume.get("awards", []):
    assert award["title"].strip() and award["note"].strip(), award
    assert re.fullmatch(r"[0-9]{4}(?:-(?:0[1-9]|1[0-2]))?", award["period"]), award
    targets = award["nodes"]
    assert isinstance(targets, list) and targets and len(set(targets)) == len(targets), award
    assert set(targets) <= award_targets, award

groups = resume.get("independentActivityGroups", [])
for group in groups:
    assert group["title"].strip() and group["educationId"] in education_ids, group
    assert group["activities"], group

for owner in [*experiences.values(), *projects.values(), *resume["education"], *groups]:
    activities = owner.get("activities", [])
    assert isinstance(activities, list)
    for activity in activities:
        assert isinstance(activity, dict) and activity["title"].strip(), activity
        for field in ("period", "note", "role"):
            if field in activity:
                assert isinstance(activity[field], str) and activity[field].strip(), activity
        for name, usage in activity.get("languageUse", {}).items():
            assert name in languages and isinstance(usage, str) and usage.strip(), (activity["title"], name)
        names = activity.get("skills", [])
        assert isinstance(names, list) and len(names) == len(set(names)), activity
        assert set(names) <= skills.keys(), activity

for key, story in stories.items():
    assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", key), key
    assert story["title"].strip(), key
    assert isinstance(story["paragraphs"], list) and story["paragraphs"], key
    assert all(text.strip() for text in story["paragraphs"]), key
    topics = story.get("topics", [])
    assert isinstance(topics, list), key
    assert all(isinstance(t, str) and t.strip() and t == t.strip() for t in topics), key
    assert len({t.casefold() for t in topics}) == len(topics), key
    if "period" in story:
        assert isinstance(story["period"], str) and story["period"].strip(), key
    if "sortDate" in story:
        assert re.fullmatch(r"[0-9]{4}(?:-(?:0[1-9]|1[0-2]))?", story["sortDate"]), key
    for span in story.get("timelinePeriods", []):
        assert isinstance(span["start"], int) and 1 <= span["start"] <= span.get("end", 9999) <= 9999, key
    assert "project" not in story, (key, "Use projects")
    assert "experience" not in story, (key, "Use experiences")
    roles = story.get("experiences", [])
    assert isinstance(roles, list) and len(roles) == len(set(roles)), key
    if len(roles) > 1:
        assert story.get("period") and story.get("sortDate"), key
    linked = story.get("projects", [])
    assert isinstance(linked, list) and len(linked) == len(set(linked)), key
    perspectives = story.get("perspectives", {})
    assert isinstance(perspectives, dict), key
    for owner, version in perspectives.items():
        assert owner in roles or owner in linked, (key, owner, "perspective needs a linked role or project")
        assert isinstance(version, dict) and version and version.keys() <= {"title", "paragraphs"}, (key, owner)
        if "title" in version:
            assert isinstance(version["title"], str) and version["title"].strip(), (key, owner)
        if "paragraphs" in version:
            paragraphs = version["paragraphs"]
            assert isinstance(paragraphs, list) and paragraphs, (key, owner)
            assert all(isinstance(text, str) and text.strip() for text in paragraphs), (key, owner)
    evidence = set()
    for role in roles:
        assert role in experiences, (key, role)
        evidence.update(experiences[role].get("skills", {}))
    for project in linked:
        assert project in projects, (key, project)
        evidence.update(projects[project].get("skills", {}))
    tags = story.get("skills", [])
    assert roles or linked or tags, key
    assert isinstance(tags, list) and len(tags) == len(set(tags)), key
    for skill in tags:
        assert skill in skills, (key, skill)
        if roles or linked:
            assert skill in evidence, (key, skill, "missing from linked role or projects")
    if "next" in story:
        assert story["next"] in nodes, key

for strength in read("working-profile")["strengths"]:
    story = stories[strength["story"]]
    assert strength["node"] in [*story.get("experiences", []), *story.get("projects", [])], strength["node"]
print(f"{len(stories)} CV stories with valid references.")
