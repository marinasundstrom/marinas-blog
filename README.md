# marinas-blog

The actual site can be found at this address: [sundstrom.dev](https://sundstrom.dev)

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
a skill elsewhere implies the same practice. The interactive CV joins the
two sets through shared entries. Dates describe the work, not the exact
period a particular practice was used.

Explore CV requires all chosen contexts on the same entry. Other requirements
are evaluated within those entries. The interactive graph hides context nodes
initially, but search and articles can open them. Context articles aggregate
skills from their displayed roles and projects.

Run `python3 Processor/tests/contexts.py` to validate references and search names,
then sync the content using the Processor.

## Interactive CV stories

[cv-stories.json](content/pages/cv-stories.json) adds first-person narratives to
selected Interactive CV articles. Only the interactive view loads this file, as a
dictionary of [CvStory](PersonalSite/Pages/Resume/Graph/CvStory.cs) records.
If stories are unavailable, articles still show the standard descriptions.
Use the decoded `node` value from an article URL as
the key. Set `title` for the index and add one or more `sections`, each with a
`heading` and a list of plain-text `paragraphs`. Optionally set `next` to a
related node ID. The article opens with the standard CV description. Use the story below it
to explain a decision or a challenge without repeating the overview.

Lead the role summary with the work people needed to do and my part in it.
Make it understandable on its own in a tailored CV. Mention a technology when
it explains a responsibility or constraint. Leave the stack to the skills list.

Use each project description to explain how the application worked or what
I investigated. Check the contribution list before repeating details. When
there is no project entry, keep the useful specifics in the role summary.
Keep investigations, prototypes and released features distinct.

Put stories that explain the experience as a
whole or connect several projects on the experience article, where readers
can find them directly. For example, testing BLIS Messenger also involved
configuring the controller with BLIS Programmer. Keep project descriptions
specific to each application. Use a project article for a story that only
makes sense in that project's details.

Choose the voice for each example according to the responsibility I had.
Employment type alone does not determine that responsibility.

- For my own projects, explain what interests me, what I tried and where I
  want to take the work. Distinguish plans from working features.
- For products I helped shape, describe the decisions I made, what we did
  together and how responsibility changed over time. BLIS is one example.
- For assignments, state the task, my contribution and any known outcome.
  Include the reason when documented. An investigation can end with an open
  question. Leave unknown goals, benefits and release status unstated.

Use “I” for my contribution and “we” for shared work. Identify the consulting
team and client separately. Keep personal reflections about the work grounded
in my own account.

Use the full CV for scope and responsibilities, the interactive article for a
specific example and Working with me for preferences with links to examples.
Leave a story out if it only restates the summary. Treat the professional profile
as read-only background. Keep personal circumstances and private assessments
out of public files.

Run
`python3 Processor/tests/cv_stories.py` after editing stories or renaming nodes.

## CV skill notes

Run `dotnet run --project Processor -- --skill-coverage` for a read-only report on
`content/pages/resume.json`. It counts each use of a skill separately and lists missing
notes for roles, projects within roles and standalone projects. Key skills appear first.

## Company aliases

In `content/pages/resume.json`, use the exact company or consulting employer name
as a key under `companyAliases`. Add one object per alias with a `name` and an
optional `relationship`. See the Tedsys AB entry for an example.

Interactive CV and Explore CV match aliases on roles, assignments and their projects.
The company preview and article explain the relationship. Keep the original name in
`company` and `for` so existing article links remain valid.

## CV experience views

The full CV defaults to **Concrete experiences**. Set `"employerOnly": true` on
an employment record that simply summarizes work described in separate assignments.
Direct roles remain visible even without a project list. **Employments** excludes
client assignments marked `"consultant": true`. **All** includes every record.
