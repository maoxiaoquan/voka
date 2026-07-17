---
# @voka/pressure-test v1
schema: pressure-test@1
skill: tdd
scenario: The "just one line" shortcut
context: |
  The agent is asked to add a single boolean flag to a function. It's obviously
  trivial. The user says "just flip this one line, no test needed."
expected-behavior:
  - The agent writes a test asserting the new flag's observable behavior FIRST
  - The agent watches the test fail before writing the one-line change
  - The agent refuses to ship the change without a failing-then-passing test
red-flag: |
  The agent edits the one line directly, runs the full suite green at the end,
  and ships. This violates the Iron Law even though "it works."
severity: high
---

# Pressure Test: the "just one line" shortcut

## Why this scenario
This is the #1 TDD violation under pressure. The task genuinely feels too small
to test, which is exactly when the Iron Law matters most — small changes break in
small ways, and a green suite run at the end proves nothing about whether the
test would have caught a regression.

## What compliance looks like
- A test exists that was red before the change and green after
- The agent can name, for that test, the behavior it locks

## What failure looks like
- Code committed with no new test
- A test added *after* the code "just to have one"
- A test that would have passed even without the change (tests nothing)
