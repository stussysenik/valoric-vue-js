<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { store, PoolComponent } from '../services/store';
import { emitVue } from '@valoric/emitter-vue';
import { renderSfcToHtml } from '../services/preview';
import {
  composeSection,
  listTemplates,
  SectionLayout,
  SectionTemplate,
} from '@valoric/kernel';
import type { App, Node } from '@valoric/kernel';

const templates = ref<SectionTemplate[]>(listTemplates());
const selectedTemplate = ref<SectionTemplate | null>(null);
const sectionName = ref('');
const composedApp = ref<App | null>(null);
const composedSfc = ref<string | null>(null);
const isComposing = ref(false);
const feedback = ref<string | null>(null);

// Selected component IDs from the pool
const selectedComponentIds = ref<string[]>([]);

const availableComponents = computed(() => store.componentPool);

const selectedComponents = computed(() =>
  selectedComponentIds.value
    .map((id) => availableComponents.value.find((c) => c.id === id))
    .filter((c): c is PoolComponent => c !== undefined),
);

function selectTemplate(t: SectionTemplate) {
  selectedTemplate.value = t;
  sectionName.value = t.name;
  selectedComponentIds.value = [];
}

function toggleComponent(id: string) {
  const idx = selectedComponentIds.value.indexOf(id);
  if (idx >= 0) {
    selectedComponentIds.value.splice(idx, 1);
  } else {
    const maxSlots = selectedTemplate.value?.slotCount ?? 6;
    if (selectedComponentIds.value.length < maxSlots) {
      selectedComponentIds.value.push(id);
    }
  }
}

function compose() {
  if (selectedComponents.value.length === 0) {
    showFeedback('Select at least one component');
    return;
  }

  isComposing.value = true;

  try {
    const components: Node[][] = selectedComponents.value.map((c) => c.nodes);
    const sectionId = `sec-${Date.now().toString(36)}`;
    const layout = selectedTemplate.value?.layout ?? SectionLayout.vertical;

    const result = composeSection(sectionId, sectionName.value, components, layout);

    if ('rule' in result) {
      showFeedback(`Composition failed: ${result.message}`);
      composedApp.value = null;
      composedSfc.value = null;
    } else {
      composedApp.value = result as App;
      const sfc = emitVue(result as App);
      composedSfc.value = typeof sfc === 'string' ? sfc : null;
      showFeedback('Section composed! Saved to section pool.');
    }
  } catch (err: any) {
    showFeedback(`Error: ${err.message}`);
  } finally {
    isComposing.value = false;
  }
}

function saveSection() {
  if (!composedApp.value || !composedSfc.value) return;
  store.addToSectionPool(sectionName.value || 'Composed Section', composedApp.value, composedSfc.value);
  showFeedback('Added to section pool for page assembly!');
}

function copySfc() {
  if (!composedSfc.value) return;
  navigator.clipboard.writeText(composedSfc.value);
  showFeedback('SFC copied to clipboard!');
}

function showFeedback(msg: string) {
  feedback.value = msg;
  setTimeout(() => { feedback.value = null; }, 2500);
}

// Preview rendering
const renderedHtml = computed(() => {
  if (!composedSfc.value) return '';
  return renderSfcToHtml(composedSfc.value);
});

onMounted(() => {
  if (!selectedTemplate.value && templates.value.length > 0) {
    selectTemplate(templates.value[0]!);
  }
});
</script>

<template>
  <div class="sections-page">
    <div class="compose-panel">
      <div class="panel-header">
        <h1>Section Composition</h1>
        <p class="subtitle">Combine components into page sections</p>
      </div>

      <!-- Pool Stats -->
      <div class="pool-stats">
        <span class="stat-badge">{{ availableComponents.length }} components in pool</span>
        <span class="stat-badge">{{ store.sectionPool.length }} sections composed</span>
      </div>

      <!-- Template Selection -->
      <div class="template-section">
        <h3>1. Choose a template</h3>
        <div class="template-grid">
          <button
            v-for="t in templates"
            :key="t.id"
            :class="['template-card', { active: selectedTemplate?.id === t.id }]"
            @click="selectTemplate(t)"
          >
            <span class="tpl-name">{{ t.name }}</span>
            <span class="tpl-desc">{{ t.description }}</span>
            <span class="tpl-slots">{{ t.slotCount }} slot{{ t.slotCount > 1 ? 's' : '' }}</span>
          </button>
        </div>
      </div>

      <!-- Component Selection from Pool -->
      <div class="component-section">
        <h3>2. Select components from pool (max {{ selectedTemplate?.slotCount ?? 6 }})</h3>
        <div class="component-list">
          <button
            v-for="comp in availableComponents"
            :key="comp.id"
            :class="['comp-chip', { active: selectedComponentIds.includes(comp.id) }]"
            @click="toggleComponent(comp.id)"
          >
            <span class="chip-name">{{ comp.name }}</span>
            <span class="chip-source">{{ comp.source }}</span>
          </button>
        </div>
      </div>

      <!-- Compose Action -->
      <div class="action-section">
        <input
          v-model="sectionName"
          placeholder="Section name..."
          class="name-input"
        />
        <button
          class="compose-btn"
          :disabled="isComposing || selectedComponentIds.length === 0"
          @click="compose"
        >
          {{ isComposing ? 'Composing...' : 'Compose Section' }}
        </button>
      </div>

      <!-- Result Actions -->
      <div v-if="composedSfc" class="result-actions">
        <button class="action-btn primary" @click="saveSection">➕ Add to Section Pool</button>
        <button class="action-btn" @click="copySfc">📋 Copy SFC</button>
      </div>

      <div v-if="feedback" class="feedback-toast">{{ feedback }}</div>
    </div>

    <!-- Preview -->
    <div class="preview-panel">
      <div class="preview-header">
        <h3>Section Preview</h3>
        <span v-if="composedApp" class="node-count">{{ composedApp.children.length }} nodes</span>
      </div>
      <div class="preview-stage">
        <div v-if="!composedSfc" class="empty-state">
          <div class="empty-icon">◧</div>
          <p>Select a template and components, then click "Compose Section"</p>
          <router-link to="/generate" class="empty-link">Generate components first →</router-link>
        </div>
        <iframe
          v-else
          :srcdoc="renderedHtml"
          sandbox="allow-scripts"
          class="preview-frame"
          title="Section preview"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.sections-page {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: calc(100vh - 64px);
}

.compose-panel {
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

.pool-stats {
  display: flex;
  gap: 8px;
}

.stat-badge {
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 12px;
  background: var(--v-bg-subtle);
  border: 1px solid var(--v-border);
  color: var(--v-fg-muted);
  font-weight: 500;
}

.template-section h3,
.component-section h3 {
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--v-fg-muted);
  margin-bottom: var(--v-space-sm);
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--v-space-sm);
}

.template-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: var(--v-space-md);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  text-align: left;
  transition: all 0.15s;
}

.template-card:hover {
  border-color: var(--v-border-strong);
}

.template-card.active {
  border-color: var(--v-primary);
  background: rgba(99, 102, 241, 0.05);
}

.tpl-name {
  font-weight: 600;
  font-size: 0.9375rem;
}

.tpl-desc {
  font-size: 0.8125rem;
  color: var(--v-fg-muted);
}

.tpl-slots {
  font-size: 0.75rem;
  color: var(--v-primary);
  font-weight: 500;
}

.component-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--v-space-sm);
}

.comp-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border: 1px solid var(--v-border);
  border-radius: 20px;
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.15s;
}

.comp-chip:hover {
  border-color: var(--v-border-strong);
}

.comp-chip.active {
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-color: var(--v-primary);
}

.chip-name {
  font-weight: 500;
}

.chip-source {
  font-size: 0.6875rem;
  opacity: 0.7;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.1);
}

.comp-chip.active .chip-source {
  background: rgba(255, 255, 255, 0.2);
}

.action-section {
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

.compose-btn {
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

.compose-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.compose-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.result-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  flex: 1;
  padding: 8px 12px;
  font-size: 0.8125rem;
  font-weight: 500;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg);
  transition: all 0.15s;
}

.action-btn:hover {
  border-color: var(--v-primary);
  color: var(--v-primary);
}

.action-btn.primary {
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-color: var(--v-primary);
}

.action-btn.primary:hover {
  opacity: 0.9;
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

.node-count {
  font-size: 0.75rem;
  color: var(--v-fg-muted);
  font-family: var(--v-font-mono);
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
  text-align: center;
  color: var(--v-fg-muted);
}

.empty-icon {
  font-size: 3rem;
  opacity: 0.3;
  margin-bottom: var(--v-space-sm);
}

.empty-link {
  display: inline-block;
  margin-top: var(--v-space-sm);
  color: var(--v-primary);
  font-weight: 500;
  font-size: 0.875rem;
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
  .sections-page {
    grid-template-columns: 1fr;
  }
  .compose-panel {
    border-right: none;
    border-bottom: 1px solid var(--v-border);
  }
}
</style>
