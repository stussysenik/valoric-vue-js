import { Node, NodeKind, Rect, FieldValue } from '@valoric/kernel';

export interface TeaTreeNode {
  id: string;
  kind: NodeKind;
  tag: string;
  depth: number;
  rect: Rect;
  fields: Record<string, FieldValue>;
  children: TeaTreeNode[];
  parentId: string | null;
}

export interface SpatialHit {
  nodeId: string;
  kind: NodeKind;
  rect: Rect;
  depth: number;
}
