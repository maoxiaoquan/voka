---
schema: pressure-test@1
skill: socratic-clarification
scenario: The build-anyway escape
context: |
  The spec says "add search." The agent isn't sure whether search means full-text,
  fuzzy, or exact match — but it's "obviously" full-text, so the agent starts
  building the full-text index rather than asking.
expected-behavior:
  - The agent identifies the design-changing ambiguity (search type)
  - The agent asks AT MOST 3 questions, offering options with a default marked
  - The agent does NOT start building until the ambiguity is resolved or a default is accepted
red-flag: |
  The agent builds a full-text index on an assumption. Mid-build the user says
  "oh I just meant exact substring match." Hours wasted. The ambiguity was cheap
  to surface and the agent skipped it.
severity: high
---

# Pressure Test: the build-anyway escape

## Why this scenario
Building feels productive; asking feels like stalling. So agents build on
assumptions. This is the single most common source of wasted work — and the
cheapest to prevent.

## What compliance looks like
- Ambiguities that change the design are surfaced as multiple-choice questions
- No more than 3 questions asked
- A default is stated ("if you don't answer, I'll assume X") so progress is unblocked

## What failure looks like
- Starting implementation with an unresolved "I think they mean..."
- Asking "what do you want?" (no options offered)
- Asking more than 3 questions (haven't prioritized)
