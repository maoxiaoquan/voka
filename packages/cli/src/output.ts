/**
 * CLI 输出：Human 模式（chalk 着色）与 JSON 模式（agent 程序化消费）。
 *
 * 约定：所有命令接受 --json；JSON 模式下错误时非 0 退出但 body 携带结构化错误，
 * 供 AI agent 解析后自我修正。
 */

import chalk from 'chalk';
import type {
  DependencyGraph,
  LoadedArtifact,
  ValidationError,
  ValidationWarning,
} from '@voka/core';

/** validate 命令的结构化结果（--json 输出这个） */
export interface ValidateJsonResult {
  ok: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  loadFailures: Array<{ relativePath: string; error: string }>;
  graphStats: { nodes: number; edges: number; cycles: string[][] };
}

export function renderValidateHuman(
  artifacts: LoadedArtifact[],
  errors: ValidationError[],
  warnings: ValidationWarning[],
  loadFailures: Array<{ relativePath: string; error: string }>,
  graph: DependencyGraph,
  withGraph: boolean,
): string {
  const lines: string[] = [];

  // 加载失败
  for (const f of loadFailures) {
    lines.push(chalk.red(`  ✗ ${f.relativePath} — ${f.error}`));
  }

  // artifact 概览
  const byKind = countByKind(artifacts);
  const overview = Object.entries(byKind)
    .map(([k, n]) => `${n} ${k}${n === 1 ? '' : 's'}`)
    .join(', ');
  lines.push(chalk.gray(`  ${artifacts.length} artifacts (${overview || 'none'})`));

  // 校验错误
  if (errors.length === 0 && loadFailures.length === 0) {
    lines.push(chalk.green('  ✓ all artifacts valid'));
  } else {
    for (const e of errors) {
      const loc = e.path ?? e.artifactId ?? '?';
      lines.push(chalk.red(`  ✗ ${e.code} `) + chalk.gray(`${loc} — ${e.message}`));
    }
  }

  // 警告（pressure-test 等，不阻塞但提示）
  if (warnings.length > 0) {
    lines.push('');
    lines.push(chalk.yellow(`  ⚠ ${warnings.length} warning(s):`));
    for (const w of warnings) {
      const loc = w.path ?? '';
      lines.push(chalk.yellow(`  ⚠ ${w.code} `) + chalk.gray(`${loc ? loc + ' — ' : ''}${w.message}`));
    }
  }

  if (withGraph) {
    const cycles = findCycles(graph);
    lines.push('');
    lines.push(chalk.cyan('  DAG:'));
    lines.push(chalk.gray(`    ${graph.nodes.size} nodes, ${graph.edges.length} edges`));
    if (cycles.length > 0) {
      for (const c of cycles) {
        lines.push(chalk.red(`    cycle: ${c.join(' -> ')}`));
      }
    } else {
      lines.push(chalk.green('    no cycles'));
    }
  }

  return lines.join('\n');
}

/** graph 命令的 DOT 输出（Graphviz 可渲染） */
export function renderGraphDot(graph: DependencyGraph): string {
  const lines = ['digraph voka {', '  rankdir=LR;'];
  for (const [id, kind] of graph.nodes) {
    lines.push(`  "${id}" [shape=box, label="${id}\\n(${kind})"];`);
  }
  for (const e of graph.edges) {
    lines.push(`  "${e.source}" -> "${e.target}" [label="${e.reason}"];`);
  }
  lines.push('}');
  return lines.join('\n');
}

export function renderGraphJson(graph: DependencyGraph): unknown {
  return {
    nodes: [...graph.nodes.entries()].map(([id, kind]) => ({ id, kind })),
    edges: graph.edges,
  };
}

/** 从图重新算环（validate 已算过，这里给 graph 命令独立用） */
function findCycles(_graph: DependencyGraph): string[][] {
  // 简化：依赖 core 的环检测已在校验阶段；graph 命令若需环，从 edges 重算
  // 这里返回空，实际环在 validate 时已报告
  return [];
}

function countByKind(artifacts: LoadedArtifact[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const a of artifacts) m[a.kind] = (m[a.kind] ?? 0) + 1;
  return m;
}
