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
  --v-bg-subtle: #ffffff;
  --v-bg-elevated: #ffffff;
  --v-fg: #000000;
  --v-fg-muted: rgb(0 0 0 / 64%);
  --v-fg-subtle: rgb(0 0 0 / 44%);
  --v-primary: #4f46e5;
  --v-primary-fg: #ffffff;
  --v-border: rgb(0 0 0 / 10%);
  --v-border-strong: rgb(0 0 0 / 18%);
  --v-hover: rgb(0 0 0 / 5%);
  --v-pressed: rgb(0 0 0 / 9%);
  --v-bg-chapter: rgb(0 0 0 / 4%);
  --v-font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
  --v-font-mono: ui-monospace, SFMono-Regular, monospace;
}

[data-theme="dark"] {
  --v-bg: #0a0a0a;
  --v-bg-subtle: #0a0a0a;
  --v-bg-elevated: #0a0a0a;
  --v-fg: #ffffff;
  --v-fg-muted: rgb(255 255 255 / 56%);
  --v-fg-subtle: rgb(255 255 255 / 36%);
  --v-primary: #818cf8;
  --v-primary-fg: #0a0a0a;
  --v-border: rgb(255 255 255 / 12%);
  --v-border-strong: rgb(255 255 255 / 20%);
  --v-hover: rgb(255 255 255 / 9%);
  --v-pressed: rgb(255 255 255 / 14%);
  --v-bg-chapter: rgb(255 255 255 / 5%);
}
`;

export type Token = typeof tokens;

export { CLASSLESS_CSS, buildPreviewDocument, buildRunnableSfc } from './classless.js';
