import { spacing } from './scale.js';

export interface Spacing {
  gap: number;
  padding: number;
  margin: number;
}

export interface SpacingConfig {
  gapStep: number;
  paddingStep: number;
  marginStep: number;
}

export const SPACING_PRESETS: Record<string, SpacingConfig> = {
  tight: { gapStep: 1, paddingStep: 1, marginStep: 1 },
  default: { gapStep: 2, paddingStep: 2, marginStep: 2 },
  relaxed: { gapStep: 3, paddingStep: 3, marginStep: 3 },
  loose: { gapStep: 4, paddingStep: 4, marginStep: 4 },
  section: { gapStep: 6, paddingStep: 6, marginStep: 6 },
};

export function resolveSpacing(config: SpacingConfig): Spacing {
  return {
    gap: spacing(config.gapStep),
    padding: spacing(config.paddingStep),
    margin: spacing(config.marginStep),
  };
}

export function spacingFor(preset: string): Spacing {
  const config = SPACING_PRESETS[preset] ?? SPACING_PRESETS['default']!;
  return resolveSpacing(config);
}

export function gap(step: number): number {
  return spacing(step);
}

export function padding(step: number): number {
  return spacing(step);
}

export function margin(step: number): number {
  return spacing(step);
}
