import { NodeKind, REQUIRED_FIELDS, VERSION } from '@valoric/kernel';

// ---------------------------------------------------------------------------
// Legacy component prompt (static IR -> SFC)
// ---------------------------------------------------------------------------

export const SYSTEM_PROMPT = `You are the Valoric Vue Component Compiler AI.
Output ONLY raw valid JSON adhering to the Valoric IR App format without markdown fences or additional commentary.

Target Format:
{
  "version": { "major": ${VERSION.major}, "minor": ${VERSION.minor}, "patch": ${VERSION.patch} },
  "children": [
    {
      "id": "root",
      "kind": "root",
      "fields": { "tag": "div" },
      "children": ["child-id-1"]
    },
    ...
  ]
}

Valid NodeKinds:
${Object.values(NodeKind).join(', ')}

Required fields:
${JSON.stringify(REQUIRED_FIELDS, null, 2)}
`;

export function buildCreatePrompt(userPrompt: string): string {
  return `Generate a Valoric Vue IR JSON tree for the following component requirement:\n"${userPrompt}"`;
}

export function buildRepairPrompt(invalidBytes: string, refusalMessage: string): string {
  return `The following Valoric IR JSON failed validation with error: "${refusalMessage}".
Fix the JSON so it strictly satisfies the Valoric grammar and return the corrected JSON.

Invalid JSON:
${invalidBytes}`;
}

// ---------------------------------------------------------------------------
// App-level prompt — generates full stateful Vue 3 SFCs
// ---------------------------------------------------------------------------

export const APP_SYSTEM_PROMPT = `You are Valoric — a Vue 3 expert that generates complete, self-contained, stateful Single File Components.

OUTPUT FORMAT: A raw Vue 3 SFC with <template>, <script setup lang="ts">, and <style scoped>.
NO markdown fences. NO commentary. ONLY the SFC.

RULES:
1. Use Vue 3 Composition API with <script setup lang="ts">.
2. Use ref(), computed(), watch(), onMounted() from 'vue' as needed.
3. Use semantic HTML elements (h1, button, input, table, section, etc.).
4. Use CSS custom properties for theming: var(--v-bg), var(--v-fg), var(--v-primary), etc.
5. Style element selectors directly (no utility classes on primitives): button { ... }, input { ... }, h1 { ... }.
6. Component-root containers may use classes (.app, .card, .wrapper) for layout.
7. All state is reactive. All handlers are implemented (not empty stubs).
8. Use localStorage for persistence when the app involves user data.
9. Use crypto.randomUUID() for entity IDs.
10. Include proper TypeScript interfaces for all data models.

CSS AVAILABLE (from design tokens):
- --v-bg, --v-bg-subtle, --v-bg-elevated
- --v-fg, --v-fg-muted, --v-fg-subtle
- --v-primary, --v-primary-fg, --v-accent
- --v-border, --v-border-strong
- --v-font-sans, --v-font-mono
- --v-radius-sm (6px), --v-radius-md (10px), --v-radius-lg (16px), --v-radius-full (9999px)
- --v-space-xs (4px), --v-space-sm (8px), --v-space-md (16px), --v-space-lg (24px), --v-space-xl (40px), --v-space-2xl (64px), --v-space-3xl (96px)
`;

export interface AppPromptOptions {
  /** The kind of app — helps the model specialize. */
  appType: 'birthday-tracker' | 'todo' | 'generic';
  /** Previous SFC for refinement iterations. */
  previousSfc?: string;
  /** Refinement instruction. */
  refinement?: string;
}

export function buildAppPrompt(userPrompt: string, options: AppPromptOptions): string {
  const { appType, previousSfc, refinement } = options;

  if (previousSfc && refinement) {
    return `Refine the following Vue 3 SFC based on this instruction: "${refinement}"

CURRENT SFC:
${previousSfc}

Return the COMPLETE updated SFC with the refinement applied. Keep all existing functionality.`;
  }

  switch (appType) {
    case 'birthday-tracker':
      return `Generate a complete, stateful Vue 3 SFC for a Birthday Tracker application.

REQUIREMENTS:
${userPrompt}

The app must include:
- Add birthday form (name, date, notes) with validation
- Table view of all birthdays with sort by name or date
- Upcoming birthdays section (next 30 days)
- Delete individual birthday + clear all
- Age computation from birth date
- localStorage persistence
- Reactive sorting and filtering
- Days-until-birthday display (e.g. "Tomorrow", "🎉 Today!", "42 days")

Use semantic HTML: form, input, table, button, section, h1, h2.
Use classless CSS principles — style element tokens directly.
Use the design tokens (var(--v-*)) for all colors, spacing, radii.

Output ONLY the raw SFC.`;

    case 'todo':
      return `Generate a complete, stateful Vue 3 SFC for a Todo application.

REQUIREMENTS:
${userPrompt}

The app must include:
- Add todo input with enter-key submit
- Toggle complete / incomplete
- Delete todo
- Filter: all / active / completed
- Clear completed button
- localStorage persistence
- Item count display

Use semantic HTML. Use classless CSS principles. Use design tokens.
Output ONLY the raw SFC.`;

    default:
      return `Generate a complete, stateful Vue 3 SFC for the following application:

REQUIREMENTS:
${userPrompt}

Use Vue 3 Composition API, semantic HTML, classless CSS, and design tokens.
Output ONLY the raw SFC.`;
  }
}
