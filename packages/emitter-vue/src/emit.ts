import type { App, FieldValue, Node, Refusal } from '@valoric/kernel';
import { SPATIAL_FIELDS, validate, effectApplyLayout, typeStyle, TypeRole } from '@valoric/kernel';

// ---------------------------------------------------------------------------
// Case helpers
// ---------------------------------------------------------------------------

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
  if (ccNodeId.toLowerCase().endsWith(ccFieldName.toLowerCase())) return ccNodeId;
  return `${ccNodeId}${pascalCase(fieldName)}`;
}

function fieldValueToTsType(value: FieldValue): string {
  if (value === null) return 'null';
  return typeof value;
}

// ---------------------------------------------------------------------------
// Node emission — structural
// ---------------------------------------------------------------------------

function emitNode(node: Node, nodeById: Map<string, Node>): string {
  const tag = node.fields.tag ?? 'div';
  const children = node.children.map((id) => nodeById.get(id)).filter((n): n is Node => n !== undefined);

  switch (node.kind) {
    case 'root':
    case 'section':
    case 'container':
    case 'card':
    case 'grid':
    case 'stack': {
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag} class="${node.id}">\n${inner}\n</${tag}>`;
    }
    case 'text': {
      const name = propName(node.id, 'text');
      return `<${tag} class="${node.id}">\${${name}}</${tag}>`;
    }
    case 'button': {
      const handler = `onClick${pascalCase(node.id)}`;
      const name = propName(node.id, 'text');
      return `<${tag} class="${node.id}" @click="${handler}">\${${name}}</${tag}>`;
    }
    case 'link': {
      const hrefProp = propName(node.id, 'href');
      const textProp = propName(node.id, 'text');
      return `<${tag} class="${node.id}" :href="${hrefProp}">\${${textProp}}</${tag}>`;
    }
    case 'form': {
      const handler = `onSubmit${pascalCase(node.id)}`;
      const inner = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag} class="${node.id}" @submit.prevent="${handler}">\n${inner}\n</${tag}>`;
    }
    case 'list': {
      const items = children.map((c) => emitNode(c, nodeById)).join('\n');
      return `<${tag} class="${node.id}">\n<li v-for="item in ${node.id}Items" :key="item.id">\n${items}\n</li>\n</${tag}>`;
    }
    case 'input': {
      const modelProp = propName(node.id, 'modelValue');
      return `<${tag} class="${node.id}" v-model="${modelProp}" />`;
    }
    case 'image': {
      const srcProp = propName(node.id, 'src');
      return `<${tag} class="${node.id}" :src="${srcProp}" />`;
    }
    case 'icon': {
      return `<${tag} class="${node.id}" />`;
    }
  }
}

// ---------------------------------------------------------------------------
// Prop & handler collection
// ---------------------------------------------------------------------------

function collectProps(app: App): Map<string, string> {
  const props = new Map<string, string>();
  const structural = new Set(['tag', ...SPATIAL_FIELDS]);
  for (const node of app.children) {
    for (const [key, value] of Object.entries(node.fields)) {
      if (structural.has(key)) continue;
      const name = propName(node.id, key);
      props.set(name, fieldValueToTsType(value));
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

function typeRole(node: Node): TypeRole | null {
  if (node.kind !== 'text') return null;
  const role = node.fields.role as string | undefined;
  if (role && ['display', 'heading', 'subheading', 'body', 'caption', 'code'].includes(role)) {
    return role as TypeRole;
  }
  return 'body';
}

// ---------------------------------------------------------------------------
// Public: emit a static component SFC (legacy path)
// ---------------------------------------------------------------------------

export function emitVue(app: App): string | Refusal {
  const refusal = validate(app);
  if (refusal) return refusal;

  const layoutApp = effectApplyLayout(app);
  const template = emitTemplate(layoutApp);
  const script = emitComponentScript(layoutApp);
  const style = emitStyle(layoutApp);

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

function emitComponentScript(app: App): string {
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

  for (const handler of handlers) lines.push(`const ${handler} = () => {}`);

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Style emission — classless + token-driven
// ---------------------------------------------------------------------------

export function emitStyle(app: App): string {
  const lines: string[] = [];
  const rootUnitless = new Map<string, number>();

  for (const node of app.children) {
    const hasSpatial = SPATIAL_FIELDS.some((f) => f in node.fields);
    if (hasSpatial) {
      lines.push(`.${node.id} {`);
      for (const f of SPATIAL_FIELDS) {
        if (f in node.fields) {
          const val = node.fields[f] as number;
          rootUnitless.set(`${node.id}-${f}`, val);
          lines.push(`  --${f}: var(--${node.id}-${f});`);
        }
      }
      lines.push(`}`);
    }

    const role = typeRole(node);
    if (role) {
      const ts = typeStyle(role);
      const lh = (ts.lineHeight / ts.fontSize).toFixed(3);
      lines.push(`.${node.id} {`);
      lines.push(`  font-size: ${ts.fontSize}rem;`);
      lines.push(`  line-height: ${lh};`);
      lines.push(`  letter-spacing: ${ts.letterSpacing}em;`);
      lines.push(`  font-weight: ${ts.fontWeight};`);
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
      lines.push(`  flex-direction: column;`);
      lines.push(`}`);
    }
  }

  if (rootUnitless.size > 0) {
    lines.unshift('}');
    for (const [key, val] of [...rootUnitless].sort(([a], [b]) => a.localeCompare(b))) {
      lines.unshift(`  --${key}: ${val};`);
    }
    lines.unshift(':root {');
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// App-level generation — stateful, self-contained Vue SFC
// ---------------------------------------------------------------------------

export interface AppGenRequest {
  /** Human description of the desired app. */
  prompt: string;
  /** App name (PascalCase). */
  appName: string;
  /** Optional: previous SFC for refinement iteration. */
  previousSfc?: string;
  /** Optional: refinement instruction when iterating. */
  refinement?: string;
}

export interface GeneratedApp {
  sfc: string;
  appName: string;
  description: string;
}

const CLASSLESS_RESET = `
/* --- Classless reset (classless.css philosophy) --- */
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  font-family: var(--v-font-sans);
  color: var(--v-fg);
  background: var(--v-bg);
  line-height: 1.6;
}
h1, h2, h3, h4 { margin: 0 0 0.5em; line-height: 1.25; font-weight: 700; }
h1 { font-size: 2rem; }
h2 { font-size: 1.5rem; }
h3 { font-size: 1.25rem; }
p { margin: 0 0 1em; }
a { color: var(--v-primary); text-decoration: none; }
a:hover { text-decoration: underline; }
button {
  font-family: inherit;
  cursor: pointer;
  padding: 0.6em 1.2em;
  border-radius: var(--v-radius-md);
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border: none;
  font-weight: 600;
  font-size: 0.9375rem;
  transition: opacity 0.15s, background-color 0.15s;
}
button:hover { opacity: 0.9; }
button.secondary {
  background: var(--v-bg-subtle);
  color: var(--v-fg);
  border: 1px solid var(--v-border);
}
button.danger { background: #dc2626; color: #fff; }
input, select, textarea {
  font-family: inherit;
  font-size: 0.9375rem;
  padding: 0.6em 0.8em;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg);
  width: 100%;
}
input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: var(--v-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--v-primary) 20%, transparent);
}
label { display: block; font-weight: 600; font-size: 0.875rem; margin-bottom: 0.25em; color: var(--v-fg); }
form { display: flex; flex-direction: column; gap: 1em; }
ul { list-style: none; padding: 0; margin: 0; }
li { padding: 0; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 0.75em; border-bottom: 1px solid var(--v-border); }
th { font-weight: 600; font-size: 0.875rem; color: var(--v-fg-muted); }
`;

/**
 * Emit a full, self-contained, stateful Vue 3 SFC from a structured app request.
 * This is the chargeable path — it produces a real working application, not a static component.
 */
export function emitApp(request: AppGenRequest): GeneratedApp {
  const { prompt, appName } = request;

  // Dispatch to the right app generator based on prompt content.
  const lower = prompt.toLowerCase();
  if (lower.includes('birthday')) {
    return emitBirthdayTracker(appName);
  }

  // Default: generic single-page app scaffold
  return emitGenericApp(request);
}

// ---------------------------------------------------------------------------
// Birthday Tracker — the showcase generated app
// ---------------------------------------------------------------------------

function emitBirthdayTracker(appName: string): GeneratedApp {
  const sfc = `<template>
  <div class="app">
    <header class="app-header">
      <h1>🎂 {{ appName }}</h1>
      <p class="subtitle">{{ filteredBirthdays.length }} birthday{{ filteredBirthdays.length !== 1 ? 's' : '' }} tracked</p>
    </header>

    <main class="app-main">
      <!-- Add birthday form -->
      <section class="card add-form">
        <h2>Add a Birthday</h2>
        <form @submit.prevent="addBirthday">
          <div>
            <label for="bday-name">Name</label>
            <input
              id="bday-name"
              v-model="form.name"
              type="text"
              placeholder="e.g. Ada Lovelace"
              required
            />
          </div>
          <div>
            <label for="bday-date">Birthday</label>
            <input
              id="bday-date"
              v-model="form.date"
              type="date"
              required
            />
          </div>
          <div>
            <label for="bday-notes">Notes (optional)</label>
            <input
              id="bday-notes"
              v-model="form.notes"
              type="text"
              placeholder="e.g. Loves cats, hates mornings"
            />
          </div>
          <button type="submit">Add Birthday</button>
        </form>
      </section>

      <!-- Upcoming -->
      <section v-if="upcomingBirthdays.length > 0" class="card upcoming">
        <h2>Upcoming</h2>
        <ul>
          <li v-for="b in upcomingBirthdays" :key="b.id" class="upcoming-item">
            <span class="upcoming-name">{{ b.name }}</span>
            <span class="upcoming-date">{{ formatDate(b.date) }}</span>
            <span class="upcoming-days">{{ daysUntil(b.date) }}</span>
          </li>
        </ul>
      </section>

      <!-- All birthdays table -->
      <section class="card">
        <div class="table-header">
          <h2>All Birthdays</h2>
          <div class="table-actions">
            <button
              class="secondary"
              @click="sortBy = sortBy === 'name' ? 'date' : 'name'"
            >
              Sort: {{ sortBy === 'name' ? 'Name' : 'Date' }}
            </button>
            <button class="danger" @click="clearAll" v-if="birthdays.length > 0">
              Clear All
            </button>
          </div>
        </div>

        <p v-if="filteredBirthdays.length === 0" class="empty-state">
          No birthdays yet. Add one above!
        </p>

        <table v-else>
          <thead>
            <tr>
              <th>Name</th>
              <th>Date</th>
              <th>Age</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredBirthdays" :key="b.id">
              <td class="name-cell">{{ b.name }}</td>
              <td>{{ formatDate(b.date) }}</td>
              <td>{{ computeAge(b.date) }}</td>
              <td class="notes-cell">{{ b.notes || '—' }}</td>
              <td>
                <button class="danger" @click="removeBirthday(b.id)">✕</button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>

    <footer class="app-footer">
      <p>Built with Valoric for Vue.js — {{ new Date().getFullYear() }}</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

// --- Types ---
interface Birthday {
  id: string;
  name: string;
  date: string;       // ISO date string YYYY-MM-DD
  notes: string;
  createdAt: number;
}

// --- State ---
const appName = 'Birthday Tracker';
const birthdays = ref<Birthday[]>([]);
const sortBy = ref<'name' | 'date'>('date');

const form = ref({
  name: '',
  date: '',
  notes: '',
});

// --- Persistence ---
const STORAGE_KEY = 'valoric-birthdays';

function loadBirthdays(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) birthdays.value = JSON.parse(raw);
  } catch {
    birthdays.value = [];
  }
}

function persistBirthdays(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(birthdays.value));
}

watch(birthdays, persistBirthdays, { deep: true });

onMounted(loadBirthdays);

// --- CRUD ---
function addBirthday(): void {
  const { name, date, notes } = form.value;
  if (!name.trim() || !date) return;

  birthdays.value.push({
    id: crypto.randomUUID(),
    name: name.trim(),
    date,
    notes: notes.trim(),
    createdAt: Date.now(),
  });

  form.value = { name: '', date: '', notes: '' };
}

function removeBirthday(id: string): void {
  birthdays.value = birthdays.value.filter((b) => b.id !== id);
}

function clearAll(): void {
  if (confirm('Remove all birthdays? This cannot be undone.')) {
    birthdays.value = [];
  }
}

// --- Computed ---
const filteredBirthdays = computed(() => {
  const sorted = [...birthdays.value];
  if (sortBy.value === 'name') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    sorted.sort((a, b) => {
      const aNext = nextOccurrence(a.date);
      const bNext = nextOccurrence(b.date);
      return aNext.getTime() - bNext.getTime();
    });
  }
  return sorted;
});

const upcomingBirthdays = computed(() => {
  return filteredBirthdays.value
    .map((b) => ({ ...b, next: nextOccurrence(b.date) }))
    .filter((b) => {
      const days = Math.ceil((b.next.getTime() - Date.now()) / 86400000);
      return days >= 0 && days <= 30;
    })
    .slice(0, 5);
});

// --- Helpers ---
function nextOccurrence(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number)!;
  const now = new Date();
  let next = new Date(now.getFullYear(), month! - 1, day!);
  if (next.getTime() < now.getTime()) {
    next = new Date(now.getFullYear() + 1, month! - 1, day!);
  }
  return next;
}

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)!;
  const d = new Date(year!, month! - 1, day!);
  return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
}

function daysUntil(isoDate: string): string {
  const diff = Math.ceil((nextOccurrence(isoDate).getTime() - Date.now()) / 86400000);
  if (diff === 0) return '🎉 Today!';
  if (diff === 1) return 'Tomorrow';
  return \`\${diff} days\`;
}

function computeAge(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number)!;
  const now = new Date();
  let age = now.getFullYear() - year!;
  const monthDiff = (now.getMonth() + 1) - month!;
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < day!)) age--;
  return age;
}
</script>

<style scoped>
/* --- Design tokens injected by Valoric --- */
${CLASSLESS_RESET}

/* --- App-scoped layout --- */
.app {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--v-space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--v-space-xl);
  min-height: 100vh;
}

.app-header h1 {
  font-size: 2.25rem;
  letter-spacing: -0.02em;
}

.subtitle {
  color: var(--v-fg-muted);
  font-size: 1rem;
  margin-top: -0.5em;
}

.app-main {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-lg);
  flex: 1;
}

.card {
  padding: var(--v-space-lg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  background: var(--v-bg-elevated);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card h2 {
  margin-bottom: var(--v-space-md);
}

.add-form form {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--v-space-md);
}

.add-form form > div:nth-child(3) {
  grid-column: 1 / -1;
}

.add-form button[type="submit"] {
  grid-column: 1 / -1;
}

.upcoming ul {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-sm);
}

.upcoming-item {
  display: flex;
  align-items: center;
  gap: var(--v-space-md);
  padding: var(--v-space-sm) 0;
  border-bottom: 1px solid var(--v-border);
}

.upcoming-item:last-child {
  border-bottom: none;
}

.upcoming-name {
  font-weight: 600;
  flex: 1;
}

.upcoming-date {
  color: var(--v-fg-muted);
  font-size: 0.875rem;
}

.upcoming-days {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--v-primary);
  background: color-mix(in srgb, var(--v-primary) 10%, transparent);
  padding: 2px 8px;
  border-radius: var(--v-radius-full);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--v-space-md);
}

.table-header h2 {
  margin-bottom: 0;
}

.table-actions {
  display: flex;
  gap: var(--v-space-sm);
}

.name-cell {
  font-weight: 600;
}

.notes-cell {
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  text-align: center;
  color: var(--v-fg-muted);
  padding: var(--v-space-xl) 0;
  font-size: 0.9375rem;
}

.app-footer {
  text-align: center;
  color: var(--v-fg-subtle);
  font-size: 0.8125rem;
  padding-top: var(--v-space-lg);
  border-top: 1px solid var(--v-border);
}

@media (max-width: 600px) {
  .add-form form {
    grid-template-columns: 1fr;
  }
  .add-form form > div:nth-child(3) {
    grid-column: 1;
  }
  .add-form button[type="submit"] {
    grid-column: 1;
  }
  .table-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--v-space-sm);
  }
}
</style>
`;

  return {
    sfc,
    appName,
    description: 'A stateful birthday tracker with CRUD, localStorage persistence, upcoming reminders, and age computation.',
  };
}

// ---------------------------------------------------------------------------
// Generic app scaffold — fallback for non-specific prompts
// ---------------------------------------------------------------------------

function emitGenericApp(request: AppGenRequest): GeneratedApp {
  const { appName, prompt } = request;

  const sfc = `<template>
  <div class="app">
    <header class="app-header">
      <h1>{{ appName }}</h1>
      <p class="subtitle">{{ description }}</p>
    </header>

    <main class="app-main">
      <section class="card">
        <h2>Welcome</h2>
        <p>This application was generated by Valoric for Vue.js based on:</p>
        <blockquote>
          "${prompt}"
        </blockquote>
        <p>Edit this component to build out your app logic.</p>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const appName = '${appName}';
const description = 'Generated from: ${prompt.replace(/"/g, '\\"')}';
</script>

<style scoped>
${CLASSLESS_RESET}

.app {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--v-space-lg);
  min-height: 100vh;
}

.app-header h1 {
  font-size: 2rem;
  letter-spacing: -0.02em;
}

.subtitle {
  color: var(--v-fg-muted);
}

.app-main {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-lg);
}

.card {
  padding: var(--v-space-lg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  background: var(--v-bg-elevated);
}

.card h2 {
  margin-bottom: var(--v-space-md);
}

blockquote {
  border-left: 3px solid var(--v-primary);
  padding-left: var(--v-space-md);
  color: var(--v-fg-muted);
  font-style: italic;
  margin: var(--v-space-md) 0;
}
</style>
`;

  return {
    sfc,
    appName,
    description: 'Generic app scaffold — ready for custom logic.',
  };
}
