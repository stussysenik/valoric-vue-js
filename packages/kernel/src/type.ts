import { fontSize, lineHeight, TYPE_SCALE } from './scale.js';

export interface TypeStyle {
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: number;
}

export type TypeRole = 'display' | 'heading' | 'subheading' | 'body' | 'caption' | 'code';

const ROLE_STEPS: Record<TypeRole, number> = {
  display: 7,
  heading: 5,
  subheading: 3,
  body: 0,
  caption: -1,
  code: 0,
};

const ROLE_WEIGHTS: Record<TypeRole, number> = {
  display: 700,
  heading: 600,
  subheading: 600,
  body: 400,
  caption: 400,
  code: 400,
};

const ROLE_TRACKING: Record<TypeRole, number> = {
  display: -0.02,
  heading: -0.01,
  subheading: 0,
  body: 0,
  caption: 0.01,
  code: 0,
};

export function typeStyle(role: TypeRole): TypeStyle {
  const step = ROLE_STEPS[role];
  const size = fontSize(step);
  return {
    fontSize: size,
    lineHeight: lineHeight(step) / size,
    letterSpacing: ROLE_TRACKING[role],
    fontWeight: ROLE_WEIGHTS[role],
  };
}

export function typeSize(step: number): number {
  return fontSize(step);
}

export function typeScale(): number[] {
  const out: number[] = [];
  for (let i = -1; i <= 7; i++) {
    out.push(fontSize(i));
  }
  return out;
}

export function clampType(size: number): number {
  const min = fontSize(-1);
  const max = fontSize(7);
  if (size < min) return min;
  if (size > max) return max;
  return size;
}

export const TYPE_ROLES: TypeRole[] = ['display', 'heading', 'subheading', 'body', 'caption', 'code'];
