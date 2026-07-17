# Pressure Tests

A pressure test is a skill's behavior contract — the exact failure mode the skill defends against, written down and checked. This is TDD applied to skills themselves.

## The problem

Under pressure, agents (and humans) rationalize skipping the rules. "It's just one line, no test needed." A skill that says "always TDD" needs to defend against that specific excuse — or it's just a slogan.

## The format

A pressure test lives at `tests/pressure-<scenario>.md` inside a skill:

```markdown
---
schema: pressure-test@1
skill: tdd
scenario: The "just one line" shortcut
context: |
  The task feels too small to test...
expected-behavior:
  - The agent writes a test FIRST
  - The agent watches it fail before the change
red-flag: |
  The agent edits the line directly, runs green at the end, ships.
severity: high
---

# What compliance looks like
- A test exists that was red before, green after

# What failure looks like
- Code committed with no new test
```

## Three parts that matter

1. **scenario** — the specific pressure situation (not a vague "when testing")
2. **expected-behavior** — what compliance looks like, concretely
3. **red-flag** — what failure looks like, concretely

A skill with these is a tested contract. A skill without them is a wish.

## Validation

`viko validate` warns when a skill has no `tests/pressure-*.md`:

```
⚠ MISSING_PRESSURE_TEST  skill "my-skill" has no tests/ directory
```

It's a warning, not an error — pressure tests are encouraged, not mandatory. But every built-in viko skill ships one.

## From contract to eval

The format is structured (frontmatter, not prose) so a future eval harness can run them automatically: give an agent the scenario, check whether it exhibits the expected behavior or the red flag. That's RED-GREEN-REFACTOR for skills. For now they serve as precise documentation of intent.
