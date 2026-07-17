/**
 * viko new —— artifact 脚手架。
 *
 * 支持 new spec / new session / new change。生成合法的 frontmatter + 模板正文，
 * 生成后可直接通过 viko validate。
 *
 * 交互式（默认）：用 inquirer 收集 title 等。
 * 非交互：--id / --title / --target-spec 等参数可直接传入，便于 AI agent 调用。
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import chalk from 'chalk';

export type ScaffoldKind = 'spec' | 'session' | 'change' | 'skill';

export interface ScaffoldOptions {
  rootDir: string;
  id?: string;
  title?: string;
  /** change/session 的目标 spec */
  targetSpec?: string;
  /** session 的作者标识（branch--author 中的 author） */
  author?: string;
}

export interface ScaffoldResult {
  /** 生成文件的相对项目根路径 */
  relativePath: string;
}

const VALID_KINDS: ScaffoldKind[] = ['spec', 'session', 'change', 'skill'];

export function isValidKind(kind: string): kind is ScaffoldKind {
  return (VALID_KINDS as string[]).includes(kind);
}

/** 主入口：根据 kind 生成对应 artifact 文件 */
export async function scaffold(
  kind: ScaffoldKind,
  opts: ScaffoldOptions,
): Promise<ScaffoldResult> {
  const id = requireId(opts, kind);
  switch (kind) {
    case 'spec':
      return scaffoldSpec(opts.rootDir, id, opts.title);
    case 'session':
      return scaffoldSession(opts.rootDir, id, opts.title, opts.targetSpec, opts.author);
    case 'change':
      return scaffoldChange(opts.rootDir, id, opts.title, opts.targetSpec);
    case 'skill':
      return scaffoldSkill(opts.rootDir, id, opts.title);
  }
}

function requireId(opts: ScaffoldOptions, kind: ScaffoldKind): string {
  if (!opts.id) {
    throw new Error(`--id is required for "viko new ${kind}" (kebab-case, e.g. user-auth)`);
  }
  return opts.id;
}

// ─── spec ────────────────────────────────────────────────────────────────────
async function scaffoldSpec(
  rootDir: string,
  id: string,
  title?: string,
): Promise<ScaffoldResult> {
  const resolvedTitle = title ?? humanize(id);
  const content = `---
schema: spec@1
id: ${id}
title: ${resolvedTitle}
status: proposed
requires: []
produces: []
tags: []
owners: []
applies-skills: []
---

# ${resolvedTitle}

## Purpose
Describe what this part of the system does and why it exists.

## Requirements
#### REQ-1 The system SHALL <observable requirement>
#### Scenario: <happy path>
- WHEN <condition>
- THEN <expectation>
`;
  const relativePath = `viko/specs/${id}/spec.md`;
  const abs = resolve(rootDir, relativePath);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content);
  return { relativePath };
}

// ─── session ────────────────────────────────────────────────────────────────
async function scaffoldSession(
  rootDir: string,
  id: string,
  title: string | undefined,
  targetSpec: string | undefined,
  author: string | undefined,
): Promise<ScaffoldResult> {
  // id 若不含 --，且给了 author，则组装成 main--<author> 形式（并发隔离约定）
  let sessionId = id;
  if (author && !id.includes('--')) {
    sessionId = `${id}--${author}`;
  }
  const resolvedTitle = title ?? `Working on ${targetSpec ?? id}`;
  const targetLine = targetSpec ? `target-spec: ${targetSpec}` : 'target-spec: ';
  const content = `---
schema: session@1
id: ${sessionId}
title: ${resolvedTitle}
${targetLine}
current-tasks: []
completed-tasks: []
next-steps:
  - Start here
open-questions: []
last-agent: viko
updated-at: just-created
---

# ${resolvedTitle}

Track the current development line here. This file is what the next agent reads first
(via \`viko status\`) to pick up where you left off.

## Current Goal


## Progress Log
- (timestamp) started

## Decisions Made

## Open Questions
`;
  const relativePath = `viko/sessions/${sessionId}.md`;
  const abs = resolve(rootDir, relativePath);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content);
  return { relativePath };
}

// ─── change ──────────────────────────────────────────────────────────────────
async function scaffoldChange(
  rootDir: string,
  id: string,
  title: string | undefined,
  targetSpec: string | undefined,
): Promise<ScaffoldResult> {
  if (!targetSpec) {
    throw new Error('--target-spec is required for "viko new change"');
  }
  const resolvedTitle = title ?? humanize(id);
  const content = `---
schema: change@1
id: ${id}
title: ${resolvedTitle}
target-spec: ${targetSpec}
status: draft
requires: []
---

# ${resolvedTitle}

## ADDED
#### REQ-N The system SHALL <new requirement>
#### Scenario: <new behavior>
- WHEN <condition>
- THEN <expectation>

## MODIFIED
<!-- Optional: include the FULL updated requirement -->
#### REQ-N <existing requirement, updated>

## REMOVED
<!-- Optional: include Reason and Migration -->
`;
  const relativePath = `viko/changes/${id}/change.md`;
  const abs = resolve(rootDir, relativePath);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content);
  return { relativePath };
}

// ─── skill ───────────────────────────────────────────────────────────────────
async function scaffoldSkill(
  rootDir: string,
  id: string,
  title: string | undefined,
): Promise<ScaffoldResult> {
  const resolvedTitle = title ?? humanize(id);
  const content = `---
schema: skill@1
name: ${id}
description: Use when <specific trigger conditions>, before <what would otherwise happen>
applies-to: []
references: []
---

# ${resolvedTitle}

## Overview
<1-2 sentences: the core principle.>

## Iron Law
<One absolute rule. No exceptions.>

## When to Use
- <symptom that means this skill applies>
- <counter-example: when NOT to use it>

## Core Pattern
<Before/after or step-by-step. Keep it tight.>

## Rationalization Table
| You tell yourself | Reality |
|---|---|
| "<excuse>" | <consequence> |

## Red Flags
- <state that means: stop, you're violating the skill>

## Done When
- [ ] description states only the trigger (never the workflow) — see [[writing-skills]]
- [ ] At least one pressure-test pattern present
- [ ] \`viko validate\` passes
`;
  const relativePath = `viko/skills/${id}/skill.md`;
  const abs = resolve(rootDir, relativePath);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, content);
  return { relativePath };
}

function humanize(id: string): string {
  return id
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** 给 CLI action 用：成功提示 */
export function announceScaffold(kind: string, relativePath: string): string {
  return `${chalk.green('✓ Created')} ${chalk.cyan(kind)} at ${chalk.gray(relativePath)}
  ${chalk.gray('Next: edit the file, then run `viko validate`')}`;
}
