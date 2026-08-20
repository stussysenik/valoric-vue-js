<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { store } from '../services/store';
import PreviewPane from '../components/PreviewPane.vue';
import ProjectManagerModal from '../components/ProjectManagerModal.vue';

const showProjectModal = ref(false);
const copiedMsg = ref<string | null>(null);
const refinementInput = ref('');
const showRefinement = ref(false);

const canSubmit = computed(() => store.activePrompt.trim().length > 0 && !store.isGenerating);
const canRefine = computed(() => refinementInput.value.trim().length > 0 && !store.isGenerating && !!store.activeSfc);

function submit() {
  if (!canSubmit.value) return;
  showRefinement.value = true;
  store.generate(store.activePrompt);
}

function submitRefinement() {
  if (!canRefine.value) return;
  store.refine(refinementInput.value);
  refinementInput.value = '';
}

function selectSample(promptText: string) {
  store.activePrompt = promptText;
  store.generate(promptText);
  showRefinement.value = true;
}

function saveComponent() {
  const comp = store.saveActiveComponent(
    store.activePrompt.slice(0, 30) || 'Vue Component',
  );
  if (comp) {
    showFeedback('Saved to project and added to component pool!');
  }
}

function copySfc() {
  if (!store.activeSfc) return;
  navigator.clipboard.writeText(store.activeSfc);
  showFeedback('Vue SFC copied to clipboard!');
}

function downloadVueFile() {
  if (!store.activeSfc) return;
  const blob = new Blob([store.activeSfc], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ValoricComponent.vue';
  a.click();
  URL.revokeObjectURL(url);
  showFeedback('Downloaded ValoricComponent.vue');
}

function showFeedback(msg: string) {
  copiedMsg.value = msg;
  setTimeout(() => {
    copiedMsg.value = null;
  }, 2500);
}

const sampleApps = [
  { label: 'Birthday Tracker', prompt: 'Create me an application for keeping track of birthdays' },
  { label: 'Todo App', prompt: 'Build a todo list application with filters and persistence' },
  { label: 'Hero Section', prompt: 'A centered hero section with headline, subheadline, and a primary CTA button' },
  { label: 'Pricing Cards', prompt: 'A pricing card with plan name, price, feature list, and signup button' },
];

onMounted(() => {
  if (!store.activeApp && !store.activeSfc) {
    store.loadSample('hero');
    store.activePrompt = 'Create me an application for keeping track of birthdays';
  }
});

const currentProjectName = computed(() =>
  store.projects.find((p) => p.id === store.currentProjectId)?.name || 'Default Project',
);
</script>

<template>
  <div class="generate">
    <div class="prompt-panel">
      <!-- Top Project Bar -->
      <div class="project-bar">
        <div class="active-project-tag" @click="showProjectModal = true">
          <span class="dot"></span>
          <span class="proj-title">{{ currentProjectName }}</span>
          <span class="change-link">Switch</span>
        </div>
        <button class="settings-btn" @click="showProjectModal = true" title="Manage Projects & Cerebras API">
          ⚙ Workspace
        </button>
      </div>

      <h1 class="headline">What do you want to build?</h1>

      <form @submit.prevent="submit" class="prompt-form">
        <textarea
          v-model="store.activePrompt"
          placeholder="Describe your Vue application... e.g. 'Create me an application for keeping track of birthdays'"
          rows="3"
          class="prompt-input"
          :disabled="store.isGenerating"
        />
        <button type="submit" class="generate-btn" :disabled="!canSubmit">
          {{ store.isGenerating ? 'Generating with Cerebras...' : 'Generate' }}
        </button>
      </form>

      <!-- Refinement input (iteration) -->
      <div v-if="showRefinement && store.activeSfc" class="refinement-section">
        <div class="refinement-label">Refine your app</div>
        <form @submit.prevent="submitRefinement" class="refinement-form">
          <input
            v-model="refinementInput"
            type="text"
            class="refinement-input"
            placeholder="e.g. 'Add a dark mode toggle', 'Sort by upcoming first', 'Add emoji icons'"
            :disabled="store.isGenerating"
          />
          <button type="submit" class="refine-btn" :disabled="!canRefine">
            ✨ Refine
          </button>
        </form>
        <div v-if="store.iterations.length > 1" class="iteration-pills">
          <span class="iterations-label">History:</span>
          <button
            v-for="(iter, idx) in store.iterations"
            :key="iter.id"
            class="iter-pill"
            :class="{ active: iter.sfc === store.activeSfc }"
            @click="store.restoreIteration(iter.id)"
          >
            v{{ idx + 1 }}
          </button>
        </div>
      </div>

      <div v-if="store.lastError" class="error-msg">{{ store.lastError }}</div>

      <!-- Quick Action Samples -->
      <div class="samples">
        <span class="samples-label">Try:</span>
        <button
          v-for="s in sampleApps"
          :key="s.label"
          class="sample-chip"
          @click="selectSample(s.prompt)"
        >
          <span class="sample-icon">{{ s.label === 'Birthday Tracker' ? '🎂' : s.label === 'Todo App' ? '✅' : '⚡' }}</span>
          {{ s.label }}
        </button>
      </div>

      <!-- Live Speed & Engine Stats -->
      <div v-if="store.stats" class="stats-card">
        <div class="stats-header">
          <span class="speed-pill">⚡ {{ store.stats.provider }}</span>
          <span class="stat-time">{{ store.stats.durationMs }}ms</span>
        </div>
        <div class="stats-meta">
          <span>Model: {{ store.stats.model }}</span>
          <span>Tokens: ~{{ store.stats.tokensEstimate }}</span>
        </div>
      </div>

      <!-- Export & Persistence Actions -->
      <div v-if="store.activeSfc" class="action-bar">
        <button class="action-btn" @click="saveComponent">
          💾 Save to Project
        </button>
        <button class="action-btn" @click="copySfc">
          📋 Copy SFC
        </button>
        <button class="action-btn" @click="downloadVueFile">
          ⬇ Download .vue
        </button>
      </div>

      <div v-if="copiedMsg" class="feedback-toast">
        {{ copiedMsg }}
      </div>
    </div>

    <!-- Right Side Preview Pane -->
    <PreviewPane
      :sfc="store.activeSfc"
      :error="store.lastError"
      :loading="store.isGenerating"
    />

    <!-- Project & Workspace Management Modal -->
    <ProjectManagerModal
      v-if="showProjectModal"
      @close="showProjectModal = false"
    />
  </div>
</template>

<style scoped>
.generate {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: calc(100vh - 64px);
}

.prompt-panel {
  padding: var(--v-space-2xl);
  display: flex;
  flex-direction: column;
  gap: var(--v-space-lg);
  border-right: 1px solid var(--v-border);
  overflow-y: auto;
  position: relative;
}

.project-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: -8px;
}

.active-project-tag {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px;
  background: var(--v-bg-subtle);
  border: 1px solid var(--v-border);
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s;
}

.active-project-tag:hover {
  border-color: var(--v-primary);
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
}

.change-link {
  color: var(--v-primary);
  text-decoration: underline;
  margin-left: 4px;
}

.settings-btn {
  padding: 4px 10px;
  font-size: 0.75rem;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-weight: 500;
}

.headline {
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.prompt-form {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-md);
}

.prompt-input {
  width: 100%;
  padding: var(--v-space-md);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  color: var(--v-fg);
  font-family: var(--v-font-sans);
  font-size: 1rem;
  line-height: 1.5;
  resize: vertical;
  transition: border-color 0.15s;
}

.prompt-input:focus {
  outline: none;
  border-color: var(--v-primary);
}

.prompt-input:disabled {
  opacity: 0.6;
}

.generate-btn {
  padding: 12px 24px;
  border: none;
  border-radius: var(--v-radius-md);
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-weight: 600;
  font-size: 1rem;
  transition: opacity 0.15s;
}

.generate-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.generate-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* --- Refinement --- */
.refinement-section {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-sm);
  padding: var(--v-space-md);
  background: var(--v-bg-subtle);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
}

.refinement-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--v-fg-muted);
}

.refinement-form {
  display: flex;
  gap: var(--v-space-sm);
}

.refinement-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg);
  font-family: var(--v-font-sans);
  font-size: 0.9375rem;
  transition: border-color 0.15s;
}

.refinement-input:focus {
  outline: none;
  border-color: var(--v-primary);
}

.refine-btn {
  padding: 8px 16px;
  border: none;
  border-radius: var(--v-radius-sm);
  background: var(--v-accent);
  color: #ffffff;
  font-weight: 600;
  font-size: 0.875rem;
  white-space: nowrap;
  transition: opacity 0.15s;
}

.refine-btn:hover:not(:disabled) {
  opacity: 0.85;
}

.refine-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.iteration-pills {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.iterations-label {
  font-size: 0.75rem;
  color: var(--v-fg-muted);
  font-weight: 500;
}

.iter-pill {
  padding: 3px 10px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.75rem;
  font-weight: 600;
  transition: all 0.15s;
}

.iter-pill:hover {
  border-color: var(--v-primary);
  color: var(--v-primary);
}

.iter-pill.active {
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-color: var(--v-primary);
}

.error-msg {
  padding: var(--v-space-sm) var(--v-space-md);
  border-radius: var(--v-radius-sm);
  background: #fef2f2;
  color: #dc2626;
  font-size: 0.875rem;
}

.samples {
  display: flex;
  flex-direction: column;
  gap: var(--v-space-sm);
}

.samples-label {
  font-size: 0.875rem;
  color: var(--v-fg-muted);
  font-weight: 500;
}

.sample-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  padding: var(--v-space-sm) var(--v-space-md);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  transition: all 0.15s;
}

.sample-chip:hover {
  border-color: var(--v-border-strong);
  color: var(--v-fg);
  background: var(--v-bg-subtle);
}

.sample-icon {
  font-size: 1.125rem;
}

.stats-card {
  padding: 12px 16px;
  background: var(--v-bg-subtle);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.speed-pill {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--v-primary);
}

.stat-time {
  font-family: var(--v-font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  color: #10b981;
}

.stats-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--v-fg-muted);
}

.action-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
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

@media (max-width: 768px) {
  .generate {
    grid-template-columns: 1fr;
  }
  .prompt-panel {
    border-right: none;
    border-bottom: 1px solid var(--v-border);
  }
  .refinement-form {
    flex-direction: column;
  }
}
</style>
