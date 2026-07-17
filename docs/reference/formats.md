# Artifact Formats

All voka artifacts share one physical shape: **YAML frontmatter + structured Markdown body**. Each kind has its own frontmatter schema.

## Spec

```yaml
---
schema: spec@1          # required
id: <kebab-case>        # required, unique
title: <string>         # required
status: proposed | accepted | deprecated
requires: [<spec-id>]   # DAG: specs this depends on
produces: [<string>]    # artifact types yielded
applies-skills: [<skill-name>]  # DAG: skills that apply
tags: [<string>]
owners: [<string>]
---
```

Body requires `## Requirements` with `#### REQ-N` items, each with at least one `#### Scenario:`.

## Change (delta)

```yaml
---
schema: change@1
id: <kebab-case>
title: <string>
target-spec: <spec-id>  # DAG: which spec this modifies (required)
status: draft | in-review | accepted | archived
requires: [<change-id>]
---
```

Body uses `## ADDED` / `## MODIFIED` / `## REMOVED` / `## RENAMED` sections.

## Skill

```yaml
---
schema: skill@1
name: <kebab-case>      # the skill's id
description: <string>   # WHEN only, never WHAT; ≤1024 chars
applies-to: [<string>]
references: [<file>]    # progressive disclosure; relative paths
---
```

## Workflow

```yaml
---
schema: workflow@1
name: <kebab-case>
description: <string>
steps:
  - id: <kebab-case>
    uses-skill: <skill-name>    # DAG: must exist
    uses-command: <string>      # external command, not validated
    produces: [<string>]
    handoffs: [<step-id>]
done-when: [<string>]
---
```

Each step needs `uses-skill`, `uses-command`, or `produces`.

## Session

```yaml
---
schema: session@1
id: <branch>--<author>  # concurrency isolation convention
title: <string>
target-spec: <spec-id>  # DAG: which spec this work targets
current-tasks: [<string>]
completed-tasks: [<string>]
next-steps: [<string>]
open-questions: [<string>]
last-agent: <string>
updated-at: <iso8601>
---
```

## YAML gotchas

- A list item containing `: ` (colon-space) becomes a mapping. Quote it: `'RESOLVED: server-side'`.
- kebab-case ids: lowercase, digits, hyphens only. Session ids additionally allow `--`.
- Frontmatter total should stay readable; skills cap `description` at 1024 chars.
