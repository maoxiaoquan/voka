/**
 * 共享：YAML frontmatter 输出。
 *
 * Claude / Cursor / Windsurf / Codex 等工具都吃 `SKILL.md` + YAML frontmatter，
 * 只是根目录不同。这里集中产出标准 frontmatter，各 adapter 复用。
 *
 * 注意：只保留各工具通用的字段（name + description），去掉 viko 自有的扩展字段
 * （applies-to / references / schema）——那些是 viko 内部 DAG 用的，工具不需要也不认识。
 */

import { stringify as stringifyYaml } from 'yaml';

/** skill 生成时的最小 frontmatter（各工具通用） */
export interface SkillToolFrontmatter {
  name: string;
  description: string;
}

/** 输出工具能识别的 SKILL.md frontmatter（仅 name + description） */
export function emitSkillFrontmatter(fm: SkillToolFrontmatter): string {
  // 只保留 name + description，剔除 viko 内部字段，保证工具兼容
  const clean: SkillToolFrontmatter = {
    name: fm.name,
    description: fm.description,
  };
  return `---\n${stringifyYaml(clean).trimEnd()}\n---\n\n`;
}

/** 把 frontmatter + 正文拼成完整 SKILL.md */
export function emitSkillMarkdown(fm: SkillToolFrontmatter, body: string): string {
  return `${emitSkillFrontmatter(fm)}${body.trim()}\n`;
}
