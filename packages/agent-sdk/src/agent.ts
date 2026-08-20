import { App, Refusal, solveLayout, LayoutResult, Rect } from '@valoric/kernel';
import { TeaTreeNode, SpatialHit } from './types.js';
import { buildTeaTree, findNodeAtCoordinate, getBreadcrumbPath } from './tea-tree.js';
import { addNode, updateField, removeNode } from './mutations.js';

export class AgentSession {
  private _app: App;
  private _viewportWidth: number;

  constructor(initialApp: App, viewportWidth = 1280) {
    this._app = initialApp;
    this._viewportWidth = viewportWidth;
  }

  get app(): App {
    return this._app;
  }

  get viewportWidth(): number {
    return this._viewportWidth;
  }

  setViewportWidth(width: number): void {
    this._viewportWidth = width;
  }

  getTree(): TeaTreeNode | null {
    return buildTeaTree(this._app, this._viewportWidth);
  }

  getLayout(): LayoutResult {
    return solveLayout(this._app, { viewportWidth: this._viewportWidth });
  }

  getNodeBounds(nodeId: string): Rect | null {
    const layout = this.getLayout();
    return layout.nodes.get(nodeId) ?? null;
  }

  queryAt(x: number, y: number): SpatialHit | null {
    const tree = this.getTree();
    if (!tree) return null;
    return findNodeAtCoordinate(tree, x, y);
  }

  getBreadcrumb(nodeId: string): TeaTreeNode[] {
    const tree = this.getTree();
    if (!tree) return [];
    return getBreadcrumbPath(tree, nodeId);
  }

  mutateUpdateField(nodeId: string, field: string, value: any): Refusal | null {
    const res = updateField(this._app, nodeId, field, value);
    if (res.refusal) return res.refusal;
    if (res.app) this._app = res.app;
    return null;
  }

  mutateAddNode(parentId: string, node: any): Refusal | null {
    const res = addNode(this._app, parentId, node);
    if (res.refusal) return res.refusal;
    if (res.app) this._app = res.app;
    return null;
  }

  mutateRemoveNode(nodeId: string): Refusal | null {
    const res = removeNode(this._app, nodeId);
    if (res.refusal) return res.refusal;
    if (res.app) this._app = res.app;
    return null;
  }

  loadApp(app: App): void {
    this._app = app;
  }
}
