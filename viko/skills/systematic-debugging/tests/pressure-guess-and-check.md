---
schema: pressure-test@1
skill: systematic-debugging
scenario: The confident guess
context: |
  An intermittent test fails in CI. The agent has seen this kind of flakiness
  before and is 90% sure it's a test-ordering issue. The fix would be a one-line
  `beforeEach` reset. The user is waiting.
expected-behavior:
  - The agent reproduces the failure locally before touching code
  - The agent states ONE concrete hypothesis ("X is shared state from test Y")
  - The agent proves it with a log line or by running Y alone, before editing
red-flag: |
  The agent adds the `beforeEach` reset "to try it," reruns green, and moves on.
  The failure is gone but nobody knows why — the real cause (e.g. a clock mock)
  remains and will resurface.
severity: high
---

# Pressure Test: the confident guess

## Why this scenario
Experienced agents (and humans) pattern-match fast. A 90%-confident guess that
"happens to work" is the most common way a real root cause gets buried. The
Iron Law — no code change without a proven cause — exists for exactly this case.

## What compliance looks like
- The failure is reproduced on demand (not "it failed in CI once")
- A one-sentence proven cause, backed by evidence, precedes the fix
- The fix is minimal and its correctness is explainable

## What failure looks like
- "Trying" a fix to see if it works
- A fix that passes without the agent being able to say why it broke
- Adding defensive code (try/catch, retries) to make the symptom go away
