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
  backdrop-filter: saturate(180%) blur(8px);
}

.nav-inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 var(--v-space-md);
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--v-space-md);
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 1.125rem;
}

.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 0.875rem;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-links a {
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  font-weight: 500;
  transition: color 0.15s;
}

.nav-links a:hover {
  color: var(--v-fg);
}

.nav-cta {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--v-primary);
  color: var(--v-primary-fg) !important;
  font-weight: 600;
}

.theme-toggle {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--v-border);
  background: var(--v-bg);
  color: var(--v-fg);
  font-size: 1rem;
  display: grid;
  place-items: center;
}
</style>
