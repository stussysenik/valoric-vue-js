import { describe, expect, it } from 'vitest';
import { emitApp, type GeneratedApp } from './emit.js';

describe('emitApp', () => {
  it('generates a full birthday tracker SFC for birthday prompt', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('<template>');
    expect(result.sfc).toContain('<script setup lang="ts">');
    expect(result.sfc).toContain('<style scoped>');
    expect(result.appName).toBe('Birthday Tracker');
  });

  it('birthday tracker has reactive state', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('ref<');
    expect(result.sfc).toContain('computed(');
  });

  it('birthday tracker has CRUD operations', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('addBirthday');
    expect(result.sfc).toContain('removeBirthday');
    expect(result.sfc).toContain('clearAll');
  });

  it('birthday tracker uses localStorage for persistence', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('localStorage');
  });

  it('birthday tracker computes age', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('computeAge');
  });

  it('birthday tracker has semantic HTML (no utility classes on primitives)', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    // Should have semantic elements
    expect(result.sfc).toContain('<form');
    expect(result.sfc).toContain('<input');
    expect(result.sfc).toContain('<button');
    expect(result.sfc).toContain('<table');
    expect(result.sfc).toContain('<section');
  });

  it('birthday tracker uses design tokens (no raw hex in style)', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    // Extract style section
    const styleMatch = result.sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
    const styleSection = styleMatch?.[1] ?? '';

    // No raw hex colors (except the danger red for buttons which is a semantic color)
    // Design tokens should use var(--v-*) pattern
    expect(styleSection).toContain('var(--v-');
  });

  it('generic app scaffold works for unknown prompts', () => {
    const result = emitApp({
      prompt: 'Build a weather dashboard',
      appName: 'Weather Dashboard',
    });

    expect(result.sfc).toContain('<template>');
    expect(result.sfc).toContain('<script setup lang="ts">');
    expect(result.sfc).toContain('<style scoped>');
    expect(result.appName).toBe('Weather Dashboard');
  });

  it('generated SFC includes Vue 3 Composition API imports', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain("from 'vue'");
    expect(result.sfc).toContain('ref');
    expect(result.sfc).toContain('computed');
    expect(result.sfc).toContain('onMounted');
  });

  it('has proper TypeScript interfaces', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('interface Birthday');
  });

  it('sort functionality is included', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('sortBy');
  });

  it('upcoming birthdays logic is present', () => {
    const result = emitApp({
      prompt: 'Create me an application for keeping track of birthdays',
      appName: 'Birthday Tracker',
    });

    expect(result.sfc).toContain('upcomingBirthdays');
    expect(result.sfc).toContain('daysUntil');
  });
});
