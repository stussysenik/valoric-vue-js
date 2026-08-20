import { App, Node, NodeKind } from './ir.js';
import { SPACING_PRESETS, resolveSpacing, SpacingConfig } from './spacing.js';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LayoutResult {
  nodes: Map<string, Rect>;
}

export interface LayoutConfig {
  viewportWidth: number;
  rootPadding: number;
}

const DEFAULT_LAYOUT: LayoutConfig = {
  viewportWidth: 1280,
  rootPadding: 32,
};

function getSpacingConfig(node: Node): SpacingConfig {
  const preset = node.fields.gap as string | undefined;
  if (preset && preset in SPACING_PRESETS) return SPACING_PRESETS[preset]!;
  return SPACING_PRESETS['default']!;
}

function nodeHeight(node: Node): number {
  const explicit = node.fields.h as number | undefined;
  if (explicit !== undefined) return explicit;
  const kind = node.kind;
  if (kind === 'text') {
    const text = (node.fields.text as string) ?? '';
    return Math.max(24, Math.ceil(text.length * 0.45) + 24);
  }
  if (kind === 'button') return 44;
  if (kind === 'input') return 40;
  if (kind === 'image') return 200;
  if (kind === 'icon') return 24;
  return 60;
}

function layoutStack(children: Node[], startX: number, startY: number, _containerW: number, gap: number): Map<string, Rect> {
  const result = new Map<string, Rect>();
  let y = startY;
  for (const child of children) {
    const h = nodeHeight(child);
    result.set(child.id, { x: startX, y, w: _containerW, h });
    y += h + gap;
  }
  return result;
}

function layoutGrid(children: Node[], startX: number, startY: number, containerW: number, gap: number): Map<string, Rect> {
  const result = new Map<string, Rect>();
  const count = children.length;
  if (count === 0) return result;
  const cols = count <= 2 ? 2 : 3;
  const totalGap = gap * (cols - 1);
  const cellW = (containerW - totalGap) / cols;
  const cellH = 120;

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = startX + col * (cellW + gap);
    const y = startY + row * (cellH + gap);
    result.set(children[i]!.id, { x, y, w: cellW, h: cellH });
  }
  return result;
}

function layoutSection(children: Node[], startX: number, startY: number, containerW: number, gap: number): Map<string, Rect> {
  const result = new Map<string, Rect>();
  let y = startY;
  for (const child of children) {
    const h = nodeHeight(child);
    result.set(child.id, { x: startX, y, w: containerW, h });
    y += h + gap;
  }
  return result;
}

function getChildNodes(node: Node, app: App): Node[] {
  const byId = new Map(app.children.map((n) => [n.id, n] as const));
  return node.children.map((id) => byId.get(id)).filter((n): n is Node => n !== undefined);
}

export function solveLayout(app: App, config: Partial<LayoutConfig> = {}): LayoutResult {
  const cfg = { ...DEFAULT_LAYOUT, ...config };
  const nodes = new Map<string, Rect>();
  const byId = new Map(app.children.map((n) => [n.id, n] as const));

  const referenced = new Set<string>();
  for (const node of app.children) for (const childId of node.children) referenced.add(childId);

  const roots = app.children.filter((n) => !referenced.has(n.id));

  let yOffset = cfg.rootPadding;

  for (const root of roots) {
    const rootW = cfg.viewportWidth - cfg.rootPadding * 2;
    const rootH = nodeHeight(root);
    nodes.set(root.id, { x: cfg.rootPadding, y: yOffset, w: rootW, h: rootH });
    yOffset += rootH;

    const rootChildren = getChildNodes(root, app);
    const rootSpacing = getSpacingConfig(root);
    const { gap } = resolveSpacing(rootSpacing);

    const childRects = layoutChildren(root, rootChildren, cfg.rootPadding, yOffset, rootW, gap, app);
    for (const [id, rect] of childRects) {
      nodes.set(id, rect);
      yOffset = Math.max(yOffset, rect.y + rect.h);
    }
  }

  return { nodes };
}

function layoutChildren(
  parent: Node,
  children: Node[],
  startX: number,
  startY: number,
  containerW: number,
  gap: number,
  app: App,
): Map<string, Rect> {
  const result = new Map<string, Rect>();

  switch (parent.kind) {
    case 'root':
    case 'stack':
    case 'container':
    case 'section': {
      const rects = layoutStack(children, startX, startY, containerW, gap);
      for (const [id, rect] of rects) {
        result.set(id, rect);
        const child = app.children.find((n) => n.id === id);
        if (child && child.children.length > 0) {
          const grandChildren = getChildNodes(child, app);
          const childSpacing = getSpacingConfig(child);
          const { gap: childGap } = resolveSpacing(childSpacing);
          const nested = layoutChildren(child, grandChildren, startX, rect.y + rect.h, containerW, childGap, app);
          for (const [nid, nrect] of nested) result.set(nid, nrect);
        }
      }
      break;
    }
    case 'grid': {
      const rects = layoutGrid(children, startX, startY, containerW, gap);
      for (const [id, rect] of rects) {
        result.set(id, rect);
        const child = app.children.find((n) => n.id === id);
        if (child && child.children.length > 0) {
          const grandChildren = getChildNodes(child, app);
          const childSpacing = getSpacingConfig(child);
          const { gap: childGap } = resolveSpacing(childSpacing);
          const nested = layoutChildren(child, grandChildren, rect.x, rect.y + rect.h, rect.w, childGap, app);
          for (const [nid, nrect] of nested) result.set(nid, nrect);
        }
      }
      break;
    }
    default: {
      const rects = layoutSection(children, startX, startY, containerW, gap);
      for (const [id, rect] of rects) {
        result.set(id, rect);
        const child = app.children.find((n) => n.id === id);
        if (child && child.children.length > 0) {
          const grandChildren = getChildNodes(child, app);
          const childSpacing = getSpacingConfig(child);
          const { gap: childGap } = resolveSpacing(childSpacing);
          const nested = layoutChildren(child, grandChildren, startX, rect.y + rect.h, containerW, childGap, app);
          for (const [nid, nrect] of nested) result.set(nid, nrect);
        }
      }
    }
  }

  return result;
}

export function applyLayout(app: App, layout: LayoutResult): App {
  const children = app.children.map((node) => {
    const rect = layout.nodes.get(node.id);
    if (!rect) return node;
    return {
      ...node,
      fields: {
        ...node.fields,
        x: rect.x,
        y: rect.y,
        w: rect.w,
        h: rect.h,
      },
    };
  });
  return { ...app, children };
}
