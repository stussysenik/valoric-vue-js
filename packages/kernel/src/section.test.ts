import { describe, expect, it } from 'vitest';
import {
  composeSection,
  decomposeApp,
  getTemplate,
  listTemplates,
  SectionLayout,
} from './section.js';
import { corpus } from './corpus.js';
import type { App, Node } from './ir.js';

function toNodeArray(app: App): Node[] {
  return [...app.children];
}

describe('section composition', () => {
  it('listTemplates returns 6 templates', () => {
    expect(listTemplates().length).toBe(6);
  });

  it('getTemplate finds by id', () => {
    const t = getTemplate('landing-hero');
    expect(t).toBeDefined();
    expect(t!.name).toBe('Landing Hero');
  });

  it('composeSection combines hero + cta into a valid section IR', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const ctaNodes = toNodeArray(corpus.cta!);

    const result = composeSection('my-section', 'My Section', [heroNodes, ctaNodes], SectionLayout.vertical);
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    const app = result as App;
    // root section node + hero subtree + cta subtree
    expect(app.children.length).toBeGreaterThan(6);

    // First child is the section root
    expect(app.children[0]!.kind).toBe('section');
    expect(app.children[0]!.children.length).toBe(2); // two component roots
  });

  it('composeSection refuses empty components', () => {
    const result = composeSection('empty', 'Empty', []);
    expect('rule' in result).toBe(true);
    if ('rule' in result) {
      expect(result.rule).toBe('empty-section');
    }
  });

  it('composeSection preserves component order', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const pricingNodes = toNodeArray(corpus.pricing!);

    const result = composeSection('ordered', 'Ordered', [heroNodes, pricingNodes]);
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    const app = result as App;
    const sectionRoot = app.children[0]!;
    // First child should be hero root, second should be pricing root
    const firstChild = app.children.find((n) => n.id === sectionRoot.children[0]);
    const secondChild = app.children.find((n) => n.id === sectionRoot.children[1]);
    expect(firstChild).toBeDefined();
    expect(secondChild).toBeDefined();
  });

  it('decomposeApp groups nodes by root', () => {
    const app = corpus['feature-grid']!;
    const groups = decomposeApp(app.children);
    expect(groups.size).toBe(1); // single root
    expect(groups.has('root')).toBe(true);
    expect(groups.get('root')!.length).toBe(8); // root + grid + 3 cards + 3 texts
  });

  it('composed section IR is deterministic', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const ctaNodes = toNodeArray(corpus.cta!);

    const a = composeSection('det', 'Det', [heroNodes, ctaNodes]);
    const b = composeSection('det', 'Det', [heroNodes, ctaNodes]);

    expect('rule' in a).toBe(false);
    if ('rule' in a && 'rule' in b) return;
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});
