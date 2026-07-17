# Introduction

**voka** gives every AI coding tool — Claude Code, Cursor, Codex, Windsurf, Gemini, and others — the same project specs, the same skills, and a shared development state, so an agent can pick up exactly where another one left off.

## The problem it solves

AI coding tools lose context. The spec lives in chat history. The progress lives nowhere. Switching from Codex to Claude Code means re-explaining the whole project. A spec written for one tool's format doesn't work in another.

voka fixes this by putting three things on disk as plain Markdown:

- **Specs** — what the system should do (the contract), with a dependency graph
- **Skills** — when the agent should do something (TDD, debugging, code review)
- **Sessions** — where the current line of work is, so any agent can resume it

And unlike writing skills in a single tool's format, voka artifacts are tool-agnostic. One `voka generate` writes them into every tool's convention directory.

## What makes voka different

| | OpenSpec | Spec-Kit | Superpowers | **voka** |
|---|---|---|---|---|
| Spec standard | ✅ | — | — | ✅ |
| Skill packs | — | — | ✅ | ✅ |
| Workflow layer | — | ✅ | — | ✅ |
| Cross-tool resume | — | — | — | ✅ |
| Global DAG validation | — | — | — | ✅ |
| Pressure-tested skills | — | — | manual | ✅ |

voka is the only one with all four layers, linked by a single dependency graph that `voka validate` checks end to end.

## Requirements

- Node.js ≥ 20.19
- pnpm 9 (for contributing to voka itself)

::: tip Not ready to install?
Read [The Handoff](./handoff) to see the core idea in action, or browse [Concepts](../concepts/layers) for the architecture.
:::
