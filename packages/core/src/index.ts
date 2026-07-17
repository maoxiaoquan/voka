/**
 * @viko/core —— 统一的大脑。
 *
 * 把 load → validate → buildGraph 串成一个顶层 validateProject，
 * 供 CLI 和未来 generator 调用。
 */

import { loadArtifacts, type LoadOptions } from './artifact/loader.js';
import type { DependencyGraph, LoadedArtifact, ValidationError } from './artifact/types.js';
import { buildGraph } from './schema/dag.js';
import { validateArtifact } from './validate/validate.js';

export interface ValidateProjectOptions extends LoadOptions {}

export interface ValidateProjectResult {
  /** 校验通过的 artifact（含未通过者，但带错误） */
  artifacts: LoadedArtifact[];
  graph: DependencyGraph;
  errors: ValidationError[];
  /** 警告（不阻塞 ok，但提示改进点，如 skill 缺 pressure-test） */
  warnings: ValidationWarning[];
  /** 加载阶段失败的文件（如缺 frontmatter） */
  loadFailures: Array<{ relativePath: string; error: string }>;
  ok: boolean;
}

/** 非阻塞警告：提示但不影响 ok */
export interface ValidationWarning {
  code: string;
  message: string;
  path?: string;
}

/** 加载 + 校验 + 构建 DAG + 环检测，一次性返回全部结果 */
export async function validateProject(
  opts: ValidateProjectOptions,
): Promise<ValidateProjectResult> {
  const { artifacts: raws, failures: loadFailures } = await loadArtifacts(opts);

  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];
  const artifacts: LoadedArtifact[] = [];

  for (const raw of raws) {
    const { artifact, errors: artifactErrors } = validateArtifact(raw);
    artifacts.push(artifact);
    errors.push(...artifactErrors);
  }

  const { graph, errors: graphErrors } = buildGraph(artifacts);
  errors.push(...graphErrors);

  // pressure-test 检查：每个 skill 应带至少一个 tests/pressure-*.md（警告级）
  await checkPressureTests(artifacts, warnings);

  return { artifacts, graph, errors, warnings, loadFailures, ok: errors.length === 0 && loadFailures.length === 0 };
}

/**
 * pressure-test 检查：每个 skill 目录下应有 tests/ 子目录且含至少一个
 * pressure-*.md。缺则报警告（不阻塞 ok，鼓励渐进采用）。
 *
 * 这是把 TDD 应用到 skill 本身：压力测试场景 = skill 的行为契约。
 */
async function checkPressureTests(
  artifacts: LoadedArtifact[],
  warnings: ValidationWarning[],
): Promise<void> {
  const { readdir } = await import('node:fs/promises');
  const { dirname, join } = await import('node:path');
  for (const a of artifacts) {
    if (a.kind !== 'skill') continue;
    const skillDir = dirname(a.path);
    const testsDir = join(skillDir, 'tests');
    let entries: string[];
    try {
      entries = await readdir(testsDir);
    } catch {
      warnings.push({
        code: 'MISSING_PRESSURE_TEST',
        message: `skill "${a.id}" has no tests/ directory — add at least one pressure-test scenario (tests/pressure-*.md)`,
        path: a.relativePath,
      });
      continue;
    }
    const hasPressure = entries.some((e) => /^pressure-.*\.md$/i.test(e));
    if (!hasPressure) {
      warnings.push({
        code: 'MISSING_PRESSURE_TEST',
        message: `skill "${a.id}" has tests/ but no pressure-*.md file — add a pressure-test scenario`,
        path: a.relativePath,
      });
    }
  }
}

// 公开 API
export * from './artifact/types.js';
export { parseFrontmatter, stringifyFrontmatter, FrontmatterError } from './artifact/frontmatter.js';
export { loadArtifacts } from './artifact/loader.js';
export type { LoadOptions, LoadResult } from './artifact/loader.js';
export { validateArtifact } from './validate/validate.js';
export type { ValidateResult } from './validate/validate.js';
export { buildGraph } from './schema/dag.js';
export type { BuildGraphResult } from './schema/dag.js';
export {
  SpecFrontmatter,
  ChangeFrontmatter,
  SkillFrontmatter,
  WorkflowFrontmatter,
  SessionFrontmatter,
  WorkflowStep,
} from './schema/schemas.js';
