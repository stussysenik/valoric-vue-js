import { App } from './ir.js';
import { Op, fold } from './ledger.js';
import { solveLayout, applyLayout, LayoutResult } from './layout.js';
import { tweenInit, tweenStep, tweenValue, tweenDone, Tween, PIDConfig } from './pid.js';

export interface EffectState {
  app: App;
  layout: LayoutResult;
  tweens: Map<string, Tween>;
}

export interface EffectConfig {
  animate: boolean;
  duration: number;
  pid: PIDConfig;
}

export const DEFAULT_EFFECT: EffectConfig = {
  animate: true,
  duration: 300,
  pid: { kp: 0.6, ki: 0.05, kd: 0.3, dt: 1 },
};

export function effectInit(app: App): EffectState {
  return { app, layout: solveLayout(app), tweens: new Map() };
}

export function effectReduce(state: EffectState, op: Op, config: EffectConfig = DEFAULT_EFFECT): EffectState {
  const nextApp = fold([op]);
  const tweens = config.animate ? computeTweens(state.layout, solveLayout(nextApp), config.duration) : new Map();
  return { app: nextApp, layout: solveLayout(nextApp), tweens };
}

function computeTweens(prev: LayoutResult, next: LayoutResult, duration: number): Map<string, Tween> {
  const tweens = new Map<string, Tween>();
  for (const [id, rect] of next.nodes) {
    const p = prev.nodes.get(id);
    if (p && (p.x !== rect.x || p.y !== rect.y)) {
      tweens.set(`${id}:x`, tweenInit(p.x, rect.x, duration));
      tweens.set(`${id}:y`, tweenInit(p.y, rect.y, duration));
    }
  }
  return tweens;
}

export function effectTick(state: EffectState, dt: number, config: PIDConfig): EffectState {
  const tweens = new Map<string, Tween>();
  for (const [key, tween] of state.tweens) tweens.set(key, tweenStep(tween, dt, config));
  return { ...state, tweens };
}

export function effectSettled(state: EffectState): boolean {
  for (const tween of state.tweens.values()) if (!tweenDone(tween)) return false;
  return true;
}

export function effectValue(state: EffectState, key: string, fallback = 0): number {
  const tween = state.tweens.get(key);
  return tween ? tweenValue(tween) : fallback;
}

export function effectApplyLayout(app: App): App {
  return applyLayout(app, solveLayout(app));
}
