---
schema: skill@1
name: tdd
description: Use when about to write new production code, fix a bug, or refactor logic with observable behavior — before writing the first line of implementation.
applies-to: []
references: []
---

# Test-Driven Development

## Overview
Write the test first. Watch it fail for the right reason. Write the minimal code to pass. Refactor.

The core principle: **if you didn't watch the test fail, you don't know whether it tests the right thing.**

## Iron Law
```
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

Wrote code before the test? Delete it. Start over.
- Don't keep it "as reference"
- Don't "adapt" it while writing tests
- Don't look at it while writing the test
- Delete means delete.

**Violating the letter of the rule is violating the spirit of the rule.**

## When to Use
- Adding any new function, endpoint, or component with observable behavior
- Fixing a bug (write a test that reproduces the bug first)
- Refactoring logic where behavior could silently change

## When NOT to Use
- Pure formatting / whitespace / rename where behavior is provably unchanged
- Throwaway prototypes you will discard
- Config or data-only changes with no logic

## The Cycle (RED → GREEN → REFACTOR)
1. **RED** — Write one test. Run it. Confirm it fails **and** fails for the reason you expect (not a syntax error or import typo).
2. **GREEN** — Write the minimum code to make it pass. Not the "right" code — the smallest code.
3. **REFACTOR** — Improve structure with tests still green. One change at a time.

Repeat. One test at a time. Never batch.

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "It's just one line, no test needed" | The one line is where the bug lives |
| "I'll add tests after it works" | You won't. And "works" is unproven. |
| "The existing test covers this" | Then run it and watch it fail without your change |
| "This is too simple to break" | Simple things break in simple ways |
| "Writing the test takes longer" | Debugging takes longer than that |

## Red Flags — stop if you catch yourself:
- Writing implementation before any test exists
- Running tests only at the end, "to verify"
- A test that passes before you wrote the code (it tests nothing)
- A test that fails with a stack trace instead of an assertion (you're testing the wrong thing)
- Changing the test to make it pass instead of changing the code

## Done When
- [ ] Every new behavior has a test that was red before green
- [ ] You can name, for each test, the behavior it locks
- [ ] `voka validate` passes
