<script setup lang="ts">
import { computed } from 'vue';
import { store } from '../services/store';
import { TeaTreeNode } from '@valoric/agent-sdk';

const tree = computed(() => store.teaTree);

function selectNode(id: string) {
  store.selectedNodeId = id;
}

function hoverNode(id: string | null) {
  store.hoveredNodeId = id;
}

const selectedNode = computed(() => {
  if (!tree.value || !store.selectedNodeId) return null;
  function find(n: TeaTreeNode): TeaTreeNode | null {
    if (n.id === store.selectedNodeId) return n;
    for (const c of n.children) {
      const res = find(c);
      if (res) return res;
    }
    return null;
  }
  return find(tree.value);
});
</script>

<template>
  <div class="teatree-container">
    <div class="tree-hierarchy">
      <div class="panel-header">
        <h3>Tea-Tree Architecture Hierarchy</h3>
        <span class="badge">Exact Layout Solver</span>
      </div>

      <div v-if="!tree" class="empty-tree">
        No component layout available
      </div>

      <div v-else class="nodes-list">
        <div
          v-for="node in [tree]"
          :key="node.id"
          class="tree-root-item"
        >
          <!-- Recursive Node Renderer via Component Template -->
          <div
            :class="['node-row', { active: store.selectedNodeId === node.id, hovered: store.hoveredNodeId === node.id }]"
            :style="{ paddingLeft: `${node.depth * 16 + 12}px` }"
            @click="selectNode(node.id)"
            @mouseenter="hoverNode(node.id)"
            @mouseleave="hoverNode(null)"
          >
            <span class="node-tag">&lt;{{ node.tag }}&gt;</span>
            <span class="node-id">#{{ node.id }}</span>
            <span class="node-kind">{{ node.kind }}</span>
            <span class="node-coords">
              {{ Math.round(node.rect.x) }},{{ Math.round(node.rect.y) }} • {{ Math.round(node.rect.w) }}×{{ Math.round(node.rect.h) }}
            </span>
          </div>

          <div
            v-for="child in node.children"
            :key="child.id"
            class="child-branch"
          >
            <div
              :class="['node-row', { active: store.selectedNodeId === child.id, hovered: store.hoveredNodeId === child.id }]"
              :style="{ paddingLeft: `${child.depth * 16 + 12}px` }"
              @click="selectNode(child.id)"
              @mouseenter="hoverNode(child.id)"
              @mouseleave="hoverNode(null)"
            >
              <span class="node-tag">&lt;{{ child.tag }}&gt;</span>
              <span class="node-id">#{{ child.id }}</span>
              <span class="node-kind">{{ child.kind }}</span>
              <span class="node-coords">
                {{ Math.round(child.rect.x) }},{{ Math.round(child.rect.y) }} • {{ Math.round(child.rect.w) }}×{{ Math.round(child.rect.h) }}
              </span>
            </div>

            <div
              v-for="grandChild in child.children"
              :key="grandChild.id"
              :class="['node-row', { active: store.selectedNodeId === grandChild.id, hovered: store.hoveredNodeId === grandChild.id }]"
              :style="{ paddingLeft: `${grandChild.depth * 16 + 12}px` }"
              @click="selectNode(grandChild.id)"
              @mouseenter="hoverNode(grandChild.id)"
              @mouseleave="hoverNode(null)"
            >
              <span class="node-tag">&lt;{{ grandChild.tag }}&gt;</span>
              <span class="node-id">#{{ grandChild.id }}</span>
              <span class="node-kind">{{ grandChild.kind }}</span>
              <span class="node-coords">
                {{ Math.round(grandChild.rect.x) }},{{ Math.round(grandChild.rect.y) }} • {{ Math.round(grandChild.rect.w) }}×{{ Math.round(grandChild.rect.h) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Node Inspector Details -->
    <div class="node-details">
      <div class="panel-header">
        <h3>Spatial & Parameter Inspector</h3>
      </div>
      <div v-if="selectedNode" class="details-content">
        <div class="detail-section">
          <div class="detail-label">Node Identifier</div>
          <div class="detail-val mono">{{ selectedNode.id }}</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Kind & HTML Tag</div>
          <div class="detail-val"><strong>{{ selectedNode.kind }}</strong> (<code>&lt;{{ selectedNode.tag }}&gt;</code>)</div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Computed Spatial Bounding Box</div>
          <div class="spatial-grid mono">
            <div>X: {{ Math.round(selectedNode.rect.x) }}px</div>
            <div>Y: {{ Math.round(selectedNode.rect.y) }}px</div>
            <div>Width: {{ Math.round(selectedNode.rect.w) }}px</div>
            <div>Height: {{ Math.round(selectedNode.rect.h) }}px</div>
          </div>
        </div>
        <div class="detail-section">
          <div class="detail-label">Node Parameters & Fields</div>
          <div class="fields-table">
            <div v-for="(val, key) in selectedNode.fields" :key="key" class="field-row">
              <span class="field-key">{{ key }}</span>
              <span class="field-val">{{ val }}</span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="no-selection">
        Click any node on the hierarchy or preview to inspect its exact spatial coordinates & fields.
      </div>
    </div>
  </div>
</template>

<style scoped>
.teatree-container {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  height: 100%;
  background: var(--v-bg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  overflow: hidden;
}

.tree-hierarchy {
  border-right: 1px solid var(--v-border);
  display: flex;
  flex-direction: column;
  height: 100%;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--v-bg-subtle);
  border-bottom: 1px solid var(--v-border);
}

.panel-header h3 {
  font-size: 0.875rem;
  font-weight: 600;
  margin: 0;
}

.badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 12px;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-weight: 500;
}

.nodes-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.node-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 6px;
  padding-bottom: 6px;
  padding-right: 12px;
  cursor: pointer;
  font-size: 0.8125rem;
  transition: background 0.1s;
}

.node-row:hover,
.node-row.hovered {
  background: rgba(99, 102, 241, 0.08);
}

.node-row.active {
  background: rgba(99, 102, 241, 0.15);
  font-weight: 600;
}

.node-tag {
  color: #d97706;
  font-family: var(--v-font-mono);
}

.node-id {
  color: var(--v-fg);
  font-weight: 500;
}

.node-kind {
  color: var(--v-fg-muted);
  font-size: 0.75rem;
  background: var(--v-bg-subtle);
  padding: 1px 6px;
  border-radius: 4px;
}

.node-coords {
  margin-left: auto;
  font-family: var(--v-font-mono);
  font-size: 0.75rem;
  color: var(--v-fg-subtle);
}

.node-details {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.details-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--v-fg-muted);
  letter-spacing: 0.05em;
}

.detail-val {
  font-size: 0.875rem;
  color: var(--v-fg);
}

.mono {
  font-family: var(--v-font-mono);
}

.spatial-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 8px;
  background: var(--v-bg-subtle);
  border-radius: var(--v-radius-sm);
  font-size: 0.8125rem;
}

.fields-table {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  overflow: hidden;
}

.field-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 10px;
  font-size: 0.8125rem;
  border-bottom: 1px solid var(--v-border);
}

.field-row:last-child {
  border-bottom: none;
}

.field-key {
  color: var(--v-fg-muted);
  font-family: var(--v-font-mono);
}

.field-val {
  color: var(--v-fg);
  font-weight: 500;
}

.empty-tree,
.no-selection {
  padding: 32px 16px;
  text-align: center;
  color: var(--v-fg-muted);
  font-size: 0.875rem;
}
</style>
