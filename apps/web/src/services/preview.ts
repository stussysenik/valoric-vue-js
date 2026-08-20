import { cssVars } from '@valoric/design-system';
import type { App, Node } from '@valoric/kernel';
import { emitVue } from '@valoric/emitter-vue';

const BRACE_O = String.fromCharCode(123);
const BRACE_C = String.fromCharCode(125);

const BASE_CSS = [
  '*,*::before,*::after' + BRACE_O + 'box-sizing:border-box' + BRACE_C,
  'body' + BRACE_O + 'margin:0;padding:24px;font-family:var(--v-font-sans);color:var(--v-fg);background:var(--v-bg);line-height:1.5' + BRACE_C,
  'button' + BRACE_O + 'font-family:inherit;cursor:pointer;padding:10px 20px;border-radius:8px;background:var(--v-primary);color:var(--v-primary-fg);border:none;font-weight:600;font-size:.9375rem' + BRACE_C,
  'button:hover' + BRACE_O + 'opacity:.9' + BRACE_C,
  'a' + BRACE_O + 'color:var(--v-primary);text-decoration:none;font-weight:500' + BRACE_C,
  'h1,h2,h3,h4' + BRACE_O + 'margin:0 0 12px 0;color:var(--v-fg)' + BRACE_C,
  'h1' + BRACE_O + 'font-size:2rem;font-weight:700' + BRACE_C,
  'h2' + BRACE_O + 'font-size:1.5rem;font-weight:600' + BRACE_C,
  'h3' + BRACE_O + 'font-size:1.25rem;font-weight:600' + BRACE_C,
  'section,div' + BRACE_O + 'display:flex;flex-direction:column;gap:12px' + BRACE_C,
  '.grid' + BRACE_O + 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px' + BRACE_C,
  '.card' + BRACE_O + 'padding:20px;border:1px solid var(--v-border);border-radius:var(--v-radius-md);background:var(--v-bg-elevated);box-shadow:0 1px 3px rgba(0,0,0,.05)' + BRACE_C,
].join('');

const PAGE_CSS = BASE_CSS + 'nav' + BRACE_O + 'display:flex;gap:16px;padding:12px 24px;border-bottom:1px solid var(--v-border);background:var(--v-bg);margin:-24px -24px 24px' + BRACE_C +
  'nav a' + BRACE_O + 'font-weight:500;color:var(--v-fg-muted)' + BRACE_C +
  'nav a.active' + BRACE_O + 'color:var(--v-primary);font-weight:600' + BRACE_C;

function replaceProps(html: string): string {
  if (!html) return '';
  const parts = html.split('${');
  const result = [parts[0]];
  for (let i = 1; i < parts.length; i++) {
    const endIdx = parts[i].indexOf('}');
    const propName = endIdx >= 0 ? parts[i].slice(0, endIdx) : parts[i];
    const rest = endIdx >= 0 ? parts[i].slice(endIdx + 1) : '';
    let val = 'Valoric Preview';
    if (propName.includes('Text') || propName.includes('text')) val = 'Build faster with AI';
    else if (propName.includes('btn') || propName.includes('Btn')) val = 'Get started';
    else if (propName.includes('href') || propName.includes('Href')) val = '#';
    result.push(val + rest);
  }
  return result.join('');
}

export function renderSfcToHtml(sfc: string): string {
  const templateMatch = sfc.match(/<template>([\s\S]*?)<\/template>/i);
  const styleMatch = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/i);

  const templateHtml = replaceProps(templateMatch ? templateMatch[1] : sfc);
  const styleContent = styleMatch ? styleMatch[1] : '';

  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + cssVars + BASE_CSS + styleContent + '</style></head><body>' + templateHtml + '</body></html>';
}

export function renderPageToHtml(
  sfc: string,
  navItems: Array<{ label: string; href: string }>,
  activeSlug: string,
): string {
  const templateMatch = sfc.match(/<template>([\s\S]*?)<\/template>/i);
  const styleMatch = sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/i);

  const templateHtml = replaceProps(templateMatch ? templateMatch[1] : sfc);
  const styleContent = styleMatch ? styleMatch[1] : '';

  const navHtml = navItems.map((n) => {
    const isActive = (n.href === '/' && activeSlug === 'home') || (n.href !== '/' && activeSlug !== 'home' && n.href.includes(activeSlug));
    return '<a href="#" class="' + (isActive ? 'active' : '') + '">' + n.label + '</a>';
  }).join('');

  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + cssVars + PAGE_CSS + styleContent + '</style></head><body><nav>' + navHtml + '</nav>' + templateHtml + '</body></html>';
}

export function renderAppToHtml(app: App): string {
  const sfc = emitVue(app);
  if (typeof sfc !== 'string') return renderEmptyState();
  return renderSfcToHtml(sfc);
}

export function renderEmptyState(): string {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' + cssVars + 'body{margin:0;padding:24px;font-family:var(--v-font-sans);color:var(--v-fg);background:var(--v-bg);display:flex;align-items:center;justify-content:center;min-height:400px}.empty{text-align:center;color:var(--v-fg-muted)}</style></head><body><div class="empty"><p>No content</p></div></body></html>';
}
