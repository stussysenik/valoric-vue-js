export const tokens = {
  color: {
    bg: 'var(--v-bg)',
    'bg-subtle': 'var(--v-bg-subtle)',
    'bg-elevated': 'var(--v-bg-elevated)',
    fg: 'var(--v-fg)',
    'fg-muted': 'var(--v-fg-muted)',
    'fg-subtle': 'var(--v-fg-subtle)',
    primary: 'var(--v-primary)',
    'primary-fg': 'var(--v-primary-fg)',
    accent: 'var(--v-accent)',
    border: 'var(--v-border)',
    'border-strong': 'var(--v-border-strong)',
  },
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '40px',
    '2xl': '64px',
    '3xl': '96px',
  },
  radius: {
    sm: '6px',
    md: '10px',
    lg: '16px',
    full: '9999px',
  },
  font: {
    sans: 'var(--v-font-sans)',
    mono: 'var(--v-font-mono)',
  },
  text: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
    '4xl': '2.5rem',
    '5xl': '3.5rem',
  },
  weight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const cssVars = `
:root {
  --v-bg: #ffffff;
  --v-bg-subtle: #f8f9fa;
  --v-bg-elevated: #ffffff;
  --v-fg: #0f172a;
  --v-fg-muted: #475569;
  --v-fg-subtle: #94a3b8;
  --v-primary: #6366f1;
  --v-primary-fg: #ffffff;
  --v-accent: #8b5cf6;
  --v-border: #e2e8f0;
  --v-border-strong: #cbd5e1;
  --v-font-sans: ui-sans-serif, system-ui, -apple-system, sans-serif;
  --v-font-mono: ui-monospace, SFMono-Regular, monospace;
}

[data-theme="dark"] {
  --v-bg: #0f172a;
  --v-bg-subtle: #1e293b;
  --v-bg-elevated: #1e293b;
  --v-fg: #f1f5f9;
  --v-fg-muted: #94a3b8;
  --v-fg-subtle: #64748b;
  --v-primary: #818cf8;
  --v-primary-fg: #0f172a;
  --v-accent: #a78bfa;
  --v-border: #334155;
  --v-border-strong: #475569;
}
`;

export type Token = typeof tokens;

export { CLASSLESS_CSS, buildPreviewDocument, buildRunnableSfc } from './classless.js';
