# The Dependency Graph

Every voka artifact can reference others. voka collects all those references into one global directed graph and validates it. This is voka's core differentiator — no other tool checks cross-references across all its artifact kinds.

## What becomes an edge

| Reference | Edge | Meaning |
|---|---|---|
| `spec.requires` | spec → spec | this spec depends on another |
| `spec.applies-skills` | spec → skill | this spec uses these skills |
| `change.target-spec` | change → spec | this change modifies a spec |
| `session.target-spec` | session → spec | this work targets a spec |
| `workflow.uses-skill` | workflow → skill | this step invokes a skill |

## What validation catches

`voka validate --graph` reports:

- **DANGLING_REF** — a reference points to an artifact that doesn't exist (e.g. a spec requires `sesion` — a typo for `session`)
- **CYCLE** — specs form a circular dependency (A requires B requires A)
- **DUPLICATE_ID** — two artifacts share an id
- **Type mismatches** — `change.target-spec` points to something that isn't a spec

## Why this matters

Without it, references rot silently. A spec says it needs `auth`, someone renames it to `authentication`, and now the spec is lying — but nothing tells you. The DAG turns "spec-driven" from a slogan into an enforced constraint.

## Seeing the graph

```bash
voka graph                    # Graphviz DOT format
voka graph --format json      # machine-readable
voka validate --graph         # validation + summary
```

The DOT output renders in any Graphviz viewer. For voka's own artifacts it looks like:

```dot
"voka" -> "tdd" [label="skill.applies-to"];
"spec-driven" -> "tdd" [label="workflow.uses-skill"];
```

## Try breaking it

Create two specs that require each other. Run `voka validate`. Watch it report the cycle and exit non-zero. That's the graph doing its job.
