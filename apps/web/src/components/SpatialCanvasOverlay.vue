<script setup lang="ts">
import { computed } from 'vue';
import { store } from '../services/store';
import { flattenTeaTree, TeaTreeNode } from '@valoric/agent-sdk';

const flatNodes = computed(() => {
  if (!store.teaTree) return [];
  return flattenTeaTree(store.teaTree);
});

function selectNode(id: string) {
  store.selectedNodeId = id;
}

function hoverNode(id: string | null) {
  store.hoveredNodeId = id;
}
</script>

<template>
  <div class="spatial-overlay" v-if="store.showSpatialOverlay && flatNodes.length > 0">
    <div
      v-for="n in flatNodes"
      :key="n.id"
      :class="[
        'spatial-box',
        {
          selected: store.selectedNodeId === n.id,
          hovered: store.hoveredNodeId === n.id,
        },
      ]"
      :style="{
        left: `${n.rect.x}px`,
        top: `${n.rect.y}px`,
        width: `${n.rect.w}px`,
        height: `${n.rect.h}px`,
      }"
      @click.stop="selectNode(n.id)"
      @mouseenter="hoverNode(n.id)"
      @mouseleave="hoverNode(null)"
    >
      <div class="box-badge">
        &lt;{{ n.tag }}&gt; #{{ n.id }} • {{ Math.round(n.rect.w) }}×{{ Math.round(n.rect.h) }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.spatial-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}

.spatial-box {
  position: absolute;
  border: 1px dashed var(--v-border-strong);
  pointer-events: auto;
  cursor: pointer;
  box-sizing: border-box;
  transition: all 0.15s ease;
}

.spatial-box:hover,
.spatial-box.hovered {
  border: 1.5px solid var(--v-fg);
  background: var(--v-hover);
  z-index: 20;
}

.spatial-box.selected {
  border: 2px solid var(--v-fg);
  background: var(--v-pressed);
  z-index: 30;
}

.box-badge {
  position: absolute;
  top: -18px;
  left: 0;
  background: var(--v-fg);
  color: var(--v-bg);
  font-family: var(--v-font-mono);
  font-size: 0.6875rem;
  padding: 1px 6px;
  border-radius: var(--v-radius-sm);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}

.spatial-box:hover .box-badge,
.spatial-box.hovered .box-badge,
.spatial-box.selected .box-badge {
  opacity: 1;
}

.spatial-box.selected .box-badge {
  background: var(--v-fg);
}
</style>
