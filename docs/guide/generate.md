# Generate to Tools

`viko generate` writes your skills and workflows into each AI tool's convention directory. This is what makes viko tool-agnostic: write once, run everywhere.

## Basic usage

```bash
# Generate into specific tools
viko generate --tools claude,cursor,codex

# Generate into every supported tool
viko generate --tools all

# Preview without writing
viko generate --tools claude --dry-run
```

## What it writes

For each skill, into each tool:

```
.claude/skills/tdd/SKILL.md              # the skill (frontmatter + body)
.claude/skills/tdd/procedure.md          # progressive-disclosure files copied too
.claude/commands/spec-driven-implement.md # one per workflow step
```

## Supported tools

Claude Code, Cursor, Windsurf, Codex, Crush, Gemini CLI — and adding more is usually one line (see [Adding a Tool](../reference/add-tool)).

## Cross-tool consistency

The same skill generates identical content into every tool — only the root directory differs. `.claude/skills/tdd/SKILL.md` and `.cursor/skills/tdd/SKILL.md` are byte-identical. Your team gets the same rules regardless of tool.

::: tip Frontmatter is cleaned
The generated `SKILL.md` keeps only `name` and `description`. viko's internal fields (`schema`, `applies-to`, `references`) are stripped — tools don't need them.
:::

## The manifest

`viko generate` writes `viko/.manifest.json` recording every file it created. This powers two things:

- **Idempotent updates** — re-running `generate` refreshes files cleanly
- **Clean uninstall** — `viko uninstall` removes exactly what was generated, including now-empty directories

## Hooks (Claude Code)

For Claude Code, you can also auto-inject the handoff on every session start:

```bash
viko hook install --bin /path/to/viko
```

This adds a `SessionStart` hook that runs `viko status` and feeds the output into the agent's context. New sessions start already knowing the project. Reverse it with `viko hook uninstall`.
