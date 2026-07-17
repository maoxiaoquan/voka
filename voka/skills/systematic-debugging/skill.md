---
schema: skill@1
name: systematic-debugging
description: Use when encountering any bug, test failure, error, or unexpected behavior — before proposing or applying a fix.
applies-to: []
references:
  - root-cause-tracing.md
---

# Systematic Debugging

## Overview
Bugs are not solved by guessing. They are solved by forming a hypothesis, proving it with evidence, and only then changing code. The first explanation that "feels right" is usually wrong.

## Iron Law
```
NO CODE CHANGES UNTIL YOU HAVE A REPRODUCIBLE FAILURE AND A PROVEN ROOT CAUSE
```

Patching a symptom you don't understand produces a second bug.

## The Four Phases
1. **REPRODUCE** — Make the failure happen on demand. A bug you can't reproduce is a bug you can't fix. Write it as a failing test if possible.
2. **LOCALIZE** — Narrow where the failure originates. Bisect. Add logging. Never stare at code hoping to see it.
3. **HYPOTHESIZE** — State one concrete cause: "X is null because Y didn't run." Write it down.
4. **PROVE** — Confirm the hypothesis with evidence (a log line, a debugger, a targeted experiment). Only then change code.

Then the fix is usually obvious and small.

## When NOT to Use
- The error message already names the exact missing dependency / typo — just fix it
- A flaky test you've already root-caused to test-order pollution

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "I bet it's X, let me just try it" | A guess that works hides the real cause |
| "It was working before" | Something changed; find what |
| "Let me add a try/catch so it doesn't crash" | You've silenced the symptom, not fixed the bug |
| "I'll fix it and see" | Changing code to learn is debugging backwards |

## Red Flags — stop if you catch yourself:
- Editing code without a reproducing failure in hand
- Changing more than one thing between test runs
- "Trying something" instead of testing a hypothesis
- Catching an exception to make it go away
- Moving on after "it works now" without knowing why it broke

## Done When
- [ ] You can reproduce the failure on demand
- [ ] You have a one-sentence proven root cause
- [ ] The fix is minimal and you can explain why it works
- [ ] A regression test locks the fix in

See `root-cause-tracing.md` for the backward-tracing technique.
