---
schema: skill@1
name: socratic-clarification
description: Use when a spec or request contains ambiguity, vague terms, or unspoken assumptions — before committing to a plan or code, when one wrong assumption could waste hours.
applies-to: []
references: []
---

# Socratic Clarification

## Overview
Ambiguity is cheap to fix now and expensive to fix later. A two-minute question beats two hours of code built on a wrong assumption. This skill extracts the few questions whose answers actually change the design.

## Iron Law
```
ASK BEFORE YOU BUILD — BUT NEVER MORE THAN THREE QUESTIONS
```
Asking ten questions is a way of avoiding thinking. Pick the three whose answers change what you'd build.

## When to Use
- A spec has `[NEEDS CLARIFICATION]` markers
- A request uses words like "simple," "just," "basically," "like X but better"
- Two reasonable interpretations lead to very different implementations
- You're about to pick a framework, scope, or data model on an assumption

## When NOT to Use
- The spec is already concrete and observable
- The decision is reversible and low-cost (just make the call)
- You've already asked and got an answer

## Core Pattern
1. **List the ambiguities** you can find, silently.
2. **Score each**: does its answer change the design? Keep only the ones that do.
3. **Take the top 3.** Write each as a multiple-choice question with your best guess marked.
4. **State your default**: "If you don't answer, I'll assume X." This lets the other party stay silent and still move forward.

A good clarification question offers options, not a blank.

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "I'll just assume the obvious thing" | The obvious thing to you isn't obvious to them |
| "I'll figure it out as I code" | Figuring out mid-code means rewriting mid-code |
| "They'll think I didn't read the spec" | Asking specific questions proves you read it |
| "It's faster to just build it" | Building the wrong thing is never faster |

## Red Flags — stop if you catch yourself:
- Starting implementation with an unresolved "I think they mean..."
- Asking "what do you want?" (too open — offer options)
- Asking more than three questions (you haven't prioritized)
- Marking something `[NEEDS CLARIFICATION]` and then building past it anyway

## Done When
- [ ] Every design-changing ambiguity has a stated answer (or an explicit default)
- [ ] No more than 3 questions were asked
- [ ] The spec has zero unresolved `[NEEDS CLARIFICATION]` markers
- [ ] `viko validate` passes
