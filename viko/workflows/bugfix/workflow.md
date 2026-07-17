---
schema: workflow@1
name: bugfix
description: Use when fixing a bug, test failure, or unexpected behavior — before changing any code, when the cause is not yet proven.
steps:
  - id: reproduce
    produces: [reproducing-test]
    handoffs: [diagnose]
  - id: diagnose
    uses-skill: systematic-debugging
    produces: [root-cause-note]
    handoffs: [fix]
  - id: fix
    uses-skill: tdd
    produces: [code, regression-test]
    handoffs: [review]
  - id: review
    uses-skill: code-review
    produces: []
done-when:
  - the failure is reproducible on demand (before the fix)
  - a one-sentence proven root cause is written down
  - a regression test exists that would fail without the fix
  - validate --graph passes
---

# Bugfix

## Overview
A bug is not fixed by guessing. This workflow enforces the order: reproduce → prove the cause → fix with a regression test → review. Skipping the first two produces a second bug.

## Steps

### 1. reproduce — make it fail on demand
Turn the report into a failing test or a concrete reproduction. A bug you can't reproduce is a bug you can't fix. No code changes yet.

### 2. diagnose — prove the root cause
See [[systematic-debugging]]. Trace backward from the symptom to a proven cause. State it in one sentence with evidence. Only then may you touch code.

### 3. fix — minimal change + regression test
See [[tdd]]. Write the regression test first (it should fail against the current code), then make the minimal change to pass it. The test must fail without the fix, or it tests nothing.

### 4. review — confirm the fix is sound
See [[code-review]]. Especially: did the fix address the proven cause (not a symptom)? Did it introduce a new path that needs its own test?

## Why this is separate from spec-driven
Bugs usually don't need a new spec — the behavior already should have been correct. This workflow is lighter: reproduce, prove, fix, review. If the bug reveals a missing requirement, escalate to `spec-driven` and write a change.

## When NOT to use this workflow
- The "bug" is actually a missing feature → use spec-driven
- A flaky test you've already root-caused → just fix it
- The error message already names the exact problem (typo, missing dep) → just fix it

## Handoff discipline
After reproduce and diagnose, update the session with the proven root cause — so a context switch doesn't lose the diagnosis. The most common bugfix failure is re-guessing the cause after someone else picks up the ticket.
