import { describe, it, expect } from 'vitest';
import { tokens, cssVars } from './index.js';

describe('design-system', () => {
  it('provides complete closed token set and css variables', () => {
    expect(tokens.color.primary).toBe('var(--v-primary)');
    expect(tokens.spacing.md).toBe('16px');
    expect(tokens.radius.lg).toBe('16px');
    expect(cssVars).toContain('--v-primary: #6366f1;');
  });
});
