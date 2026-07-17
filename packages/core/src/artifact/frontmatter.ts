/**
 * YAML frontmatter 解析。
 *
 * Voka 的 artifact 统一形态：
 *   ---
 *   <yaml frontmatter>
 *   ---
 *   <markdown body>
 *
 * frontmatter 用 `yaml` 库解析（支持多行字符串、注释等），body 保持原样。
 */

import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';

/**
 * 匹配开头的 `---\n...\n---\n` 块。使用普通 ^ 锚（JS 正则无 \A）。
 * 非 greedy 捕获 frontmatter，剩余为 body。
 */
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)?$/;

export interface ParsedFrontmatter {
  frontmatter: Record<string, unknown>;
  body: string;
}

/**
 * 把 artifact 文件内容拆成 frontmatter + body。
 * @param content 文件原始内容
 * @throws 若 frontmatter 块缺失或 YAML 解析失败
 */
export function parseFrontmatter(content: string): ParsedFrontmatter {
  const match = FRONTMATTER_RE.exec(content);
  if (!match) {
    throw new FrontmatterError('Missing YAML frontmatter block (expected leading ---)');
  }
  const [, rawYaml, body] = match;
  if (!rawYaml || !rawYaml.trim()) {
    throw new FrontmatterError('Empty frontmatter block');
  }
  let frontmatter: unknown;
  try {
    frontmatter = parseYaml(rawYaml);
  } catch (e) {
    throw new FrontmatterError(`Invalid YAML: ${(e as Error).message}`);
  }
  if (frontmatter === null || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
    throw new FrontmatterError(
      'Frontmatter must be a YAML mapping (object), not a scalar or array',
    );
  }
  return { frontmatter: frontmatter as Record<string, unknown>, body: body ?? '' };
}

/** 把 frontmatter + body 重新拼回文件内容（生成器/写入用） */
export function stringifyFrontmatter(frontmatter: Record<string, unknown>, body: string): string {
  const fm = stringifyYaml(frontmatter).trimEnd();
  return `---\n${fm}\n---\n\n${body.trimStart()}`;
}

export class FrontmatterError extends Error {
  override readonly name = 'FrontmatterError';
}
