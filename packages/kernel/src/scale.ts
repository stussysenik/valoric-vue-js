export interface ScaleConfig {
  base: number;
  ratio: number;
  steps: number;
}

export const DEFAULT_SCALE: ScaleConfig = {
  base: 16,
  ratio: 1.25,
  steps: 8,
};

export function scaleValue(config: ScaleConfig, step: number): number {
  return config.base * Math.pow(config.ratio, step);
}

export function scaleStep(config: ScaleConfig, value: number): number {
  return Math.round(Math.log(value / config.base) / Math.log(config.ratio));
}

export function scaleRange(config: ScaleConfig): number[] {
  const out: number[] = [];
  for (let i = 0; i < config.steps; i++) {
    out.push(scaleValue(config, i));
  }
  return out;
}

export const SPACING_SCALE: ScaleConfig = {
  base: 4,
  ratio: 2,
  steps: 8,
};

export const TYPE_SCALE: ScaleConfig = {
  base: 16,
  ratio: 1.25,
  steps: 8,
};

export function spacing(step: number): number {
  return scaleValue(SPACING_SCALE, step);
}

export function fontSize(step: number): number {
  return scaleValue(TYPE_SCALE, step);
}

export function lineHeight(step: number): number {
  const size = fontSize(step);
  if (size >= 32) return Math.ceil(size * 1.2);
  if (size >= 24) return Math.ceil(size * 1.3);
  return Math.ceil(size * 1.5);
}
