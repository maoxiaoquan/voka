# Sessions

A session is the **resumable development state** for one line of work. It's what makes voka work across tools and sessions. [The Handoff](./handoff) explains why; this page covers the format.

## Format

```markdown
---
schema: session@1
id: feature-filter--alice      # <branch>--<author>, for concurrency isolation
title: Add todo filtering by status
target-spec: todos              # which spec this work targets (DAG edge)
current-tasks:
  - REQ-1 filter endpoint
completed-tasks:
  - data model for filter param
next-steps:
  - Wire the filter into the router
  - Add tests for all/active/completed
open-questions:
  - Server-side or client-side filter?
last-agent: codex
updated-at: 2026-07-17T14:30:00Z
---

# Add todo filtering

## Progress Log
- (14:00) data model done
- (14:30) started filter endpoint

## Handoff Note
Filter logic is half-written in src/todos/filter.ts. Router not wired yet.
```

## The naming convention

`id` is `<branch>--<author>`. The double hyphen separates the feature from the person. Two agents on the same feature keep separate files (`feature-x--alice`, `feature-x--bob`) — their states never clobber each other in git.

## Discipline

Update the session **after every step**, not at the end:

1. Move the task from `current-tasks` to `completed-tasks`
2. Update `next-steps`
3. Resolve or add `open-questions`
4. Bump `updated-at` and set `last-agent`

This is what makes the work resumable. Skipping it breaks the entire premise — the next agent has nothing to read.

::: warning
The session is the single source of "where are we." If it's stale, the handoff is wrong, and the next agent rebuilds on a wrong assumption. Treat session updates like git commits: small, frequent, honest.
:::

## Creating one

```bash
voka new session --id feature-filter --author alice --target-spec todos
```

The scaffold fills in the structure. Edit the frontmatter and body as you go.

## What status reads

`voka status` pulls `current-tasks`, `completed-tasks`, `next-steps`, `open-questions`, `last-agent`, and `updated-at` straight from the frontmatter. Keep them accurate and the handoff writes itself.
