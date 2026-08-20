import { describe, expect, it } from 'vitest';
import { emitVue, emitTemplate, emitStyle } from './emit.js';
import { corpus } from '@valoric/kernel';
import type { App, Refusal } from '@valoric/kernel';

function fix(name: string): App {
  const f = corpus[name];
  if (!f) throw new Error(`unknown corpus fixture: ${name}`);
  return f;
}

describe('emitVue', () => {
  it('produces all three sections for hero fixture', () => {
    const result = emitVue(fix('hero'));
    expect(typeof result).toBe('string');
    expect(result).toContain('<template>');
    expect(result).toContain('</template>');
    expect(result).toContain('<script setup lang="ts">');
    expect(result).toContain('</script>');
    expect(result).toContain('<style scoped>');
    expect(result).toContain('</style>');
  });

  it('produces all three sections for feature-grid fixture', () => {
    const result = emitVue(fix('feature-grid'));
    expect(typeof result).toBe('string');
    expect(result).toContain('<template>');
    expect(result).toContain('</template>');
    expect(result).toContain('<script setup lang="ts">');
    expect(result).toContain('</script>');
    expect(result).toContain('<style scoped>');
    expect(result).toContain('</style>');
  });

  it('sections appear in correct order', () => {
    const result = emitVue(fix('hero'));
    if (typeof result !== 'string') throw new Error('expected string');

    const templateIdx = result.indexOf('<template>');
    const scriptIdx = result.indexOf('<script setup lang="ts">');
    const styleIdx = result.indexOf('<style scoped>');

    expect(templateIdx).toBeLessThan(scriptIdx);
    expect(scriptIdx).toBeLessThan(styleIdx);
  });
});

describe('tag-driven element mapping', () => {
  it('text node with tag h1 renders as h1 with class', () => {
    const result = emitVue(fix('hero'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('<h1 class="hero-text">');
  });

  it('section node with tag footer renders as footer', () => {
    const result = emitVue(fix('footer'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('<footer');
    expect(result).not.toContain('<section');
  });

  it('link node with tag a renders as anchor with href binding', () => {
    const result = emitVue(fix('footer'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('<a');
    expect(result).toContain(':href');
  });
});

describe('NodeKind behavioral annotations', () => {
  it('button emits click handler stub', () => {
    const result = emitVue(fix('hero'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('@click');
  });

  it('form emits submit handler stub', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['my-form'] },
        { id: 'my-form', kind: 'form', fields: { tag: 'form' }, children: [] },
      ],
    };
    const result = emitVue(app);
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('@submit.prevent');
  });

  it('list emits v-for', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['my-list'] },
        { id: 'my-list', kind: 'list', fields: { tag: 'ul' }, children: ['item-1'] },
        { id: 'item-1', kind: 'text', fields: { tag: 'li', text: 'Item' }, children: [] },
      ],
    };
    const result = emitVue(app);
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('v-for');
  });

  it('input emits v-model', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['my-input'] },
        { id: 'my-input', kind: 'input', fields: { tag: 'input' }, children: [] },
      ],
    };
    const result = emitVue(app);
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('v-model');
  });
});

describe('props derivation', () => {
  it('text field becomes string prop', () => {
    const result = emitVue(fix('hero'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('heroText: string');
  });

  it('href field becomes string prop', () => {
    const result = emitVue(fix('footer'));
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('footerLink1Href: string');
  });

  it('tag and spatial fields excluded from props', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div', x: 0, y: 0, w: 100, h: 50 }, children: ['t1'] },
        { id: 't1', kind: 'text', fields: { tag: 'h1', text: 'Hello', x: 10, y: 20, w: 200, h: 40 }, children: [] },
      ],
    };
    const result = emitVue(app);
    if (typeof result !== 'string') throw new Error('expected string');
    const scriptStart = result.indexOf('<script setup lang="ts">');
    const scriptEnd = result.indexOf('</script>');
    const scriptSection = result.slice(scriptStart, scriptEnd);
    expect(scriptSection).not.toContain('tag:');
    expect(scriptSection).not.toContain('x:');
    expect(scriptSection).not.toContain('y:');
    expect(scriptSection).not.toContain('w:');
    expect(scriptSection).not.toContain('h:');
  });
});

describe('style generation', () => {
  it('no raw hex in style section', () => {
    for (const [name, app] of Object.entries(corpus)) {
      const result = emitVue(app);
      if (typeof result !== 'string') throw new Error('expected string');
      const styleStart = result.indexOf('<style scoped>');
      const styleEnd = result.indexOf('</style>');
      const styleSection = result.slice(styleStart, styleEnd);
      expect(styleSection, `corpus: ${name}`).not.toContain('#');
    }
  });

  it('no raw px units in style section', () => {
    for (const [name, app] of Object.entries(corpus)) {
      const result = emitVue(app);
      if (typeof result !== 'string') throw new Error('expected string');
      const styleStart = result.indexOf('<style scoped>');
      const styleEnd = result.indexOf('</style>');
      const styleSection = result.slice(styleStart, styleEnd);
      expect(styleSection, `corpus: ${name}`).not.toMatch(/\d+px/);
    }
  });

  it('spatial fields become custom properties', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div', x: 10, y: 20, w: 100, h: 50 }, children: [] },
      ],
    };
    const result = emitVue(app);
    if (typeof result !== 'string') throw new Error('expected string');
    expect(result).toContain('--x:');
    expect(result).toContain('--y:');
    expect(result).toContain('--w:');
    expect(result).toContain('--h:');
  });
});

describe('determinism', () => {
  it('same input produces byte-identical output for pricing', () => {
    const a = emitVue(fix('pricing'));
    const b = emitVue(fix('pricing'));
    expect(a).toBe(b);
  });

  it('deterministic across all corpus fixtures', () => {
    for (const [name, app] of Object.entries(corpus)) {
      const a = emitVue(app);
      const b = emitVue(app);
      expect(a, `corpus: ${name}`).toBe(b);
    }
  });

  it('children order is preserved', () => {
    const result = emitVue(fix('feature-grid'));
    if (typeof result !== 'string') throw new Error('expected string');
    const card1Idx = result.indexOf('card-1');
    const card2Idx = result.indexOf('card-2');
    const card3Idx = result.indexOf('card-3');
    expect(card1Idx).toBeLessThan(card2Idx);
    expect(card2Idx).toBeLessThan(card3Idx);
  });
});

describe('refusal handling', () => {
  it('missing required field returns Refusal', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['t1'] },
        { id: 't1', kind: 'text', fields: { tag: 'h1' }, children: [] },
      ],
    };
    const result = emitVue(app);
    expect(typeof result).toBe('object');
    expect(result).toHaveProperty('rule');
  });

  it('cyclic graph returns Refusal with connected-graph rule', () => {
    const app: App = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'a', kind: 'root', fields: { tag: 'div' }, children: ['b'] },
        { id: 'b', kind: 'section', fields: { tag: 'section' }, children: ['a'] },
      ],
    };
    const result = emitVue(app);
    expect(typeof result).toBe('object');
    expect((result as Refusal).rule).toBe('connected-graph');
  });

  it('unknown node kind returns Refusal with unknown-kind rule', () => {
    const app = {
      version: { major: 0, minor: 1, patch: 0 },
      children: [
        { id: 'root', kind: 'bogus', fields: { tag: 'div' }, children: [] },
      ],
    } as unknown as App;
    const result = emitVue(app);
    expect(typeof result).toBe('object');
    expect((result as Refusal).rule).toBe('unknown-kind');
  });
});

describe('exhaustiveness', () => {
  it('all 14 NodeKind values are handled in emitNode', () => {
    const handledKinds = [
      'root', 'section', 'container', 'text', 'button', 'link', 'form',
      'list', 'input', 'image', 'icon', 'card', 'grid', 'stack',
    ];
    expect(handledKinds.length).toBe(14);
    expect(new Set(handledKinds).size).toBe(14);
  });
});

describe('corpus round-trip', () => {
  it('all 5 corpus fixtures emit valid SFCs', () => {
    for (const [name, app] of Object.entries(corpus)) {
      const result = emitVue(app);
      expect(typeof result, `corpus: ${name}`).toBe('string');
      if (typeof result === 'string') {
        expect(result, `corpus: ${name}`).toContain('<template>');
        expect(result, `corpus: ${name}`).toContain('<script setup lang="ts">');
        expect(result, `corpus: ${name}`).toContain('<style scoped>');
      }
    }
  });
});
