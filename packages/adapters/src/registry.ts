/**
 * Adapter 注册表 + derivedFrom 派生机制。
 *
 * 核心设计：claude-like 工具（cursor/windsurf/codex/crush 等）只改 rootDir 和 id/label，
 * 用 derivedFrom 派生，无需写新文件。只有语法 flavor 不同的工具（如 json 的 copilot）
 * 才需要单独 adapter。
 */

import {
  type DeriveOptions,
  type GenerateInput,
  type GenerateOutput,
  type ToolAdapter,
} from './contract.js';
import { claudeAdapter, generateClaudeSkill, generateClaudeCommands } from './tools/claude.js';

/**
 * 从一个 base adapter 派生新 adapter：复用其 generate 逻辑，只覆盖 id/label/rootDir。
 * 用于 claude-like 工具。
 */
export function derivedFrom(base: ToolAdapter, opts: DeriveOptions): ToolAdapter {
  // 对 claude base 特化：复用 skill/command 生成但换 rootDir
  const isClaudeBase = base.id === 'claude';
  return {
    id: opts.id,
    label: opts.label,
    syntaxFlavor: base.syntaxFlavor,
    supportedKinds: base.supportedKinds,
    generate(input: GenerateInput): GenerateOutput[] {
      if (isClaudeBase && input.kind === 'skill') {
        return generateClaudeSkill(input, opts.rootDir);
      }
      if (isClaudeBase && input.kind === 'command') {
        return generateClaudeCommands(input, opts.rootDir);
      }
      return base.generate(input);
    },
  };
}

// ─── 工具注册 ────────────────────────────────────────────────────────────────
// 90% 的工具靠 derivedFrom 一行声明即可支持：
const cursorAdapter = derivedFrom(claudeAdapter, {
  id: 'cursor',
  label: 'Cursor',
  rootDir: '.cursor',
});
const windsurfAdapter = derivedFrom(claudeAdapter, {
  id: 'windsurf',
  label: 'Windsurf',
  rootDir: '.windsurf',
});
const codexAdapter = derivedFrom(claudeAdapter, {
  id: 'codex',
  label: 'OpenAI Codex',
  rootDir: '.codex',
});
const crushAdapter = derivedFrom(claudeAdapter, {
  id: 'crush',
  label: 'Crush',
  rootDir: '.crush',
});
const geminiAdapter = derivedFrom(claudeAdapter, {
  id: 'gemini',
  label: 'Gemini CLI',
  rootDir: '.gemini',
});

/** 全部已注册 adapter，按 id 索引 */
export const registry: Record<string, ToolAdapter> = {
  claude: claudeAdapter,
  cursor: cursorAdapter,
  windsurf: windsurfAdapter,
  codex: codexAdapter,
  crush: crushAdapter,
  gemini: geminiAdapter,
};

/** 列出所有已注册工具 id（稳定排序，给 CLI 展示用） */
export function listToolIds(): string[] {
  return Object.keys(registry).sort();
}

/** 取一个 adapter，不存在则抛错 */
export function getAdapter(id: string): ToolAdapter {
  const a = registry[id];
  if (!a) {
    throw new Error(
      `Unknown tool "${id}". Known tools: ${listToolIds().join(', ')}`,
    );
  }
  return a;
}

/** 解析 --tools claude,cursor 参数，返回 adapter 列表 */
export function resolveTools(spec: string | undefined): ToolAdapter[] {
  if (!spec || spec === 'all') {
    return listToolIds().map((id) => registry[id]);
  }
  const ids = spec
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return ids.map((id) => getAdapter(id));
}
