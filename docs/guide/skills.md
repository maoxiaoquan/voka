# Skills

A skill teaches an agent **when** to do something. Skills are discovered by their `description`, not their filename.

## Format

```markdown
---
schema: skill@1
name: tdd
description: Use when about to write production code — before the first line.
applies-to: []
references: [procedure.md]   # progressive disclosure; relative paths
---

# TDD

## Iron Law
Write the failing test first. No exceptions.

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "Just one line, no test" | Bug ships |

## Red Flags
- You wrote impl before test → stop, delete, restart
```

## The description rule

The `description` says **when**, never **what**. If it summarizes the workflow, the agent follows the description and skips the body — the skill becomes useless.

```yaml
# WRONG
description: Use when planning — asks questions, drafts spec, breaks into tasks
# RIGHT
description: Use when starting a new feature, before writing any code or spec
```

## Progressive disclosure

Keep `skill.md` short. Put long examples and scripts in separate files and reference them by relative path. The agent reads them only when needed. **Never use `@path` auto-loading** — it force-loads files into context for every session.

## Pressure tests

Every skill should ship `tests/pressure-<scenario>.md` — the exact failure mode it defends against, what compliance looks like, what failure looks like. `voka validate` warns when one is missing. See [Pressure Tests](../concepts/pressure-tests).

## Built-in skills

voka ships: `tdd`, `systematic-debugging`, `code-review`, `socratic-clarification`, `writing-skills`. Each follows this format and has a pressure test.

## Adding your own

```bash
voka new skill --id my-skill
```

Follow the `writing-skills` skill's guidance (it's self-describing). Then `voka validate` must pass with no warnings.
