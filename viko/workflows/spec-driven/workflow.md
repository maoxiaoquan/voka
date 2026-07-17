---
schema: workflow@1
name: spec-driven
description: Use when starting a new feature, significant change, or any work that needs more than a one-shot edit — before writing any code.
steps:
  - id: specify
    uses-command: viko new spec
    produces: [spec.md]
    handoffs: [clarify]
  - id: clarify
    uses-skill: socratic-clarification
    produces: [spec.md]
    handoffs: [plan]
  - id: plan
    produces: [plan.md, research.md, data-model.md]
    handoffs: [tasks]
  - id: tasks
    produces: [tasks.md]
    handoffs: [implement]
  - id: implement
    uses-skill: tdd
    produces: [code, tests]
    handoffs: [review]
  - id: review
    uses-skill: code-review
    produces: []
done-when:
  - 'spec is accepted (status: accepted)'
  - all tasks in tasks.md are checked
  - validate --graph passes with no errors
  - code-review layer 1-4 clean
---

# Spec-Driven Development

## Overview
Go from a fuzzy idea to merged code in a way that survives context switches. Each step produces a durable artifact on disk, so any agent can resume from wherever the last one stopped — that's what the session layer is for.

## Steps

### 1. specify — what & why, never how
Write the spec (`viko new spec`). State requirements as observable behavior with scenarios. **No implementation details** — no languages, frameworks, or APIs. A spec that names a library has drifted.

### 2. clarify — kill ambiguity early
Resolve every `[NEEDS CLARIFICATION]` in the spec. Ask at most 3 questions. Better to spend a minute now than an hour of code built on a wrong assumption.

### 3. plan — how, concretely
Produce `plan.md` (technical approach), `research.md` (unknowns investigated), `data-model.md` (entities). This is where framework/API decisions live — kept out of the spec on purpose.

### 4. tasks — decompose, with dependencies
Break the plan into tasks in `tasks.md`. Mark parallel-safe tasks `[P]` and group by user story. Order respects dependencies.

### 5. implement — TDD, one task at a time
Execute only unchecked tasks. See [[tdd]]. After each task, check it off so the session state is resumable.

### 6. review — before declaring done
See [[code-review]]. A change is not done until reviewed as if someone else wrote it.

## Handoff discipline
After **every** step, update the session file (`viko new session` if none): current task, next step, open questions. This is what makes the work resumable across tools and sessions. Skipping it breaks the entire premise.

## When NOT to use this workflow
- One-line fixes / typos — just fix it
- Pure exploration with no commitment — use brainstorming instead
- Anything where the spec would be longer than the code
