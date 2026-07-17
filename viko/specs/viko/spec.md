---
schema: spec@1
id: viko
title: Viko Core
status: accepted
requires: []
produces: [cli, schemas]
tags: [core, dogfooding]
owners: []
applies-skills: [tdd, code-review, systematic-debugging]
---

# Viko Core

## Purpose
Viko is a tool-agnostic AI coding toolchain. It gives every AI agent — Claude Code, Cursor, Codex, and others — the same project specs, skills, and shared development state, so an agent can resume exactly where another left off.

This spec describes viko itself. Viko manages its own artifacts (dogfooded): this spec, the skills, and the workflow all live under `viko/` and are validated by `viko validate`.

## Requirements
#### REQ-1 Viko SHALL validate a global dependency graph across all artifact kinds
#### Scenario: dangling reference detected
- WHEN a spec references a skill that does not exist
- THEN `viko validate` reports a DANGLING_REF error and exits non-zero

#### Scenario: cycle detected
- WHEN specs form a circular dependency
- THEN `viko validate` reports a CYCLE error

#### REQ-2 Viko SHALL generate skills into each AI tool's convention directory
#### Scenario: cross-tool consistency
- WHEN a skill is generated to claude, cursor, and codex
- THEN the SKILL.md content is identical across all three (only the root directory differs)

#### REQ-3 Viko SHALL produce a handoff summary any agent can resume from
#### Scenario: cross-tool resume
- WHEN an agent runs `viko status`
- THEN it receives the architecture overview, active session progress, next steps, open questions, and available skills in one page

#### REQ-4 Viko SHALL treat skills as tested contracts
#### Scenario: missing pressure test warned
- WHEN a skill has no `tests/pressure-*.md`
- THEN `viko validate` emits a MISSING_PRESSURE_TEST warning (non-blocking)
