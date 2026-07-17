/**
 * Claude Code adapter —— 基准 adapter。
 *
 * 约定目录（项目级）：
 *   .claude/skills/<name>/SKILL.md
 *   .claude/skills/<name>/<referenced-files>
 *
 * frontmatter 只保留 name + description（Claude 不认 viko 的扩展字段）。
 * Cursor / Windsurf / Codex 等通过 derivedFrom 复用本 adapter，仅改 rootDir。
 */

import {
  type GenerateInput,
  type GenerateOutput,
  type ToolAdapter,
  SKILL_ENTRY_FILENAME,
} from '../contract.js';
import { emitSkillMarkdown } from '../shared/yaml.js';

/** Claude 项目的工具根目录（相对项目根） */
export const CLAUDE_ROOT_DIR = '.claude';

/**
 * 生成 Claude 风格的 skill 文件。可被其他 adapter 复用（传入 rootDir）。
 */
export function generateClaudeSkill(
  input: GenerateInput,
  rootDir: string,
): GenerateOutput[] {
  const out: GenerateOutput[] = [];
  const skillDir = `${rootDir}/skills/${input.id}`;
  const name = String(input.frontmatter.name ?? input.id);
  const description = String(input.frontmatter.description ?? '');

  out.push({
    path: `${skillDir}/${SKILL_ENTRY_FILENAME}`,
    content: emitSkillMarkdown({ name, description }, input.body),
  });

  // progressive disclosure 引用文件原样拷贝
  if (input.assets) {
    for (const [relPath, content] of Object.entries(input.assets)) {
      out.push({ path: `${skillDir}/${relPath}`, content });
    }
  }
  return out;
}

/**
 * 把一个 workflow 生成成一组 Claude slash command（每个 step 一个）。
 * 命名：<workflow-name>-<step-id>，如 spec-driven-specify。
 * 可被其他 adapter 复用（传入 rootDir）。
 */
export function generateClaudeCommands(
  input: GenerateInput,
  rootDir: string,
): GenerateOutput[] {
  const out: GenerateOutput[] = [];
  const workflowName = input.id;
  const steps = Array.isArray(input.frontmatter.steps) ? input.frontmatter.steps : [];
  const workflowDesc = String(input.frontmatter.description ?? '');

  for (const step of steps) {
    if (typeof step !== 'object' || step === null) continue;
    const s = step as Record<string, unknown>;
    const stepId = String(s.id ?? '');
    if (!stepId) continue;
    const cmdName = `${workflowName}-${stepId}`;
    const usesSkill = s['uses-skill'] ? String(s['uses-skill']) : '';
    const usesCommand = s['uses-command'] ? String(s['uses-command']) : '';
    const produces = Array.isArray(s.produces) ? s.produces.map(String) : [];

    const desc = `Step "${stepId}" of the ${workflowName} workflow. ${workflowDesc}`.slice(0, 200);
    const body = renderCommandBody(workflowName, stepId, usesSkill, usesCommand, produces);
    out.push({
      path: `${rootDir}/commands/${cmdName}.md`,
      content: `---\ndescription: ${desc}\n---\n\n${body}`,
    });
  }
  return out;
}

function renderCommandBody(
  workflowName: string,
  stepId: string,
  usesSkill: string,
  usesCommand: string,
  produces: string[],
): string {
  const lines: string[] = [];
  lines.push(`# ${workflowName} → ${stepId}\n`);
  lines.push(`You are executing step **${stepId}** of the **${workflowName}** workflow.\n`);
  if (usesSkill) {
    lines.push(`**Use the \`${usesSkill}\` skill** for this step (invoke it before acting).`);
  }
  if (usesCommand) {
    lines.push(`Run: \`${usesCommand}\``);
  }
  if (produces.length > 0) {
    lines.push(`This step must produce: ${produces.join(', ')}.`);
  }
  lines.push('');
  lines.push('After completing this step:');
  lines.push('1. Update the session file (`viko/sessions/...`) with progress + next step.');
  lines.push('2. Run `viko validate` if you changed specs.');
  lines.push('3. Hand off to the next workflow step.');
  return lines.join('\n');
}

export const claudeAdapter: ToolAdapter = {
  id: 'claude',
  label: 'Claude Code',
  syntaxFlavor: 'yaml-fm',
  supportedKinds: ['skill', 'command'],
  generate(input: GenerateInput): GenerateOutput[] {
    if (input.kind === 'skill') {
      return generateClaudeSkill(input, CLAUDE_ROOT_DIR);
    }
    if (input.kind === 'command') {
      return generateClaudeCommands(input, CLAUDE_ROOT_DIR);
    }
    return [];
  },
};
