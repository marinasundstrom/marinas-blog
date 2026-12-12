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

## Content processing

From the repository root, run `dotnet run --project Processor` to sync content once or
`dotnet run --project Processor -- --watch` to keep it in sync while editing.

Watch mode syncs once at startup. Page saves update only the corresponding file.
Post saves update the published Markdown and any affected index pages when the
indexed fields change. Unchanged files retain their timestamps.

Run `python3 Processor/tests/watch.py` to exercise watch mode in a disposable content tree.

## CV skill notes

Run `dotnet run --project Processor -- --skill-coverage` for a read-only report on
`content/pages/resume.json`. It counts each use of a skill separately and lists missing
notes for roles, projects within roles and standalone projects. Key skills appear first.
