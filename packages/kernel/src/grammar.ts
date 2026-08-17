import { App, FieldValue, Node, NodeKind, REQUIRED_FIELDS, VERSION } from './ir.js';
import { Refusal } from './ledger.js';

const KINDS = Object.values(NodeKind);

export function validate(app: App): Refusal | null {
  if (!app.version || typeof app.version !== 'object')
    return { rule: 'missing-version', path: '/version', message: 'Version required' };

  if (app.version.major !== VERSION.major || app.version.minor !== VERSION.minor || app.version.patch !== VERSION.patch)
    return { rule: 'version-mismatch', path: '/version', message: `Expected ${VERSION.major}.${VERSION.minor}.${VERSION.patch}` };

  if (!Array.isArray(app.children))
    return { rule: 'invalid-children', path: '/children', message: 'Children must be array' };

  const ids = new Set<string>();
  const referenced = new Set<string>();

  for (let i = 0; i < app.children.length; i++) {
    const node = app.children[i]!;
    const path = `/children/${i}`;

    if (!KINDS.includes(node.kind))
      return { rule: 'unknown-kind', path: `${path}/kind`, message: `Unknown node kind: ${String(node.kind)}` };

    if (ids.has(node.id))
      return { rule: 'duplicate-id', path: `${path}/id`, message: `Duplicate node id: ${node.id}` };
    ids.add(node.id);

    const required = REQUIRED_FIELDS[node.kind];
    if (required) {
      for (const field of required) {
        if (!(field in node.fields))
          return { rule: 'required-field', path: `${path}/fields/${field}`, message: `Missing required field: ${field}` };
      }
    }

    for (const [key, value] of Object.entries(node.fields)) {
      if (!isFieldValue(value))
        return { rule: 'out-of-domain', path: `${path}/fields/${key}`, message: `Field ${key} value not in domain` };
    }

    if (!Array.isArray(node.children))
      return { rule: 'invalid-children', path: `${path}/children`, message: 'Children must be array of ids' };

    for (const childId of node.children) {
      if (!ids.has(childId)) {
        const allIds = new Set(app.children.map((n) => n.id));
        if (!allIds.has(childId))
          return { rule: 'connected-graph', path: `${path}/children`, message: `Referenced child not found: ${childId}` };
      }
      referenced.add(childId);
    }
  }

  const roots = app.children.filter((n) => !referenced.has(n.id));
  if (roots.length === 0 && app.children.length > 0)
    return { rule: 'connected-graph', path: '/children', message: 'Cycle detected: no root node' };

  return null;
}

export function parse(bytes: string): App | Refusal {
  let parsed: unknown;
  try {
    parsed = JSON.parse(bytes);
  } catch {
    return { rule: 'invalid-json', path: '/', message: 'Invalid JSON' };
  }

  if (!parsed || typeof parsed !== 'object' || !('version' in parsed) || !('children' in parsed))
    return { rule: 'invalid-structure', path: '/', message: 'Missing version or children' };

  const app = parsed as App;
  return validate(app) ?? app;
}

function isFieldValue(v: unknown): v is FieldValue {
  return v === null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean';
}
