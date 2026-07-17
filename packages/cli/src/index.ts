#!/usr/bin/env node
/**
 * voka —— Voka CLI
 *
 * 命令：init / validate / list / graph / status / new / version
 * 约定：多数命令支持 --json，供 AI agent 程序化消费。
 */

import { writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { Command } from 'commander';
import chalk from 'chalk';
import { validateProject } from '@voka/core';
import type { LoadedArtifact } from '@voka/core';
import { renderGraphDot, renderGraphJson, renderValidateHuman } from './output.js';
import { buildHandoff } from './status.js';

const program = new Command();

program
  .name('voka')
  .description('Contracts, workflows, and skills for any AI coding agent.')
  .version('0.0.1');

// ─── init ────────────────────────────────────────────────────────────────────
program
  .command('init')
  .description('Create voka/ directory scaffold in the current project')
  .option('--root <dir>', 'project root (default: cwd)', process.cwd())
  .action(async (opts) => {
    const root = resolve(opts.root);
    const dirs = ['specs', 'sessions', 'changes'];
    for (const d of dirs) {
      await mkdir(resolve(root, 'voka', d), { recursive: true });
    }
    // 写一个种子 spec + session，让用户能立刻 validate
    const seedSpec = `---
schema: spec@1
id: project-overview
title: Project Overview
status: proposed
requires: []
produces: []
tags: []
owners: []
applies-skills: []
---

# Project Overview

## Purpose
Describe what this project is and why it exists. Replace this placeholder.

## Requirements
#### REQ-1 The project MUST have a clear purpose
#### Scenario: reader understands the project
- WHEN a new contributor opens the repo
- THEN they can read this spec and understand the project's goal
`;
    const specPath = resolve(root, 'voka/specs/project-overview/spec.md');
    await mkdir(dirname(specPath), { recursive: true });
    await writeFile(specPath, seedSpec);
    const seedSession = `---
schema: session@1
id: main--setup
title: Initial setup
target-spec: project-overview
current-tasks: []
completed-tasks: []
next-steps:
  - Replace project-overview spec with real specs
  - Run voka validate to check integrity
open-questions: []
last-agent: voka
updated-at: setup
---

# Initial Session
Created by voka init. Edit this to track your current development line.
`;
    await writeFile(resolve(root, 'voka/sessions/main--setup.md'), seedSession);

    console.log(chalk.green('✓ Created voka/ scaffold'));
    console.log(chalk.gray('  Next: edit specs/, then run voka validate'));
  });

// ─── validate ───────────────────────────────────────────────────────────────
program
  .command('validate')
  .description('Validate all artifacts + build DAG + check cycles and dangling refs')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--graph', 'include DAG summary', false)
  .option('--json', 'output structured JSON for agent consumption', false)
  .action(async (opts) => {
    const result = await validateProject({ rootDir: resolve(opts.root) });
    if (opts.json) {
      const cycles: string[][] = [];
      console.log(
        JSON.stringify(
          {
            ok: result.ok,
            errors: result.errors,
            warnings: result.warnings,
            loadFailures: result.loadFailures,
            graphStats: {
              nodes: result.graph.nodes.size,
              edges: result.graph.edges.length,
              cycles,
            },
          },
          null,
          2,
        ),
      );
    } else {
      console.log(
        renderValidateHuman(
          result.artifacts,
          result.errors,
          result.warnings,
          result.loadFailures,
          result.graph,
          opts.graph,
        ),
      );
    }
    process.exit(result.ok ? 0 : 1);
  });

// ─── list ───────────────────────────────────────────────────────────────────
program
  .command('list')
  .description('List artifacts by kind')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--kind <kind>', 'filter by kind: spec|change|skill|workflow|session')
  .option('--json', 'output JSON', false)
  .action(async (opts) => {
    const result = await validateProject({ rootDir: resolve(opts.root) });
    let arts = result.artifacts;
    if (opts.kind) arts = arts.filter((a) => a.kind === opts.kind);
    if (opts.json) {
      console.log(
        JSON.stringify(
          arts.map((a: LoadedArtifact) => ({ id: a.id, kind: a.kind, path: a.relativePath })),
          null,
          2,
        ),
      );
    } else {
      for (const a of arts) {
        console.log(`${chalk.cyan(a.kind.padEnd(9))} ${a.id}  ${chalk.gray(a.relativePath)}`);
      }
    }
  });

// ─── graph ──────────────────────────────────────────────────────────────────
program
  .command('graph')
  .description('Output the dependency graph')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--format <fmt>', 'dot | json', 'dot')
  .action(async (opts) => {
    const result = await validateProject({ rootDir: resolve(opts.root) });
    if (opts.format === 'json') {
      console.log(JSON.stringify(renderGraphJson(result.graph), null, 2));
    } else {
      console.log(renderGraphDot(result.graph));
    }
  });

// ─── status ─────────────────────────────────────────────────────────────────
program
  .command('status')
  .description('Generate a handoff summary for the next AI agent / human')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--json', 'output JSON', false)
  .option('--no-reading-list', 'omit the reading list section')
  .action(async (opts) => {
    const result = await validateProject({ rootDir: resolve(opts.root) });
    const handoff = buildHandoff(result.artifacts, result.graph, {
      includeReadingList: opts.readingList,
    });
    if (opts.json) {
      console.log(JSON.stringify({ markdown: handoff.markdown }, null, 2));
    } else {
      console.log(handoff.markdown);
    }
  });

// ─── generate ───────────────────────────────────────────────────────────────
program
  .command('generate')
  .description('Generate skills/commands into each AI tool\'s directory (.claude/, .cursor/, ...)')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--tools <list>', 'comma-separated tool ids, or "all" (default: all)', 'all')
  .option('--dry-run', 'compute outputs without writing files', false)
  .action(async (opts) => {
    const { generate } = await import('@voka/generator');
    const { listToolIds } = await import('@voka/adapters');
    try {
      const result = await generate({
        rootDir: resolve(opts.root),
        tools: opts.tools,
        dryRun: opts.dryRun,
      });
      const toolsLabel = opts.tools === 'all' ? listToolIds().join(', ') : opts.tools;
      console.log(
        chalk.cyan(`Generating to [${toolsLabel}]${opts.dryRun ? ' (dry-run)' : ''}…`),
      );
      for (const w of result.writtenFiles) {
        console.log(`  ${chalk.green(opts.dryRun ? '·' : '✓')} ${chalk.gray(w)}`);
      }
      if (result.skipped.length > 0) {
        console.log(chalk.gray(`  skipped ${result.skipped.length} non-generatable artifact(s)`));
      }
      console.log(
        chalk.green(
          `\n${result.writtenFiles.length} file(s) ${opts.dryRun ? 'would be ' : ''}written across ${result.manifest.length} tool×skill combo(s).`,
        ),
      );
      if (!opts.dryRun && result.manifest.length > 0) {
        console.log(chalk.gray('Manifest saved to voka/.manifest.json'));
      }
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

// ─── uninstall ──────────────────────────────────────────────────────────────
program
  .command('uninstall')
  .description('Remove generated tool files (per manifest) — reverse of generate')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--tools <list>', 'only uninstall specific tools (comma-separated)')
  .option('--dry-run', 'show what would be removed without deleting', false)
  .action(async (opts) => {
    const { uninstall } = await import('@voka/generator');
    try {
      const result = await uninstall({
        rootDir: resolve(opts.root),
        tools: opts.tools,
        dryRun: opts.dryRun,
      });
      if (result.removedFiles.length === 0) {
        console.log(chalk.gray('Nothing to uninstall (no manifest or already clean).'));
        return;
      }
      const label = opts.dryRun ? 'would remove' : 'removed';
      console.log(chalk.cyan(`${opts.dryRun ? 'Dry-run: ' : ''}${label}:`));
      for (const f of result.removedFiles) {
        console.log(`  ${chalk.red(opts.dryRun ? '·' : '✗')} ${chalk.gray(f)}`);
      }
      if (result.removedDirs.length > 0) {
        console.log(chalk.gray(`  + pruned ${result.removedDirs.length} empty dir(s)`));
      }
      console.log(chalk.green(`\n${result.removedFiles.length} file(s) ${label}.`));
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

// ─── hook ───────────────────────────────────────────────────────────────────
program
  .command('hook <action>')
  .description('Install/uninstall a SessionStart hook that auto-injects `voka status` (Claude Code)')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--bin <path>', 'voka binary path/command the hook calls', 'voka')
  .option('--dry-run', 'show changes without writing', false)
  .action(async (action, opts) => {
    const { installHook, uninstallHook } = await import('@voka/generator');
    if (action !== 'install' && action !== 'uninstall') {
      console.error(chalk.red(`Unknown action "${action}". Use: install | uninstall`));
      process.exit(1);
    }
    try {
      if (action === 'install') {
        const r = await installHook({
          rootDir: resolve(opts.root),
          vokaBin: opts.bin,
          dryRun: opts.dryRun,
        });
        for (const f of r.writtenFiles) {
          console.log(`  ${chalk.green(opts.dryRun ? '·' : '✓')} ${chalk.gray(f)}`);
        }
        console.log(
          r.settingsUpdated
            ? chalk.green('\n✓ SessionStart hook installed. New Claude Code sessions will auto-inject project context.')
            : chalk.gray('\nHook already installed (no changes).'),
        );
      } else {
        const r = await uninstallHook({
          rootDir: resolve(opts.root),
          vokaBin: opts.bin,
          dryRun: opts.dryRun,
        });
        for (const f of r.removedFiles) {
          console.log(`  ${chalk.red(opts.dryRun ? '·' : '✗')} ${chalk.gray(f)}`);
        }
        console.log(
          r.settingsUpdated
            ? chalk.green('\n✓ SessionStart hook removed from settings.')
            : chalk.gray('\nNo hook entry found (no changes).'),
        );
      }
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

// ─── new (scaffolder) ────────────────────────────────────────────────────────
program
  .command('new <kind>')
  .description('Scaffold a new artifact (spec | session | change | skill)')
  .option('--root <dir>', 'project root', process.cwd())
  .option('--id <id>', 'artifact id (kebab-case)')
  .option('--title <title>', 'human-readable title')
  .option('--target-spec <id>', 'target spec id (for change/session)')
  .option('--author <name>', 'author tag (for session: id becomes <id>--<author>)')
  .action(async (kind, opts) => {
    const { scaffold, isValidKind, announceScaffold } = await import('./scaffold.js');
    if (!isValidKind(kind)) {
      console.error(chalk.red(`Unknown kind "${kind}". Use: spec | session | change | skill`));
      process.exit(1);
    }
    try {
      const result = await scaffold(kind, {
        rootDir: resolve(opts.root),
        id: opts.id,
        title: opts.title,
        targetSpec: opts.targetSpec,
        author: opts.author,
      });
      console.log(announceScaffold(kind, result.relativePath));
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

// ─── import ──────────────────────────────────────────────────────────────────
program
  .command('import')
  .description('Import artifacts from another format (e.g. OpenSpec)')
  .argument('<format>', 'source format: openspec')
  .argument('<source-dir>', 'source project root (containing openspec/)')
  .option('--root <dir>', 'target project root', process.cwd())
  .action(async (format, sourceDir, opts) => {
    if (format !== 'openspec') {
      console.error(chalk.red(`Unknown format "${format}". Currently supported: openspec`));
      process.exit(1);
    }
    const { importOpenSpec, renderImportReport } = await import('./import-openspec.js');
    try {
      const report = await importOpenSpec({
        sourceDir: resolve(sourceDir),
        targetRoot: resolve(opts.root),
      });
      console.log(renderImportReport(report));
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

// ─── converge (brownfield) ──────────────────────────────────────────────────
program
  .command('converge <source-dir>')
  .description('Scan an existing code dir and generate a "discovered" spec draft (brownfield/legacy projects)')
  .option('--root <dir>', 'project root (where voka/ lives)', process.cwd())
  .option('--id <id>', 'spec id to create (kebab-case)')
  .option('--title <title>', 'spec title')
  .action(async (sourceDir, opts) => {
    const { converge, announceConverge } = await import('./converge.js');
    if (!opts.id) {
      // 默认用目录名作 id
      opts.id = String(sourceDir).replace(/[\\/]+$/, '').split(/[\\/]/).pop() || 'module';
      opts.id = opts.id.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    }
    try {
      const result = await converge({
        sourceDir,
        rootDir: resolve(opts.root),
        id: opts.id,
        title: opts.title,
      });
      console.log(announceConverge(result));
    } catch (e) {
      console.error(chalk.red(`Error: ${(e as Error).message}`));
      process.exit(1);
    }
  });

program.parseAsync(process.argv).catch((e) => {
  console.error(chalk.red(`Error: ${(e as Error).message}`));
  process.exit(1);
});
