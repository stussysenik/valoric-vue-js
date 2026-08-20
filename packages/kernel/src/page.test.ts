import { describe, expect, it } from 'vitest';
import {
  createPage,
  createSite,
  addPageToSite,
  updatePageSections,
  getNavItems,
  slugify,
} from './page.js';
import { corpus } from './corpus.js';
import type { App, Node } from './ir.js';

function toNodeArray(app: App): Node[] {
  return [...app.children];
}

describe('page assembly', () => {
  it('slugify produces URL-safe slugs', () => {
    expect(slugify('My Page Title')).toBe('my-page-title');
    expect(slugify('Hello World!')).toBe('hello-world');
    expect(slugify('  Trim  Spaces  ')).toBe('trim-spaces');
  });

  it('createPage produces valid IR with sections', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const ctaNodes = toNodeArray(corpus.cta!);

    const result = createPage('Home', [heroNodes, ctaNodes]);
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    expect(result.page.slug).toBe('home');
    expect(result.page.title).toBe('Home');
    expect(result.ir.children.length).toBeGreaterThan(6);
  });

  it('createPage generates slug from title', () => {
    const result = createPage('About Us');
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;
    expect(result.page.slug).toBe('about-us');
  });

  it('createSite with default pages', () => {
    const result = createSite('Marketing Site');
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    expect(result.site.name).toBe('Marketing Site');
    expect(result.site.pages.length).toBe(4);
    expect(result.site.domain).toBe('marketing-site.valoric.app');
    expect(result.pages.length).toBe(4);
    expect(result.irs.length).toBe(4);
  });

  it('createSite with custom pages', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const result = createSite('Custom', [
      { title: 'Home', sections: [heroNodes] },
      { title: 'Pricing', sections: [] },
    ]);
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    expect(result.site.pages.length).toBe(2);
    expect(result.site.pages[0]!.title).toBe('Home');
    expect(result.site.pages[1]!.title).toBe('Pricing');
  });

  it('addPageToSite appends a page', () => {
    const result = createSite('Growing Site');
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    const heroNodes = toNodeArray(corpus.hero!);
    const addResult = addPageToSite(result.site, 'Blog', [heroNodes]);
    expect('rule' in addResult).toBe(false);
    if ('rule' in addResult) return;

    expect(addResult.site.pages.length).toBe(5);
    expect(addResult.page.slug).toBe('blog');
  });

  it('updatePageSections replaces sections', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const ctaNodes = toNodeArray(corpus.cta!);

    const siteResult = createSite('Updatable', [
      { title: 'Home', sections: [heroNodes] },
    ]);
    expect('rule' in siteResult).toBe(false);
    if ('rule' in siteResult) return;

    const updateResult = updatePageSections(siteResult.site, 'home', [heroNodes, ctaNodes]);
    expect('rule' in updateResult).toBe(false);
    if ('rule' in updateResult) return;

    expect(updateResult.page.sections.length).toBe(2);
  });

  it('updatePageSections refuses unknown page', () => {
    const siteResult = createSite('Test');
    expect('rule' in siteResult).toBe(false);
    if ('rule' in siteResult) return;

    const result = updatePageSections(siteResult.site, 'nonexistent', []);
    expect('rule' in result).toBe(true);
    if ('rule' in result) {
      expect(result.rule).toBe('page-not-found');
    }
  });

  it('getNavItems returns navigation structure', () => {
    const result = createSite('Nav Test');
    expect('rule' in result).toBe(false);
    if ('rule' in result) return;

    const nav = getNavItems(result.site);
    expect(nav.length).toBe(4);
    expect(nav[0]!.label).toBe('Home');
    expect(nav[0]!.href).toBe('/');
    expect(nav[1]!.href).toBe('/features');
  });

  it('site IR is deterministic', () => {
    const heroNodes = toNodeArray(corpus.hero!);
    const a = createSite('Det', [{ title: 'Home', sections: [heroNodes] }]);
    const b = createSite('Det', [{ title: 'Home', sections: [heroNodes] }]);

    expect('rule' in a || 'rule' in b).toBe(false);
    if ('rule' in a || 'rule' in b) return;
    expect(JSON.stringify(a.irs[0])).toBe(JSON.stringify(b.irs[0]));
  });
});
