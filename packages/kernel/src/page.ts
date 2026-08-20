import { App, Node, NodeKind, FieldValue, VERSION } from './ir.js';
import { Refusal } from './ledger.js';
import { validate } from './grammar.js';

// ---------------------------------------------------------------------------
// Page Assembly — sections composed into full pages, pages into a site.
// ---------------------------------------------------------------------------

export interface Page {
  id: string;
  slug: string;
  title: string;
  sections: string[];
  meta: PageMeta;
}

export interface PageMeta {
  description: string;
  createdAt: number;
  updatedAt: number;
}

export interface Site {
  id: string;
  name: string;
  domain: string;
  pages: Page[];
  settings: SiteSettings;
  createdAt: number;
  updatedAt: number;
}

export interface SiteSettings {
  title: string;
  description: string;
  favicon: string;
  analyticsId: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  title: 'Valoric Site',
  description: 'Generated with Valoric',
  favicon: '',
  analyticsId: '',
};

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60);
}

// ---------------------------------------------------------------------------
// Node namespacing — avoid id collisions when merging subtrees
// ---------------------------------------------------------------------------

function namespaceNodes(nodes: Node[], prefix: string): Node[] {
  const idMap = new Map<string, string>();
  for (const n of nodes) {
    idMap.set(n.id, `${prefix}-${n.id}`);
  }
  return nodes.map((n) => ({
    ...n,
    id: idMap.get(n.id)!,
    children: n.children.map((c) => idMap.get(c) ?? c),
  }));
}

// ---------------------------------------------------------------------------
// createPage
// ---------------------------------------------------------------------------

export function createPage(
  title: string,
  sections: Node[][] = [],
  slug?: string,
): { page: Page; ir: App } | Refusal {
  const pageSlug = slug ?? slugify(title);

  const allNodes: Node[] = [];
  const sectionRootIds: string[] = [];

  sections.forEach((sec, idx) => {
    const prefix = `s${idx}`;
    const namespaced = namespaceNodes(sec, prefix);
    const secRoot = namespaced[0]!;
    sectionRootIds.push(secRoot.id);
    allNodes.push(...namespaced);
  });

  const rootNode: Node = {
    id: `page-${pageSlug}`,
    kind: 'root',
    fields: { tag: 'div', 'data-page': pageSlug },
    children: sectionRootIds,
  };

  allNodes.unshift(rootNode);

  const ir: App = {
    version: { ...VERSION },
    children: allNodes,
  };

  const refusal = validate(ir);
  if (refusal) return refusal;

  const page: Page = {
    id: pageSlug,
    slug: pageSlug,
    title,
    sections: sectionRootIds,
    meta: {
      description: '',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    },
  };

  return { page, ir };
}

// ---------------------------------------------------------------------------
// createSite
// ---------------------------------------------------------------------------

export function createSite(
  name: string,
  pages: Array<{ title: string; sections: Node[][] }> = [],
): { site: Site; pages: Page[]; irs: App[] } | Refusal {
  const siteId = `site-${slugify(name)}`;

  const builtPages: Page[] = [];
  const irs: App[] = [];

  const pageDefs = pages.length > 0
    ? pages
    : [
        { title: 'Home', sections: [] },
        { title: 'Features', sections: [] },
        { title: 'Pricing', sections: [] },
        { title: 'Contact', sections: [] },
      ];

  for (const def of pageDefs) {
    const result = createPage(def.title, def.sections);
    if ('rule' in result) return result;
    builtPages.push(result.page);
    irs.push(result.ir);
  }

  const site: Site = {
    id: siteId,
    name,
    domain: `${slugify(name)}.valoric.app`,
    pages: builtPages,
    settings: { ...DEFAULT_SITE_SETTINGS, title: name },
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  return { site, pages: builtPages, irs };
}

// ---------------------------------------------------------------------------
// addPageToSite
// ---------------------------------------------------------------------------

export function addPageToSite(
  site: Site,
  title: string,
  sections: Node[][] = [],
  slug?: string,
): { site: Site; page: Page; ir: App } | Refusal {
  const result = createPage(title, sections, slug);
  if ('rule' in result) return result;

  const updatedSite: Site = {
    ...site,
    pages: [...site.pages, result.page],
    updatedAt: Date.now(),
  };

  return { site: updatedSite, page: result.page, ir: result.ir };
}

// ---------------------------------------------------------------------------
// updatePageSections
// ---------------------------------------------------------------------------

export function updatePageSections(
  site: Site,
  pageSlug: string,
  sections: Node[][],
): { site: Site; page: Page; ir: App } | Refusal {
  const pageIdx = site.pages.findIndex((p) => p.slug === pageSlug);
  if (pageIdx === -1) {
    return { rule: 'page-not-found', path: '/pages', message: `Page ${pageSlug} not found` };
  }

  const result = createPage(site.pages[pageIdx]!.title, sections, pageSlug);
  if ('rule' in result) return result;

  const updatedPages = [...site.pages];
  updatedPages[pageIdx] = result.page;

  const updatedSite: Site = {
    ...site,
    pages: updatedPages,
    updatedAt: Date.now(),
  };

  return { site: updatedSite, page: result.page, ir: result.ir };
}

// ---------------------------------------------------------------------------
// getNavItems
// ---------------------------------------------------------------------------

export function getNavItems(site: Site): Array<{ label: string; href: string }> {
  return site.pages.map((p) => ({
    label: p.title,
    href: `/${p.slug === 'home' ? '' : p.slug}`,
  }));
}
