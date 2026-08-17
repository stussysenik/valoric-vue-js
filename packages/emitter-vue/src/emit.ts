import type { App, FieldValue, Node, Refusal } from '@valoric/kernel';
import { SPATIAL_FIELDS, validate } from '@valoric/kernel';

function camelCase(s: string): string {
  return s.replace(/(?:^|[-_])(\w)/g, (_, c) => c.toUpperCase()).replace(/^./, (c) => c.toLowerCase());
}

function pascalCase(s: string): string {
  const cc = camelCase(s);
  return cc.charAt(0).toUpperCase() + cc.slice(1);
}

function propName(nodeId: string, fieldName: string): string {
  const ccNodeId = camelCase(nodeId);
  const ccFieldName = camelCase(fieldName);
  if (ccNodeId.toLowerCase().endsWith(ccFieldName.toLowerCase())) {
    return ccNodeId;
  }
  return `${ccNodeId}${pascalCase(fieldName)}`;
}

function fieldValueToTsType(value: FieldValue): string {
  if (value === null) return 'null';
  return typeof value;
}

function attr(_node: Node, key: string, value: string): string {
  return ` ${key}="${value}"`;
}

function emitNode(node: Node, nodeById: Map<string, Node>): string {
  const tag = node.fields.tag ?? 'div';
  const children = node.children.map((id) => nodeById.get(id)).filter((n): n is Node => n !== undefined);
  const idAttr = attr(node, 'id', node.id);

  switch (node.kind) {
    case 'root':
    case 'section':
    case 'container': {
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr}>\n${inner}\n</${tag}>`;
    }
    case 'text': {
      const name = propName(node.id, 'text');
      return `<${tag}${idAttr}>\${${name}}</${tag}>`;
    }
    case 'button': {
      const handler = `onClick${pascalCase(node.id)}`;
      const name = propName(node.id, 'text');
      return `<${tag}${idAttr} @click="${handler}">\${${name}}</${tag}>`;
    }
    case 'link': {
      const hrefProp = propName(node.id, 'href');
      const textProp = propName(node.id, 'text');
      return `<${tag}${idAttr} :href="${hrefProp}">\${${textProp}}</${tag}>`;
    }
    case 'form': {
      const handler = `onSubmit${pascalCase(node.id)}`;
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr} @submit.prevent="${handler}">\n${inner}\n</${tag}>`;
    }
    case 'list': {
      const items = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr}>\n<li v-for="item in ${node.id}Items" :key="item.id">\n${items}\n</li>\n</${tag}>`;
    }
    case 'input': {
      const modelProp = propName(node.id, 'modelValue');
      return `<${tag}${idAttr} v-model="${modelProp}" />`;
    }
    case 'image': {
      const srcProp = propName(node.id, 'src');
      return `<${tag}${idAttr} :src="${srcProp}" />`;
    }
    case 'icon': {
      return `<${tag}${idAttr} />`;
    }
    case 'card': {
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr}>\n${inner}\n</${tag}>`;
    }
    case 'grid': {
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr}>\n${inner}\n</${tag}>`;
    }
    case 'stack': {
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag}${idAttr}>\n${inner}\n</${tag}>`;
    }
  }
}

function collectProps(app: App): Map<string, string> {
  const props = new Map<string, string>();
  const structural = new Set(['tag', ...SPATIAL_FIELDS]);

  for (const node of app.children) {
    for (const [key, value] of Object.entries(node.fields)) {
      if (structural.has(key)) continue;
      const name = propName(node.id, key);
      const tsType = fieldValueToTsType(value);
      props.set(name, tsType);
    }
  }

  return props;
}

function collectHandlers(app: App): string[] {
  const handlers: string[] = [];
  for (const node of app.children) {
    if (node.kind === 'button') handlers.push(`onClick${pascalCase(node.id)}`);
    else if (node.kind === 'form') handlers.push(`onSubmit${pascalCase(node.id)}`);
  }
  return handlers.sort();
}

export function emitVue(app: App): string | Refusal {
  const refusal = validate(app);
  if (refusal) return refusal;

  const template = emitTemplate(app);
  const script = emitScript(app);
  const style = emitStyle(app);

  return `<template>\n${template}\n</template>\n\n<script setup lang="ts">\n${script}\n</script>\n\n<style scoped>\n${style}\n</style>\n`;
}

export function emitTemplate(app: App): string {
  const nodeById = new Map<string, Node>();
  for (const node of app.children) nodeById.set(node.id, node);

  const referenced = new Set<string>();
  for (const node of app.children) for (const childId of node.children) referenced.add(childId);

  const roots = app.children.filter((n) => !referenced.has(n.id));
  if (roots.length === 0) return '';

  return roots.map((root) => emitNode(root, nodeById)).join('\n');
}

export function emitScript(app: App): string {
  const props = collectProps(app);
  const handlers = collectHandlers(app);

  const propEntries = [...props.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, tsType]) => `  ${name}: ${tsType};`)
    .join('\n');

  const lines: string[] = [];
  lines.push(`defineProps<{`);
  lines.push(propEntries);
  lines.push(`}>()`);
  lines.push('');

  for (const handler of handlers) {
    lines.push(`const ${handler} = () => {}`);
  }

  return lines.join('\n');
}

export function emitStyle(app: App): string {
  const lines: string[] = [];

  for (const node of app.children) {
    const spatial = SPATIAL_FIELDS.filter((f) => f in node.fields);
    if (spatial.length > 0) {
      lines.push(`.${node.id} {`);
      for (const f of spatial.sort()) lines.push(`  --${f}: var(--${node.id}-${f});`);
      lines.push(`}`);
    }

    if (node.kind === 'grid') {
      lines.push(`.${node.id} {`);
      lines.push(`  display: grid;`);
      lines.push(`}`);
    }

    if (node.kind === 'stack') {
      lines.push(`.${node.id} {`);
      lines.push(`  display: flex;`);
      lines.push(`}`);
    }
  }

  return lines.join('\n');
}
