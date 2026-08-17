export const NodeKind = {
  root: 'root',
  section: 'section',
  text: 'text',
  button: 'button',
  input: 'input',
  image: 'image',
  list: 'list',
  card: 'card',
  link: 'link',
  icon: 'icon',
  form: 'form',
  container: 'container',
  grid: 'grid',
  stack: 'stack',
} as const;

export type NodeKind = (typeof NodeKind)[keyof typeof NodeKind];

export type FieldValue = number | string | boolean | null;

export interface Node {
  id: string;
  kind: NodeKind;
  fields: Record<string, FieldValue>;
  children: string[];
}

export interface Version {
  major: number;
  minor: number;
  patch: number;
}

export interface App {
  version: Version;
  children: Node[];
}

export const VERSION: Version = { major: 0, minor: 1, patch: 0 };

export const REQUIRED_FIELDS: Partial<Record<NodeKind, string[]>> = {
  root: ['tag'],
  section: ['tag'],
  text: ['tag', 'text'],
  button: ['tag', 'text'],
  input: ['tag'],
  image: ['tag', 'src'],
  list: ['tag'],
  card: ['tag'],
  link: ['tag', 'href'],
  icon: ['tag'],
  form: ['tag'],
  container: ['tag'],
  grid: ['tag'],
  stack: ['tag'],
};

export const SPATIAL_FIELDS = ['x', 'y', 'w', 'h'] as const;
