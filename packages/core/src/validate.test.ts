import { describe, it, expect } from 'vitest';
import { validateArtifact } from './validate/validate.js';
import type { RawArtifact } from './artifact/types.js';

function raw(kind: RawArtifact['kind'], fm: Record<string, unknown>, body: string): RawArtifact {
  return { path: '/x.md', relativePath: 'x.md', kind, frontmatter: fm, body };
}

describe('validateArtifact — spec', () => {
  it('合法 spec 通过', () => {
    const r = raw('spec', { schema: 'spec@1', id: 'auth', title: 'Auth' }, '## Requirements\n#### REQ-1 login');
    const { errors } = validateArtifact(r);
    expect(errors).toHaveLength(0);
  });

  it('缺 Requirements section 报 MISSING_SECTION', () => {
    const r = raw('spec', { schema: 'spec@1', id: 'auth', title: 'Auth' }, '## Purpose\n...');
    const { errors } = validateArtifact(r);
    expect(errors.some((e) => e.code === 'MISSING_SECTION')).toBe(true);
  });

  it('REQ 用三级标题报 MALFORMED_HEADING', () => {
    const r = raw('spec', { schema: 'spec@1', id: 'auth', title: 'Auth' }, '## Requirements\n### REQ-1 login');
    const { errors } = validateArtifact(r);
    expect(errors.some((e) => e.code === 'MALFORMED_HEADING')).toBe(true);
  });

  it('id 非 kebab-case 报 INVALID_FRONTMATTER', () => {
    const r = raw('spec', { schema: 'spec@1', id: 'Auth!', title: 'Auth' }, '## Requirements\n#### REQ-1');
    const { errors } = validateArtifact(r);
    expect(errors.some((e) => e.code === 'INVALID_FRONTMATTER')).toBe(true);
  });
});

describe('validateArtifact — change', () => {
  it('缺 delta section 报 MISSING_SECTION', () => {
    const r = raw('change', { schema: 'change@1', id: 'c1', title: 'C', 'target-spec': 'auth' }, '# just text');
    const { errors } = validateArtifact(r);
    expect(errors.some((e) => e.code === 'MISSING_SECTION')).toBe(true);
  });

  it('有 ## ADDED 通过', () => {
    const r = raw('change', { schema: 'change@1', id: 'c1', title: 'C', 'target-spec': 'auth' }, '## ADDED\n#### REQ-9 ...');
    const { errors } = validateArtifact(r);
    expect(errors).toHaveLength(0);
  });
});
