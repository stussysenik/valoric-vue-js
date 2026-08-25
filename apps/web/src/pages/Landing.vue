<script setup lang="ts">
const features = [
  { title: 'Prompt to component', desc: 'Describe any Vue component in plain language. Get a valid, styled SFC in seconds.' },
  { title: 'Compose sections', desc: 'Combine components into page sections — hero, features, pricing, CTA, footer.' },
  { title: 'Assemble full pages', desc: 'Build multi-page sites from sections. Navigation and routing ready.' },
  { title: 'Design-system native', desc: 'Every output uses your tokens. No raw hex, no inline styles.' },
  { title: 'Iterate with words', desc: '"Make it more minimal." "Add dark mode." Refine without touching code.' },
  { title: 'BYOK or managed', desc: 'Use your own API key, or let us handle the AI. You choose.' },
];

const pipeline = [
  { step: '1', label: 'Generate', desc: 'Describe a component in plain language' },
  { step: '2', label: 'Compose', desc: 'Combine components into page sections' },
  { step: '3', label: 'Assemble', desc: 'Build full multi-page sites' },
];
</script>

<template>
  <div class="landing">
    <!-- Hero -->
    <section class="hero">
      <h1 class="hero-title">Vue components from words</h1>
      <p class="hero-subtitle">
        Describe any component in plain language. Get a valid, styled, accessible Vue 3 SFC — ready to ship.
      </p>
      <div class="hero-cta">
        <router-link to="/generate" class="btn-primary">Start generating</router-link>
        <router-link to="/pricing" class="btn-secondary">View pricing</router-link>
      </div>
    </section>

    <!-- Pipeline -->
    <section class="pipeline">
      <h2 class="section-title">From prompt to page in three steps</h2>
      <ol class="pipeline-steps">
        <li v-for="p in pipeline" :key="p.step" class="pipeline-step">
          <span class="step-num">{{ p.step }}</span>
          <span class="step-label">{{ p.label }}</span>
          <span class="step-desc">{{ p.desc }}</span>
        </li>
      </ol>
    </section>

    <!-- Features -->
    <section class="features">
      <h2 class="section-title">Everything you need to ship faster</h2>
      <div class="feature-grid">
        <div v-for="f in features" :key="f.title" class="feature-card">
          <h3>{{ f.title }}</h3>
          <p>{{ f.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section class="final-cta">
      <h2>Ready to build?</h2>
      <p>Start with 3 free generations. No credit card required.</p>
      <router-link to="/generate" class="btn-primary">Start generating</router-link>
    </section>
  </div>
</template>

<style scoped>
.landing {
  display: flex;
  flex-direction: column;
}

/* Shared chapter measure */
.hero,
.pipeline,
.features,
.final-cta {
  max-width: 760px;
  margin: 0 auto;
  width: 100%;
}

/* --- Hero --- */
.hero {
  padding: var(--v-space-3xl) var(--v-space-lg);
}

.hero-title {
  font-size: clamp(2.5rem, 6vw, 3.75rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: var(--v-fg);
  max-width: 16ch;
}

.hero-subtitle {
  margin-top: var(--v-space-lg);
  font-size: 1.125rem;
  color: var(--v-fg-muted);
  max-width: 48ch;
  line-height: 1.6;
}

.hero-cta {
  margin-top: var(--v-space-xl);
  display: flex;
  gap: var(--v-space-sm);
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: 11px 22px;
  border-radius: 999px;
  background: var(--v-fg);
  color: var(--v-bg);
  font-weight: 500;
  font-size: 0.9375rem;
  transition: background-color 0.15s;
}

.btn-primary:hover {
  background: var(--v-fg-muted);
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 11px 22px;
  border-radius: 999px;
  border: 1px solid var(--v-border-strong);
  color: var(--v-fg);
  font-weight: 500;
  font-size: 0.9375rem;
  transition: background-color 0.15s;
}

.btn-secondary:hover {
  background: var(--v-hover);
}

/* --- Pipeline --- */
.pipeline {
  padding: var(--v-space-3xl) var(--v-space-lg);
  background: var(--v-bg-chapter);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: var(--v-space-xl);
}

.pipeline-steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--v-space-xs);
}

.pipeline-step {
  display: grid;
  grid-template-columns: auto auto 1fr;
  align-items: baseline;
  gap: var(--v-space-md);
  padding: var(--v-space-md) 0;
  border-bottom: 1px solid var(--v-border);
}

.pipeline-step:last-child {
  border-bottom: none;
}

.step-num {
  font-size: 0.875rem;
  color: var(--v-fg-subtle);
  font-variant-numeric: tabular-nums;
  width: 1.5ch;
}

.step-label {
  font-size: 1.0625rem;
  font-weight: 500;
}

.step-desc {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
}

/* --- Features --- */
.features {
  padding: var(--v-space-3xl) var(--v-space-lg);
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--v-space-xs) var(--v-space-xl);
}

.feature-card {
  padding: var(--v-space-md) 0;
  border-bottom: 1px solid var(--v-border);
}

.feature-card h3 {
  font-size: 1rem;
  font-weight: 500;
  margin-bottom: var(--v-space-xs);
}

.feature-card p {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
}

/* --- Final CTA --- */
.final-cta {
  padding: var(--v-space-3xl) var(--v-space-lg);
  border-top: 1px solid var(--v-border);
}

.final-cta h2 {
  font-size: 1.75rem;
  font-weight: 600;
}

.final-cta p {
  margin-top: var(--v-space-sm);
  color: var(--v-fg-muted);
  font-size: 1.0625rem;
}

.final-cta .btn-primary {
  margin-top: var(--v-space-xl);
  display: inline-flex;
}
</style>
