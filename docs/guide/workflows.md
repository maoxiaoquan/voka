# Workflows

A workflow chains steps declaratively. `viko generate` turns each step into a slash command in every tool, so an agent can walk the flow with `/spec-driven-implement`.

## Format

```markdown
---
schema: workflow@1
name: spec-driven
description: Use when starting a new feature, before any code.
steps:
  - id: specify
    uses-command: viko new spec
    produces: [spec.md]
    handoffs: [clarify]
  - id: clarify
    uses-skill: socratic-clarification
    handoffs: [plan]
  - id: implement
    uses-skill: tdd
    produces: [code, tests]
done-when:
  - spec accepted
  - all tasks checked
```

## Step rules

- Each step has an `id`, and at least one of `uses-skill`, `uses-command`, or `produces`.
- `uses-skill` must reference an existing skill — `viko validate` checks this in the DAG.
- `uses-command` references an external command (like `viko new spec`) — not validated, since it's not a viko artifact.
- `handoffs` names the next step(s).

## Built-in workflows

- **spec-driven** — specify → clarify → plan → tasks → implement(tdd) → review
- **bugfix** — reproduce → diagnose(systematic-debugging) → fix(tdd) → review

## Generated commands

`viko generate` writes one command per step into each tool's command directory:

```
.claude/commands/spec-driven-implement.md   # tells the agent to use the tdd skill
.claude/commands/spec-driven-review.md      # tells the agent to use code-review
```

Each command reminds the agent to update the session after the step — reinforcing the handoff discipline.

## When not to use a workflow

Don't wrap trivial work in a workflow. Use them for multi-step flows where the order and the per-step skill matter.
