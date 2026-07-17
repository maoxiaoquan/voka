# Quick Start

Get voka running in your project in two minutes.

## 1. Run init

```bash
# In your project root
node /path/to/voka/packages/cli/dist/index.js init
```

This creates a `voka/` scaffold:

```
voka/
├── specs/project-overview/spec.md   # a seed spec to replace
├── sessions/main--setup.md          # a seed session
└── changes/
```

## 2. Write a real spec

```bash
voka new spec --id user-auth --title "User Authentication"
```

Edit `voka/specs/user-auth/spec.md`. State requirements as observable behavior:

```markdown
## Requirements
#### REQ-1 The system SHALL log in users with email + password
#### Scenario: successful login
- WHEN a user submits valid credentials
- THEN a session is created and a 200 is returned
```

::: warning
Specs describe **what** and **why**, never **how**. No languages, frameworks, or APIs. A spec that names a library has drifted — that belongs in a plan.
:::

## 3. Validate

```bash
voka validate --graph
```

This checks every artifact, builds the global dependency graph, and catches dangling references and cycles.

```
  3 artifacts (1 session, 1 spec, 1 workflow)
  ✓ all artifacts valid

  DAG:
    3 nodes, 2 edges
    no cycles
```

## 4. Generate into your AI tools

```bash
# Generate built-in skills + workflows into the tools your team uses
voka generate --tools claude,cursor,codex
```

Now `.claude/skills/`, `.cursor/skills/`, `.codex/skills/` each contain identical, validated skills — and `.claude/commands/` has your workflow steps.

## 5. See what an agent sees

```bash
voka status
```

This prints the one-page handoff the next agent reads. [See The Handoff →](./handoff)

## That's it

You now have:
- A spec your whole team (human + AI) agrees on
- Skills that fire at the right time in every tool
- A session tracking where you are
- A dependency graph that catches broken references

Next, read about [Specs](./specs), [Skills](./skills), or [Generating to tools](./generate).
