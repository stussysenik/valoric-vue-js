<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { store } from '../services/store';
import { emitVue } from '@valoric/emitter-vue';
import { renderPageToHtml, renderEmptyState } from '../services/preview';
import {
  corpus,
  Site,
  Page,
  Node,
  App,
} from '@valoric/kernel';

const siteName = ref('Marketing Site');
const feedback = ref<string | null>(null);
const isBuilding = ref(false);
const activePageSlug = ref<string>('home');

const site = computed(() => store.activeSite);
const sectionPool = computed(() => store.sectionPool);
const navItems = computed(() => store.getNav());

const activePage = computed(() =>
  site.value?.pages.find((p: Page) => p.slug === activePageSlug.value) ?? null,
);

function buildSite() {
  isBuilding.value = true;
  try {
    const result = store.buildSite(siteName.value);
    if ('rule' in result) {
      showFeedback('Build failed: ' + result.message);
    } else {
      activePageSlug.value = store.activeSite?.pages[0]?.slug ?? 'home';
      showFeedback('Built ' + result.pages.length + '-page site!');
    }
  } catch (err: any) {
    showFeedback('Error: ' + err.message);
  } finally {
    isBuilding.value = false;
  }
}

function assignSection(sectionId: string) {
  if (!site.value || !activePage.value) return;
  const section = sectionPool.value.find((s: any) => s.id === sectionId);
  if (!section) return;

  const result = store.assignSectionToPage(activePageSlug.value, sectionId);
  if (result && 'rule' in result) {
    showFeedback('Failed: ' + result.message);
  } else {
    showFeedback('Added "' + section.name + '" to ' + activePage.value.title);
  }
}

function addPage() {
  if (!site.value) return;
  const num = site.value.pages.length + 1;
  const result = store.addPageToActiveSite('Page ' + num);
  if (result && 'rule' in result) {
    showFeedback('Failed: ' + result.message);
  } else if (result) {
    activePageSlug.value = result.page.slug;
    showFeedback('Page added!');
  }
}

function showFeedback(msg: string) {
  feedback.value = msg;
  setTimeout(() => { feedback.value = null; }, 2500);
}

// Render active page preview
const renderedHtml = computed(() => {
  if (!site.value || !activePage.value) return renderEmptyState();

  // Get accumulated section node-arrays from the store
  const sectionNodeArrays = store.activeSite
    ? (store as any).pageSectionNodes.get(activePageSlug.value) ?? []
    : [];
  if (sectionNodeArrays.length === 0) {
    return renderEmptyState();
  }

  // Build full page IR from sections
  const allNodes: Node[] = [];
  const sectionRootIds: string[] = [];

  sectionNodeArrays.forEach((secNodes: Node[], idx: number) => {
    if (secNodes.length === 0) return;

    const prefix = 's' + idx;
    const idMap = new Map<string, string>();
    for (const n of secNodes) {
      idMap.set(n.id, prefix + '-' + n.id);
    }
    const namespaced = secNodes.map((n: Node) => ({
      ...n,
      id: idMap.get(n.id)!,
      children: n.children.map((c: string) => idMap.get(c) ?? c) as string[],
    }));
    sectionRootIds.push(namespaced[0]!.id);
    allNodes.push(...namespaced);
  });

  const pageRoot: Node = {
    id: 'page-' + activePage.value.slug,
    kind: 'root',
    fields: { tag: 'div', 'data-page': activePage.value.slug },
    children: sectionRootIds,
  };
  allNodes.unshift(pageRoot);

  const ir: App = { version: { major: 0, minor: 1, patch: 0 }, children: allNodes };
  const sfc = emitVue(ir);
  if (typeof sfc !== 'string') return renderEmptyState();

  return renderPageToHtml(sfc, navItems.value, activePageSlug.value);
});

onMounted(() => {
  if (!site.value) {
    buildSite();
  }
});
</script>

<template>
  <div class="pages-page">
    <div class="build-panel">
      <div class="panel-header">
        <h1>Page Assembly</h1>
        <p class="subtitle">Compose sections into full pages, pages into sites</p>
      </div>

      <!-- Site Builder -->
      <div class="build-section">
        <h3>Site</h3>
        <div class="name-row">
          <input v-model="siteName" placeholder="Site name..." class="name-input" />
          <button class="build-btn" :disabled="isBuilding" @click="buildSite">
            {{ isBuilding ? 'Building...' : 'Build Site' }}
          </button>
        </div>
      </div>

      <!-- Page Navigation -->
      <div v-if="site" class="pages-section">
        <h3>Pages</h3>
        <div class="page-tabs">
          <button
            v-for="page in site.pages"
            :key="page.slug"
            :class="['page-tab', { active: activePageSlug === page.slug }]"
            @click="activePageSlug = page.slug"
          >
            {{ page.title }}
            <span v-if="store.getPageSectionCount(page.slug) > 0" class="section-count">{{ store.getPageSectionCount(page.slug) }}</span>
          </button>
          <button class="add-page-btn" @click="addPage">+ Add Page</button>
        </div>
      </div>

      <!-- Section Pool Assignment -->
      <div v-if="activePage" class="assign-section">
        <h3>Add sections to "{{ activePage.title }}"</h3>
        <div v-if="sectionPool.length === 0" class="empty-pool">
          <p>No sections in pool yet.</p>
          <router-link to="/sections" class="pool-link">Compose sections first</router-link>
        </div>
        <div v-else class="section-palette">
          <button
            v-for="section in sectionPool"
            :key="section.id"
            class="palette-item"
            @click="assignSection(section.id)"
          >
            <span class="item-name">{{ section.name }}</span>
            <span class="item-nodes">{{ section.app.children.length }} nodes</span>
          </button>
        </div>
      </div>

      <!-- Page Structure -->
      <div v-if="activePage && store.getPageSectionCount(activePageSlug) > 0" class="structure-section">
        <h3>Page Structure ({{ store.getPageSectionCount(activePageSlug) }} sections)</h3>
        <div class="section-list">
          <div v-for="(section, idx) in sectionPool.filter(s => s.app.children.length > 0)" :key="section.id" class="struct-item">
            <span class="struct-num">{{ idx + 1 }}</span>
            <span class="struct-name">{{ section.name }}</span>
          </div>
        </div>
      </div>

      <!-- Site Info -->
      <div v-if="site" class="site-info">
        <div class="info-row">
          <span>Domain:</span>
          <strong>{{ site.domain }}</strong>
        </div>
        <div class="info-row">
          <span>Pages:</span>
          <span>{{ site.pages.length }}</span>
        </div>
        <div class="info-row">
          <span>Sections in pool:</span>
          <span>{{ sectionPool.length }}</span>
        </div>
      </div>

      <div v-if="feedback" class="feedback-toast">{{ feedback }}</div>
    </div>

    <!-- Preview -->
    <div class="preview-panel">
      <div class="preview-header">
        <h3>{{ activePage ? activePage.title : 'Page' }} Preview</h3>
        <span v-if="site" class="site-badge">{{ site.name }}</span>
      </div>
      <div class="preview-stage">
        <div v-if="!site" class="empty-state">
          <p>Build a site to preview pages</p>
        </div>
        <iframe
          v-else
          :srcdoc="renderedHtml"
          sandbox="allow-scripts"
          class="preview-frame"
          title="Page preview"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.pages-page {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: calc(100vh - 64px);
}

.build-panel {
  padding: var(--v-space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--v-space-lg);
  border-right: 1px solid var(--v-border);
  overflow-y: auto;
  position: relative;
}

.panel-header h1 {
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitle {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  margin-top: 4px;
}

.build-section h3,
.pages-section h3,
.assign-section h3,
.structure-section h3 {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--v-fg-muted);
  margin-bottom: var(--v-space-sm);
}

.name-row {
  display: flex;
  gap: var(--v-space-sm);
}

.name-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  color: var(--v-fg);
  font-size: 0.9375rem;
}

.name-input:focus {
  outline: none;
  border-color: var(--v-primary);
}

.build-btn {
  padding: 10px 24px;
  border: none;
  border-radius: var(--v-radius-md);
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-weight: 600;
  font-size: 0.9375rem;
  white-space: nowrap;
  transition: opacity 0.15s;
}

.build-btn:hover:not(:disabled) { opacity: 0.9; }
.build-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.page-tabs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.page-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s;
}

.page-tab.active {
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-color: var(--v-primary);
}

.section-count {
  font-size: 0.6875rem;
  padding: 1px 5px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.1);
}

.page-tab.active .section-count {
  background: rgba(255, 255, 255, 0.2);
}

.add-page-btn {
  padding: 6px 14px;
  border: 1px dashed var(--v-border);
  border-radius: var(--v-radius-sm);
  background: transparent;
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  font-weight: 500;
}

.add-page-btn:hover {
  border-color: var(--v-primary);
  color: var(--v-primary);
}

.section-palette {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-sm);
}

.palette-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  color: var(--v-fg);
  font-size: 0.9375rem;
  text-align: left;
  transition: all 0.15s;
}

.palette-item:hover {
  border-color: var(--v-primary);
  background: rgba(99, 102, 241, 0.05);
}

.item-name { font-weight: 500; }
.item-nodes {
  font-size: 0.75rem;
  color: var(--v-fg-muted);
  font-family: var(--v-font-mono);
}

.empty-pool {
  padding: 16px;
  background: var(--v-bg-subtle);
  border-radius: var(--v-radius-md);
  text-align: center;
  color: var(--v-fg-muted);
  font-size: 0.875rem;
}

.pool-link {
  display: inline-block;
  margin-top: 8px;
  color: var(--v-primary);
  font-weight: 500;
}

.section-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.struct-item {
  display: flex;
  align-items: center;
  gap: var(--v-space-sm);
  padding: 8px 12px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  font-size: 0.875rem;
}

.struct-num {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  display: grid;
  place-items: center;
  font-size: 0.75rem;
  font-weight: 700;
}

.struct-name {
  font-family: var(--v-font-mono);
  color: var(--v-fg);
}

.site-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  background: var(--v-bg-subtle);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
}

.feedback-toast {
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  background: #0f172a;
  color: #ffffff;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.8125rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.2);
  pointer-events: none;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, 8px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

.preview-panel {
  display: flex;
  flex-direction: column;
  background: var(--v-bg-subtle);
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--v-space-sm) var(--v-space-md);
  border-bottom: 1px solid var(--v-border);
  background: var(--v-bg);
}

.preview-header h3 {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
}

.site-badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 12px;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-weight: 500;
}

.preview-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--v-space-lg);
  overflow: auto;
}

.empty-state {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  text-align: center;
}

.preview-frame {
  width: 100%;
  height: 100%;
  min-height: 520px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: #ffffff;
}

@media (max-width: 768px) {
  .pages-page { grid-template-columns: 1fr; }
  .build-panel {
    border-right: none;
    border-bottom: 1px solid var(--v-border);
  }
}
</style>
