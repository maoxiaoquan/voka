# Generate to Tools

`voka generate` writes your skills and workflows into each AI tool's convention directory. This is what makes voka tool-agnostic: write once, run everywhere.

## Basic usage

```bash
# Generate into specific tools
voka generate --tools claude,cursor,codex

# Generate into every supported tool
voka generate --tools all

# Preview without writing
voka generate --tools claude --dry-run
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
The generated `SKILL.md` keeps only `name` and `description`. voka's internal fields (`schema`, `applies-to`, `references`) are stripped — tools don't need them.
:::

## The manifest

`voka generate` writes `voka/.manifest.json` recording every file it created. This powers two things:

- **Idempotent updates** — re-running `generate` refreshes files cleanly
- **Clean uninstall** — `voka uninstall` removes exactly what was generated, including now-empty directories

## Hooks (Claude Code)

For Claude Code, you can also auto-inject the handoff on every session start:

```bash
voka hook install --bin /path/to/voka
```

This adds a `SessionStart` hook that runs `voka status` and feeds the output into the agent's context. New sessions start already knowing the project. Reverse it with `voka hook uninstall`.
