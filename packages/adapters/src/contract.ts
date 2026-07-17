/**
 * ToolAdapter 接口 —— 跨平台能力的契约源头。
 *
 * 一个 adapter 负责：给定一个已加载的 voka artifact，返回该工具约定目录下要写出的物理文件。
 * 同一份 skill，经不同 adapter 生成到各自目录（.claude/skills/、.cursor/skills/ 等）。
 *
 * 设计目标：90% 的新工具靠 5 行配置（derivedFrom）即可支持，只有语法 flavor 不同的工具才需写代码。
 */

/** voka 能生成到工具的 artifact 种类 */
export type GeneratableKind = 'skill' | 'command';

/** 工具识别的 frontmatter / 文件语法 */
export type SyntaxFlavor = 'yaml-fm' | 'pure-md' | 'json';

/** 生成器输入：一个已加载并校验过的 artifact */
export interface GenerateInput {
  /** artifact kind（目前支持 skill；command 留给 workflow 层） */
  kind: GeneratableKind;
  /** 稳定 id（skill.name） */
  id: string;
  /** 校验后的 frontmatter */
  frontmatter: Record<string, unknown>;
  /** 正文 markdown */
  body: string;
  /** 该 artifact 目录下的附属文件（progressive disclosure 引用文件），相对 artifact 目录的路径 -> 内容 */
  assets?: Record<string, string>;
}

/** 生成器输出：一个要写出的物理文件 */
export interface GenerateOutput {
  /** 相对项目根的路径（已含工具目录前缀，如 .claude/skills/tdd/SKILL.md） */
  path: string;
  content: string;
}

/** 安装位置解析结果 */
export interface ResolvedTarget {
  /** 工具根目录（相对项目根，如 .claude 或 ~/.claude） */
  rootDir: string;
}

export interface ToolAdapter {
  /** 工具唯一 id，如 'claude' */
  readonly id: string;
  /** 显示名，如 'Claude Code' */
  readonly label: string;
  /** 该工具支持的语法 flavor */
  readonly syntaxFlavor: SyntaxFlavor;
  /** 该工具能消费的 artifact 种类 */
  readonly supportedKinds: GeneratableKind[];

  /**
   * 给定一个 artifact，返回要写出的物理文件列表。
   * 一个 skill 可能拆成多个文件（SKILL.md + 引用的子文件）。
   */
  generate(input: GenerateInput): GenerateOutput[];
}

/**
 * 从一个已有 adapter 派生新工具 —— 只覆盖 id/label/rootDir。
 * 用于 claude-like 工具（cursor/windsurf/crush 等），无需写新文件。
 */
export interface DeriveOptions {
  id: string;
  label: string;
  /** 新的工具根目录（相对项目根） */
  rootDir: string;
}

/**
 * 把 skill 文件名规范化为该工具期望的名字。
 * Claude/Cursor/Codex 都用 SKILL.md；此处集中定义避免散落。
 */
export const SKILL_ENTRY_FILENAME = 'SKILL.md';
