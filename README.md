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

Record only documented conditions. Leave unknowns out. Personal preferences and
personality assessments are separate from experience. Use `companyContexts` only for
facts shared by roles at the named company. Role comments override defaults.
Client assignments do not inherit the consulting employer’s context. Projects
need their own evidence and do not inherit context from the parent role.

Explore CV requires all chosen contexts on the same entry. Other requirements
are evaluated within those entries. The interactive graph hides context nodes
initially, but search and articles can open them. Context articles aggregate
skills from their displayed roles and projects.

Run `python3 Processor/tests/contexts.py` to validate references and search names,
then sync the content using the Processor.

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
