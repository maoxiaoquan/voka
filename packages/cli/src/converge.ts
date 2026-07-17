/**
 * voka converge —— 历史项目收敛(brownfield)。
 *
 * 扫描一个代码目录，产出一份 "discovered" 状态的 spec 草稿 + 给 AI 的填充提示。
 *
 * 设计：CLI 不内置 LLM，所以只负责"扫描结构 + 产出骨架 + 提示"。
 * 真正读懂代码、把 spec 写实的部分，交给用户的 AI（Claude/Codex）——它读这份草稿
 * 和代码，补全 Requirements/Scenarios。这是 spec-first 与 brownfield 的桥梁：
 * 不要求人肉读代码写 spec，但也不假装 CLI 能理解代码。
 *
 * 流程：
 *   1. 扫描目录，收集文件清单、语言分布、导出符号（粗）
 *   2. 产出 voka/specs/<id>/spec.md（status: discovered）
 *   3. 在 spec 正文末尾附一段 "## TODO: fill from code" 提示，让 AI 接手
 */

import { readdir, stat, readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join, relative, dirname, extname } from 'node:path';
import chalk from 'chalk';

export interface ConvergeOptions {
  /** 要扫描的代码目录（相对 cwd 或绝对） */
  sourceDir: string;
  /** 项目根（voka/ 所在地） */
  rootDir: string;
  /** 生成的 spec id */
  id: string;
  /** spec 标题 */
  title?: string;
  /** 最大文件数（防超大目录） */
  maxFiles?: number;
}

export interface ConvergeResult {
  /** 生成的 spec 相对路径 */
  specPath: string;
  /** 扫描到的文件数 */
  fileCount: number;
  /** 检测到的主要语言（按扩展名） */
  languages: Record<string, number>;
  /** 检测到的导出符号样例（供 AI 参考） */
  symbols: string[];
  /** 是否覆盖了已存在的 spec */
  overwritten: boolean;
}

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.next',
  'target',
  'venv',
  '__pycache__',
  '.cache',
  'coverage',
  '.idea',
  '.vscode',
]);
const CODE_EXTS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.py', '.java', '.kt', '.go', '.rs', '.rb',
  '.php', '.cs', '.swift', '.vue', '.svelte',
]);

export async function converge(opts: ConvergeOptions): Promise<ConvergeResult> {
  const root = resolve(opts.rootDir);
  const source = resolve(opts.sourceDir);
  const maxFiles = opts.maxFiles ?? 200;

  // 1. 扫描
  const files = await collectCodeFiles(source, maxFiles);
  const languages = countByLanguage(files);
  const symbols = await sampleSymbols(files.slice(0, 30));

  // 2. 生成 spec
  const id = opts.id;
  const title = opts.title ?? humanize(id);
  const specRelPath = `voka/specs/${id}/spec.md`;
  const specAbs = resolve(root, specRelPath);

  let overwritten = false;
  try {
    await stat(specAbs);
    overwritten = true;
  } catch {
    // 不存在
  }

  const content = buildSpec({
    id,
    title,
    sourceRelPath: relative(root, source) || opts.sourceDir,
    fileCount: files.length,
    languages,
    symbols,
  });

  await mkdir(dirname(specAbs), { recursive: true });
  await writeFile(specAbs, content);

  return {
    specPath: specRelPath,
    fileCount: files.length,
    languages,
    symbols,
    overwritten,
  };
}

/** 递归收集代码文件（忽略依赖/构建目录） */
async function collectCodeFiles(dir: string, maxFiles: number): Promise<string[]> {
  const out: string[] = [];
  async function walk(d: string): Promise<void> {
    if (out.length >= maxFiles) return;
    let entries: import('node:fs').Dirent[];
    try {
      entries = await readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= maxFiles) return;
      if (e.isDirectory()) {
        if (IGNORED_DIRS.has(e.name) || e.name.startsWith('.')) continue;
        await walk(join(d, e.name));
      } else if (e.isFile()) {
        if (CODE_EXTS.has(extname(e.name).toLowerCase())) {
          out.push(join(d, e.name));
        }
      }
    }
  }
  await walk(dir);
  return out;
}

function countByLanguage(files: string[]): Record<string, number> {
  const m: Record<string, number> = {};
  for (const f of files) {
    const ext = extname(f).toLowerCase().slice(1);
    if (ext) m[ext] = (m[ext] ?? 0) + 1;
  }
  return Object.fromEntries(
    Object.entries(m).sort((a, b) => b[1] - a[1]),
  );
}

/** 粗采样导出/定义符号（export / function / class / def 等），给 AI 作参考 */
async function sampleSymbols(files: string[]): Promise<string[]> {
  const symbols: string[] = [];
  const re = /^\s*(export\s+(?:default\s+)?(?:async\s+)?(?:function|class|const|let)\s+([A-Za-z_$][\w$]*)|def\s+([A-Za-z_][\w]*)|(?:public|private|static)\s+([A-Za-z_][\w]*))/m;
  for (const f of files) {
    if (symbols.length >= 40) break;
    try {
      const content = await readFile(f, 'utf8');
      const lines = content.split('\n').slice(0, 200);
      for (const line of lines) {
        const m = re.exec(line);
        const name = m?.[2] ?? m?.[3] ?? m?.[4];
        if (name && !symbols.includes(name)) {
          symbols.push(name);
        }
      }
    } catch {
      /* skip */
    }
  }
  return symbols.slice(0, 30);
}

function buildSpec(args: {
  id: string;
  title: string;
  sourceRelPath: string;
  fileCount: number;
  languages: Record<string, number>;
  symbols: string[];
}): string {
  const langList = Object.entries(args.languages)
    .map(([k, v]) => `${k} (${v})`)
    .join(', ');
  const symbolList = args.symbols.length > 0
    ? args.symbols.map((s) => `- ${s}`).join('\n')
    : '- (none detected — read the code manually)';

  return `---
schema: spec@1
id: ${args.id}
title: ${args.title}
status: discovered
requires: []
produces: []
tags: [brownfield, discovered]
owners: []
applies-skills: []
---

# ${args.title}

> ⚠️ **status: discovered** — This spec was reverse-generated from existing code by
> \`voka converge\`. It describes what the code *currently does*, not what it *should* do.
> Review it against intent, then change status to \`accepted\` (code is correct) or
> \`converging\` (code needs to migrate to match intent).

## Discovered From
- **Source**: \`${args.sourceRelPath}\`
- **Files scanned**: ${args.fileCount}
- **Languages**: ${langList || 'unknown'}

## Detected Symbols (sample)
${symbolList}

## TODO: Fill Requirements From Code
<!--
  This section is intentionally empty. An AI agent (Claude / Codex) should:
  1. Read the source files listed above
  2. Write Requirements as observable behavior the code CURRENTLY implements
  3. Write Scenarios (WHEN/THEN) that describe the current behavior
  4. Flag anything that looks like a bug or drift as an open question

  Then a human reviews. If the code is correct → status: accepted.
  If the code needs to change → status: converging, and open a change.
-->

## Requirements
<!-- #### REQ-1 <describe current behavior> -->
<!-- #### Scenario: <name> -->
<!-- - WHEN ... -->
<!-- - THEN ... -->

## Open Questions (drift / bugs / surprises)
<!-- - Anything the code does that surprised you, or looks wrong -->
`;
}

function humanize(id: string): string {
  return id
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** CLI 成功提示 */
export function announceConverge(r: ConvergeResult): string {
  const langList = Object.entries(r.languages)
    .map(([k, v]) => `${k}:${v}`)
    .join(' ');
  return `${chalk.green('✓ Converged')} ${chalk.cyan(r.specPath)}
  ${chalk.gray(`scanned ${r.fileCount} files (${langList || 'no code'})`)}
  ${chalk.gray(`status: discovered — review it, then accept or converge`)}
  ${r.overwritten ? chalk.yellow('(overwrote existing spec)') : ''}
  ${chalk.gray('Next: ask your AI to read the source and fill the Requirements section')}`;
}
