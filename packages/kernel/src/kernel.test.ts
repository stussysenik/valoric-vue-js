import { describe, expect, it } from 'vitest';
import { applyOp, emptyApp, fold, Op, OpKind, Refusal } from './ledger.js';
import { parse, validate } from './grammar.js';
import { serialize } from './serialize.js';
import { App, NodeKind, VERSION } from './ir.js';
import { corpus } from './corpus.js';

describe('IR', () => {
  it('NodeKind is closed — 14 kinds', () => {
    expect(Object.keys(NodeKind).length).toBe(14);
  });

  it('VERSION matches expected', () => {
    expect(VERSION).toEqual({ major: 0, minor: 1, patch: 0 });
  });
});

describe('fold', () => {
  it('empty ledger yields valid empty app', () => {
    const app = fold([]);
    expect(app.version).toEqual(VERSION);
    expect(app.children).toEqual([]);
    expect(validate(app)).toBeNull();
  });

  it('fold is deterministic — byte-identical across runs', () => {
    const ops: Op[] = [
      { kind: OpKind.set, path: '/nodes/root', fields: { tag: 'div' } },
      { kind: OpKind.set, path: '/nodes/root', fields: { tag: 'section' } },
    ];
    expect(JSON.stringify(fold(ops))).toBe(JSON.stringify(fold(ops)));
  });
});

describe('applyOp', () => {
  it('immutable — original unchanged', () => {
    const app: App = {
      version: VERSION,
      children: [{ id: 'n1', kind: 'root', fields: { tag: 'div' }, children: [] }],
    };
    const result = applyOp(app, { kind: OpKind.set, path: '/nodes/n1', fields: { tag: 'section' } });
    expect(app.children[0]!.fields.tag).toBe('div');
    expect(result).not.toHaveProperty('rule');
    expect((result as App).children[0]!.fields.tag).toBe('section');
  });

  it('invalid op returns Refusal, no throw', () => {
    const app = emptyApp();
    const result = applyOp(app, { kind: OpKind.set, path: '/nodes/missing', fields: { tag: 'div' } });
    expect(result).toHaveProperty('rule');
    expect((result as Refusal).rule).toBe('node-not-found');
  });

  it('out-of-domain value refused', () => {
    const app: App = {
      version: VERSION,
      children: [{ id: 'n1', kind: 'text', fields: { tag: 'span', text: 'hi' }, children: [] }],
    };
    const result = applyOp(app, {
      kind: OpKind.set,
      path: '/nodes/n1',
      fields: { text: { nested: true } as unknown as string },
    });
    expect(result).toHaveProperty('rule');
    expect((result as Refusal).rule).toBe('out-of-domain');
  });

  it('mark_open and mark_close are no-ops', () => {
    const app = emptyApp();
    const open = applyOp(app, { kind: OpKind.markOpen, path: '/tx1' });
    const close = applyOp(app, { kind: OpKind.markClose, path: '/tx1' });
    expect(open).not.toHaveProperty('rule');
    expect(close).not.toHaveProperty('rule');
  });
});

describe('grammar', () => {
  it('valid app passes validation', () => {
    const app = emptyApp();
    expect(validate(app)).toBeNull();
  });

  it('missing version refused', () => {
    const result = validate({} as App);
    expect(result).toHaveProperty('rule', 'missing-version');
  });

  it('unknown node kind refused', () => {
    const app = {
      version: VERSION,
      children: [{ id: 'n1', kind: 'unknown', fields: { tag: 'div' }, children: [] }],
    } as unknown as App;
    const result = validate(app);
    expect(result).toHaveProperty('rule', 'unknown-kind');
  });

  it('missing required field refused', () => {
    const app: App = {
      version: VERSION,
      children: [{ id: 'n1', kind: 'text', fields: { tag: 'span' }, children: [] }],
    };
    const result = validate(app);
    expect(result).toHaveProperty('rule', 'required-field');
  });

  it('orphaned node refused with connected-graph rule', () => {
    const app: App = {
      version: VERSION,
      children: [
        { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['ghost'] },
      ],
    };
    const result = validate(app);
    expect(result).toHaveProperty('rule', 'connected-graph');
  });

  it('parse invalid JSON returns Refusal', () => {
    const result = parse('not json');
    expect(result).toHaveProperty('rule', 'invalid-json');
  });

  it('parse valid app returns App', () => {
    const app = emptyApp();
    const bytes = serialize(app);
    const result = parse(bytes);
    expect(result).not.toHaveProperty('rule');
    expect((result as App).version).toEqual(VERSION);
  });
});

describe('serialization', () => {
  it('round-trip is lossless for all corpus fixtures', () => {
    for (const [name, app] of Object.entries(corpus)) {
      const bytes = serialize(app);
      const result = parse(bytes);
      expect(result, `corpus: ${name}`).not.toHaveProperty('rule');
      expect(serialize(result as App), `corpus: ${name}`).toBe(bytes);
    }
  });

  it('serialization is canonical — byte-identical across runs', () => {
    const app = corpus.hero!;
    expect(serialize(app)).toBe(serialize(app));
  });

  it('all corpus entries are valid', () => {
    for (const [name, app] of Object.entries(corpus)) {
      expect(validate(app), `corpus: ${name}`).toBeNull();
    }
  });
});
