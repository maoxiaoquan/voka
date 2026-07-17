/**
 * Uninstall —— 按 manifest 反向清理生成的文件。
 *
 * 读 viko/.manifest.json，删除其中记录的所有路径，并清理因此变空的目录。
 * 删除后清空/删除 manifest 自身。幂等：多次调用安全，manifest 不存在则无操作。
 *
 * 支持 --dry-run：只报告将删除什么，不实际删。
 */

import { readFile, rm, readdir, rmdir } from 'node:fs/promises';
import { resolve, dirname, relative } from 'node:path';
import type { ManifestEntry } from './generate.js';
import { MANIFEST_PATH } from './generate.js';

export interface UninstallOptions {
  rootDir: string;
  dryRun?: boolean;
  /** 只清理指定工具（逗号分隔），不传=全部 */
  tools?: string;
}

export interface UninstallResult {
  /** 已删/将删的文件（相对项目根） */
  removedFiles: string[];
  /** 清理掉的空目录 */
  removedDirs: string[];
  dryRun: boolean;
}

export async function uninstall(opts: UninstallOptions): Promise<UninstallResult> {
  const root = resolve(opts.rootDir);
  const manifestAbs = resolve(root, MANIFEST_PATH);

  let entries: ManifestEntry[];
  try {
    const raw = await readFile(manifestAbs, 'utf8');
    entries = JSON.parse(raw) as ManifestEntry[];
  } catch {
    // manifest 不存在或损坏：无操作（幂等）
    return { removedFiles: [], removedDirs: [], dryRun: Boolean(opts.dryRun) };
  }

  const toolFilter = opts.tools
    ? new Set(opts.tools.split(',').map((s) => s.trim()).filter(Boolean))
    : undefined;

  const removedFiles: string[] = [];
  const removedDirs: string[] = [];

  // 收集所有要删的文件路径
  const filesToDelete = new Set<string>();
  for (const entry of entries) {
    if (toolFilter && !toolFilter.has(entry.tool)) continue;
    for (const p of entry.paths) filesToDelete.add(p);
  }

  // 删文件
  for (const relPath of filesToDelete) {
    const abs = resolve(root, relPath);
    if (!opts.dryRun) {
      await rm(abs, { force: true });
    }
    removedFiles.push(relPath);
  }

  // 清理变空的目录（从最深往上，删除 skill 目录、skills 目录、工具根目录）
  const dirsToPrune = collectParentDirs([...filesToDelete]);
  for (const dir of dirsToPrune) {
    if (await isEmptyDir(resolve(root, dir))) {
      if (!opts.dryRun) await rmdir(resolve(root, dir)).catch(() => {});
      removedDirs.push(dir);
    }
  }

  // 若全部清理（无 toolFilter 或清理后无残留），删除 manifest 本身
  const allCleaned = !toolFilter || removedFiles.length === filesToDelete.size;
  if (allCleaned) {
    if (!opts.dryRun) await rm(manifestAbs, { force: true });
    removedFiles.push(MANIFEST_PATH);
  }

  return { removedFiles, removedDirs, dryRun: Boolean(opts.dryRun) };
}

/** 收集所有文件路径的祖先目录（去重，按深度降序，便于由深到浅删） */
function collectParentDirs(files: string[]): string[] {
  const dirs = new Set<string>();
  for (const f of files) {
    let dir = dirname(f);
    while (dir !== '.' && dir !== '/' && !dir.startsWith('..')) {
      dirs.add(dir);
      const parent = dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return [...dirs].sort((a, b) => b.split('/').length - a.split('/').length);
}

async function isEmptyDir(absDir: string): Promise<boolean> {
  try {
    const entries = await readdir(absDir);
    return entries.length === 0;
  } catch {
    return false; // 不存在或不可读，不算"可删的空目录"
  }
}

/** 相对项目根的安全校验（防止误删项目根） */
export function assertSafeRelativePath(relPath: string): boolean {
  // 禁止绝对路径、禁止 .. 逃逸
  if (relPath.startsWith('/')) return false;
  const normalized = relative('.', relPath);
  return !normalized.startsWith('..') && normalized !== '';
}
