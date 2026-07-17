# viko

> Contracts, workflows, and skills for any AI coding agent.

📚 **Docs:** [viko docs](https://maoxiaoquan.github.io/viko/) · 📦 **Install:** `npx @viko/cli init` (once published)

**viko** gives every AI coding tool — Claude Code, Cursor, Codex, Windsurf, Gemini, and more — the same project specs, the same skills, and a shared development state, so an agent can pick up exactly where another one left off.

Write a spec once. Run `viko generate`. Every tool your team uses gets the same rules.

---

## Why

AI coding tools lose context between sessions and across tools. The spec lives in chat history; the progress lives nowhere; switching from Codex to Claude Code means re-explaining the whole project.

viko fixes this with three layers, all on disk as plain Markdown:

- **Specs** — what the system should do (the contract), with a dependency graph.
- **Skills** — when the agent should do something (TDD, debugging, code review).
- **Sessions** — where the current line of work is, so any agent can resume it.

Unlike writing specs in a single tool's format, viko artifacts are tool-agnostic. One `viko generate` fans them out to every tool's convention directory.

---

## Quick start

```bash
# In your project
viko init

# Write a spec
viko new spec --id user-auth --title "User Authentication"
# -> creates viko/specs/user-auth/spec.md  (edit it)

# Validate the whole project (DAG, dangling refs, cycles)
viko validate --graph

# Generate skills into every AI tool you use
viko generate --tools claude,cursor,codex
```

After `generate`, your `.claude/skills/`, `.cursor/skills/`, `.codex/skills/` each contain identical, validated skills.

<details>
<summary><b>Not published yet? Run from source</b></summary>

Until viko is on npm, run the built CLI directly:

```bash
git clone https://github.com/maoxiaoquan/viko && cd viko && pnpm install && pnpm build
# Then call it from anywhere:
node /absolute/path/to/viko/packages/cli/dist/index.js init
```

Or, for a `viko` command in your shell, link it:

```bash
cd viko && pnpm --filter @viko/cli link --global
viko init
```

</details>

## The handoff (the core idea)

When you switch tools — or close and reopen — the next agent reads one summary instead of every file:

```bash
viko status
```

```
# Project Handoff Summary
## Overview
- Specs: 3 | Sessions: 1 | Skills: 4 | Changes: 0
## Active Session: feature-auth--alice
- Target spec: user-auth
- In progress: REQ-2 OAuth flow
- Next steps: wire token refresh, add rate-limit tests
- ⚠️ Open questions: which grant types for mobile?
## Available Skills
- tdd — Use when about to write production code...
- systematic-debugging — Use when encountering any bug...
```

That's it. The new agent knows the architecture, what's done, what's next, and what's blocked — without you re-typing it.

---

## Commands

| Command | Does |
|---|---|
| `viko init` | Create the `viko/` scaffold |
| `viko new <spec\|session\|change\|skill>` | Scaffold an artifact |
| `viko validate [--graph] [--json]` | Validate all artifacts + DAG + cycle/dangling checks |
| `viko list [--kind]` | List artifacts |
| `viko graph [--format dot]` | Print the dependency graph |
| `viko status` | One-page handoff summary for the next agent |
| `viko generate [--tools all]` | Write skills into each tool's directory |
| `viko uninstall` | Reverse of `generate` (manifest-driven) |
| `viko hook install` | Auto-inject `viko status` on Claude Code session start |
| `viko import openspec <dir>` | Convert an OpenSpec project to viko |

Every command accepts `--json` for programmatic / agent use.

---

## Project layout

```
viko/
├── specs/<domain>/spec.md      # the contract (requirements + scenarios)
├── changes/<id>/change.md      # proposed deltas (ADDED / MODIFIED / REMOVED)
├── skills/<name>/skill.md      # when-to-use behavior packs
└── sessions/<branch>--<who>.md # resumable development state
```

All artifacts share one format: YAML frontmatter + structured Markdown. One global dependency graph links specs → skills → sessions, and `viko validate` checks the whole thing.

## Built-in skills

| Skill | Triggers |
|---|---|
| `tdd` | Before writing production code |
| `systematic-debugging` | On any bug / test failure / unexpected behavior |
| `code-review` | Before committing or merging a change |
| `socratic-clarification` | When a spec has ambiguity, before building on an assumption |
| `writing-skills` | When creating a new skill |

Each follows the same format: a `description` that says **when** (never what), an Iron Law, a rationalization table, and red flags.

Each built-in skill also ships **pressure tests** — scenarios (`tests/pressure-*.md`) describing the exact failure mode the skill defends against, what compliance looks like, and what failure looks like. `viko validate` warns when a skill has none. This is TDD applied to the skills themselves: the pressure test is the skill's behavior contract.

## Built-in workflow

| Workflow | Steps |
|---|---|
| `spec-driven` | specify → clarify → plan → tasks → implement → review |

`viko generate` turns each workflow step into a slash command in every tool (e.g. `.claude/commands/spec-driven-implement.md`), so an agent can walk the flow with `/spec-driven-implement`. Steps that reference a skill (like `implement` → `tdd`) tell the agent to invoke it.

## Repo layout (monorepo)

```
packages/
├── core/        loader, schemas, DAG, validator
├── adapters/    tool adapters (claude/cursor/codex/windsurf/gemini/crush)
├── generator/   generate / uninstall / hooks
└── cli/         the `viko` binary
viko/            viko's own specs & skills (dogfooded)
```

## Develop

```bash
pnpm install
pnpm build          # build all packages
pnpm test           # run tests
pnpm typecheck      # tsc --noEmit across packages
```

Requires Node ≥ 20.19 and pnpm 9.

## Status

Early. Standard layer, skill layer, adapters, generator, hooks all work end-to-end. The workflow layer (specify → plan → tasks → implement) and more skills are next.

## License

MIT
