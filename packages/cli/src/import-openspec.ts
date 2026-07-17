/**
 * voka import openspec —— 单向转换器。
 *
 * 读取一个 OpenSpec 项目（含 openspec/specs/ 和 openspec/changes/），转换成 voka 的
 * voka/specs/ 和 voka/changes/ 格式。不保证无损——转换报告会标注无法映射的字段。
 *
 * OpenSpec vs voka 格式差异：
 *   - OpenSpec spec：frontmatter 极少（甚至无），正文 `### Requirement:` / `#### Scenario:`
 *   - voka spec：frontmatter 必填 (schema/id/title/...)，正文 `#### REQ-N` / `#### Scenario:`
 *   - OpenSpec change delta：`## ADDED Requirements` 等
 *   - voka change delta：`## ADDED` 等（结构一致，section 名略简化）
 *
 * 映射策略：
 *   - spec id = 目录名（OpenSpec 用目录组织 domain）
 *   - title = 第一个 `# ` 标题，否则用 id
 *   - requirement 标题保持原样（OpenSpec 的 `### Requirement: X` → voka 也接受，但标注建议改为 `#### REQ-N`）
 */

import { readFile, mkdir, writeFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import chalk from 'chalk';

export interface ImportOptions {
  /** OpenSpec 项目根（含 openspec/ 目录） */
  sourceDir: string;
  /** voka 输出根 */
  targetRoot: string;
}

export interface ImportReport {
  specsImported: string[];
  changesImported: string[];
  warnings: string[];
}

export async function importOpenSpec(opts: ImportOptions): Promise<ImportReport> {
  const report: ImportReport = {
    specsImported: [],
    changesImported: [],
    warnings: [],
  };
  const openspecDir = resolve(opts.sourceDir, 'openspec');
  const specsDir = resolve(openspecDir, 'specs');
  const changesDir = resolve(openspecDir, 'changes');

  // specs
  await forEachDomainSpec(specsDir, async (domainName, content) => {
    const converted = convertSpec(domainName, content, report);
    const outPath = resolve(opts.targetRoot, 'voka', 'specs', domainName, 'spec.md');
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, converted);
    report.specsImported.push(domainName);
  });

  // changes
  await forEachDomainSpec(changesDir, async (changeName, content) => {
    const converted = convertChange(changeName, content, report);
    const outPath = resolve(opts.targetRoot, 'voka', 'changes', changeName, 'change.md');
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, converted);
    report.changesImported.push(changeName);
  });

  return report;
}

/** 遍历某目录下每个子目录里的 spec.md（OpenSpec 用 <name>/spec.md 组织） */
async function forEachDomainSpec(
  dir: string,
  fn: (name: string, content: string) => Promise<void>,
): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(dir);
  } catch {
    return; // 目录不存在，跳过
  }
  for (const entry of entries) {
    const entryPath = join(dir, entry);
    const s = await stat(entryPath);
    if (!s.isDirectory()) continue;
    // OpenSpec: <name>/spec.md（主 spec）或 <change>/specs/<domain>/spec.md（delta）
    const specFile = join(entryPath, 'spec.md');
    try {
      const content = await readFile(specFile, 'utf8');
      await fn(entry, content);
    } catch {
      // 可能是 change 里的 specs/ 子目录结构，递归找一层
      const innerSpecs = join(entryPath, 'specs');
      try {
        const inner = await readdir(innerSpecs);
        for (const d of inner) {
          const innerFile = join(innerSpecs, d, 'spec.md');
          try {
            const content = await readFile(innerFile, 'utf8');
            await fn(`${entry}--${d}`, content);
          } catch {
            /* skip */
          }
        }
      } catch {
        /* skip */
      }
    }
  }
}

/** 把 OpenSpec spec 转成 voka spec */
function convertSpec(id: string, content: string, report: ImportReport): string {
  const parsed = splitFrontmatter(content);
  const body = parsed.body;
  const title = extractTitle(body) ?? humanize(id);

  // OpenSpec 没有 requires/produces 等字段 —— 标注为信息丢失但可补
  if (Object.keys(parsed.frontmatter).length > 0) {
    report.warnings.push(
      `spec "${id}": OpenSpec frontmatter fields dropped (voka uses different schema)`,
    );
  }

  // OpenSpec 用 `### Requirement:`（无外层 section）；voka 要求 `## Requirements` section。
  // 转换器负责适配：若正文没有 ## Requirements 但有 ### Requirement:，注入一个 section。
  const adaptedBody = adaptRequirementsSection(body);
  if (adaptedBody !== body) {
    report.warnings.push(
      `spec "${id}": wrapped OpenSpec "### Requirement:" items into a "## Requirements" section`,
    );
  }

  return `---
schema: spec@1
id: ${id}
title: ${title}
status: accepted
requires: []
produces: []
tags: []
owners: []
applies-skills: []
---

${adaptedBody.trim()}
`;
}

/**
 * 若正文有 `### Requirement:` 但没有 `## Requirements` section，
 * 在第一个 requirement 前插入 `## Requirements` 标题，让转换结果通过 voka 校验。
 */
function adaptRequirementsSection(body: string): string {
  if (/^##\s+Requirements\b/mi.test(body)) return body; // 已有
  const reqRe = /^###\s+Requirement:/m;
  if (!reqRe.test(body)) return body; // 无 requirement 项，不动
  // 在第一个 ### Requirement: 前插入 section 标题
  return body.replace(reqRe, '## Requirements\n\n### Requirement:');
}

/** 把 OpenSpec change/delta 转成 voka change */
function convertChange(id: string, content: string, report: ImportReport): string {
  const parsed = splitFrontmatter(content);
  const body = parsed.body;
  const title = extractTitle(body) ?? humanize(id);

  report.warnings.push(
    `change "${id}": target-spec unknown from OpenSpec import — set manually`,
  );

  return `---
schema: change@1
id: ${id}
title: ${title}
target-spec: TODO-set-target-spec
status: draft
requires: []
---

${body.trim()}
`;
}

// ─── helpers ────────────────────────────────────────────────────────────────
function splitFrontmatter(content: string): { frontmatter: Record<string, unknown>; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)?$/.exec(content);
  if (!m) return { frontmatter: {}, body: content };
  return { frontmatter: {}, body: m[2] ?? '' };
}

function extractTitle(body: string): string | undefined {
  const m = /^#\s+(.+)$/m.exec(body);
  return m?.[1].trim();
}

function humanize(id: string): string {
  return id
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** CLI 友好的报告输出 */
export function renderImportReport(report: ImportReport): string {
  const lines: string[] = [];
  lines.push(chalk.green(`✓ Imported ${report.specsImported.length} spec(s), ${report.changesImported.length} change(s)`));
  for (const s of report.specsImported) lines.push(chalk.gray(`  spec:  ${s}`));
  for (const c of report.changesImported) lines.push(chalk.gray(`  change: ${c}`));
  if (report.warnings.length > 0) {
    lines.push('');
    lines.push(chalk.yellow(`⚠ ${report.warnings.length} warning(s) — review before validating:`));
    for (const w of report.warnings) lines.push(chalk.gray(`  - ${w}`));
  }
  lines.push('');
  lines.push(chalk.cyan('Next: run `voka validate` to check the imported artifacts.'));
  return lines.join('\n');
}
