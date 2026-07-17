/**
 * Artifact 加载器：扫描项目目录，把 SPEC.md / CHANGE.md / SKILL.md / WORKFLOW.md
 * 文件读成 RawArtifact（未经 schema 校验）。
 *
 * 约定的目录布局（项目根下）：
 *   viko/
 *     specs/<domain>/spec.md        -> kind: spec
 *     changes/<change>/change.md    -> kind: change
 *     skills/<name>/skill.md        -> kind: skill
 *     workflows/<name>/workflow.md  -> kind: workflow
 *     sessions/<branch>--<who>.md   -> kind: session  (开发状态持久化层)
 *
 * 文件名大小写不敏感，但规范用小写。
 */

import { readFile } from 'node:fs/promises';
import { basename, relative, sep } from 'node:path';
import fg from 'fast-glob';
import { parseFrontmatter, FrontmatterError } from './frontmatter.js';
import type { ArtifactKind, RawArtifact } from './types.js';

/** 文件名 -> artifact kind 映射 */
const FILENAME_TO_KIND: Record<string, ArtifactKind> = {
  'spec.md': 'spec',
  'change.md': 'change',
  'skill.md': 'skill',
  'workflow.md': 'workflow',
  'session.md': 'session',
};

export interface LoadOptions {
  /** 项目根（绝对路径） */
  rootDir: string;
  /** artifact 根目录名，默认 'viko' */
  artifactRoot?: string;
}

export interface LoadResult {
  artifacts: RawArtifact[];
  /** 解析失败（如缺 frontmatter）的文件，带错误信息 */
  failures: Array<{ relativePath: string; error: string }>;
}

const DEFAULT_ROOT = 'viko';

export async function loadArtifacts(opts: LoadOptions): Promise<LoadResult> {
  const root = opts.rootDir;
  const artifactRoot = opts.artifactRoot ?? DEFAULT_ROOT;
  // spec/change/skill/workflow 按约定文件名匹配；session 按 sessions/ 目录匹配任意 .md
  const patterns = [
    `${artifactRoot}/**/*{spec,change,skill,workflow}.md`,
    `${artifactRoot}/sessions/**/*.md`,
  ];

  const files = await fg(patterns, {
    cwd: root,
    absolute: true,
    onlyFiles: true,
    dot: false,
    ignore: ['**/node_modules/**', '**/dist/**'],
  });

  const artifacts: RawArtifact[] = [];
  const failures: LoadResult['failures'] = [];

  for (const file of files.sort()) {
    const relativePath = relative(root, file).split(sep).join('/');
    const kind = kindFromFile(relativePath, basename(file));
    if (!kind) {
      failures.push({ relativePath, error: `Unrecognized artifact filename: ${basename(file)}` });
      continue;
    }
    let content: string;
    try {
      content = await readFile(file, 'utf8');
    } catch (e) {
      failures.push({ relativePath, error: `Cannot read file: ${(e as Error).message}` });
      continue;
    }
    try {
      const { frontmatter, body } = parseFrontmatter(content);
      artifacts.push({ path: file, relativePath, kind, frontmatter, body });
    } catch (e) {
      if (e instanceof FrontmatterError) {
        failures.push({ relativePath, error: e.message });
      } else {
        failures.push({ relativePath, error: `Unexpected error: ${(e as Error).message}` });
      }
    }
  }

  return { artifacts, failures };
}

/** 判断 artifact kind：spec/change/skill/workflow 按约定文件名；session 按 sessions/ 目录 */
function kindFromFile(relativePath: string, filename: string): ArtifactKind | undefined {
  // session：sessions/ 目录下的任意 .md（文件名是 <branch>--<author>.md）
  if (relativePath.startsWith('viko/sessions/') && filename.toLowerCase().endsWith('.md')) {
    return 'session';
  }
  const lower = filename.toLowerCase();
  return FILENAME_TO_KIND[lower];
}
