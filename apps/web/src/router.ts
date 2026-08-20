import { createRouter, createWebHistory } from 'vue-router';
import Landing from './pages/Landing.vue';
import Pricing from './pages/Pricing.vue';
import Generate from './pages/Generate.vue';
import Sections from './pages/Sections.vue';
import Pages from './pages/Pages.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Landing },
    { path: '/pricing', component: Pricing },
    { path: '/generate', component: Generate },
    { path: '/sections', component: Sections },
    { path: '/pages', component: Pages },
  ],
});

export default router;
