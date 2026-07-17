/**
 * 全局依赖图（DAG）构建 + 环检测 + 悬空引用校验。
 *
 * 这是 Voka 的核心护城河：把三类（含 session 四类）artifact 的跨引用合并成
 * 一张全局图，统一做完整性校验。边来自：
 *   - spec.requires              (spec -> spec)
 *   - change.target-spec         (change -> spec)
 *   - change.requires            (change -> change)
 *   - skill.applies-to           (skill -> spec/requirement)  [Phase 2 校验目标]
 *   - spec.applies-skills        (spec -> skill)              [反向引用]
 *   - workflow.uses-skill        (workflow -> skill)          [Phase 4]
 *   - session.target-spec        (session -> spec)
 *
 * Phase 1 实现：spec.requires / change.target-spec / change.requires / session.target-spec。
 */

import type {
  ArtifactKind,
  DependencyGraph,
  GraphEdge,
  LoadedArtifact,
  ValidationError,
} from '../artifact/types.js';

export interface BuildGraphResult {
  graph: DependencyGraph;
  /** 构建过程中发现的悬空引用 */
  errors: ValidationError[];
}

/** 把已加载的 artifact 列表构建成全局依赖图 */
export function buildGraph(artifacts: LoadedArtifact[]): BuildGraphResult {
  const nodes = new Map<string, ArtifactKind>();
  const edges: GraphEdge[] = [];
  const errors: ValidationError[] = [];

  // 1. 注册所有节点（id -> kind），同时检测重复 id
  for (const a of artifacts) {
    if (nodes.has(a.id)) {
      errors.push({
        code: 'DUPLICATE_ID',
        message: `Duplicate artifact id "${a.id}" (also defined elsewhere)`,
        path: a.relativePath,
        artifactId: a.id,
      });
      continue;
    }
    nodes.set(a.id, a.kind);
  }

  const known = (id: string) => nodes.has(id);

  // 2. 抽取边 + 悬空引用检查
  for (const a of artifacts) {
    const fm = a.frontmatter;

    // spec.requires -> spec
    const specRequires = asStringArray(fm['requires']);
    if (a.kind === 'spec') {
      for (const target of specRequires) {
        edges.push({
          source: a.id,
          target,
          reason: 'spec.requires',
          fromPath: a.relativePath,
        });
        if (!known(target)) {
          errors.push(dangling(a, target, 'spec.requires'));
        }
      }
      // spec.applies-skills -> skill（反向跨引用：spec 声明适用的 skill 必须存在）
      const appliesSkills = asStringArray(fm['applies-skills']);
      for (const skillName of appliesSkills) {
        edges.push({
          source: a.id,
          target: skillName,
          reason: 'skill.applies-to',
          fromPath: a.relativePath,
        });
        const targetKind = nodes.get(skillName);
        if (!targetKind) {
          errors.push(dangling(a, skillName, 'skill.applies-to'));
        } else if (targetKind !== 'skill') {
          errors.push({
            code: 'DANGLING_REF',
            message: `applies-skills "${skillName}" must reference a skill, found ${targetKind}`,
            path: a.relativePath,
            artifactId: a.id,
            ref: skillName,
          });
        }
      }
    }

    // change.target-spec -> spec（且目标必须是 spec）
    if (a.kind === 'change') {
      const targetSpec = asString(fm['target-spec']);
      if (targetSpec) {
        edges.push({
          source: a.id,
          target: targetSpec,
          reason: 'change.target-spec',
          fromPath: a.relativePath,
        });
        const targetKind = nodes.get(targetSpec);
        if (!targetKind) {
          errors.push(dangling(a, targetSpec, 'change.target-spec'));
        } else if (targetKind !== 'spec') {
          errors.push({
            code: 'DANGLING_REF',
            message: `change.target-spec "${targetSpec}" must reference a spec, found ${targetKind}`,
            path: a.relativePath,
            artifactId: a.id,
            ref: targetSpec,
          });
        }
      }
      // change.requires -> change
      for (const target of specRequires) {
        if (a.kind === 'change') {
          edges.push({
            source: a.id,
            target,
            reason: 'change.target-spec',
            fromPath: a.relativePath,
          });
          if (!known(target)) errors.push(dangling(a, target, 'change.target-spec'));
        }
      }
    }

    // session.target-spec -> spec
    if (a.kind === 'session') {
      const targetSpec = asString(fm['target-spec']);
      if (targetSpec) {
        edges.push({
          source: a.id,
          target: targetSpec,
          reason: 'session.target-spec',
          fromPath: a.relativePath,
        });
        if (!known(targetSpec)) {
          errors.push(dangling(a, targetSpec, 'session.target-spec'));
        }
      }
    }

    // workflow.uses-skill -> skill（跨引用：workflow 依赖的 skill 必须存在）
    if (a.kind === 'workflow') {
      const steps = asObjectArray(fm['steps']);
      for (const step of steps) {
        const usesSkill = asString(step['uses-skill']);
        if (usesSkill) {
          edges.push({
            source: a.id,
            target: usesSkill,
            reason: 'workflow.uses-skill',
            fromPath: a.relativePath,
          });
          if (!known(usesSkill)) {
            errors.push(dangling(a, usesSkill, 'workflow.uses-skill'));
          }
        }
        // uses-command 引用的是外部命令（如 "voka new spec"），不进 DAG 校验
      }
    }
  }

  // 3. 环检测
  const cycles = detectCycles(nodes, edges);
  for (const cycle of cycles) {
    errors.push({
      code: 'CYCLE',
      message: `Dependency cycle detected: ${cycle.join(' -> ')}`,
      ref: cycle.join(' -> '),
    });
  }

  return { graph: { nodes, edges }, errors };
}

/** 在依赖图上做环检测（基于 DFS 的三色标记法），返回所有找到的环 */
function detectCycles(
  nodes: Map<string, ArtifactKind>,
  edges: GraphEdge[],
): string[][] {
  const adjacency = new Map<string, string[]>();
  for (const e of edges) {
    const list = adjacency.get(e.source) ?? [];
    list.push(e.target);
    adjacency.set(e.source, list);
  }

  const WHITE = 0; // 未访问
  const GRAY = 1; // 正在访问（在当前 DFS 栈中）
  const BLACK = 2; // 已完成
  const color = new Map<string, number>();
  for (const id of nodes.keys()) color.set(id, WHITE);

  const cycles: string[][] = [];
  const stack: string[] = [];

  const visit = (id: string): void => {
    color.set(id, GRAY);
    stack.push(id);
    for (const next of adjacency.get(id) ?? []) {
      const c = color.get(next) ?? WHITE;
      if (c === GRAY) {
        // 找到环：从 stack 中 next 的位置截到当前
        const startIdx = stack.indexOf(next);
        cycles.push([...stack.slice(startIdx), next]);
      } else if (c === WHITE) {
        visit(next);
      }
    }
    stack.pop();
    color.set(id, BLACK);
  };

  for (const id of nodes.keys()) {
    if (color.get(id) === WHITE) visit(id);
  }
  return dedupCycles(cycles);
}

/** 把等价的环去重（同一环的不同起点视为一个） */
function dedupCycles(cycles: string[][]): string[][] {
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const cycle of cycles) {
    // 规范化：把环旋转到最小元素开头，作为唯一 key
    const minIdx = cycle.indexOf(cycle.reduce((a, b) => (a < b ? a : b)));
    const rotated = [...cycle.slice(minIdx, -1), ...cycle.slice(0, minIdx), cycle[minIdx]];
    const key = rotated.join('|');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cycle);
    }
  }
  return out;
}

function dangling(a: LoadedArtifact, ref: string, reason: string): ValidationError {
  return {
    code: 'DANGLING_REF',
    message: `references unknown "${ref}" via ${reason}`,
    path: a.relativePath,
    artifactId: a.id,
    ref,
  };
}

function asString(v: unknown): string | undefined {
  return typeof v === 'string' ? v : undefined;
}
function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}
function asObjectArray(v: unknown): Record<string, unknown>[] {
  return Array.isArray(v)
    ? v.filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x))
    : [];
}
