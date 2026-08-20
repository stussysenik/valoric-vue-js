import { ref, reactive, computed } from 'vue';
import { App, parse, corpus, Node, composeSection, createSite, addPageToSite, updatePageSections, getNavItems, slugify, Site, Page } from '@valoric/kernel';
import { emitVue } from '@valoric/emitter-vue';
import { runGenerativeLoop, generateApp, ProviderKind } from '@valoric/generative-loop';
import { AgentSession, buildTeaTree, TeaTreeNode, SpatialHit } from '@valoric/agent-sdk';
import { defaultDb, Project, ComponentRecord, LedgerEvent } from '@valoric/shared';

export interface GenerationStats {
  durationMs: number;
  tokensEstimate: number;
  provider: string;
  model: string;
  attempts: number;
}

// A component in the pool — generated or from corpus
export interface PoolComponent {
  id: string;
  name: string;
  nodes: Node[];
  source: 'generated' | 'corpus';
  createdAt: number;
}

// A composed section — ready to be used in pages
export interface ComposedSection {
  id: string;
  name: string;
  app: App;
  sfc: string;
  createdAt: number;
}

// An iteration record — tracks refinement history
export interface IterationRecord {
  id: string;
  prompt: string;
  refinement?: string;
  sfc: string;
  createdAt: number;
}

class AppState {
  // B2B Workspace & DB
  db = defaultDb;
  currentUserId = ref('usr_dev_1');
  currentWorkspace = ref(defaultDb.getWorkspace('ws_valoric_main')!);
  projects = ref<Project[]>(defaultDb.listProjects('ws_valoric_main'));
  currentProjectId = ref<string>(defaultDb.listProjects('ws_valoric_main')[0]?.id ?? '');
  savedComponents = ref<ComponentRecord[]>([]);

  // Component pool — all available components (generated + corpus)
  componentPool = ref<PoolComponent[]>([]);

  // Section pool — composed sections ready for page assembly
  sectionPool = ref<ComposedSection[]>([]);

  // Active site being built
  activeSite = ref<Site | null>(null);

  // Generation & Active Component
  activePrompt = ref('');
  isGenerating = ref(false);
  lastError = ref<string | null>(null);
  activeApp = ref<App | null>(null);
  activeSfc = ref<string | null>(null);
  activeRawBytes = ref<string | null>(null);
  stats = ref<GenerationStats | null>(null);

  // Iteration / refinement
  iterations = ref<IterationRecord[]>([]);
  iterationMode = ref(false);

  // Inspector & Viewport
  activeTab = ref<'preview' | 'teatree' | 'code' | 'ledger'>('preview');
  viewport = ref<'desktop' | 'tablet' | 'mobile'>('desktop');
  showSpatialOverlay = ref(true);
  selectedNodeId = ref<string | null>(null);
  hoveredNodeId = ref<string | null>(null);

  // BYOK Settings
  cerebrasApiKey = ref<string>(
    (import.meta as any).env?.VITE_CEREBRAS_API_KEY ||
      localStorage.getItem('v-cerebras-key') ||
      'csk-cd2td3mte5fm2t4w54hntevwd2n3k2mkwjvmnme8xf2w4tvc',
  );

  constructor() {
    this.refreshComponents();
    this.seedComponentPool();
  }

  // ---- Component Pool ----

  private seedComponentPool() {
    const corpusItems: PoolComponent[] = [
      { id: 'corpus-hero', name: 'Hero Section', nodes: corpus.hero!.children, source: 'corpus', createdAt: Date.now() },
      { id: 'corpus-features', name: 'Feature Grid', nodes: corpus['feature-grid']!.children, source: 'corpus', createdAt: Date.now() },
      { id: 'corpus-pricing', name: 'Pricing Table', nodes: corpus.pricing!.children, source: 'corpus', createdAt: Date.now() },
      { id: 'corpus-cta', name: 'CTA Banner', nodes: corpus.cta!.children, source: 'corpus', createdAt: Date.now() },
      { id: 'corpus-footer', name: 'Footer Nav', nodes: corpus.footer!.children, source: 'corpus', createdAt: Date.now() },
    ];
    this.componentPool.value = corpusItems;
  }

  addToComponentPool(name: string, nodes: Node[]): PoolComponent {
    const pc: PoolComponent = {
      id: `pc-${Date.now().toString(36)}`,
      name,
      nodes,
      source: 'generated',
      createdAt: Date.now(),
    };
    this.componentPool.value = [...this.componentPool.value, pc];
    return pc;
  }

  removeFromComponentPool(id: string) {
    this.componentPool.value = this.componentPool.value.filter((c) => c.id !== id);
  }

  // ---- Section Pool ----

  addToSectionPool(name: string, app: App, sfc: string): ComposedSection {
    const cs: ComposedSection = {
      id: `cs-${Date.now().toString(36)}`,
      name,
      app,
      sfc,
      createdAt: Date.now(),
    };
    this.sectionPool.value = [...this.sectionPool.value, cs];
    return cs;
  }

  removeFromSectionPool(id: string) {
    this.sectionPool.value = this.sectionPool.value.filter((s) => s.id !== id);
  }

  // ---- Site Building ----

  buildSite(name: string) {
    const result = createSite(name);
    if (!('rule' in result)) {
      this.activeSite.value = result.site;
    }
    return result;
  }

  // Track section node-arrays per page for accumulation
  private pageSectionNodes = new Map<string, Node[][]>();

  assignSectionToPage(pageSlug: string, sectionId: string) {
    const section = this.sectionPool.value.find((s) => s.id === sectionId);
    if (!section || !this.activeSite.value) return;

    const existing = this.pageSectionNodes.get(pageSlug) ?? [];
    const updated = [...existing, section.app.children];
    this.pageSectionNodes.set(pageSlug, updated);

    const result = updatePageSections(this.activeSite.value, pageSlug, updated);
    if (!('rule' in result)) {
      this.activeSite.value = result.site;
    }
    return result;
  }

  getPageSectionCount(pageSlug: string): number {
    return (this.pageSectionNodes.get(pageSlug) ?? []).length;
  }

  addPageToActiveSite(title: string) {
    if (!this.activeSite.value) return;
    const result = addPageToSite(this.activeSite.value, title);
    if (!('rule' in result)) {
      this.activeSite.value = result.site;
    }
    return result;
  }

  getNav() {
    if (!this.activeSite.value) return [];
    return getNavItems(this.activeSite.value);
  }

  // ---- Viewport & Layout ----

  get viewportWidth(): number {
    if (this.viewport.value === 'mobile') return 375;
    if (this.viewport.value === 'tablet') return 768;
    return 1280;
  }

  get teaTree(): TeaTreeNode | null {
    if (!this.activeApp.value) return null;
    return buildTeaTree(this.activeApp.value, this.viewportWidth);
  }

  get ledgerHistory(): LedgerEvent[] {
    const comp = this.savedComponents.value.find((c: ComponentRecord) => c.name === 'Current Draft');
    if (comp) return this.db.getLedger(comp.id);
    return [];
  }

  // ---- DB Operations ----

  refreshProjects() {
    this.projects.value = this.db.listProjects(this.currentWorkspace.value.id);
    if (!this.projects.value.some((p: Project) => p.id === this.currentProjectId.value)) {
      this.currentProjectId.value = this.projects.value[0]?.id ?? '';
    }
    this.refreshComponents();
  }

  refreshComponents() {
    if (!this.currentProjectId.value) {
      this.savedComponents.value = [];
      return;
    }
    this.savedComponents.value = this.db.listComponents(this.currentProjectId.value);
  }

  setApiKey(key: string) {
    this.cerebrasApiKey.value = key.trim();
    localStorage.setItem('v-cerebras-key', key.trim());
  }

  // ---- Generation (app-level — the chargeable path) ----

  loadSample(sampleKey: keyof typeof corpus) {
    const app = corpus[sampleKey];
    if (app) {
      this.activeApp.value = app;
      const sfc = emitVue(app);
      this.activeSfc.value = typeof sfc === 'string' ? sfc : null;
      this.activeRawBytes.value = JSON.stringify(app, null, 2);
      this.selectedNodeId.value = null;
      this.lastError.value = null;
    }
  }

  /**
   * Generate a full stateful Vue app from a natural-language prompt.
   * This is the primary generation path — the one users pay for.
   */
  async generate(promptText: string, refinement?: string) {
    if (!promptText.trim() && !refinement) return;
    this.isGenerating.value = true;
    this.lastError.value = null;

    const effectivePrompt = refinement
      ? `${this.activePrompt.value} — refinement: ${refinement}`
      : promptText;
    this.activePrompt.value = effectivePrompt;

    const startTime = performance.now();

    try {
      const apiKey = this.cerebrasApiKey.value || (import.meta as any).env?.VITE_CEREBRAS_API_KEY;

      const result = await generateApp(
        effectivePrompt,
        {
          kind: ProviderKind.cerebras,
          apiKey,
          modelId: 'llama-3.3-70b',
          maxTokens: 4096,
          timeoutMs: 12000,
        },
        undefined,
        {
          previousSfc: refinement ? this.activeSfc.value ?? undefined : undefined,
          refinement,
        },
      );

      const elapsed = Math.round(performance.now() - startTime);

      this.activeSfc.value = result.sfc;
      this.activeRawBytes.value = result.sfc;
      this.stats.value = {
        durationMs: elapsed,
        tokensEstimate: Math.round(result.sfc.length / 3.8),
        provider: 'Cerebras Ultra-Fast Cloud',
        model: 'Llama 3.3 70B (Speculative)',
        attempts: result.attempts,
      };

      // Record usage for billing
      this.db.recordUsage(
        this.currentWorkspace.value.id,
        this.stats.value.tokensEstimate,
        'cerebras',
        'llama-3.3-70b',
      );

      // Track iteration
      this.iterations.value = [
        ...this.iterations.value,
        {
          id: `iter-${Date.now().toString(36)}`,
          prompt: effectivePrompt,
          refinement,
          sfc: result.sfc,
          createdAt: Date.now(),
        },
      ];
      this.iterationMode.value = true;

      // Auto-add to component pool
      this.addToComponentPool(result.appName || effectivePrompt.slice(0, 40), []);

    } catch (err: any) {
      // Fall back to deterministic generation
      const fallback = this.synthesizeFromPrompt(effectivePrompt);
      this.activeApp.value = fallback;
      const sfc = emitVue(fallback);
      this.activeSfc.value = typeof sfc === 'string' ? sfc : null;
      this.activeRawBytes.value = JSON.stringify(fallback, null, 2);
      this.stats.value = {
        durationMs: Math.round(performance.now() - startTime),
        tokensEstimate: 320,
        provider: 'Valoric Kernel Synthesizer (Instant Fallback)',
        model: 'Deterministic Grammar v0.1',
        attempts: 1,
      };
      // Auto-add to pool
      this.addToComponentPool(effectivePrompt.slice(0, 40) || 'Generated Component', fallback.children);
    } finally {
      this.isGenerating.value = false;
    }
  }

  /**
   * Refine the current generation with an additional instruction.
   * This is the iteration loop — users pay per iteration.
   */
  refine(refinementPrompt: string) {
    if (!refinementPrompt.trim() || this.isGenerating.value) return;
    return this.generate('', refinementPrompt);
  }

  private synthesizeFromPrompt(text: string): App {
    const lower = text.toLowerCase();
    if (lower.includes('pricing') || lower.includes('plan') || lower.includes('tier')) return corpus.pricing!;
    if (lower.includes('grid') || lower.includes('feature') || lower.includes('card')) return corpus['feature-grid']!;
    if (lower.includes('footer') || lower.includes('link')) return corpus.footer!;
    if (lower.includes('cta') || lower.includes('action')) return corpus.cta!;
    return corpus.hero!;
  }

  saveActiveComponent(name = 'Generated Component') {
    if (!this.activeApp.value || !this.activeSfc.value || !this.currentProjectId.value) return;
    const comp = this.db.saveComponent(
      this.currentProjectId.value,
      name,
      this.activeRawBytes.value || JSON.stringify(this.activeApp.value),
      this.activeSfc.value,
    );
    this.refreshComponents();
    return comp;
  }

  // ---- Iteration navigation ----

  restoreIteration(iterId: string) {
    const iter = this.iterations.value.find((i) => i.id === iterId);
    if (!iter) return;
    this.activeSfc.value = iter.sfc;
    this.activeRawBytes.value = iter.sfc;
    this.selectedNodeId.value = null;
    this.lastError.value = null;
  }
}

export const store = reactive(new AppState());
