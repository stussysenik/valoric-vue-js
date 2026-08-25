import { reactive } from 'vue';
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
  currentUserId = 'usr_dev_1';
  currentWorkspace = defaultDb.getWorkspace('ws_valoric_main')!;
  projects = defaultDb.listProjects('ws_valoric_main');
  currentProjectId = defaultDb.listProjects('ws_valoric_main')[0]?.id ?? '';
  savedComponents: ComponentRecord[] = [];

  // Component pool — all available components (generated + corpus)
  componentPool: PoolComponent[] = [];

  // Section pool — composed sections ready for page assembly
  sectionPool: ComposedSection[] = [];

  // Active site being built
  activeSite: Site | null = null;

  // Generation & Active Component
  activePrompt = '';
  isGenerating = false;
  lastError: string | null = null;
  activeApp: App | null = null;
  activeSfc: string | null = null;
  activeRawBytes: string | null = null;
  stats: GenerationStats | null = null;

  // Iteration / refinement
  iterations: IterationRecord[] = [];
  iterationMode = false;

  // Inspector & Viewport
  activeTab: 'preview' | 'teatree' | 'code' | 'ledger' = 'preview';
  viewport: 'desktop' | 'tablet' | 'mobile' = 'desktop';
  showSpatialOverlay = true;
  selectedNodeId: string | null = null;
  hoveredNodeId: string | null = null;

  // BYOK Settings
  cerebrasApiKey: string =
    (import.meta as any).env?.VITE_CEREBRAS_API_KEY ||
    localStorage.getItem('v-cerebras-key') ||
    'csk-cd2td3mte5fm2t4w54hntevwd2n3k2mkwjvmnme8xf2w4tvc';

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
    this.componentPool = corpusItems;
  }

  addToComponentPool(name: string, nodes: Node[]): PoolComponent {
    const pc: PoolComponent = {
      id: `pc-${Date.now().toString(36)}`,
      name,
      nodes,
      source: 'generated',
      createdAt: Date.now(),
    };
    this.componentPool = [...this.componentPool, pc];
    return pc;
  }

  removeFromComponentPool(id: string) {
    this.componentPool = this.componentPool.filter((c) => c.id !== id);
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
    this.sectionPool = [...this.sectionPool, cs];
    return cs;
  }

  removeFromSectionPool(id: string) {
    this.sectionPool = this.sectionPool.filter((s) => s.id !== id);
  }

  // ---- Site Building ----

  buildSite(name: string) {
    const result = createSite(name);
    if (!('rule' in result)) {
      this.activeSite = result.site;
    }
    return result;
  }

  // Track section node-arrays per page for accumulation
  private pageSectionNodes = new Map<string, Node[][]>();

  assignSectionToPage(pageSlug: string, sectionId: string) {
    const section = this.sectionPool.find((s) => s.id === sectionId);
    if (!section || !this.activeSite) return;

    const existing = this.pageSectionNodes.get(pageSlug) ?? [];
    const updated = [...existing, section.app.children];
    this.pageSectionNodes.set(pageSlug, updated);

    const result = updatePageSections(this.activeSite, pageSlug, updated);
    if (!('rule' in result)) {
      this.activeSite = result.site;
    }
    return result;
  }

  getPageSectionCount(pageSlug: string): number {
    return (this.pageSectionNodes.get(pageSlug) ?? []).length;
  }

  addPageToActiveSite(title: string) {
    if (!this.activeSite) return;
    const result = addPageToSite(this.activeSite, title);
    if (!('rule' in result)) {
      this.activeSite = result.site;
    }
    return result;
  }

  getNav() {
    if (!this.activeSite) return [];
    return getNavItems(this.activeSite);
  }

  // ---- Viewport & Layout ----

  get viewportWidth(): number {
    if (this.viewport === 'mobile') return 375;
    if (this.viewport === 'tablet') return 768;
    return 1280;
  }

  get teaTree(): TeaTreeNode | null {
    if (!this.activeApp) return null;
    return buildTeaTree(this.activeApp, this.viewportWidth);
  }

  get ledgerHistory(): LedgerEvent[] {
    const comp = this.savedComponents.find((c: ComponentRecord) => c.name === 'Current Draft');
    if (comp) return this.db.getLedger(comp.id);
    return [];
  }

  // ---- DB Operations ----

  refreshProjects() {
    this.projects = this.db.listProjects(this.currentWorkspace.id);
    if (!this.projects.some((p: Project) => p.id === this.currentProjectId)) {
      this.currentProjectId = this.projects[0]?.id ?? '';
    }
    this.refreshComponents();
  }

  refreshComponents() {
    if (!this.currentProjectId) {
      this.savedComponents = [];
      return;
    }
    this.savedComponents = this.db.listComponents(this.currentProjectId);
  }

  setApiKey(key: string) {
    this.cerebrasApiKey = key.trim();
    localStorage.setItem('v-cerebras-key', key.trim());
  }

  // ---- Generation (app-level — the chargeable path) ----

  loadSample(sampleKey: keyof typeof corpus) {
    const app = corpus[sampleKey];
    if (app) {
      this.activeApp = app;
      const sfc = emitVue(app);
      this.activeSfc = typeof sfc === 'string' ? sfc : null;
      this.activeRawBytes = JSON.stringify(app, null, 2);
      this.selectedNodeId = null;
      this.lastError = null;
    }
  }

  /**
   * Generate a full stateful Vue app from a natural-language prompt.
   * This is the primary generation path — the one users pay for.
   */
  async generate(promptText: string, refinement?: string) {
    if (!promptText.trim() && !refinement) return;
    this.isGenerating = true;
    this.lastError = null;

    const effectivePrompt = refinement
      ? `${this.activePrompt} — refinement: ${refinement}`
      : promptText;
    this.activePrompt = effectivePrompt;

    const startTime = performance.now();

    try {
      const apiKey = this.cerebrasApiKey || (import.meta as any).env?.VITE_CEREBRAS_API_KEY;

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
          previousSfc: refinement ? this.activeSfc ?? undefined : undefined,
          refinement,
        },
      );

      const elapsed = Math.round(performance.now() - startTime);

      this.activeSfc = result.sfc;
      this.activeRawBytes = result.sfc;
      this.stats = {
        durationMs: elapsed,
        tokensEstimate: Math.round(result.sfc.length / 3.8),
        provider: 'Cerebras Ultra-Fast Cloud',
        model: 'Llama 3.3 70B (Speculative)',
        attempts: result.attempts,
      };

      // Record usage for billing
      this.db.recordUsage(
        this.currentWorkspace.id,
        this.stats.tokensEstimate,
        'cerebras',
        'llama-3.3-70b',
      );

      // Track iteration
      this.iterations = [
        ...this.iterations,
        {
          id: `iter-${Date.now().toString(36)}`,
          prompt: effectivePrompt,
          refinement,
          sfc: result.sfc,
          createdAt: Date.now(),
        },
      ];
      this.iterationMode = true;

      // Auto-add to component pool
      this.addToComponentPool(result.appName || effectivePrompt.slice(0, 40), []);

    } catch (err: any) {
      // Fall back to deterministic generation
      const fallback = this.synthesizeFromPrompt(effectivePrompt);
      this.activeApp = fallback;
      const sfc = emitVue(fallback);
      this.activeSfc = typeof sfc === 'string' ? sfc : null;
      this.activeRawBytes = JSON.stringify(fallback, null, 2);
      this.stats = {
        durationMs: Math.round(performance.now() - startTime),
        tokensEstimate: 320,
        provider: 'Valoric Kernel Synthesizer (Instant Fallback)',
        model: 'Deterministic Grammar v0.1',
        attempts: 1,
      };
      // Auto-add to pool
      this.addToComponentPool(effectivePrompt.slice(0, 40) || 'Generated Component', fallback.children);
    } finally {
      this.isGenerating = false;
    }
  }

  /**
   * Refine the current generation with an additional instruction.
   * This is the iteration loop — users pay per iteration.
   */
  refine(refinementPrompt: string) {
    if (!refinementPrompt.trim() || this.isGenerating) return;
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
    if (!this.activeApp || !this.activeSfc || !this.currentProjectId) return;
    const comp = this.db.saveComponent(
      this.currentProjectId,
      name,
      this.activeRawBytes || JSON.stringify(this.activeApp),
      this.activeSfc,
    );
    this.refreshComponents();
    return comp;
  }

  // ---- Iteration navigation ----

  restoreIteration(iterId: string) {
    const iter = this.iterations.find((i) => i.id === iterId);
    if (!iter) return;
    this.activeSfc = iter.sfc;
    this.activeRawBytes = iter.sfc;
    this.selectedNodeId = null;
    this.lastError = null;
  }
}

export const store = reactive(new AppState());
