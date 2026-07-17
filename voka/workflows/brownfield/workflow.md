---
schema: workflow@1
name: brownfield
description: Use when bringing an existing/legacy codebase under voka — before writing any new features, when the code already exists but specs don't.
steps:
  - id: discover
    uses-command: voka converge
    produces: [discovered-spec.md]
    handoffs: [review]
  - id: review
    uses-skill: socratic-clarification
    produces: [spec.md]
    handoffs: [decide]
  - id: decide
    produces: [decision]
    handoffs: [accept, converge-cleanup]
  - id: accept
    produces: [accepted-spec]
  - id: converge-cleanup
    uses-skill: tdd
    produces: [changes, code]
    handoffs: [review-cleanup]
  - id: review-cleanup
    uses-skill: code-review
    produces: [review-result]
done-when:
  - 'every module has an accepted spec (status: accepted)'
  - all discovered drift is either accepted or captured in changes
  - validate --graph passes
---

# Brownfield (Legacy Convergence)

## Overview
For projects where the code already exists but specs don't. The goal: reverse-generate specs from code, separate "code is correct" from "code needs to change", and migrate safely. This is the bridge from "we have a codebase" to "we have a spec-driven codebase."

This is the opposite direction of `spec-driven` (which goes spec → code). Here we go code → spec → decision → (maybe) code changes.

## Steps

### 1. discover — let the code describe itself
Run `voka converge <module-dir>`. It scans the code, lists files/languages/symbols, and produces a `status: discovered` spec. The spec body is a skeleton — it does NOT yet describe behavior.

Then an AI (Claude/Codex) reads the source files listed in the spec and fills the Requirements/Scenarios to describe **what the code currently does** (not what it should do). Mark surprises or apparent bugs as open questions.

### 2. review — separate "is" from "ought"
Use [[socratic-clarification]] to resolve: is each discovered behavior **intended** or **drift**? This is where a human (with the AI asking sharp questions) decides what the code *should* do.

### 3. decide — accept or converge
For each module:
- Code matches intent → change spec status to `accepted`. Done.
- Code drifts from intent → change status to `converging`, and open a change describing the migration.

### 4. converge-cleanup — migrate the drift (TDD)
For `converging` modules, write the change as delta specs, then use [[tdd]] to migrate the code to match. Small, reviewable steps.

### 5. review-cleanup
[[code-review]] the migration before flipping status to `accepted`.

## Why a separate workflow
`spec-driven` assumes you start clean. Applying it to a legacy codebase forces a painful choice: write perfect specs for code you don't fully understand, or freeze all features until you do. `brownfield` lets you describe the code as-is first, then converge incrementally — new features can proceed on already-accepted modules while others are still converging.

## Discipline
- One `converge` per module — don't scan the whole repo at once
- `discovered` specs are NOT contracts yet — don't build new features against them until they're `accepted`
- Each drift becomes a change with its own review — never batch a big-bang refactor

## When NOT to use
- Greenfield project → use `spec-driven`
- Adding a feature to an already-accepted module → use `spec-driven`
- Pure dependency bump / mechanical rename → just do it, no spec needed
