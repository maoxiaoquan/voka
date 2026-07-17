# The Handoff

This is voka's core idea in one page. If you read nothing else, read this.

## The scenario

Alice was building **todo filtering** in Codex. She got pulled away mid-task — the filter logic was half-written, the endpoint wasn't wired, she had an open question about scope.

She switches to Claude Code. Instead of re-explaining the project, she runs one command:

```bash
voka status
```

And Claude reads this:

```text
# Project Handoff Summary

## Overview
- Specs: 2 | Sessions: 1 | Skills: 4

## Active Session: feature-filter--alice
> Add todo filtering by status
> last: codex @ 2026-07-17T14:30:00Z
- Target spec: todos
- In progress: REQ-1 filter endpoint
- Done: data model for filter param
- Next steps:
  - Wire the filter param into the list endpoint
  - Add tests for the all/active/completed filters
  - Handle invalid filter values with a 400
- ⚠️ Open questions (read before continuing):
  - Should "completed" filter also accept a date range?
  - Does the filter apply client-side or server-side? (leaning server-side)
```

Claude now knows: what the project is, what's done, what's next, and what's blocked. It adopts Alice's server-side lean, finishes the filter, writes the tests, updates the session, and hands off again.

## Why this works

The handoff is **generated**, not written. `voka status` reads the session file (where Alice recorded her progress) and the specs, and prints a summary. Alice didn't do any extra work — she just updated her session as she went, which she'd want to do anyway.

Three things make it reliable:

1. **Sessions are on disk**, not in chat history. They survive restarts, context compaction, and tool switches.
2. **The session is structured** — current tasks, completed tasks, next steps, open questions — so the summary is always the same shape.
3. **The session names its target spec**, so the next agent knows exactly which spec to read (and only that one, not all of them).

## The concurrency convention

The session is named `feature-filter--alice`. The `--alice` suffix is the isolation convention: two agents working the same module keep separate session files (`feature-filter--alice` and `feature-filter--bob`), so their states don't clobber each other in git.

::: tip
This is why the session layer is separate from specs and skills. Specs describe the system; sessions describe *the work in progress*. Conflating them is what makes other tools lose context.
:::

## Try it yourself

The `examples/todo-app` directory in the voka repo is this exact scenario, ready to run:

```bash
voka status --root examples/todo-app
voka validate --root examples/todo-app --graph
```

Read [Sessions](./sessions) for the full format, or [Quick Start](./quick-start) to begin your own.
