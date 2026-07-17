import { describe, it, expect } from 'vitest';
import { buildGraph } from './schema/dag.js';
import type { LoadedArtifact } from './artifact/types.js';

/** 构造一个最小 LoadedArtifact，只填 DAG 关心的字段 */
function mk(
  id: string,
  kind: LoadedArtifact['kind'],
  fm: Record<string, unknown>,
): LoadedArtifact {
  return {
    path: `/${id}.md`,
    relativePath: `${id}.md`,
    kind,
    frontmatter: fm,
    body: '## Requirements\n#### REQ-1 ...',
    id,
  };
}

describe('buildGraph', () => {
  it('建出 spec.requires 的边', () => {
    const a = mk('auth', 'spec', { requires: ['session'] });
    const b = mk('session', 'spec', {});
    const { graph, errors } = buildGraph([a, b]);
    expect(errors).toHaveLength(0);
    expect(graph.edges).toContainEqual({
      source: 'auth',
      target: 'session',
      reason: 'spec.requires',
      fromPath: 'auth.md',
    });
  });

  it('检测悬空引用（DANGLING_REF）', () => {
    const a = mk('auth', 'spec', { requires: ['does-not-exist'] });
    const { errors } = buildGraph([a]);
    expect(errors.some((e) => e.code === 'DANGLING_REF' && e.ref === 'does-not-exist')).toBe(true);
  });

  it('检测重复 id（DUPLICATE_ID）', () => {
    const a = mk('auth', 'spec', {});
    const b = mk('auth', 'spec', {});
    const { errors } = buildGraph([a, b]);
    expect(errors.some((e) => e.code === 'DUPLICATE_ID')).toBe(true);
  });

  it('检测循环依赖（CYCLE）', () => {
    // a -> b -> a
    const a = mk('a', 'spec', { requires: ['b'] });
    const b = mk('b', 'spec', { requires: ['a'] });
    const { errors } = buildGraph([a, b]);
    expect(errors.some((e) => e.code === 'CYCLE')).toBe(true);
  });

  it('change.target-spec 必须指向 spec，否则报错', () => {
    const c = mk('add-mfa', 'change', { 'target-spec': 'auth' });
    const s = mk('auth', 'skill', {});
    const { errors } = buildGraph([c, s]);
    expect(
      errors.some(
        (e) =>
          e.code === 'DANGLING_REF' &&
          e.message.includes('must reference a spec'),
      ),
    ).toBe(true);
  });

  it('session.target-spec 指向已存在 spec 时无悬空错误', () => {
    const s = mk('auth', 'spec', {});
    const sess = mk('main--alice', 'session', { 'target-spec': 'auth' });
    const { errors } = buildGraph([s, sess]);
    expect(errors.filter((e) => e.code === 'DANGLING_REF')).toHaveLength(0);
  });
});
