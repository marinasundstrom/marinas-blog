# marinas-blog

The actual site can be found at this address: [sundstrom.dev](https://sundstrom.dev)

The [website editorial guide](EDITORIAL.md) describes how to present my work,
technical interests and contributions across the site. Lead with the problem
or application and show how I used my skills in that setting.

Published files are hosted in the [marinasundstrom.github.io](https://github.com/marinasundstrom/marinasundstrom.github.io) repo.

```sh
env PRERENDER=true dotnet publish -c Release
```

```sh
dotnet publish -c Release
```

```sh
env PRERENDER=true dotnet publish -c Release && dotnet publish -c Release
```

## CV tests

[GitHub Actions](.github/workflows/pipeline.yaml) runs all three suites on
pull requests targeting `main`, pushes to `main` and manual workflow runs.
The deployment job requires the tests to pass. After prerendering, it also
checks that the static Match form cannot accept text that would be lost when
WebAssembly starts. Run `python3 Processor/tests/prerendered_match.py dist/PersonalSite/wwwroot`
against a local publish, adjusting the path to its `wwwroot` directory.

Run the match engine, graph builder and graph connection tests from the repository root.

```sh
dotnet test PersonalSite.Tests
node --test Processor/tests/graph_edges.mjs
```

The browser tests exercise Match, the tailored CV print layout and Graph against
the running site. Run `dotnet run --project Processor` to refresh content, then
start the site with `dotnet run --project PersonalSite`. In another
terminal, install the browser dependencies once and run the suite.

```sh
cd tools/cv-tests
npm ci
npx playwright install chromium --only-shell
npm test
```

Set `CV_BASE_URL` to test a different server. The default is `https://localhost:7284`.
The tests use the published CV data and expect Blazor and ASP.NET Core to appear
together in both professional work and independent projects.

## Default social preview

Pages without a custom image use [sundstrom-social.png](PersonalSite/wwwroot/assets/sundstrom-social.png)
for Open Graph and Twitter. The site serves the committed 1200 × 630 PNG directly.

To regenerate it, run these commands from the repository root with Node.js 22 and npm.
The generator downloads Manrope 800 and Inter 500 from Google Fonts.

```sh
npm ci --prefix tools/social-image
npm --prefix tools/social-image run generate
```

- Replace [profile.jpeg](PersonalSite/wwwroot/images/profile.jpeg) to change the portrait.
  The generator uses a centered square crop. Use a photo at least 370 pixels on each side.
- The background and portrait outline use `--brand-color` and `--site-tint` from
  [app.css](PersonalSite/wwwroot/css/app.css).
- Edit [generate.mjs](tools/social-image/generate.mjs) for wording, fonts or layout.
  Keep the fallback alt text in [PageMetadata.razor](PersonalSite/Shared/PageMetadata.razor) in sync.

Review the generated PNG at thumbnail size and commit it with the source changes.
Social networks may cache the previous image until they refresh the link preview.

## Content processing

From the repository root, run `dotnet run --project Processor` to sync content once or
`dotnet run --project Processor -- --watch` to keep it in sync while editing.

Watch mode syncs once at startup. Page saves update only the corresponding file.
Post saves update the published Markdown and any affected index pages when the
indexed fields change. Unchanged files retain their timestamps.

Run `python3 Processor/tests/watch.py` to exercise watch mode in a disposable content tree.

## Article topics, tags and language

Use one to three topics from [the topic catalog](Markdown/Articles/ArticleTopic.cs).
Each topic has a display name, a stable URL slug, an introduction and optional legacy names.
Use free-form tags for specific tools and concepts. English is the default language.
Set `language: sv` for articles in Swedish.

```yaml
topics: [Distributed systems, .NET]
tags: [C#, Microservices, MassTransit, RabbitMQ]
language: en
```

The sidebar and article previews use topics. The collapsed tag cloud and footer links
filter by exact tag. Article search checks titles, subtitles, summaries, topics and tags.
Related articles favor less common matches. Each shared tag contributes twice the
weight of an equally common topic. Ties favor the same language, then newer posts.

## CV views and profile

Use CV (`/cv`), Roles (`/cv/roles`), Graph (`/cv/graph`), Timeline (`/cv/timeline`) and Match (`/cv/match`)
for new site links. Graph articles use `/cv/graph/{kind}/{slug}`. Older links
under `/cv/interactive` and bookmarks for `/cv/competency-graph` and `/cv/explore`
redirect in the browser, preserving query parameters and fragments.

Edit `profile` in [resume.json](content/pages/resume.json) to update the CV
headline, location and email. Match uses the same location in the printable CV.
Set `profile.jobSearch.active` to `false` to hide the preferences line while
keeping the contact details visible. The JSON remains public.

On each experience, use `workArrangement` for `On-site`, `Hybrid` or `Remote`
and `location` for the place. Omit the arrangement when unknown.

Set `selectedOrder` on a role in `content/pages/resume.json` to feature it in
the CV’s Selected view. Use distinct numbers starting at 1. Omit it for other
roles. Add an optional `selectionReason` to explain in one sentence why the
role stands out. It appears beneath the dates only in Selected, even when
the entry is collapsed. Set `selectedStory` to a key in `cv-stories.json`
to link directly to a story on the role or one of its projects.
With no selection, the CV opens on Positions & assignments.

## CV descriptions

For experiences, work projects and standalone projects, write a short
`description` that makes sense in a list or preview. Add `longDescription`
when the graph article needs more context. It replaces the short text on the
article, so it should stand on its own. Separate paragraphs with `\n\n`.
If the longer text is missing or blank, the article uses `description`.

## Professional roles

The [role catalog](content/pages/roles.json) defines professional functions by stable, lowercase, hyphenated ID.
A definition can have aliases and related role IDs. Position titles stay free text. In `resume.json`,
add reviewed `roleAssignments` to an experience or project, keyed by catalog ID. Standalone projects use the same structure.
For example, the following illustrates the format with fictional data:

```json
{
  "roleAssignments": {
    "backend-developer": {
        "description": "Worked on a reporting API.",
        "performed": true,
        "emergedInformally": true,
        "scope": "Reporting API",
        "responsibilities": [
            { "description": "Maintain the report endpoint.", "actuallyHeld": true }
        ],
        "contributions": ["Added an export endpoint."],
        "skills": ["ASP.NET Core"]
    }
  }
}
```

Record `formallyAssigned`, `performed` and `emergedInformally` independently. Each responsibility can record
`formallyAssigned`, `actuallyHeld` and an `explanation`. Omit unknown values. Use `mandate` for decision authority.
Only explicitly listed skills on a performed assignment with matching skill evidence on its owner appear as role competencies.
The CV summary lists performed roles once, between highlighted skills and work contexts.
The Roles view links to the graph article for each definition. Experience pages distinguish their own assignments from project evidence.
Optional `profile.preferredRoleIds` display separately during an active job search. Preferences do not create assignments.

## CV work contexts

Define each work context in [contexts.json](content/pages/contexts.json) with a category
and a short, neutral description. Use the exact name on an experience, work project
or standalone project in [resume.json](content/pages/resume.json). Names are part of
shared article URLs. Use a comment for a specific example of how the work was done.

```json
{
    "contexts": {
        "Small team": {},
        "Knowledge sharing": {
            "comment": "Helped colleagues adopt Blazor while setting up the application structure."
        }
    }
}
```

### Choosing tags

Use the narrowest entry that supports each claim. Start with the process or
device the software serves and add working conditions that explain your contribution.

| Question | Field or category | Example |
| --- | --- | --- |
| Which sector did the work serve? | Industry | Insurance |
| What did the software do? | Software domain | Business systems for claims management |
| Who used it or commissioned it? | Development context | Internal systems or Customer solutions |
| What stage was the product at? | Product lifecycle | Modernization or Prototyping |
| How was the work organized? | Team structure and Ways of working | Small team and Cross-team collaboration |
| What did you use to deliver it? | Skills | C#, WPF, CI/CD |

The CV displays the exact category `Software domain` separately. Use **Business systems**
when the work involved a concrete operational process. A staff intranet alone supports
**Internal systems**. A customer-facing storefront supports **Commerce platforms**.
An order and invoicing platform with a storefront can support both software domains.
Reserve **Device management** for configuring, monitoring or controlling devices.
Use **Hardware–software integration** when the work involved interfacing with hardware.
Document the evidence in the description or a short context note.

Record only documented conditions. Leave unknowns out. Personal preferences and
personality assessments are separate from experience. Use `companyContexts` only for
facts shared by roles at the named company. Role comments override defaults.
Client assignments do not inherit the consulting employer’s context. Projects
need their own evidence and do not inherit context from the parent role.

A skill describes a capability. A context describes the conditions or practices
of a particular role or project. For example, a project may use coding agents
while the developer applies C# and API design. Record each independently on
that project. Never infer that every skill on it involved AI or that using
a skill elsewhere implies the same practice. The CV graph joins the
two sets through shared entries. Dates describe the work, not the exact
period a particular practice was used.

Match and the work context filter on graph skill articles require all chosen
contexts on the same entry. On work context pages, all selected skills must
also occur on the same entry. Specializations work as alternatives, with
each role or project listed once even if it matches several branches.
Type to narrow a list, use the arrow keys to highlight a suggestion and
press Enter to toggle it. Clear removes the selections for that filter.
Match evaluates other requirements within those entries. The interactive graph hides context nodes
initially, but search and articles can open them. Context articles aggregate
skills from their displayed roles and projects.

Run `python3 Processor/tests/contexts.py` to validate references and search names,
then sync the content using the Processor.

## Activities in the CV

An experience, project (including a sub-project) or education entry can list
side activities such as workshops, talks and student exchanges in `resume.json`.
Only the title is required. Use `role` for the capacity in which you took part
(such as Participant, Member or Speaker). Record individual events separately
when their dates or roles differ from the membership period.
Use the existing skill names from `skills.json`.

For an independent group connected to a school, use the top-level
`independentActivityGroups` array with `title`, `educationId` and `activities`.
The school provides a link to the group. Its dates do not constrain the events.

```json
"activities": [
    {
        "title": "Introduction to Azure Functions",
        "role": "Participant",
        "period": "2022",
        "note": "I tried Azure Functions in a workshop before Nexer’s internal hackathon.",
        "skills": ["Azure Functions"]
    }
]
```

Activities appear under their parent and link back from the listed skills.
The timeline (`/cv/timeline?activity=Activities`) includes activities even when
their project is outside the curated selection. Use `YYYY`, `YYYY-MM` or a
range such as `2021-09 – 2022-03` for year filtering. Activities without a
sortable date appear under **Undated** with the parent period in parentheses.
They are separate from course and applied skill evidence. They do not add
employment duration or count as applied experience in matching. Keep a
project for work with its own deliverable, such as the hackathon application.

## Linking articles to the CV graph

Add an optional `cv` mapping to a post’s YAML frontmatter. Each key is the
reader-facing label and each value is the exact CV graph node ID. For example,

```yaml
cv:
  Raven: "independent:raven"
  BLIS Messenger: "experience:Teleservice Skåne AB:2014-01-01:Software Developer:project:0:BLIS Messenger"
  Software Developer at Teleservice: "experience:Teleservice Skåne AB:2014-01-01:Software Developer"
```

The article header displays these links under **In my CV**. Use the original
node IDs from the graph, including the project suffix for work projects.
Keep IDs in sync when changing a role or reordering projects without stable IDs.
Adding a link here leaves Portfolio selection and CV work samples unchanged.

## Portfolio

Choose previews in display order in `content/pages/portfolio.json`. List CV graph project IDs in `projects` and work sample catalog keys in `samples`. The `selected` list can mix entries from both lists in editorial order. Use `projectLinks` for actions on project cards. Project titles open their CV graph articles. Article titles open the article directly. YouTube work samples on Portfolio, CV, Graph and Match open in the shared media viewer, with a direct YouTube link. The player loads only when a visitor opens a video. A secondary link opens the first linked project or, for skill-only samples, the first linked skill.

A work sample can set `portfolioTitle` in `work-samples.json` to override its Portfolio heading, for example when videos cover the same exploration in different languages. The CV retains the original project and video titles.

Projects supply the short description, key skills and optional `screenshots` (each with `src` under `/assets/` and descriptive `alt` text). Portfolio cards and Graph articles share the same in-page screenshot viewer. Each gallery is limited to the images for that project. The article also shows individual work sample links.

## CV work samples

[work-samples.json](content/pages/work-samples.json) stores one entry per artifact.
Give each sample a stable key, a title, an HTTP or HTTPS URL, a type and an optional
description. Supported types are `TechnicalVideo`, `SourceCode`, `Article`,
`LiveDemo`, `Package` and `Presentation`.

Use `projects` for standalone project IDs or full work-project node IDs
(`experience:…:project:…`). Use `skills` for exact names from the skills catalog.
List only the skills demonstrated by the sample. Linking a project does not
automatically link its skills or their specializations.

In “Where I used this skill”, each role or project shows its skill notes
alongside stories and samples linked to both the entry and one of the
matching skills. A labelled excerpt or overview can supply context when
a note is missing. Generic project links remain on the project page.

Skill articles in Graph show explicitly tagged samples first. **Related work
samples** starts collapsed and lists other curated samples from projects using
that skill or a specialization. Each URL appears once. This excludes automatic
repository links and does not create additional skill evidence.

Match and Tailor CV use the same `CvMatchEngine` report. The engine ranks
entries by requirement coverage, then prefers concrete roles and projects,
professional work, documented skill notes, key skills and recent work.
The suggested CV prioritizes uncovered requirements before adding examples
from other roles. Readers can restrict results to professional work or require
all terms to match a single role or project. Both filters apply to the suggested
CV and work samples. Readers can select examples directly in Match or in the
Tailor CV picker. Both views share one selection for the current page session.
Changing a filter hides entries outside its scope and preserves manual choices
when the filter is removed. See [CV tests](#cv-tests) for verification commands.

Match lists relevant samples in the match report. Skill queries require
an explicit sample skill that appears in the filtered evidence, including
specializations. For project, company or context searches, samples follow
the matching projects. Work samples are optional and initially unselected.
Readers can choose them in Match or Tailor CV independently of the project list.
Only selected samples that still match the active filters appear in the preview
and PDF. They do not change requirement coverage or example ranking.
Role contexts are not automatically applied to every project. Record them on
a project when the work supports that connection.

Work projects and standalone projects share the same links. Set `repository`
for the project’s source code. The link appears alongside the project website
and media shortcuts in Graph and in the expanded CV entry. Only entries in
`work-samples.json` count as work samples. Use `SourceCode` for a specific
code example worth highlighting separately.

Add
`"repositorySkills": ["Blazor", "ASP.NET Core"]` alongside it only when the
source or documentation demonstrates those skills. Tagged repositories appear on
those skill pages and alongside relevant project entries in Match. Keep videos and articles
separately tagged. Prefer the repository root. Reserve file links for exceptional
examples where a specific implementation matters and pin those to a commit SHA.
Keep `link` for project websites. Run `python3 Processor/tests/cv_stories.py`
to check references and sync the content using the Processor.

## Honors & awards

Store each recognition once in `resume.json` under `awards`. Include a `title`,
a `period` (`YYYY` or `YYYY-MM`), a short `note` and a list of `nodes` for the
related education, experience or project articles. The first node is the
timeline destination. Each linked entry shows the award in both CV views.

## Hiring context

An experience can include a `hiringContext` with a short first-person `summary`.
The CV graph and expanded CV show this only when present. Use
`previousExperience` and `project` for relevant CV node IDs.

When the same person connects roles, reuse a neutral `personId` such as
`person-01`. The `people` dictionary maps each ID to a `roles` dictionary
of experience IDs and professional titles. Record the person's involvement
in each hiring decision as `reference`, `recruiter` or `hiring-manager`.
Only the summary appears in the UI. The JSON is public, so keep names,
contact information and private notes out of every field.

## CV stories

Choose **Stories** in the timeline category menu to include stories alongside
other entries, or use `/cv/timeline?activity=Stories` for stories alone.
Each story appears once and links to the same heading as the story index.
For multi-year stories, set `timelinePeriods` to an array of year ranges
such as `[{"start": 2020, "end": 2021}, {"start": 2024}]`. Omit the end
for ongoing work. Without ranges, the timeline uses the story’s sort date
or falls back to the linked project or role dates.

[cv-stories.json](content/pages/cv-stories.json) adds first-person narratives to
selected CV graph articles. The CV graph and timeline load this file as a
dictionary of [CvStory](PersonalSite/Pages/Resume/Graph/CvStory.cs) records.
If stories are unavailable, articles still show the standard descriptions.

Give each story a stable lowercase ID such as `solid-my-pages`, a `title`
and a list of plain-text `paragraphs`. Link it to one or more articles using
`experiences` (an ordered array of role or employment IDs), `projects` (an ordered array of project IDs)
and `skills` (an array of skill names). Choose skills the story actually
illustrates and register them on the relevant role or project. Only the skills listed on the story appear as its skill connections.

For a shared story, use `perspectives` to tailor the wording on a linked
project or experience. Key each entry by the exact ID in `projects` or
`experiences`. This example changes just the heading on the cloud rewrite.

```json
{
    "perspectives": {
        "independent:yourbrand-cloud": {
            "title": "Keeping the store runnable without Azure"
        }
    }
}
```

Each entry can replace the `title`, the complete `paragraphs` array, or both.
Omitted fields use the original text. Skill pages, graph previews, the story
index and the timeline use the general version. All versions share the same
anchor, dates, topics and connections.

Use optional `"topics": ["Modernization", "Code reuse"]` to give readers a
hint about the story’s theme. Prefer one or two short phrases. These labels
appear in the story index and beneath story titles. They are independent of
blog topics and do not register skills or work contexts for matching.

Experience and project articles show stories oldest first. Skill articles and
the story index default to newest first and offer a choice of order when there
are multiple stories. Use `sortDate`
(`YYYY` or `YYYY-MM`) for a story with its own period. For a range, use the
latest known date. Otherwise the first project or its role supplies the date.
Ongoing work sorts as most recent. Ties keep catalog order.

For a project story, omit `experiences` unless a role should also contain the
full story. Skill pages link to the projects’ parent roles automatically.
For work spanning roles or employments, list the IDs in `experiences` on
one story and give it its own `period` and `sortDate`. Use `next` for a
follow-up that should only be linked. Each story appears once in the index
and timeline, regardless of how many articles share it.

The story index links to the first project, falling back to the experience or
first skill. The fragment `#story-solid-my-pages` identifies the same heading
on each linked page. A story may supply a `period` such as `Early 2025`.
Otherwise the project or experience supplies the dates. On skill pages the
role link appears beside the dates. An optional `next` node ID points readers
to further reading without adding the story to that article.

See [Writing a CV entry](EDITORIAL.md#writing-a-cv-entry) for how to divide
material between role summaries, projects, contributions, skills and stories,
including a [Teleservice example](EDITORIAL.md#example-from-teleservice).

Run
`python3 Processor/tests/cv_stories.py` after editing stories or renaming nodes.

## CV skill notes

Follow the [project and role guidance](EDITORIAL.md#writing-a-cv-entry) when recording skills.
Keep that note on the specific skill. Add a broader skill separately only
when it conveys something else about the work.

Define relationships once in `content/pages/skills.json`, under the source
skill's `RelatedSkills`. The site supplies the reverse label. Use
`SpecializationOf` when every example of the narrower skill also demonstrates
the broader skill. For example, mobile development is software development.
Frontend development is `PartOf` full-stack development, so frontend work alone
doesn't establish full-stack experience. A tool such as Xamarin.Forms is
`UsedFor` mobile development. Keep specialization links to immediate parents
and avoid cycles.

CV, Graph and Match follow `SpecializationOf` through all
levels. A search for Software development includes Mobile development work.
The reverse search stays specific to mobile work. Each role or project appears
once, with notes attributed to the skills actually recorded. A minimum level
applies to the selected skill's own assessment.

Run `dotnet run --project Processor -- --skill-coverage` for a read-only report on
`content/pages/resume.json`. It counts each use of a skill separately and lists missing
notes for roles, projects within roles and standalone projects. Key skills appear first.

## Skill aliases

Add alternate search terms to a skill in `content/pages/skills.json` using
`"Aliases": ["System Architecture"]` as on System Design. Use unique names.
Graph and Match resolve these to the same skill. Keep the
canonical name in project notes, skill registrations and relationships.

## Company aliases

In `content/pages/resume.json`, use the exact company or consulting employer name
as a key under `companyAliases`. Add one object per alias with a `name` and an
optional `relationship`. See the Tedsys AB entry for an example.

Graph and Match match aliases on roles, assignments and their projects.
The company preview and article explain the relationship. Keep the original name in
`company` and `for` so existing article links remain valid.

## CV experience views

The CV opens on **Selected** when experiences are featured. In **Positions & assignments**, set `"employerOnly": true` on
an employment record that simply summarizes work described in separate assignments.
Direct roles remain visible even without a project list. **Employments** excludes
client assignments marked `"consultant": true`.

## Timeline projects

The [Timeline](PersonalSite/Pages/Resume/Timeline/TimelinePage.razor) reads
dated standalone projects from [resume.json](content/pages/resume.json). Set
`timelineHighlight` to `true` for milestones that help explain how my interests
or responsibilities developed. This is separate from `highlight`, which marks a
featured project on the CV. The CV shows featured projects by default
in both list and grouped views. **Show all projects** includes the remaining
standalone projects. If none are featured, the CV shows the whole list.

Leave `timelineHighlight` out for other projects. Readers can select **Show all
standalone projects** or visit `/cv/timeline?projects=all` to include them. The filter
applies to the Open source and Other projects categories.

Work projects and Stories are off by default. Choose **Work projects** in the
category menu or open `/cv/timeline?activity=WorkProjects` to see projects
listed under roles. Each links to its own article. When project dates are
missing, the timeline uses the role period and labels it **Role dates**.
Use year precision for approximate dates and omit an unknown end date.

## Project origins

Use `Exploration` when the main purpose was to learn a technique or test an idea.
For example, the MVC framework explored how to dispatch HTTP requests using
reflection. An unpublished app can still be an independent project if its main
purpose was to solve a practical problem. Keep coursework and hiring assessments
in their own categories. Choose CV and timeline highlights separately.

Give each exploration a short title that tells readers what you built or
investigated. Include a technology when it helps explain the experiment, as in
“Service discovery in .NET with Steeltoe”. Use the shared `title` in
`content/pages/resume.json` across the CV, tailored résumé, timeline and
Portfolio. Keep the project ID stable when editing the title. Use different
wording only when it serves a specific purpose, such as a video title that
describes one part of the project.

For a standalone `HiringAssessment`, set `assessmentFor.experience` to the
specific role ID and optionally add a `comment`. The role and assessment link
to each other. Company searches use the role’s company. Use `assessmentFor.company`
only when the company is known but there is no corresponding CV role. Leave
`assessmentFor` out when neither is known.

Use `originCompany` on a standalone project to record where it began. Match the
company name in the CV so the CV graph can link the existing company and
project in both directions. The project keeps its own dates and skills. The
origin is searchable and does not establish a client assignment or ownership.

Showroom is an `Independent` project that started between assignments at ESSIQ AB and
continued independently. Keep the original branding in the description. Keep
one project entry and preserve its ID as the project evolves.

Use `Community` for collaborative projects serving a community outside employment.
Österlentracker groups the lightning map, SMS service and experimental website
under one community project. Each sub-project keeps its own skills.

### Education and course skills

Each education entry lists courses with a `title`, optional `skills` and an
optional `note` about what was learned. Use exact skill names from the catalogue
and include `Education` in their contexts. Leave out skills when uncertain.
Course links appear under **Studied in** and are separate from work and project
evidence in Match.

For a language course, set `language` to a key in the résumé's `languages` map.
Record current, self-assessed `proficiency` once on the language. A course
does not establish a level. Only languages with a level appear in the CV.
Set `includeInCv` to `false` to omit a language even if it has a level.
Its courses remain in Education. An optional `comment` appears when readers
expand the language on the CV, alongside linked work and study examples.
**Include languages in CV** adds the names and levels to the tailored
preview and printout. Language levels do not affect skill matching.

Use `languageUse` on a role, assignment or activity to describe how you used
each language, for example `"English": "working language"`. Use the names from
`languages`. The CV links each example to its CV article. Activity evidence
appears separately from courses and work. The tailored CV lists only the
self-assessed levels.

For coursework, set the project's optional `educationId` to the `id` of the
education entry for that programme. The project keeps its standalone listing,
timeline visibility and article URL. The CV graph links the project and
programme in both directions. Each education entry on the timeline opens its
own article using the same stable ID, for example `education:john-bauergymnasiet-it`.

### Project dates on experience pages

Set `startDate` and `endDate` on a work project when its dates are known.
The CV graph shows a distinct project period even for a single project.
When several projects share a role, each explicitly dated project shows its
period, even if it matches the role. Inherited dates appear on the project's
own page and in skill examples, but are omitted under the role.

### Standalone projects with sub-projects

Use a standalone project's optional `projects` array for distinct pieces of work
within one initiative. Only the parent appears on the timeline and in the main
project list. Children expand in the order written. Give each child a unique
`id` across all standalone projects to preserve its `independent:<id>` article
link when moving it into a group. Nesting is limited to one level.

For example, Österlentracker has a map, an SMS service and a community prototype.
Their dates default to the parent period. Keep skills, notes and work contexts
on the entry where they apply so searches point to the relevant work.

### Project continuity in the CV graph

Give projects that continue work on the same product a shared `productId`,
such as `blis-messenger`. The graph links successive entries by project start
date, falling back to the role start date. Titles can change. Each entry keeps
its own skills, context and description. Omit the ID for ordinary projects.

Use `highlightedRelationships` to choose which relationship groups are visible
on a project article, in display order. For example, eShop uses `["forkedFrom", "mergedBackInto"]`.
Use the graph edge type for an outgoing link and append `:reverse` for the
other end (for example, `forkedFrom:reverse` shows **Forks**). The symmetric
`integratesWith` uses the same key on both pages. An empty list collapses
all groups. Omit the field to keep **Influenced** and **Influenced by**
visible by default, or a single group when it is the only one.

For distinct projects, record each link once using the referenced project's
graph ID. The CV graph shows both directions.

- Use `originReason` with `originCompany` to explain how a project began.
  Use `courseworkReason` with `educationId` to identify the assignment.
- Set `clientCaseFor` to the platform project ID for a client website or
  concept. Add `clientCaseReason` to explain the business case under
  **Client cases**. Record a technical integration separately when applicable.
- The cleaning businesses’ websites list the commerce platform in
  `integratesWith`, a map of project IDs to integration notes. When both
  links exist, the website shows the integration note and the platform
  shows the client case. Each page links to the other once.
- Use `forkedFrom` on a fork to identify its original project. When the same
  project also appears in `integratedInto`, the graph labels that relationship
  **Merged back into** on the fork and **Merged forks** on the original.
  Add `forkReason` to explain the purpose of the fork on both pages.
  Set `forkYear` when known. In `mergeYears`, map each full or partial
  merge destination ID to its year. Both pages show the event year and
  the linked project's period when available. A project that inherits its
  dates from a role displays those dates as the role period.
- Use `integratedInto` for functionality that became part of another project.
  Map destination IDs to short notes about what each project incorporated,
  or `null` for a bare link. Finance App lists both YourBrand and eShop.
- Use `rewriteOf` for the original project when rewriting its functionality.
  The cloud rewrite references eShop here. Add `rewriteReason` to explain
  the motivation on both project pages.
- Use `partiallyMergedBackInto` to map a destination ID to a note explaining
  what returned and what stayed separate. For example, the cloud rewrite’s
  application modules returned to YourBrand while the Azure deployment stayed
  separate. Omit that destination from `integratedInto` to avoid duplicate links.
- The Nordengren AI commerce platform has an `influencedBy` map keyed by
  `independent:showroom`. The value is a short note explaining the technical
  influence, or `null` to show just the link.
