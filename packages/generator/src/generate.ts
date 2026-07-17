/**
 * Generator —— artifact × adapter → 写文件 + manifest。
 *
 * 流程：
 *   1. 用 core 加载并校验项目 artifact（skills/specs/...）
 *   2. 对每个 skill，调用每个 adapter 生成目标文件
 *   3. 写到项目对应工具目录（.claude/、.cursor/ 等）
 *   4. 写 manifest（voka/.manifest.json）记录装了什么，供未来增量更新/uninstall
 *
 * 支持 --dry-run：只计算输出不写盘，供预览。
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import {
  validateProject,
  type LoadedArtifact,
} from '@voka/core';
import {
  type GenerateOutput,
  type ToolAdapter,
  resolveTools,
} from '@voka/adapters';

export interface GenerateOptions {
  /** 项目根 */
  rootDir: string;
  /** --tools 参数（claude,cursor / all / undefined=all） */
  tools?: string;
  /** 只生成 skill（command 留给 workflow 层） */
  kinds?: Array<'skill' | 'command'>;
  /** 干跑：不写盘，只返回将产出的文件 */
  dryRun?: boolean;
}

/** 一条生成记录（写到 manifest） */
export interface ManifestEntry {
  tool: string;
  kind: string;
  id: string;
  /** 相对项目根的写出路径 */
  paths: string[];
}

export interface GenerateResult {
  /** 实际/将要写出的所有文件（相对项目根） */
  writtenFiles: string[];
  manifest: ManifestEntry[];
  /** 跳过的（非 skill 暂不生成） */
  skipped: Array<{ id: string; kind: string; reason: string }>;
  dryRun: boolean;
}

export const MANIFEST_PATH = 'voka/.manifest.json';

export async function generate(opts: GenerateOptions): Promise<GenerateResult> {
  const root = resolve(opts.rootDir);
  const adapters = resolveTools(opts.tools);
  const kinds = opts.kinds ?? ['skill', 'command'];

  // 1. 加载校验（复用 core 的 validateProject，保证只生成合法 artifact）
  const project = await validateProject({ rootDir: root });

  const writtenFiles: string[] = [];
  const manifest: ManifestEntry[] = [];
  const skipped: GenerateResult['skipped'] = [];

  for (const artifact of project.artifacts) {
    const genKind = artifactKindToGeneratable(artifact.kind);
    if (!genKind || !kinds.includes(genKind)) {
      skipped.push({
        id: artifact.id,
        kind: artifact.kind,
        reason: `kind '${artifact.kind}' not generatable yet`,
      });
      continue;
    }

    const assets = await loadAssets(root, artifact);

    for (const adapter of adapters) {
      const outputs = adapter.generate({
        kind: genKind,
        id: artifact.id,
        frontmatter: artifact.frontmatter,
        body: artifact.body,
        assets,
      });

      const paths: string[] = [];
      for (const out of outputs) {
        const abs = resolve(root, out.path);
        if (!opts.dryRun) {
          await mkdir(dirname(abs), { recursive: true });
          await writeFile(abs, out.content);
        }
        writtenFiles.push(out.path);
        paths.push(out.path);
      }
      if (paths.length > 0) {
        manifest.push({ tool: adapter.id, kind: genKind, id: artifact.id, paths });
      }
    }
  }

  // 4. 写 manifest（dryRun 时跳过）
  if (!opts.dryRun && manifest.length > 0) {
    const manifestAbs = resolve(root, MANIFEST_PATH);
    await mkdir(dirname(manifestAbs), { recursive: true });
    await writeFile(manifestAbs, JSON.stringify(manifest, null, 2));
    writtenFiles.push(MANIFEST_PATH);
  }

  return { writtenFiles, manifest, skipped, dryRun: Boolean(opts.dryRun) };
}

/** core 的 ArtifactKind -> adapter 的 GeneratableKind */
function artifactKindToGeneratable(
  kind: LoadedArtifact['kind'],
): 'skill' | 'command' | undefined {
  if (kind === 'skill') return 'skill';
  // workflow 生成成 command（每个 step 一个 slash command）
  if (kind === 'workflow') return 'command';
  return undefined;
}

/**
 * 加载 skill 的附属文件（progressive disclosure 引用文件）。
 * 扫描 skill 所在目录下除 skill.md 外的 .md 文件，作为 assets。
 */
async function loadAssets(
  root: string,
  artifact: LoadedArtifact,
): Promise<Record<string, string> | undefined> {
  if (artifact.kind !== 'skill') return undefined;
  // skill 路径形如 voka/skills/tdd/skill.md，目录是 voka/skills/tdd/
  const dir = artifact.relativePath.replace(/\/skill\.md$/, '');
  if (!dir) return undefined;

  const { readdir } = await import('node:fs/promises');
  const { join } = await import('node:path');
  const absDir = resolve(root, dir);
  let entries: string[];
  try {
    entries = await readdir(absDir);
  } catch {
    return undefined;
  }
  const assets: Record<string, string> = {};
  for (const entry of entries) {
    if (entry.toLowerCase() === 'skill.md') continue;
    if (!entry.endsWith('.md')) continue;
    try {
      const content = await readFile(join(absDir, entry), 'utf8');
      assets[entry] = content;
    } catch {
      /* skip unreadable */
    }
  }
  return Object.keys(assets).length > 0 ? assets : undefined;
}

export type { ToolAdapter, GenerateOutput };
