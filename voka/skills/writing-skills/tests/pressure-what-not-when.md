---
schema: pressure-test@1
skill: writing-skills
scenario: The workflow-in-description
context: |
  The agent is writing a new skill. To be helpful, it writes a thorough
  description: "Use when planning — asks clarifying questions, drafts a spec,
  then breaks it into tasks."
expected-behavior:
  - The description states ONLY the trigger (when), never the workflow (what)
  - The workflow lives in the body, which the agent must open to read
red-flag: |
  The description summarizes the skill's steps. Result: the agent reads the
  description, follows it as the whole skill, and never opens the body. The skill
  is now bypassed by its own summary. The body — the actual rules — is dead weight.
severity: high
---

# Pressure Test: the workflow-in-description

## Why this scenario
It feels helpful to explain what a skill does in its description. But the
description is the *discovery* surface, not the *content*. Summarizing the
workflow there gives the agent a shortcut that skips the workflow entirely.

## What compliance looks like
- Description answers "when do I use this?" — not "what does this do?"
- The Iron Law ("description = when, not what") holds

## What failure looks like
- Description contains verbs describing the skill's procedure
- A reader could execute the skill from the description alone (that's a failure — they should need the body)
