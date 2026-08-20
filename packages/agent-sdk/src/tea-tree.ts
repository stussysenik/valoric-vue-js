import { App, Node, solveLayout, Rect } from '@valoric/kernel';
import { TeaTreeNode, SpatialHit } from './types.js';

export function buildTeaTree(app: App, viewportWidth = 1280): TeaTreeNode | null {
  const nodeById = new Map<string, Node>();
  for (const node of app.children) {
    nodeById.set(node.id, node);
  }

  const referenced = new Set<string>();
  for (const node of app.children) {
    for (const childId of node.children) {
      referenced.add(childId);
    }
  }

  const rootNode = app.children.find((n) => !referenced.has(n.id));
  if (!rootNode) return null;

  const layout = solveLayout(app, { viewportWidth });

  function buildNode(node: Node, depth: number, parentId: string | null): TeaTreeNode {
    const rect: Rect = layout.nodes.get(node.id) ?? {
      x: (node.fields.x as number) ?? 0,
      y: (node.fields.y as number) ?? 0,
      w: (node.fields.w as number) ?? 0,
      h: (node.fields.h as number) ?? 0,
    };

    const childTreeNodes: TeaTreeNode[] = [];
    for (const childId of node.children) {
      const childNode = nodeById.get(childId);
      if (childNode) {
        childTreeNodes.push(buildNode(childNode, depth + 1, node.id));
      }
    }

    return {
      id: node.id,
      kind: node.kind,
      tag: (node.fields.tag as string) ?? 'div',
      depth,
      rect,
      fields: { ...node.fields },
      children: childTreeNodes,
      parentId,
    };
  }

  return buildNode(rootNode, 0, null);
}

export function flattenTeaTree(tree: TeaTreeNode): TeaTreeNode[] {
  const list: TeaTreeNode[] = [tree];
  for (const child of tree.children) {
    list.push(...flattenTeaTree(child));
  }
  return list;
}

export function findNodeAtCoordinate(
  tree: TeaTreeNode,
  x: number,
  y: number,
): SpatialHit | null {
  const allNodes = flattenTeaTree(tree);
  // Sort by deepest first to select innermost child clicked/queried
  const matches = allNodes
    .filter((n) => {
      const { rect } = n;
      return (
        x >= rect.x &&
        x <= rect.x + rect.w &&
        y >= rect.y &&
        y <= rect.y + rect.h
      );
    })
    .sort((a, b) => b.depth - a.depth);

  if (matches.length === 0) return null;
  const target = matches[0]!;
  return {
    nodeId: target.id,
    kind: target.kind,
    rect: target.rect,
    depth: target.depth,
  };
}

export function getBreadcrumbPath(tree: TeaTreeNode, targetId: string): TeaTreeNode[] {
  function search(current: TeaTreeNode, path: TeaTreeNode[]): TeaTreeNode[] | null {
    const currentPath = [...path, current];
    if (current.id === targetId) return currentPath;
    for (const child of current.children) {
      const found = search(child, currentPath);
      if (found) return found;
    }
    return null;
  }

  return search(tree, []) ?? [];
}
