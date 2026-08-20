import { App, Node, NodeKind, FieldValue, VERSION } from './ir.js';
import { Refusal } from './ledger.js';
import { validate } from './grammar.js';

// ---------------------------------------------------------------------------
// Section — an ordered composition of component nodes into a page section.
// ---------------------------------------------------------------------------

export const SectionLayout = {
  vertical: 'vertical',
  grid: 'grid',
  stacked: 'stacked',
} as const;

export type SectionLayout = (typeof SectionLayout)[keyof typeof SectionLayout];

export interface Section {
  id: string;
  name: string;
  layout: SectionLayout;
  children: string[];
  metadata: SectionMeta;
}

export interface SectionMeta {
  createdAt: number;
  updatedAt: number;
  version: number;
}

export interface SectionTemplate {
  id: string;
  name: string;
  description: string;
  layout: SectionLayout;
  slotCount: number;
  suggestion: string;
}

export const SECTION_TEMPLATES: SectionTemplate[] = [
  {
    id: 'landing-hero',
    name: 'Landing Hero',
    description: 'Hero section with headline, subhead, and CTA',
    layout: 'vertical',
    slotCount: 1,
    suggestion: 'A centered hero with headline, subheadline, and a primary CTA button',
  },
  {
    id: 'feature-grid',
    name: 'Feature Grid',
    description: '3-column grid of feature cards',
    layout: 'grid',
    slotCount: 3,
    suggestion: 'A responsive grid of feature cards with icons and descriptions',
  },
  {
    id: 'pricing-table',
    name: 'Pricing Table',
    description: 'Side-by-side pricing plans',
    layout: 'grid',
    slotCount: 2,
    suggestion: 'A pricing comparison with two plans, features, and signup buttons',
  },
  {
    id: 'cta-banner',
    name: 'CTA Banner',
    description: 'Call-to-action section',
    layout: 'vertical',
    slotCount: 1,
    suggestion: 'A bold call-to-action section with headline and signup button',
  },
  {
    id: 'footer-nav',
    name: 'Footer Nav',
    description: 'Multi-column footer with links',
    layout: 'grid',
    slotCount: 1,
    suggestion: 'A website footer with navigation links and branding',
  },
  {
    id: 'content-section',
    name: 'Content Section',
    description: 'General content section',
    layout: 'vertical',
    slotCount: 1,
    suggestion: 'A content section with heading, text, and supporting elements',
  },
];

// ---------------------------------------------------------------------------
// Node namespacing — avoid id collisions when merging component subtrees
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
// decomposeApp — split a flat node list into root → subtree groups
// ---------------------------------------------------------------------------

export function decomposeApp(nodes: Node[]): Map<string, Node[]> {
  const nodeMap = new Map<string, Node>();
  for (const n of nodes) nodeMap.set(n.id, n);

  const referenced = new Set<string>();
  for (const n of nodes) {
    for (const c of n.children) referenced.add(c);
  }

  const roots = nodes.filter((n) => !referenced.has(n.id));
  const result = new Map<string, Node[]>();

  for (const root of roots) {
    const subtree: Node[] = [];
    collectNodes(root, nodeMap, subtree);
    result.set(root.id, subtree);
  }

  return result;
}

function collectNodes(node: Node, nodeMap: Map<string, Node>, acc: Node[]): void {
  acc.push(node);
  for (const childId of node.children) {
    const child = nodeMap.get(childId);
    if (child) collectNodes(child, nodeMap, acc);
  }
}

// ---------------------------------------------------------------------------
// composeSection — merge component node-arrays into one section IR
// ---------------------------------------------------------------------------

export function composeSection(
  sectionId: string,
  sectionName: string,
  components: Node[][],
  layout: SectionLayout = SectionLayout.vertical,
): App | Refusal {
  if (components.length === 0) {
    return { rule: 'empty-section', path: '/section', message: 'Must compose with at least one component' };
  }

  const rootId = `section-${sectionId}`;
  const allNodes: Node[] = [];
  const componentRootIds: string[] = [];

  components.forEach((comp, idx) => {
    const prefix = `c${idx}`;
    const namespaced = namespaceNodes(comp, prefix);
    const compRoot = namespaced[0]!;
    componentRootIds.push(compRoot.id);
    allNodes.push(...namespaced);
  });

  const rootNode: Node = {
    id: rootId,
    kind: 'section',
    fields: { tag: 'section', layout, name: sectionName },
    children: componentRootIds,
  };

  allNodes.unshift(rootNode);

  const app: App = {
    version: { ...VERSION },
    children: allNodes,
  };

  const refusal = validate(app);
  if (refusal) return refusal;

  return app;
}

export function getTemplate(id: string): SectionTemplate | undefined {
  return SECTION_TEMPLATES.find((t) => t.id === id);
}

export function listTemplates(): SectionTemplate[] {
  return [...SECTION_TEMPLATES];
}
