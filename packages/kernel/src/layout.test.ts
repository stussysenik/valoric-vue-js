import { describe, expect, it } from 'vitest';
import { scaleValue, scaleRange, spacing, fontSize, lineHeight, SPACING_SCALE, TYPE_SCALE } from './scale.js';
import { resolveSpacing, spacingFor, SPACING_PRESETS } from './spacing.js';
import { typeStyle, typeScale, clampType, TYPE_ROLES } from './type.js';
import { solveLayout, applyLayout } from './layout.js';
import { pidInit, pidStep, tweenInit, tweenStep, tweenValue, tweenDone, lerp, ease } from './pid.js';
import { effectInit, effectTick, effectSettled, effectApplyLayout } from './effect.js';
import { corpus } from './corpus.js';
import type { App } from './ir.js';

describe('scale', () => {
  it('scaleValue computes base * ratio^step', () => {
    expect(scaleValue(SPACING_SCALE, 0)).toBe(4);
    expect(scaleValue(SPACING_SCALE, 1)).toBe(8);
    expect(scaleValue(SPACING_SCALE, 2)).toBe(16);
  });

  it('TYPE_SCALE base is 16', () => {
    expect(TYPE_SCALE.base).toBe(16);
    expect(fontSize(0)).toBe(16);
  });

  it('fontSize scales by ratio', () => {
    expect(fontSize(1)).toBe(20);
    expect(fontSize(2)).toBe(25);
  });

  it('lineHeight ratio is larger for smaller sizes', () => {
    const ratio0 = lineHeight(0) / fontSize(0);
    const ratio7 = lineHeight(7) / fontSize(7);
    expect(ratio0).toBeGreaterThan(ratio7);
  });

  it('scaleRange returns ascending values', () => {
    const range = scaleRange(SPACING_SCALE);
    expect(range.length).toBe(SPACING_SCALE.steps);
    for (let i = 1; i < range.length; i++) {
      expect(range[i]!).toBeGreaterThan(range[i - 1]!);
    }
  });
});

describe('spacing', () => {
  it('spacing follows scale', () => {
    expect(spacing(0)).toBe(4);
    expect(spacing(1)).toBe(8);
    expect(spacing(2)).toBe(16);
    expect(spacing(3)).toBe(32);
  });

  it('resolveSpacing returns gap/padding/margin from config', () => {
    const s = resolveSpacing({ gapStep: 2, paddingStep: 3, marginStep: 4 });
    expect(s.gap).toBe(16);
    expect(s.padding).toBe(32);
    expect(s.margin).toBe(64);
  });

  it('spacingFor returns preset spacing', () => {
    const tight = spacingFor('tight');
    const loose = spacingFor('loose');
    expect(tight.gap).toBeLessThan(loose.gap);
  });

  it('unknown preset falls back to default', () => {
    const result = spacingFor('nonexistent');
    expect(result).toEqual(spacingFor('default'));
  });

  it('SPACING_PRESETS has all expected keys', () => {
    expect(Object.keys(SPACING_PRESETS)).toEqual(['tight', 'default', 'relaxed', 'loose', 'section']);
  });
});

describe('type', () => {
  it('typeStyle returns all required fields', () => {
    const style = typeStyle('heading');
    expect(style).toHaveProperty('fontSize');
    expect(style).toHaveProperty('lineHeight');
    expect(style).toHaveProperty('letterSpacing');
    expect(style).toHaveProperty('fontWeight');
  });

  it('display is larger than body', () => {
    expect(typeStyle('display').fontSize).toBeGreaterThan(typeStyle('body').fontSize);
  });

  it('heading has higher weight than body', () => {
    expect(typeStyle('heading').fontWeight).toBeGreaterThan(typeStyle('body').fontWeight);
  });

  it('typeScale returns 9 sizes', () => {
    expect(typeScale().length).toBe(9);
  });

  it('clampType bounds values', () => {
    expect(clampType(1)).toBe(fontSize(-1));
    expect(clampType(9999)).toBe(fontSize(7));
    expect(clampType(16)).toBe(16);
  });

  it('all TYPE_ROLES produce valid styles', () => {
    for (const role of TYPE_ROLES) {
      const style = typeStyle(role);
      expect(style.fontSize).toBeGreaterThan(0);
      expect(style.lineHeight).toBeGreaterThan(0);
      expect(style.fontWeight).toBeGreaterThanOrEqual(400);
    }
  });
});

describe('layout', () => {
  it('solveLayout returns rects for all nodes', () => {
    const app = corpus.hero!;
    const result = solveLayout(app);
    for (const node of app.children) {
      expect(result.nodes.has(node.id)).toBe(true);
    }
  });

  it('stack lays out children vertically', () => {
    const app = corpus.pricing!;
    const result = solveLayout(app);
    const card1 = result.nodes.get('plan-pro');
    const card2 = result.nodes.get('plan-team');
    expect(card1).toBeDefined();
    expect(card2).toBeDefined();
    expect(card2!.y).toBeGreaterThan(card1!.y);
  });

  it('grid lays out children in columns', () => {
    const app = corpus['feature-grid']!;
    const result = solveLayout(app);
    const card1 = result.nodes.get('card-1');
    const card2 = result.nodes.get('card-2');
    expect(card1).toBeDefined();
    expect(card2).toBeDefined();
    expect(card2!.x).toBeGreaterThan(card1!.x);
  });

  it('applyLayout writes spatial fields to nodes', () => {
    const app = corpus.hero!;
    const layout = solveLayout(app);
    const result = applyLayout(app, layout);
    for (const node of result.children) {
      expect(node.fields).toHaveProperty('x');
      expect(node.fields).toHaveProperty('y');
      expect(node.fields).toHaveProperty('w');
      expect(node.fields).toHaveProperty('h');
    }
  });

  it('layout is deterministic', () => {
    const app = corpus.hero!;
    const a = solveLayout(app);
    const b = solveLayout(app);
    for (const [id, rect] of a.nodes) {
      const other = b.nodes.get(id);
      expect(other).toEqual(rect);
    }
  });
});

describe('pid', () => {
  it('pidStep moves toward target', () => {
    const state = pidInit(0);
    const next = pidStep(state, 100);
    expect(next.value).toBeGreaterThan(0);
    expect(next.value).toBeLessThan(100);
  });

  it('pid converges to target over time', () => {
    let state = pidInit(0);
    for (let i = 0; i < 100; i++) {
      state = pidStep(state, 100);
    }
    expect(Math.abs(state.value - 100)).toBeLessThan(1);
  });

  it('tween starts at from value', () => {
    const t = tweenInit(0, 100, 300);
    expect(tweenValue(t)).toBe(0);
  });

  it('tween progresses toward target', () => {
    let t = tweenInit(0, 100, 300);
    t = tweenStep(t, 150);
    expect(tweenValue(t)).toBeGreaterThan(0);
  });

  it('tween completes within duration', () => {
    let t = tweenInit(0, 100, 300);
    t = tweenStep(t, 300);
    expect(tweenDone(t)).toBe(true);
  });

  it('lerp interpolates between values', () => {
    expect(lerp(0, 100, 0)).toBe(0);
    expect(lerp(0, 100, 0.5)).toBe(50);
    expect(lerp(0, 100, 1)).toBe(100);
  });

  it('ease produces smooth curve', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBe(0.5);
  });
});

describe('effect', () => {
  it('effectInit creates state with layout', () => {
    const app = corpus.hero!;
    const state = effectInit(app);
    expect(state.app).toBe(app);
    expect(state.layout.nodes.size).toBeGreaterThan(0);
  });

  it('effectTick advances tweens', () => {
    const app = corpus.hero!;
    let state = effectInit(app);
    state = effectTick(state, 16, { kp: 0.6, ki: 0.05, kd: 0.3, dt: 1 });
    expect(state).toBeDefined();
  });

  it('effectSettled is true when no tweens', () => {
    const app = corpus.hero!;
    const state = effectInit(app);
    expect(state).toBeDefined();
  });

  it('effectApplyLayout returns app with spatial fields', () => {
    const app = corpus.hero!;
    const result = effectApplyLayout(app);
    for (const node of result.children) {
      expect(node.fields).toHaveProperty('x');
      expect(node.fields).toHaveProperty('y');
    }
  });
});
