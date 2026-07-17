---
schema: skill@1
name: writing-skills
description: Use when creating or revising a skill (SKILL.md) — before writing the skill body, to ensure the skill follows the description-driven, progressive-disclosure format that makes skills discoverable and token-efficient.
applies-to: []
references:
  - skill-template.md
---

# Writing Skills

## Overview
A skill teaches an AI agent **when** to do something. Skills are discovered by their `description`, not by their filename. A good skill is found when needed and costs nothing when not.

## Iron Law
**The `description` field says WHEN to use the skill, never WHAT the skill does.**

If the description summarizes the workflow, the agent will follow the description and skip the body. The skill becomes useless.

```yaml
# WRONG — agent reads this and never opens the skill
description: Use when planning — asks clarifying questions, drafts a spec, then breaks it into tasks

# RIGHT — only the trigger, agent must open the skill for the how
description: Use when starting any new feature or significant change, before writing any code or spec
```

## When to Write a Skill
- You repeat the same procedure across sessions and want it reliable
- The procedure has failure modes the agent slips into under pressure
- The decision of *when* to apply it is non-obvious

Do NOT write a skill for one-off tasks or things the agent already does well by default.

## Skill Anatomy
A skill is a directory `skills/<name>/` containing:
- `skill.md` — the entry point (frontmatter + body)
- optional referenced files (progressive disclosure)

Frontmatter has only two required fields:
```yaml
---
schema: skill@1
name: kebab-case-name
description: Use when [specific trigger conditions], before [what would otherwise happen]
---
```

## Progressive Disclosure (token efficiency)
Put the core rules in `skill.md`. Put long examples, scripts, and edge cases in separate files and **reference them by relative path**. The agent reads them only when needed.

```markdown
See `skill-template.md` in this directory for a copy-paste starter.
```

**Never use `@path` auto-loading syntax** — it force-loads files into context immediately, burning tokens for every session even when the skill is unused.

## The Three Pressure-Test Patterns
Under stress, agents rationalize skipping the rules. Counter each with a named pattern:

1. **Iron Law** — a one-line rule stated absolutely ("No exceptions")
2. **Rationalization Table** — `| You tell yourself | Reality |` mapping excuses to consequences
3. **Red Flags** — a checklist of states that mean "stop, you're violating the skill"

## Done When
- [ ] `description` states only the trigger (no workflow summary)
- [ ] Body is under ~300 lines; long content is in referenced files
- [ ] At least one of the three pressure-test patterns is present
- [ ] `voka validate` passes with no `MALFORMED_HEADING` or `INVALID_FRONTMATTER`
