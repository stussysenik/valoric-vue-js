<script setup lang="ts">
import { ref, computed } from 'vue';
import { store } from '../services/store';

const emit = defineEmits<{
  close: [];
}>();

const newProjectName = ref('');
const newProjectDesc = ref('');
const activeTab = ref<'projects' | 'workspaces' | 'tokens' | 'settings'>('projects');
const customKeyInput = ref(store.cerebrasApiKey);

const totalTokens = computed(() =>
  store.db.getTotalTokens(store.currentWorkspace.id),
);

function createProject() {
  if (!newProjectName.value.trim()) return;
  try {
    const proj = store.db.createProject(
      store.currentWorkspace.id,
      newProjectName.value.trim(),
      newProjectDesc.value.trim(),
    );
    store.refreshProjects();
    store.currentProjectId = proj.id;
    newProjectName.value = '';
    newProjectDesc.value = '';
  } catch (err: any) {
    alert(err.message);
  }
}

function selectProject(id: string) {
  store.currentProjectId = id;
  store.refreshComponents();
  emit('close');
}

function saveCustomApiKey() {
  store.setApiKey(customKeyInput.value);
  alert('Cerebras API key updated successfully!');
}
</script>

<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-card">
      <div class="modal-header">
        <div>
          <h2>B2B Workspace & Project Hub</h2>
          <p class="subtitle">Multi-tenant managed SaaS workspace • SQLite Engine</p>
        </div>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>

      <div class="modal-nav">
        <button :class="{ active: activeTab === 'projects' }" @click="activeTab = 'projects'">Projects</button>
        <button :class="{ active: activeTab === 'workspaces' }" @click="activeTab = 'workspaces'">Team & Tier</button>
        <button :class="{ active: activeTab === 'tokens' }" @click="activeTab = 'tokens'">Usage & Metering</button>
        <button :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">Cerebras Engine</button>
      </div>

      <div class="modal-body">
        <!-- Projects Tab -->
        <div v-if="activeTab === 'projects'" class="tab-pane">
          <div class="create-box">
            <h4>Create New Project</h4>
            <div class="form-row">
              <input v-model="newProjectName" placeholder="Project name (e.g. Dashboard Redesign)" class="input" />
              <input v-model="newProjectDesc" placeholder="Description..." class="input" />
              <button class="btn primary" @click="createProject" :disabled="!newProjectName.trim()">Create</button>
            </div>
          </div>

          <div class="projects-list">
            <h4>Existing Projects</h4>
            <div
              v-for="p in store.projects"
              :key="p.id"
              :class="['project-item', { current: p.id === store.currentProjectId }]"
              @click="selectProject(p.id)"
            >
              <div class="p-info">
                <div class="p-name">{{ p.name }}</div>
                <div class="p-desc">{{ p.description || 'No description' }}</div>
              </div>
              <span v-if="p.id === store.currentProjectId" class="active-badge">Active</span>
            </div>
          </div>
        </div>

        <!-- Team & Workspaces Tab -->
        <div v-if="activeTab === 'workspaces'" class="tab-pane">
          <div class="card-info">
            <div class="info-row">
              <span>Current Workspace:</span>
              <strong>{{ store.currentWorkspace.name }}</strong>
            </div>
            <div class="info-row">
              <span>Subscription Tier:</span>
              <span class="tier-pill">{{ store.currentWorkspace.tier.toUpperCase() }}</span>
            </div>
            <div class="info-row">
              <span>Seats Allowed:</span>
              <span>5 Seats (Team Tier)</span>
            </div>
            <div class="info-row">
              <span>Concurrent Limit:</span>
              <span>1000x Scalable / Enterprise Edge</span>
            </div>
          </div>
        </div>

        <!-- Tokens & Usage Tab -->
        <div v-if="activeTab === 'tokens'" class="tab-pane">
          <div class="metric-card">
            <div class="metric-num">{{ totalTokens }}</div>
            <div class="metric-lbl">Total Cerebras Metered Tokens Used</div>
          </div>
          <div class="rates-table">
            <p><strong>Cerebras Ultra-Fast Inference:</strong> 1,000,000 tokens included/month with sub-second response times.</p>
          </div>
        </div>

        <!-- Cerebras API Key Settings -->
        <div v-if="activeTab === 'settings'" class="tab-pane">
          <div class="create-box">
            <h4>Cerebras Ultra-Fast LLM API Key</h4>
            <p class="desc">Valoric runs at ~2,000 tokens/second on Cerebras CS-3 compute clusters.</p>
            <input
              v-model="customKeyInput"
              type="password"
              placeholder="csk-..."
              class="input mono"
            />
            <button class="btn primary mt" @click="saveCustomApiKey">Save Key</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 16px;
}

.modal-card {
  width: 100%;
  max-width: 640px;
  background: var(--v-bg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px;
  border-bottom: 1px solid var(--v-border);
}

.modal-header h2 {
  font-size: 1.25rem;
  font-weight: 700;
}

.subtitle {
  font-size: 0.8125rem;
  color: var(--v-fg-muted);
  margin-top: 2px;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 1.25rem;
  color: var(--v-fg-muted);
}

.modal-nav {
  display: flex;
  border-bottom: 1px solid var(--v-border);
  background: var(--v-bg-subtle);
}

.modal-nav button {
  flex: 1;
  padding: 10px 16px;
  border: none;
  background: transparent;
  font-size: 0.875rem;
  color: var(--v-fg-muted);
  font-weight: 500;
}

.modal-nav button.active {
  background: var(--v-bg);
  color: var(--v-primary);
  font-weight: 600;
  border-bottom: 2px solid var(--v-primary);
}

.modal-body {
  padding: 20px;
  max-height: 440px;
  overflow-y: auto;
}

.create-box {
  background: var(--v-bg-subtle);
  padding: 16px;
  border-radius: var(--v-radius-md);
  margin-bottom: 16px;
}

.create-box h4 {
  margin-bottom: 8px;
  font-size: 0.9375rem;
}

.desc {
  font-size: 0.8125rem;
  color: var(--v-fg-muted);
  margin-bottom: 12px;
}

.form-row {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  background: var(--v-bg);
  color: var(--v-fg);
  font-size: 0.875rem;
}

.mono {
  font-family: var(--v-font-mono);
}

.btn {
  padding: 8px 16px;
  border-radius: var(--v-radius-sm);
  font-size: 0.875rem;
  font-weight: 600;
  border: none;
}

.btn.primary {
  background: var(--v-primary);
  color: var(--v-primary-fg);
}

.mt {
  margin-top: 12px;
}

.projects-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.project-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  cursor: pointer;
  transition: all 0.15s;
}

.project-item:hover {
  border-color: var(--v-primary);
}

.project-item.current {
  background: rgba(99, 102, 241, 0.08);
  border-color: var(--v-primary);
}

.p-name {
  font-weight: 600;
  font-size: 0.9375rem;
}

.p-desc {
  font-size: 0.8125rem;
  color: var(--v-fg-muted);
}

.active-badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-radius: 12px;
  font-weight: 600;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--v-bg-subtle);
  padding: 16px;
  border-radius: var(--v-radius-md);
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
}

.tier-pill {
  padding: 2px 8px;
  border-radius: 4px;
  background: #10b981;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.75rem;
}

.metric-card {
  padding: 24px;
  text-align: center;
  background: var(--v-bg-subtle);
  border-radius: var(--v-radius-md);
  margin-bottom: 16px;
}

.metric-num {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--v-primary);
  font-family: var(--v-font-mono);
}

.metric-lbl {
  font-size: 0.875rem;
  color: var(--v-fg-muted);
}
</style>
