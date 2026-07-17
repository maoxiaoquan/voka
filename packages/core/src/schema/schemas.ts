/**
 * 各 artifact 的 frontmatter schema 定义（zod）。
 *
 * 这是 Voka 标准层（自定标准）的核心。每种 artifact 的字段约束在这里集中声明，
 * validate-spec / validate-change / ... 复用这些 schema。
 *
 * 设计原则：
 *   - frontmatter 字段尽量少、语义清晰
 *   - 跨引用字段（requires / applies-to / claimed-tasks 等）单独标注，供 DAG 构建
 *   - skill.description 强制 "When 句式"（≤1024 字符）—— 沿用 Superpowers 经验
 */

import { z } from 'zod';

/** kebab-case id：只允许小写字母、数字、短横线 */
const kebabId = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case (lowercase, digits, hyphens)');

/**
 * session id：允许 `--` 分隔（<branch>--<author> 约定），用于并发隔离。
 * 形如 main--alice、feature-auth--bob。
 */
const sessionId = z
  .string()
  .regex(
    /^[a-z0-9]+(--?[a-z0-9]+)*$/,
    'must be lowercase, digits, hyphens (branch--author allowed)',
  );

/** artifact schema 版本，形如 "spec@1" */
const schemaRef = z.string().regex(/^(spec|change|skill|workflow|session)@\d+$/);

// ─── SPEC ───────────────────────────────────────────────────────────────────
/** spec 的 frontmatter：描述系统某部分的契约 */
export const SpecFrontmatter = z.object({
  schema: schemaRef,
  id: kebabId,
  title: z.string().min(1),
  // proposed(草拟) | accepted(已接受) | deprecated(废弃)
  // | discovered(brownfield: 从现有代码反向发现，未经人确认)
  // | converging(brownfield: 正在迁移代码以符合 spec)
  status: z
    .enum(['proposed', 'accepted', 'deprecated', 'discovered', 'converging'])
    .default('proposed'),
  /** DAG 边：本 spec 依赖的其他 spec id */
  requires: z.array(kebabId).default([]),
  /** 本 spec 产出的 artifact 类型（api-contract / data-model 等） */
  produces: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  owners: z.array(z.string()).default([]),
  /** 跨引用：哪些 skill 适用于本 spec（skill.name） */
  'applies-skills': z.array(kebabId).default([]),
});

// ─── CHANGE ─────────────────────────────────────────────────────────────────
/** change 的 frontmatter：对 spec 的增量提案 */
export const ChangeFrontmatter = z.object({
  schema: schemaRef,
  id: kebabId,
  title: z.string().min(1),
  /** DAG 边：作用于哪个 spec */
  'target-spec': kebabId,
  status: z.enum(['draft', 'in-review', 'accepted', 'archived']).default('draft'),
  /** 依赖的前置 change id */
  requires: z.array(kebabId).default([]),
});

// ─── SKILL ──────────────────────────────────────────────────────────────────
/** skill 的 frontmatter：教 agent "何时做某事" */
export const SkillFrontmatter = z.object({
  schema: schemaRef,
  /** DAG 节点 id（skill 用 name 作为 id） */
  name: kebabId,
  /** 只写 When 不写 What，≤1024 字符 —— 防止 agent 走捷径 */
  description: z.string().min(1).max(1024),
  /** 跨引用：适用于哪些 spec 的需求 */
  'applies-to': z.array(z.string()).default([]),
  /** progressive disclosure：相对路径引用，禁用 @ 强加载 */
  references: z.array(z.string()).default([]),
});

// ─── WORKFLOW ───────────────────────────────────────────────────────────────
/** workflow step：可引用 skill/command，或仅产出文件（纯中间节点） */
export const WorkflowStep = z.object({
  id: kebabId,
  'uses-skill': kebabId.optional(),
  'uses-command': z.string().optional(),
  produces: z.array(z.string()).default([]),
  handoffs: z.array(kebabId).default([]),
}).refine(
  (s) => Boolean(s['uses-skill'] || s['uses-command']) || s.produces.length > 0,
  {
    message: 'step must have uses-skill, uses-command, or produces (a bare no-op step is not allowed)',
  },
);

/** workflow 的 frontmatter：把 step 声明式串起来 */
export const WorkflowFrontmatter = z.object({
  schema: schemaRef,
  name: kebabId,
  description: z.string().min(1),
  steps: z.array(WorkflowStep).default([]),
  'done-when': z.array(z.string()).default([]),
});

// ─── SESSION（开发状态持久化层 —— 核心卖点） ───────────────────────────────
/** session 的 frontmatter：记录一条开发线的当前状态，支持换工具/中断续上 */
export const SessionFrontmatter = z.object({
  schema: schemaRef,
  /** session id，建议 <branch>--<author> 形式，便于并发隔离 */
  id: sessionId,
  title: z.string().min(1),
  /** 这条开发线针对的 spec（DAG 边） */
  'target-spec': kebabId.optional(),
  /** 当前正进行的 task 列表 */
  'current-tasks': z.array(z.string()).default([]),
  /** 已完成的 task（对应 tasks.md 的勾选） */
  'completed-tasks': z.array(z.string()).default([]),
  /** 下一步计划（自然语言） */
  'next-steps': z.array(z.string()).default([]),
  /** 未决问题，换工具时接手者必读 */
  'open-questions': z.array(z.string()).default([]),
  /** 最后更新的 agent / 工具（claude / codex / ...）+ 时间 */
  'last-agent': z.string().optional(),
  'updated-at': z.string().optional(),
});

export type SpecFrontmatterT = z.infer<typeof SpecFrontmatter>;
export type ChangeFrontmatterT = z.infer<typeof ChangeFrontmatter>;
export type SkillFrontmatterT = z.infer<typeof SkillFrontmatter>;
export type WorkflowFrontmatterT = z.infer<typeof WorkflowFrontmatter>;
export type SessionFrontmatterT = z.infer<typeof SessionFrontmatter>;
