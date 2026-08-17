import { App, FieldValue, Node, VERSION } from './ir.js';

export const OpKind = {
  markOpen: 'mark_open',
  set: 'set',
  markClose: 'mark_close',
} as const;

export type OpKind = (typeof OpKind)[keyof typeof OpKind];

export interface Op {
  kind: OpKind;
  path: string;
  fields?: Record<string, FieldValue>;
}

export interface Refusal {
  rule: string;
  path: string;
  message: string;
}

export function emptyApp(): App {
  return { version: { ...VERSION }, children: [] };
}

export function fold(ops: Op[]): App {
  let app = emptyApp();
  for (const op of ops) {
    const result = applyOp(app, op);
    if ('rule' in result) continue;
    app = result;
  }
  return app;
}

export function applyOp(app: App, op: Op): App | Refusal {
  switch (op.kind) {
    case OpKind.markOpen:
    case OpKind.markClose:
      return { ...app };
    case OpKind.set:
      return applySet(app, op);
    default:
      return { rule: 'unknown-op', path: op.path, message: 'Unknown op kind' };
  }
}

function applySet(app: App, op: Op): App | Refusal {
  const match = /^\/nodes\/([^/]+)$/.exec(op.path);
  if (!match) return { rule: 'invalid-path', path: op.path, message: 'Path must be /nodes/{id}' };

  const nodeId = match[1]!;
  const idx = app.children.findIndex((n) => n.id === nodeId);
  if (idx === -1) return { rule: 'node-not-found', path: op.path, message: `Node ${nodeId} not found` };

  if (!op.fields) return { rule: 'missing-fields', path: op.path, message: 'Set op requires fields' };

  const node = app.children[idx]!;
  const updatedFields = { ...node.fields };

  for (const [key, value] of Object.entries(op.fields)) {
    if (!isFieldValue(value))
      return { rule: 'out-of-domain', path: `${op.path}/fields/${key}`, message: `Value not in FieldValue domain` };
    updatedFields[key] = value;
  }

  const children = [...app.children];
  children[idx] = { ...node, fields: updatedFields };

  return { ...app, children };
}

function isFieldValue(v: unknown): v is FieldValue {
  return v === null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean';
}
