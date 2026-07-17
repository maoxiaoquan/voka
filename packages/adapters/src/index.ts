/**
 * @viko/adapters —— 跨平台适配器。
 *
 * 给定 viko artifact，生成各 AI 工具约定目录下的文件。
 */

export * from './contract.js';
export { derivedFrom, registry, listToolIds, getAdapter, resolveTools } from './registry.js';
export { claudeAdapter, generateClaudeSkill, generateClaudeCommands, CLAUDE_ROOT_DIR } from './tools/claude.js';
export { emitSkillMarkdown, emitSkillFrontmatter } from './shared/yaml.js';
