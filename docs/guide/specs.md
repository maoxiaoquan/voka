# Specs

A spec describes **what** a part of the system does and **why** — never how. It's the contract your team (human and AI) agrees on before code.

## Format

```markdown
---
schema: spec@1
id: user-auth
title: User Authentication
status: proposed          # proposed | accepted | deprecated
requires: [session-mgmt]  # other specs this depends on (DAG edges)
produces: [api-contract]  # artifact types this spec yields
applies-skills: [tdd]     # skills that apply here (cross-reference, checked)
tags: [auth]
owners: []
---

# User Authentication

## Purpose
Why this exists.

## Requirements
#### REQ-1 The system SHALL <observable behavior>
#### Scenario: <name>
- WHEN <condition>
- THEN <expectation>
```

## Rules

- **Requirements use `#### REQ-N`** — exactly four hashes. Three or a bullet and validation silently fails to recognize it.
- **Each requirement needs at least one scenario** with WHEN/THEN.
- **Use SHALL / MUST**, not "should" or "may".
- **No implementation details** — no languages, frameworks, APIs. Those belong in a plan, not a spec.

## Changes (deltas)

To propose a modification, create a change:

```bash
voka new change --id add-mfa --target-spec user-auth
```

A change uses delta sections — `## ADDED`, `## MODIFIED` (full updated content), `## REMOVED` (with Reason + Migration). This keeps the main spec clean while proposals are in flight.

## Validation

`voka validate` checks:
- Frontmatter is well-formed
- `#### REQ-N` heading level is correct
- `requires` and `applies-skills` reference existing artifacts (DAG)
- No cycles in the dependency graph

See [the dependency graph](../concepts/dag) for how cross-references are checked.
