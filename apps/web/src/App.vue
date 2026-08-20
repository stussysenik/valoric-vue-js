<script setup lang="ts">
import { ref, onMounted } from 'vue';
import NavBar from './components/NavBar.vue';

const theme = ref<'light' | 'dark'>('light');

onMounted(() => {
  const saved = localStorage.getItem('v-theme');
  if (saved === 'dark' || saved === 'light') {
    theme.value = saved;
  }
  document.documentElement.setAttribute('data-theme', theme.value);
});

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme.value);
  localStorage.setItem('v-theme', theme.value);
}
</script>

<template>
  <div class="app-shell">
    <NavBar :theme="theme" @toggle-theme="toggleTheme" />
    <main>
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}
</style>
