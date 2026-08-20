import { describe, it, expect } from 'vitest';
import { corpus } from '@valoric/kernel';
import { AgentSession, buildTeaTree, findNodeAtCoordinate, getBreadcrumbPath } from './index.js';

describe('agent-sdk & tea-tree layout engine', () => {
  const heroApp = corpus.hero!;

  it('builds a complete tea-tree hierarchy with exact layout coordinates', () => {
    const tree = buildTeaTree(heroApp, 1280);
    expect(tree).toBeDefined();
    expect(tree?.id).toBe('root');
    expect(tree?.children.length).toBe(1);
    expect(tree?.children[0]?.id).toBe('hero-section');
    expect(tree?.children[0]?.children.length).toBe(2);
    expect(tree?.rect.w).toBe(1216); // 1280 - 2 * 32
  });

  it('identifies exact node at spatial coordinates (Tea-Tree spatial query)', () => {
    const session = new AgentSession(heroApp, 1280);
    const bounds = session.getNodeBounds('hero-text');
    expect(bounds).toBeDefined();
    if (bounds) {
      const hit = session.queryAt(bounds.x + 5, bounds.y + 5);
      expect(hit).toBeDefined();
      expect(hit?.nodeId).toBe('hero-text');
      expect(hit?.kind).toBe('text');
    }
  });

  it('computes breadcrumb trail from root to child', () => {
    const tree = buildTeaTree(heroApp, 1280);
    expect(tree).toBeDefined();
    if (tree) {
      const path = getBreadcrumbPath(tree, 'hero-btn');
      expect(path.map((n) => n.id)).toEqual(['root', 'hero-section', 'hero-btn']);
    }
  });

  it('mutates fields immutably and re-solves layout', () => {
    const session = new AgentSession(heroApp, 1280);
    const ref = session.mutateUpdateField('hero-text', 'text', 'Supercharged with Vue.js');
    expect(ref).toBeNull();
    const updatedHeroText = session.app.children.find((c) => c.id === 'hero-text');
    expect(updatedHeroText?.fields.text).toBe('Supercharged with Vue.js');
  });

  it('adds and removes nodes with strict validation', () => {
    const session = new AgentSession(heroApp, 1280);
    const addRef = session.mutateAddNode('hero-section', {
      id: 'sub-btn',
      kind: 'button',
      fields: { tag: 'button', text: 'Learn More' },
      children: [],
    });
    expect(addRef).toBeNull();
    expect(session.app.children.some((c) => c.id === 'sub-btn')).toBe(true);

    const delRef = session.mutateRemoveNode('sub-btn');
    expect(delRef).toBeNull();
    expect(session.app.children.some((c) => c.id === 'sub-btn')).toBe(false);
  });
});
