import { App } from './ir.js';

export const corpus: Record<string, App> = {
  hero: {
    version: { major: 0, minor: 1, patch: 0 },
    children: [
      { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['hero-section'] },
      { id: 'hero-section', kind: 'section', fields: { tag: 'section' }, children: ['hero-text', 'hero-btn'] },
      { id: 'hero-text', kind: 'text', fields: { tag: 'h1', text: 'Build faster with AI' }, children: [] },
      { id: 'hero-btn', kind: 'button', fields: { tag: 'button', text: 'Get started' }, children: [] },
    ],
  },

  'feature-grid': {
    version: { major: 0, minor: 1, patch: 0 },
    children: [
      { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['grid'] },
      { id: 'grid', kind: 'grid', fields: { tag: 'div' }, children: ['card-1', 'card-2', 'card-3'] },
      { id: 'card-1', kind: 'card', fields: { tag: 'div' }, children: ['card-1-text'] },
      { id: 'card-1-text', kind: 'text', fields: { tag: 'h3', text: 'Fast' }, children: [] },
      { id: 'card-2', kind: 'card', fields: { tag: 'div' }, children: ['card-2-text'] },
      { id: 'card-2-text', kind: 'text', fields: { tag: 'h3', text: 'Reliable' }, children: [] },
      { id: 'card-3', kind: 'card', fields: { tag: 'div' }, children: ['card-3-text'] },
      { id: 'card-3-text', kind: 'text', fields: { tag: 'h3', text: 'Scalable' }, children: [] },
    ],
  },

  pricing: {
    version: { major: 0, minor: 1, patch: 0 },
    children: [
      { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['stack'] },
      { id: 'stack', kind: 'stack', fields: { tag: 'div' }, children: ['plan-pro', 'plan-team'] },
      { id: 'plan-pro', kind: 'card', fields: { tag: 'div' }, children: ['plan-pro-text', 'plan-pro-btn'] },
      { id: 'plan-pro-text', kind: 'text', fields: { tag: 'h3', text: 'Pro — $40/mo' }, children: [] },
      { id: 'plan-pro-btn', kind: 'button', fields: { tag: 'button', text: 'Choose Pro' }, children: [] },
      { id: 'plan-team', kind: 'card', fields: { tag: 'div' }, children: ['plan-team-text', 'plan-team-btn'] },
      { id: 'plan-team-text', kind: 'text', fields: { tag: 'h3', text: 'Team — $200/mo' }, children: [] },
      { id: 'plan-team-btn', kind: 'button', fields: { tag: 'button', text: 'Choose Team' }, children: [] },
    ],
  },

  cta: {
    version: { major: 0, minor: 1, patch: 0 },
    children: [
      { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['cta-section'] },
      { id: 'cta-section', kind: 'section', fields: { tag: 'section' }, children: ['cta-text', 'cta-btn'] },
      { id: 'cta-text', kind: 'text', fields: { tag: 'h2', text: 'Ready to start?' }, children: [] },
      { id: 'cta-btn', kind: 'button', fields: { tag: 'button', text: 'Sign up' }, children: [] },
    ],
  },

  footer: {
    version: { major: 0, minor: 1, patch: 0 },
    children: [
      { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['footer-section'] },
      { id: 'footer-section', kind: 'section', fields: { tag: 'footer' }, children: ['footer-link-1', 'footer-link-2'] },
      { id: 'footer-link-1', kind: 'link', fields: { tag: 'a', href: '/privacy', text: 'Privacy' }, children: [] },
      { id: 'footer-link-2', kind: 'link', fields: { tag: 'a', href: '/terms', text: 'Terms' }, children: [] },
    ],
  },
};
