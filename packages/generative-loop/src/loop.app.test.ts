import { describe, it, expect } from 'vitest';
import { App, VERSION } from '@valoric/kernel';
import {
  generateApp,
  extractJsonBytes,
} from './index.js';

const VALID_BIRTHDAY_SFC = `<template>
  <div class="app">
    <h1>Birthday Tracker</h1>
    <form @submit.prevent="addBirthday">
      <input v-model="form.name" type="text" placeholder="Name" required />
      <input v-model="form.date" type="date" required />
      <button type="submit">Add Birthday</button>
    </form>
    <ul>
      <li v-for="b in birthdays" :key="b.id">
        {{ b.name }} - {{ b.date }}
        <button @click="removeBirthday(b.id)">Remove</button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

interface Birthday {
  id: string;
  name: string;
  date: string;
}

const birthdays = ref<Birthday[]>([]);
const form = ref({ name: '', date: '' });

function addBirthday() {
  if (!form.value.name || !form.value.date) return;
  birthdays.value.push({
    id: crypto.randomUUID(),
    name: form.value.name,
    date: form.value.date,
  });
  form.value = { name: '', date: '' };
}

function removeBirthday(id: string) {
  birthdays.value = birthdays.value.filter(b => b.id !== id);
}
</script>

<style scoped>
.app { max-width: 600px; margin: 0 auto; }
h1 { color: var(--v-primary); }
</style>
`;

describe('generateApp', () => {
  it('generates a full birthday tracker app deterministically (no API call for known types)', async () => {
    const result = await generateApp(
      'Create me an application for keeping track of birthdays',
      { kind: 'cerebras', apiKey: 'csk-test' },
    );

    expect(result.sfc).toContain('<template>');
    expect(result.sfc).toContain('<script setup lang="ts">');
    expect(result.sfc).toContain('<style scoped>');
    expect(result.appName).toBe('Birthday Tracker');
    expect(result.attempts).toBe(0);  // Deterministic — no API call
  });

  it('birthday tracker has full CRUD and state management', async () => {
    const result = await generateApp(
      'Create me an application for keeping track of birthdays',
      { kind: 'cerebras', apiKey: 'csk-test' },
    );

    // State management
    expect(result.sfc).toContain('ref(');
    expect(result.sfc).toContain('computed(');

    // CRUD operations
    expect(result.sfc).toContain('addBirthday');
    expect(result.sfc).toContain('removeBirthday');
    expect(result.sfc).toContain('clearAll');

    // Persistence
    expect(result.sfc).toContain('localStorage');

    // Computed helpers
    expect(result.sfc).toContain('computeAge');
    expect(result.sfc).toContain('daysUntil');
    expect(result.sfc).toContain('upcomingBirthdays');
  });

  it('detects app type from prompt keywords', async () => {
    const result = await generateApp(
      'Build a todo list application',
      { kind: 'cerebras', apiKey: 'csk-test' },
    );

    expect(result.appName).toBe('Todo App');
  });

  it('uses Cerebras provider for refinement iterations', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: VALID_BIRTHDAY_SFC } }],
        }),
        { status: 200 },
      );

    const result = await generateApp(
      'Create me an application for keeping track of birthdays',
      { kind: 'cerebras', apiKey: 'csk-test' },
      mockFetch as any,
      {
        previousSfc: '<template><div>Previous</div></template>',
        refinement: 'Add a dark mode toggle',
      },
    );

    // Should use Cerebras for refinement (not deterministic)
    expect(result.attempts).toBe(1);
    // The SFC should contain the content returned by the provider
    expect(result.sfc).toContain('Birthday Tracker');
    expect(result.sfc).toContain('addBirthday');
    expect(result.sfc).toContain('birthdays');
  });

  it('falls back to deterministic emitter when provider fails', async () => {
    const mockFetch = async () => {
      throw new Error('Network error');
    };

    const result = await generateApp(
      'Create me an application for keeping track of birthdays',
      { kind: 'cerebras', apiKey: 'csk-test' },
      mockFetch as any,
      {
        previousSfc: '<template><div>Previous</div></template>',
        refinement: 'Add a dark mode toggle',
      },
    );

    // Should fall back to deterministic emitter
    expect(result.sfc).toContain('<template>');
    expect(result.appName).toBe('Birthday Tracker');
  });

  it('emits semantic HTML with classless CSS principles', async () => {
    const result = await generateApp(
      'Create me an application for keeping track of birthdays',
      { kind: 'cerebras', apiKey: 'csk-test' },
    );

    // Semantic HTML elements
    expect(result.sfc).toContain('<form');
    expect(result.sfc).toContain('<input');
    expect(result.sfc).toContain('<button');
    expect(result.sfc).toContain('<table');

    // Uses design tokens
    expect(result.sfc).toContain('var(--v-');
  });
});
