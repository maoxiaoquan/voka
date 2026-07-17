---
schema: skill@1
name: code-review
description: Use when code has been written and not yet committed or merged — whether you are reviewing your own change or another agent's, before declaring it done.
applies-to: []
references:
  - review-checklist.md
---

# Code Review

## Overview
Review is a separate pass from writing. The author is blind to their own bugs because they wrote what they *meant*, not what they *typed*. A review reads what is actually there.

This skill covers both directions: **reviewing** (finding problems) and **receiving** (responding to findings without ego).

## Iron Law
```
NO CHANGE IS DONE UNTIL IT HAS BEEN REVIEWED AS IF SOMEONE ELSE WROTE IT
```

Reviewing your own change means re-reading it pretending you've never seen it.

## Reviewing — the pass order
Read the diff in this order. Each layer catches different bugs; don't skip ahead.

1. **Intent** — Does the change do what its spec/task says? (A perfectly implemented wrong thing is the worst outcome.)
2. **Correctness** — Trace each branch. What if the input is empty / null / huge / concurrent?
3. **Edge cases & errors** — What fails? What's unhandled? What's silently swallowed?
4. **Security & data** — Trust boundaries, injection, secrets, authz.
5. **Readability & smell** — Duplication, dead code, misleading names. (Last, because it's lowest-stakes.)

## Receiving — how to take review
- A comment is a question about your code, not about you.
- "Works on my machine" is not a defense. Reproduce the reviewer's concern.
- If you disagree, prove it (a test, a citation) — don't just assert.
- Every "fix" in response is itself a change that can introduce bugs. Re-review.

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "I just wrote it, I know it's right" | Authors miss their own bugs ~30% of the time |
| "The tests pass" | Tests prove what you thought to test, not what you didn't |
| "It's a small change" | Small changes bypass careful reading — exactly the risk |
| "That's an edge case" | Edge cases are where production breaks |
| "Reviewer is being picky" | Picky now beats an incident later |

## Red Flags — stop if you catch yourself:
- Approving because "it looks fine" without tracing a branch
- Reviewing only style (the easy, low-value layer)
- Defending against a finding instead of investigating it
- Merging your own unreviewed change because "it's urgent"
- Treating green CI as proof of correctness

## Done When
- [ ] Each review layer above has been consciously checked
- [ ] Every finding is either fixed, disproven with evidence, or documented as accepted risk
- [ ] Response changes were themselves re-reviewed

See `review-checklist.md` for a copy-paste checklist per review pass.
