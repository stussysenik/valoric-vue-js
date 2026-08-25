<script setup lang="ts">
import { computed } from 'vue';
import { store } from '../services/store';
import TeaTreeInspector from './TeaTreeInspector.vue';
import SpatialCanvasOverlay from './SpatialCanvasOverlay.vue';
import { cssVars, CLASSLESS_CSS } from '@valoric/design-system';

const props = defineProps<{
  sfc: string | null;
  error: string | null;
  loading: boolean;
}>();

const widths = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
};

/**
 * Build a runnable HTML document from the generated SFC.
 * Uses Vue 3 from CDN so the app actually works in the iframe.
 */
const renderedHtml = computed(() => {
  if (!props.sfc) return '';

  // Extract template and style from SFC
  const templateMatch = props.sfc.match(/<template>([\s\S]*?)<\/template>/i);
  const scriptMatch = props.sfc.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
  const styleMatch = props.sfc.match(/<style[^>]*>([\s\S]*?)<\/style>/i);

  const templateHtml = templateMatch?.[1] ?? props.sfc;
  const scriptBody = scriptMatch?.[1] ?? '';
  const componentStyles = styleMatch?.[1] ?? '';

  // Build the setup() function body from the script setup block
  // We extract everything between the script tags and use it as the setup function body
  let setupBody = scriptBody;

  // Remove import statements (we have Vue globals in the iframe)
  setupBody = setupBody.replace(/import\s+[^;]+;?\s*/g, '');

  // Remove defineProps/defineEmits calls for the preview (provide defaults)
  setupBody = setupBody.replace(/const\s+props\s*=\s*defineProps\s*\([^)]*\)\s*;?/g, '');
  setupBody = setupBody.replace(/defineProps\s*\([^)]*\)\s*;?/g, '');
  setupBody = setupBody.replace(/defineEmits\s*\([^)]*\)\s*;?/g, '');

  // Extract the returned bindings from the script
  // (everything that's a const/function declaration becomes part of the return)
  const returnCandidates: string[] = [];
  const lines = setupBody.split('\n');
  for (const line of lines) {
    // Match: const X = ..., function X() {}, async function X() {}
    const declMatch = line.match(/^\s*(?:const|let|var|function|async\s+function)\s+(\w+)/);
    if (declMatch?.[1]) {
      returnCandidates.push(declMatch[1]);
    }
  }

  // Build the setup return object
  const returnObject = returnCandidates.length > 0
    ? 'return { ' + returnCandidates.join(', ') + ' };'
    : '';

  const htmlParts = [
    '<!DOCTYPE html>',
    '<html data-theme="light">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <style>',
    cssVars,
    CLASSLESS_CSS,
    componentStyles,
    '  </style>',
    '</head>',
    '<body>',
    '  <div id="valoric-app"></div>',
    '  <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"><\/script>',
    '  <script>',
    '    const {',
    '      createApp, ref, reactive, computed, watch,',
    '      onMounted, onUnmounted, onUpdated, nextTick,',
    '      toRefs, toRef, unref',
    '    } = Vue;',
    '',
    '    const AppComponent = {',
    '      template: ' + JSON.stringify(templateHtml) + ',',
    '      setup() {',
    setupBody,
    returnObject,
    '      }',
    '    };',
    '',
    '    createApp(AppComponent).mount(\'#valoric-app\');',
    '  <\/script>',
    '</body>',
    '</html>',
  ];

  return htmlParts.join('\n');
});
</script>

<template>
  <div class="preview-pane">
    <!-- Top toolbar matching screenshot style -->
    <div class="preview-toolbar">
      <div class="toolbar-left">
        <div class="viewport-toggle" role="group" aria-label="Viewport width">
          <button
            v-for="v in (['desktop', 'tablet', 'mobile'] as const)"
            :key="v"
            :class="{ active: store.viewport === v }"
            @click="store.viewport = v"
          >
            {{ v }}
          </button>
        </div>
        <span class="viewport-width">{{ widths[store.viewport] }}px</span>
      </div>

      <div class="toolbar-tabs">
        <button
          :class="{ active: store.activeTab === 'preview' }"
          @click="store.activeTab = 'preview'"
        >
          Preview
        </button>
        <button
          :class="{ active: store.activeTab === 'teatree' }"
          @click="store.activeTab = 'teatree'"
        >
          Tea-Tree Inspector
        </button>
        <button
          :class="{ active: store.activeTab === 'code' }"
          @click="store.activeTab = 'code'"
        >
          Vue 3 SFC
        </button>
        <button
          :class="{ active: store.activeTab === 'ledger' }"
          @click="store.activeTab = 'ledger'"
        >
          Audit Ledger
        </button>
      </div>
    </div>

    <!-- Main stage area -->
    <div class="preview-stage">
      <div v-if="loading" class="state-overlay">
        <div class="spinner" />
        <span>Generating component with Cerebras...</span>
      </div>

      <div v-else-if="error" class="state-overlay error">
        <span>{{ error }}</span>
      </div>

      <div v-else-if="!sfc" class="state-overlay empty">
        <span>Your component preview will appear here</span>
      </div>

      <!-- Tab: Live Preview -->
      <div
        v-else-if="store.activeTab === 'preview'"
        class="frame-wrapper"
        :style="{ width: widths[store.viewport] + 'px' }"
      >
        <iframe
          :srcdoc="renderedHtml"
          sandbox="allow-scripts allow-same-origin"
          class="preview-frame"
          title="Component preview"
        />
        <SpatialCanvasOverlay />
      </div>

      <!-- Tab: Tea-Tree Layout Inspector -->
      <div v-else-if="store.activeTab === 'teatree'" class="teatree-stage">
        <TeaTreeInspector />
      </div>

      <!-- Tab: Emitted Vue 3 SFC Code -->
      <div v-else-if="store.activeTab === 'code'" class="code-stage">
        <pre class="code-block"><code>{{ store.activeSfc }}</code></pre>
      </div>

      <!-- Tab: Audit Ledger & Events -->
      <div v-else-if="store.activeTab === 'ledger'" class="ledger-stage">
        <div class="ledger-list">
          <div v-if="store.ledgerHistory.length === 0" class="empty-ledger">
            No ledger events recorded yet. Save component to create immutable fold events.
          </div>
          <div v-for="evt in store.ledgerHistory" :key="evt.id" class="ledger-row">
            <span class="evt-type">{{ evt.eventType }}</span>
            <span class="evt-payload mono">{{ evt.payloadJson }}</span>
            <span class="evt-time">{{ new Date(evt.createdAt).toLocaleTimeString() }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.preview-pane {
  display: flex;
  flex-direction: column;
  background: var(--v-bg-subtle);
  overflow: hidden;
  height: 100%;
}

.preview-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--v-space-sm) var(--v-space-md);
  border-bottom: 1px solid var(--v-border);
  background: var(--v-bg);
  gap: 12px;
  flex-wrap: wrap;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.viewport-toggle {
  display: flex;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  overflow: hidden;
}

.viewport-toggle button {
  padding: 6px 14px;
  border: none;
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  text-transform: capitalize;
  transition: all 0.15s ease;
}

.viewport-toggle button.active {
  background: var(--v-fg);
  color: var(--v-bg);
}

.viewport-width {
  font-size: 0.8125rem;
  color: var(--v-fg-muted);
  font-variant-numeric: tabular-nums;
  font-family: var(--v-font-mono);
}

.toolbar-tabs {
  display: flex;
  gap: 4px;
  background: var(--v-bg-subtle);
  padding: 3px;
  border-radius: var(--v-radius-sm);
}

.toolbar-tabs button {
  padding: 4px 12px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--v-fg-muted);
  font-size: 0.8125rem;
  font-weight: 500;
  transition: all 0.15s;
}

.toolbar-tabs button.active {
  background: var(--v-bg);
  color: var(--v-fg);
  font-weight: 600;
}

.preview-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--v-space-lg);
  overflow: auto;
  position: relative;
}

.frame-wrapper {
  position: relative;
  height: 100%;
  min-height: 520px;
  max-width: 100%;
  transition: width 0.2s ease;
}

.preview-frame {
  width: 100%;
  height: 100%;
  min-height: 520px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  background: var(--v-bg);
  display: block;
}

.teatree-stage,
.code-stage,
.ledger-stage {
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: var(--v-bg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  overflow: hidden;
}

.code-block {
  margin: 0;
  padding: 20px;
  font-family: var(--v-font-mono);
  font-size: 0.875rem;
  line-height: 1.6;
  background: var(--v-bg-subtle);
  color: var(--v-fg);
  height: 100%;
  overflow: auto;
}

.ledger-stage {
  padding: 16px;
  overflow-y: auto;
}

.ledger-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ledger-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-sm);
  font-size: 0.8125rem;
}

.evt-type {
  font-weight: 600;
  color: var(--v-primary);
}

.evt-payload {
  flex: 1;
  color: var(--v-fg-muted);
}

.mono {
  font-family: var(--v-font-mono);
}

.evt-time {
  color: var(--v-fg-subtle);
  font-size: 0.75rem;
}

.empty-ledger {
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  text-align: center;
  padding: 32px 0;
}

.state-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--v-space-md);
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  text-align: center;
}

.state-overlay.error {
  color: var(--v-fg);
  background: color-mix(in srgb, var(--v-primary) 6%, var(--v-bg));
  border: 1px solid color-mix(in srgb, var(--v-primary) 20%, var(--v-border));
  border-radius: var(--v-radius-sm);
  padding: var(--v-space-md);
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--v-border);
  border-top-color: var(--v-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
