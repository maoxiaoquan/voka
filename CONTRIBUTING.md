# Contributing to viko

Thanks for considering a contribution! viko is small and modular on purpose — most additions are one file.

## Quick ways to contribute

- **Add a tool adapter** — if your AI tool isn't supported, it's usually 5 lines (see below).
- **Add a skill** — `viko new skill --id <name>`, follow the format, add a pressure test.
- **Add a workflow** — declare steps; `viko generate` turns them into slash commands.
- **Report a bug / suggest a feature** — open an issue.

## Setup

```bash
pnpm install
pnpm build      # build all packages
pnpm test       # 12 tests
pnpm typecheck  # tsc --noEmit across packages
```

Requires Node ≥ 20.19, pnpm 9.

## Adding a tool adapter (the common case)

Most tools (Cursor, Windsurf, Codex, Crush, Gemini) are Claude-like: they read `SKILL.md` from a different root directory. To support one, add a line to `packages/adapters/src/registry.ts`:

```ts
const yourTool = derivedFrom(claudeAdapter, {
  id: 'your-tool',
  label: 'Your Tool',
  rootDir: '.your-tool',
});
```

No new file needed. If your tool uses a different syntax (TOML frontmatter, JSON), you'll need a real adapter — see `packages/adapters/src/tools/claude.ts` as a template.

Add the tool id to the dry-run test to confirm skills generate correctly into its directory.

## Adding a skill

1. `viko new skill --id <name>`
2. Edit `viko/skills/<name>/skill.md`:
   - `description` states **when** (never what) — see the `writing-skills` skill
   - Add an Iron Law, a rationalization table, red flags
3. Add `tests/pressure-<scenario>.md` — the failure mode this skill defends against
4. `viko validate` must pass with no warnings

## Adding a workflow

1. Create `viko/workflows/<name>/workflow.md`
2. Declare `steps` (each with `uses-skill` / `uses-command` / `produces` and `handoffs`)
3. Any `uses-skill` must reference an existing skill — `viko validate` checks this in the DAG

## Before you open a PR

- [ ] `pnpm test` passes
- [ ] `pnpm typecheck` passes
- [ ] `pnpm build` succeeds for all packages
- [ ] If you touched specs/skills: `viko validate --graph` is clean (no errors, minimal warnings)

## Style

- TypeScript ESM, strict mode
- Biome for format/lint (`pnpm lint`)
- Keep skills under ~300 lines; move long content into referenced files (progressive disclosure)

## License

By contributing you agree your contributions are licensed under the project's MIT license.
