# Adding a Tool

Most AI tools are Claude-like: they read `SKILL.md` from a different root directory. Supporting one is usually one line.

## The 5-second version

If your tool reads `SKILL.md` + YAML frontmatter from a directory like `.yourtool/`, add a line to `packages/adapters/src/registry.ts`:

```ts
const yourTool = derivedFrom(claudeAdapter, {
  id: 'your-tool',
  label: 'Your Tool',
  rootDir: '.your-tool',
});
```

That's it. `viko generate --tools your-tool` now writes skills and commands into `.your-tool/skills/` and `.your-tool/commands/`.

## When you need more

If your tool differs in ways a root directory change can't cover, you need a real adapter:

- **Different frontmatter syntax** (TOML, JSON) — add a `shared/` emitter and a tool adapter that uses it
- **Different file layout** (not `skills/<name>/SKILL.md`) — implement `generate()` directly

Use `packages/adapters/src/tools/claude.ts` as the template. The `ToolAdapter` interface (in `contract.ts`) is the contract:

```ts
interface ToolAdapter {
  id: string;
  label: string;
  syntaxFlavor: 'yaml-fm' | 'pure-md' | 'json';
  supportedKinds: Array<'skill' | 'command'>;
  generate(input: GenerateInput): GenerateOutput[];
}
```

## Contribute it back

1. Add the adapter (or the `derivedFrom` line)
2. Add the tool to any dry-run / snapshot test
3. `viko generate --tools your-tool --dry-run` should list the expected files
4. Open a PR — see [CONTRIBUTING](https://github.com/maoxiaoquan/viko/blob/main/CONTRIBUTING.md)

Each new tool is a great first issue. The bar is low on purpose — viko should work with every tool, and the architecture is designed so that adding one stays cheap.
