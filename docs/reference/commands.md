# Commands

Every command accepts `--json` for programmatic / agent use.

| Command | Description |
|---|---|
| `viko init` | Create the `viko/` scaffold |
| `viko new <kind>` | Scaffold an artifact (`spec` \| `session` \| `change` \| `skill`) |
| `viko validate` | Validate all artifacts + build DAG + check cycles & dangling refs |
| `viko list` | List artifacts, optionally filtered by `--kind` |
| `viko graph` | Print the dependency graph (`--format dot` \| `json`) |
| `viko status` | One-page handoff summary for the next agent |
| `viko generate` | Write skills/workflows into each tool's directory |
| `viko uninstall` | Reverse of `generate` (manifest-driven) |
| `viko hook install` | Auto-inject `viko status` on Claude Code session start |
| `viko import openspec <dir>` | Convert an OpenSpec project to viko |

## Common flags

- `--root <dir>` — project root (default: current directory)
- `--json` — structured output for agents
- `--graph` — include DAG summary (validate)
- `--tools <list>` — comma-separated tool ids, or `all` (generate)
- `--dry-run` — preview without writing (generate, uninstall, hook)

## Exit codes

`validate` exits non-zero on errors (but zero on warnings like missing pressure tests). This lets CI gate on it while still encouraging incremental adoption.

## `--json` contract

```json
{
  "ok": false,
  "errors": [{ "code": "DANGLING_REF", "ref": "ghost", "message": "...", "path": "..." }],
  "warnings": [{ "code": "MISSING_PRESSURE_TEST", "message": "..." }],
  "graphStats": { "nodes": 7, "edges": 9, "cycles": [] }
}
```

Errors carry structured codes so agents can parse and self-correct.
