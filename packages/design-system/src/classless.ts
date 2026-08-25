/**
 * Classless CSS framework integration for Valoric.
 *
 * Philosophy: the emitter outputs semantic HTML (h1, button, input, table, etc.)
 * and a classless stylesheet styles those elements directly — no utility classes,
 * no BEM, no scoped component classes for primitives. Component roots get a
 * scoped class for layout (`.app`, `.card`) but everything inside is styled
 * through element selectors and CSS custom properties.
 *
 * This module provides the base classless stylesheet used inside preview
 * iframes and optionally exported with generated SFCs.
 */

export const CLASSLESS_CSS = `
/* ============================================================
   Valoric Classless — semantic HTML, zero utility classes
   Inherits all design tokens from :root variables.
   ============================================================ */

*, *::before, *::after { box-sizing: border-box; }

html {
  -webkit-text-size-adjust: 100%;
  -moz-tab-size: 4;
  tab-size: 4;
}

body {
  margin: 0;
  font-family: var(--v-font-sans, 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif);
  color: var(--v-fg, #000000);
  background: var(--v-bg, #ffffff);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* --- Headings --- */
h1, h2, h3, h4, h5, h6 {
  margin: 0 0 0.5em;
  line-height: 1.2;
  font-weight: 600;
  color: var(--v-fg, #000000);
}
h1 { font-size: 2.25rem; letter-spacing: -0.02em; }
h2 { font-size: 1.5rem; }
h3 { font-size: 1.25rem; }
h4 { font-size: 1.125rem; }

/* --- Text --- */
p { margin: 0 0 1em; }
strong { font-weight: 700; }
em { font-style: italic; }
small { font-size: 0.875rem; color: var(--v-fg-muted, rgb(0 0 0 / 64%)); }
hr { border: none; border-top: 1px solid var(--v-border, rgb(0 0 0 / 10%)); margin: 2em 0; }
blockquote {
  border-left: 3px solid var(--v-primary, #4f46e5);
  padding-left: 1em;
  color: var(--v-fg-muted, rgb(0 0 0 / 64%));
  font-style: italic;
  margin: 1em 0;
}

/* --- Links --- */
a {
  color: var(--v-primary, #4f46e5);
  text-decoration: none;
}
a:hover { text-decoration: underline; }

/* --- Buttons --- */
button {
  font-family: inherit;
  cursor: pointer;
  padding: 0.6em 1.2em;
  border-radius: var(--v-radius-md, 8px);
  background: var(--v-primary, #4f46e5);
  color: var(--v-primary-fg, #ffffff);
  border: none;
  font-weight: 500;
  font-size: 0.9375rem;
  line-height: 1.4;
  transition: background-color 0.15s;
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
}
button:hover { background: color-mix(in srgb, var(--v-primary, #4f46e5) 88%, #000); }
button:focus-visible {
  outline: 2px solid var(--v-primary, #4f46e5);
  outline-offset: 2px;
}
button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
button.secondary {
  background: var(--v-bg-subtle, #ffffff);
  color: var(--v-fg, #000000);
  border: 1px solid var(--v-border, rgb(0 0 0 / 10%));
}
button.secondary:hover { background: var(--v-hover, rgb(0 0 0 / 5%)); }
button.danger { background: #b91c1c; color: #ffffff; }
button.ghost {
  background: transparent;
  color: var(--v-primary, #4f46e5);
}

/* --- Inputs --- */
label {
  display: block;
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.25em;
  color: var(--v-fg, #0f172a);
}
input[type="text"],
input[type="email"],
input[type="password"],
input[type="number"],
input[type="date"],
input[type="search"],
input[type="tel"],
input[type="url"],
select,
textarea {
  font-family: inherit;
  font-size: 0.9375rem;
  padding: 0.6em 0.8em;
  border: 1px solid var(--v-border, rgb(0 0 0 / 10%));
  border-radius: var(--v-radius-sm, 6px);
  background: var(--v-bg, #ffffff);
  color: var(--v-fg, #000000);
  width: 100%;
  transition: border-color 0.15s, box-shadow 0.15s;
}
input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--v-fg, #000000);
  box-shadow: 0 0 0 3px var(--v-hover, rgb(0 0 0 / 5%));
}
textarea { resize: vertical; min-height: 80px; }

/* --- Lists --- */
ul, ol { padding-left: 1.5em; margin: 0 0 1em; }
li { margin-bottom: 0.25em; }

/* --- Tables --- */
table { width: 100%; border-collapse: collapse; margin: 1em 0; }
th, td {
  text-align: left;
  padding: 0.75em;
  border-bottom: 1px solid var(--v-border, #e2e8f0);
}
th { font-weight: 500; font-size: 0.875rem; color: var(--v-fg-muted, rgb(0 0 0 / 64%)); }
tbody tr:hover { background: var(--v-hover, rgb(0 0 0 / 5%)); }

/* --- Code --- */
code {
  font-family: var(--v-font-mono, ui-monospace, monospace);
  font-size: 0.875em;
  background: var(--v-hover, rgb(0 0 0 / 5%));
  padding: 0.15em 0.4em;
  border-radius: var(--v-radius-sm, 6px);
}
pre {
  font-family: var(--v-font-mono, ui-monospace, monospace);
  font-size: 0.875rem;
  background: var(--v-hover, rgb(0 0 0 / 5%));
  padding: 1em;
  border-radius: var(--v-radius-md, 8px);
  overflow-x: auto;
}
pre code { background: none; padding: 0; }

/* --- Card utility (scoped to component roots) --- */
.card {
  padding: var(--v-space-lg, 1.5rem);
  border: 1px solid var(--v-border, rgb(0 0 0 / 10%));
  border-radius: var(--v-radius-lg, 12px);
  background: var(--v-bg-elevated, #ffffff);
}
`;

/**
 * Full preview document — wraps a component's template + styles in a runnable
 * HTML document for iframe injection. Uses Vue 3 from CDN so the generated
 * SFC's render function actually executes.
 */
export function buildPreviewDocument(opts: {
  templateHtml: string;
  componentProps?: Record<string, unknown>;
  title?: string;
}): string {
  const { templateHtml, componentProps = {}, title = 'Valoric Preview' } = opts;
  const propsJson = JSON.stringify(componentProps);

  return `<!DOCTYPE html>
<html data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <style>
    ${CLASSLESS_CSS}
  </style>
</head>
<body>
  <div id="app"></div>
  <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"><\/script>
  <script>
    const { createApp, ref, computed, watch, onMounted } = Vue;

    // Minimal component that renders the template inline
    const AppComponent = {
      template: ${JSON.stringify(templateHtml)},
      setup() {
        return ${propsJson};
      }
    };

    createApp(AppComponent).mount('#app');
  <\/script>
</body>
</html>`;
}

/**
 * Build a self-contained runnable HTML file for a generated SFC.
 * This is the "it actually works" path — the preview runs real Vue.
 */
export function buildRunnableSfc(sfc: string): string {
  // Extract template, script, and style from the SFC
  const templateMatch = sfc.match(/<template>([\s\S]*?)<\/template>/i);
  const styleMatch = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/i);

  const templateHtml = templateMatch?.[1] ?? sfc;
  const styles = styleMatch?.[1] ?? '';

  return buildPreviewDocument({
    templateHtml,
    title: 'Valoric Generated App',
  }).replace(
    '</style>',
    `\n${styles}\n</style>`,
  );
}
