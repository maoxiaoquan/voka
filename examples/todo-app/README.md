# Example: todo-app

A minimal but realistic project showing voka in action. It has two specs with a
real dependency (`todos` requires `storage`) and one **in-progress session** —
exactly the state you'd hand off when switching from Codex to Claude Code.

## Try it

From the repo root, point `voka` at this example:

```bash
VOKA=packages/cli/dist/index.js

# 1. See the project through an agent's eyes
node $VOKA status --root examples/todo-app

# 2. Validate — notice the DAG: todos -> storage
node $VOKA validate --root examples/todo-app --graph

# 3. Generate skills into each tool
node $VOKA generate --root examples/todo-app --tools claude,cursor

# 4. (Claude Code only) auto-inject this context on every session start
node $VOKA hook install --root examples/todo-app --bin "$(pwd)/packages/cli/dist/index.js"
```

## What to notice

- `voka status` prints **one page**: the architecture, the active session's
  progress, next steps, and open questions. That page is what the next agent
  reads instead of every spec file.
- The session is named `feature-filter--alice` — the `--alice` suffix is the
  concurrency-isolation convention: two agents working the same module keep
  separate session files, so their states don't clobber each other in git.
- `validate --graph` shows the dependency edge `todos -> storage` and confirms
  no cycles and no dangling references.

## Scenario it demonstrates

> Alice was building todo filtering in **Codex**, got pulled away mid-task.
> She switches to **Claude Code**. Instead of re-explaining, she runs
> `voka status` — Claude reads where Alice left off (`src/todos/filter.ts` is
> half-done, the router isn't wired, two open questions) and continues.
