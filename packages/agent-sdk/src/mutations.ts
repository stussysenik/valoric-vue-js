import { App, Node, FieldValue, Refusal, validate } from '@valoric/kernel';

export function addNode(
  app: App,
  parentId: string,
  newNode: Node,
): { app?: App; refusal?: Refusal } {
  if (app.children.some((n) => n.id === newNode.id)) {
    return { refusal: { rule: 'duplicate-id', path: `/children`, message: `Node ID ${newNode.id} already exists` } };
  }

  const parent = app.children.find((n) => n.id === parentId);
  if (!parent) {
    return { refusal: { rule: 'connected-graph', path: `/children`, message: `Parent ID ${parentId} not found` } };
  }

  const updatedChildren = app.children.map((node) => {
    if (node.id === parentId) {
      return {
        ...node,
        children: [...node.children, newNode.id],
      };
    }
    return node;
  });

  const nextApp: App = {
    ...app,
    children: [...updatedChildren, newNode],
  };

  const refusal = validate(nextApp);
  if (refusal) return { refusal };

  return { app: nextApp };
}

export function updateField(
  app: App,
  nodeId: string,
  field: string,
  value: FieldValue,
): { app?: App; refusal?: Refusal } {
  const target = app.children.find((n) => n.id === nodeId);
  if (!target) {
    return { refusal: { rule: 'connected-graph', path: `/children`, message: `Node ID ${nodeId} not found` } };
  }

  const updatedChildren = app.children.map((node) => {
    if (node.id === nodeId) {
      return {
        ...node,
        fields: {
          ...node.fields,
          [field]: value,
        },
      };
    }
    return node;
  });

  const nextApp: App = { ...app, children: updatedChildren };
  const refusal = validate(nextApp);
  if (refusal) return { refusal };

  return { app: nextApp };
}

export function removeNode(
  app: App,
  nodeId: string,
): { app?: App; refusal?: Refusal } {
  const target = app.children.find((n) => n.id === nodeId);
  if (!target) {
    return { refusal: { rule: 'connected-graph', path: `/children`, message: `Node ID ${nodeId} not found` } };
  }

  // Collect all descendants
  const toDelete = new Set<string>([nodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of app.children) {
      if (toDelete.has(node.id)) {
        for (const childId of node.children) {
          if (!toDelete.has(childId)) {
            toDelete.add(childId);
            changed = true;
          }
        }
      }
    }
  }

  const updatedChildren = app.children
    .filter((n) => !toDelete.has(n.id))
    .map((node) => ({
      ...node,
      children: node.children.filter((cid) => !toDelete.has(cid)),
    }));

  const nextApp: App = { ...app, children: updatedChildren };
  const refusal = validate(nextApp);
  if (refusal) return { refusal };

  return { app: nextApp };
}
