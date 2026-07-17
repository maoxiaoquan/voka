# voka

> Contracts, workflows, and skills for any AI coding agent.

📚 **Docs:** [voka docs](https://maoxiaoquan.github.io/voka/) · 📦 **Install:** `npx @voka/cli init` (once published)

**voka** gives every AI coding tool — Claude Code, Cursor, Codex, Windsurf, Gemini, and more — the same project specs, the same skills, and a shared development state, so an agent can pick up exactly where another one left off.

Write a spec once. Run `voka generate`. Every tool your team uses gets the same rules.

---

## Why

AI coding tools lose context between sessions and across tools. The spec lives in chat history; the progress lives nowhere; switching from Codex to Claude Code means re-explaining the whole project.

voka fixes this with three layers, all on disk as plain Markdown:

- **Specs** — what the system should do (the contract), with a dependency graph.
- **Skills** — when the agent should do something (TDD, debugging, code review).
- **Sessions** — where the current line of work is, so any agent can resume it.

Unlike writing specs in a single tool's format, voka artifacts are tool-agnostic. One `voka generate` fans them out to every tool's convention directory.

---

## Quick start

```bash
# In your project
voka init

# Write a spec
voka new spec --id user-auth --title "User Authentication"
# -> creates voka/specs/user-auth/spec.md  (edit it)

# Validate the whole project (DAG, dangling refs, cycles)
voka validate --graph

# Generate skills into every AI tool you use
voka generate --tools claude,cursor,codex
```

After `generate`, your `.claude/skills/`, `.cursor/skills/`, `.codex/skills/` each contain identical, validated skills.

<details>
<summary><b>Not published yet? Run from source</b></summary>

Until voka is on npm, run the built CLI directly:

```bash
git clone https://github.com/maoxiaoquan/voka && cd voka && pnpm install && pnpm build
# Then call it from anywhere:
node /absolute/path/to/voka/packages/cli/dist/index.js init
```

Or, for a `voka` command in your shell, link it:

```bash
cd voka && pnpm --filter @voka/cli link --global
voka init
```

</details>

## The handoff (the core idea)

When you switch tools — or close and reopen — the next agent reads one summary instead of every file:

```bash
voka status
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
| `voka init` | Create the `voka/` scaffold |
| `voka new <spec\|session\|change\|skill>` | Scaffold an artifact |
| `voka validate [--graph] [--json]` | Validate all artifacts + DAG + cycle/dangling checks |
| `voka list [--kind]` | List artifacts |
| `voka graph [--format dot]` | Print the dependency graph |
| `voka status` | One-page handoff summary for the next agent |
| `voka generate [--tools all]` | Write skills into each tool's directory |
| `voka uninstall` | Reverse of `generate` (manifest-driven) |
| `voka hook install` | Auto-inject `voka status` on Claude Code session start |
| `voka import openspec <dir>` | Convert an OpenSpec project to voka |

Every command accepts `--json` for programmatic / agent use.

---

## Project layout

```
voka/
├── specs/<domain>/spec.md      # the contract (requirements + scenarios)
├── changes/<id>/change.md      # proposed deltas (ADDED / MODIFIED / REMOVED)
├── skills/<name>/skill.md      # when-to-use behavior packs
└── sessions/<branch>--<who>.md # resumable development state
```

All artifacts share one format: YAML frontmatter + structured Markdown. One global dependency graph links specs → skills → sessions, and `voka validate` checks the whole thing.

## Built-in skills

| Skill | Triggers |
|---|---|
| `tdd` | Before writing production code |
| `systematic-debugging` | On any bug / test failure / unexpected behavior |
| `code-review` | Before committing or merging a change |
| `socratic-clarification` | When a spec has ambiguity, before building on an assumption |
| `writing-skills` | When creating a new skill |

Each follows the same format: a `description` that says **when** (never what), an Iron Law, a rationalization table, and red flags.

Each built-in skill also ships **pressure tests** — scenarios (`tests/pressure-*.md`) describing the exact failure mode the skill defends against, what compliance looks like, and what failure looks like. `voka validate` warns when a skill has none. This is TDD applied to the skills themselves: the pressure test is the skill's behavior contract.

## Built-in workflows

| Workflow | Steps | For |
|---|---|---|
| `spec-driven` | specify → clarify → plan → tasks → implement → review | new features, greenfield |
| `bugfix` | reproduce → diagnose → fix → review | fixing bugs |
| `brownfield` | discover → review → decide → accept/converge-cleanup | existing/legacy codebases |

`voka generate` turns each workflow step into a slash command in every tool (e.g. `.claude/commands/spec-driven-implement.md`), so an agent can walk the flow with `/spec-driven-implement`. Steps that reference a skill (like `implement` → `tdd`) tell the agent to invoke it.

### Bringing an existing project under voka

For legacy codebases, use `voka converge` (part of the `brownfield` workflow):

```bash
voka converge src/auth --id auth
# scans the code, emits voka/specs/auth/spec.md with status: discovered
```

The discovered spec lists the module's files, languages, and detected symbols, then an AI (Claude/Codex) reads the source to fill in the Requirements describing what the code *currently* does. You then decide per module: code is correct → `accepted`, or code drifts → `converging` + open a change. This is how voka adopts existing projects without forcing a from-scratch rewrite.

## Repo layout (monorepo)

```
packages/
├── core/        loader, schemas, DAG, validator
├── adapters/    tool adapters (claude/cursor/codex/windsurf/gemini/crush)
├── generator/   generate / uninstall / hooks
└── cli/         the `voka` binary
voka/            voka's own specs & skills (dogfooded)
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
