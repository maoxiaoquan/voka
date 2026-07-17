/**
 * Artifact 校验器：把 RawArtifact（未校验）用对应 schema 校验成 LoadedArtifact。
 *
 * 两层校验：
 *   1. frontmatter：用 schemas.ts 的 zod schema
 *   2. 正文 section：spec 强制 `#### REQ-N` / `#### Scenario:`，change 强制 `## ADDED|MODIFIED|...`
 *
 * 校验只产出 ValidationError 列表，不抛异常（便于一次性收集所有问题）。
 */

import type {
  ArtifactKind,
  LoadedArtifact,
  RawArtifact,
  ValidationError,
} from '../artifact/types.js';
import {
  ChangeFrontmatter,
  SessionFrontmatter,
  SkillFrontmatter,
  SpecFrontmatter,
  WorkflowFrontmatter,
} from '../schema/schemas.js';

export interface ValidateResult {
  artifact: LoadedArtifact;
  errors: ValidationError[];
}

/** 校验单个 raw artifact */
export function validateArtifact(raw: RawArtifact): ValidateResult {
  const errors: ValidationError[] = [];
  const fmResult = validateFrontmatter(raw.kind, raw.frontmatter, raw.relativePath, errors);
  if (!fmResult) {
    return {
      // 校验失败仍返回一个最小 LoadedArtifact，便于后续跳过但保留报错
      artifact: {
        path: raw.path,
        relativePath: raw.relativePath,
        kind: raw.kind,
        frontmatter: raw.frontmatter,
        body: raw.body,
        id: '<invalid>',
      },
      errors,
    };
  }

  // 正文 section 校验
  validateBody(raw.kind, raw.body, raw.relativePath, errors);

  const id = extractId(raw.kind, fmResult);
  const artifact: LoadedArtifact = {
    path: raw.path,
    relativePath: raw.relativePath,
    kind: raw.kind,
    frontmatter: fmResult,
    body: raw.body,
    id,
  };
  return { artifact, errors };
}

type AnyFm =
  | ReturnType<typeof SpecFrontmatter.parse>
  | ReturnType<typeof ChangeFrontmatter.parse>
  | ReturnType<typeof SkillFrontmatter.parse>
  | ReturnType<typeof WorkflowFrontmatter.parse>
  | ReturnType<typeof SessionFrontmatter.parse>;

function validateFrontmatter(
  kind: ArtifactKind,
  fm: Record<string, unknown>,
  path: string,
  errors: ValidationError[],
): AnyFm | undefined {
  const schema = schemaForKind(kind);
  const result = schema.safeParse(fm);
  if (!result.success) {
    for (const issue of result.error.issues) {
      errors.push({
        code: 'INVALID_FRONTMATTER',
        message: `frontmatter: ${issue.path.join('.')} ${issue.message}`,
        path,
      });
    }
    return undefined;
  }
  return result.data as AnyFm;
}

function schemaForKind(kind: ArtifactKind) {
  switch (kind) {
    case 'spec':
      return SpecFrontmatter;
    case 'change':
      return ChangeFrontmatter;
    case 'skill':
      return SkillFrontmatter;
    case 'workflow':
      return WorkflowFrontmatter;
    case 'session':
      return SessionFrontmatter;
  }
}

function extractId(kind: ArtifactKind, fm: AnyFm): string {
  const o = fm as Record<string, unknown>;
  if (kind === 'skill' || kind === 'workflow') return String(o.name);
  if (kind === 'session') return String(o.id);
  return String(o.id);
}

/** 正文 section 校验（沿用 OpenSpec 验证过的工程约束） */
function validateBody(
  kind: ArtifactKind,
  body: string,
  path: string,
  errors: ValidationError[],
): void {
  if (kind === 'spec') {
    if (!/^##\s+Requirements/m.test(body)) {
      errors.push({
        code: 'MISSING_SECTION',
        message: 'spec body must contain a "## Requirements" section',
        path,
      });
    }
    // 需求项必须用 #### REQ-N（防止用 ### 或 bullet 导致静默失败）
    const hasReq = /^####\s+REQ-\d+/m.test(body);
    const hasAnyReq = /(^|\n)#{2,5}\s+REQ-\d+/m.test(body);
    if (hasAnyReq && !hasReq) {
      errors.push({
        code: 'MALFORMED_HEADING',
        message: 'requirements must use exactly "#### REQ-N" (4 hashes)',
        path,
      });
    }
  }
  if (kind === 'change') {
    const hasDeltaSection = /^##\s+(ADDED|MODIFIED|REMOVED|RENAMED)/m.test(body);
    if (!hasDeltaSection) {
      errors.push({
        code: 'MISSING_SECTION',
        message: 'change body must contain at least one of: ## ADDED / ## MODIFIED / ## REMOVED / ## RENAMED',
        path,
      });
    }
  }
}
