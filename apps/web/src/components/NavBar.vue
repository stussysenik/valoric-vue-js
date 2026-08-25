<script setup lang="ts">
defineProps<{
  theme: 'light' | 'dark';
}>();

defineEmits<{
  toggleTheme: [];
}>();
</script>

<template>
  <header class="nav">
    <div class="nav-inner">
      <router-link to="/" class="brand">
        <span class="brand-mark">V</span>
        <span class="brand-name">Valoric</span>
      </router-link>
      <nav class="nav-links">
        <router-link to="/generate">Generate</router-link>
        <router-link to="/sections">Sections</router-link>
        <router-link to="/pages">Pages</router-link>
        <router-link to="/pricing">Pricing</router-link>
        <router-link to="/generate" class="nav-cta">Start generating</router-link>
      </nav>
      <button class="theme-toggle" @click="$emit('toggleTheme')" :aria-label="theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'">
        <span v-if="theme === 'light'">◐</span>
        <span v-else>◑</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.nav {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--v-bg);
  border-bottom: 1px solid var(--v-border);
}

.nav-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 var(--v-space-lg);
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--v-space-md);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 1.0625rem;
  letter-spacing: -0.01em;
}

.brand-mark {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: var(--v-fg);
  color: var(--v-bg);
  display: grid;
  place-items: center;
  font-weight: 600;
  font-size: 0.875rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: var(--v-space-lg);
}

.nav-links a {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  font-weight: 500;
  transition: color 0.15s;
}

.nav-links a:hover {
  color: var(--v-fg);
}

.nav-cta {
  padding: 7px 16px;
  border-radius: 999px;
  background: var(--v-fg);
  color: var(--v-bg) !important;
  font-weight: 500;
  font-size: 0.875rem;
}

.nav-cta:hover {
  background: var(--v-fg-muted);
  color: var(--v-bg) !important;
}

.theme-toggle {
  width: 36px;
  height: 36px;
  border-radius: var(--v-radius-sm);
  border: 1px solid var(--v-border);
  background: var(--v-bg);
  color: var(--v-fg);
  font-size: 0.9375rem;
  display: grid;
  place-items: center;
  transition: background-color 0.15s;
}

.theme-toggle:hover {
  background: var(--v-hover);
}
</style>
