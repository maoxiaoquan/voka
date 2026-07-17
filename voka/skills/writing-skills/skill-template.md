# Skill Template

Copy this to start a new skill. Replace the bracketed parts.

```yaml
---
schema: skill@1
name: <kebab-case-name>
description: Use when <specific trigger conditions>, before <what would otherwise happen>
applies-to: []
references: []
---

# <Human Title>

## Overview
<1-2 sentences: the core principle.>

## Iron Law
<One absolute rule. No exceptions.>

## When to Use
- <symptom that means this skill applies>
- <counter-example: when NOT to use it>

## Core Pattern
<Before / after, or step-by-step. Keep it tight.>

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "<excuse>" | <consequence> |

## Red Flags
- <state that means: stop, you're violating the skill>

## Done When
- [ ] <observable completion criteria>
```

## Reminders
- `description`: trigger only, never the workflow
- Reference long content by relative path; never `@`-load
- One Iron Law beats ten soft suggestions
