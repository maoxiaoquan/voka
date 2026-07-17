---
layout: home

hero:
  name: viko
  text: Contracts, workflows, and skills for any AI agent
  tagline: Give every AI coding tool the same specs, skills, and shared state. Write once, generate everywhere. Switch tools without losing context.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: Why viko?
      link: /concepts/layers

features:
  - title: Tool-agnostic
    details: One spec, one set of skills. viko generate fans them out to Claude Code, Cursor, Codex, Windsurf, Gemini, and more. Your team isn't locked to one tool.
    icon: 🔌
  - title: Resumable across tools
    details: Switch from Codex to Claude Code mid-feature. The next agent reads one handoff summary — architecture, progress, next steps, open questions — and continues.
    icon: 🔄
  - title: A real dependency graph
    details: Specs, skills, and workflows link into one global DAG. viko validate catches dangling references, cycles, and broken cross-links that every other tool misses.
    icon: 🕸️
  - title: Skills as tested contracts
    details: Each skill ships pressure tests — the exact failure mode it defends against. Missing one is a warning. This is TDD applied to the skills themselves.
    icon: 🧪
  - title: Plain Markdown on disk
    details: No database, no lock-in. Everything is readable, diffable, git-mergeable Markdown. Humans and AI both read the same files.
    icon: 📄
  - title: Workflows become commands
    details: Declare a workflow's steps; viko generate turns each into a slash command in every tool. Agents walk the flow with /spec-driven-implement.
    icon: ⚡
---
