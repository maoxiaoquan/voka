# Root-Cause Tracing

Read this when `systematic-debugging` phase 2 (LOCALIZE) stalls — when you know it's broken but not where.

## The Backward Trace
Start at the observed failure and walk backward one hop at a time. At each hop, ask: **"Is the value/state here correct?"**

1. **Symptom** — the wrong output / error / behavior. Write it down exactly.
2. **Immediate cause** — what line produced that symptom? What value was wrong?
3. **Source of that value** — where did it come from? A function return? A DB read? A default?
4. **Repeat** — keep asking "why is *that* value wrong?" until you reach a cause that is **external or intentional** (user input, a config, a real-world event, a deliberate design decision).

Stop when the answer to "why is this wrong?" is "because the world says so" or "because someone decided so." That's the root cause.

## Anti-Pattern: Forward Reasoning
Don't start from "what could cause a bug like this?" and list possibilities. That generates plausible-sounding guesses. You trace **backward from evidence**, not **forward from imagination**.

## The "Five Whys" Trap
Asking "why" repeatedly is fine, but each "why" must be backed by evidence (a log, a breakpoint), not speculation. Five speculative whys = one confident-sounding wrong answer.

## Bisection
If the failure is in a large flow and you can't localize:
- Cut the flow in half. Determine which half contains the bug.
- Repeat. ~log₂(steps) bisections find it.

git-bisect applies the same idea to commits: mark one known-good and one known-bad, let it binary-search the introducing commit.

## Done When
You can state: "The root cause is that `<concrete thing>` happened, which is [external | an intentional decision | itself a bug to trace further]."
