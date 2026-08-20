<script setup lang="ts">
const features = [
  { title: 'Prompt to component', desc: 'Describe any Vue component in plain language. Get a valid SFC in seconds.' },
  { title: 'Compose sections', desc: 'Combine components into page sections — hero, features, pricing, CTA, footer.' },
  { title: 'Assemble full pages', desc: 'Build multi-page sites from sections. Navigation, routing, deployment ready.' },
  { title: 'Design-system native', desc: 'Every output uses your tokens. No raw hex, no inline styles.' },
  { title: 'Iterate with words', desc: '"Make it more minimal." "Add dark mode." Refine without touching code.' },
  { title: 'BYOK or managed', desc: 'Use your own API key, or let us handle the AI. You choose.' },
];

const stats = [
  { value: '<60s', label: 'Prompt to component' },
  { value: '100%', label: 'Valid Vue 3 SFCs' },
  { value: '3', label: 'Tiers for every team' },
];

const pipeline = [
  { step: '1', label: 'Generate', desc: 'Describe a component in plain language', route: '/generate' },
  { step: '2', label: 'Compose', desc: 'Combine components into page sections', route: '/sections' },
  { step: '3', label: 'Assemble', desc: 'Build full multi-page sites', route: '/pages' },
];
</script>

<template>
  <div class="landing">
    <!-- Hero -->
    <section class="hero">
      <div class="hero-inner">
        <h1 class="hero-title">Vue components from words</h1>
        <p class="hero-subtitle">
          Describe any component in plain language. Get a valid, styled, accessible Vue 3 SFC — ready to ship.
        </p>
        <div class="hero-cta">
          <router-link to="/generate" class="btn-primary">Start generating</router-link>
          <router-link to="/pricing" class="btn-secondary">View pricing</router-link>
        </div>
      </div>
    </section>

    <!-- Pipeline -->
    <section class="pipeline">
      <div class="pipeline-inner">
        <h2 class="section-title">From prompt to page in three steps</h2>
        <div class="pipeline-steps">
          <router-link
            v-for="p in pipeline"
            :key="p.step"
            :to="p.route"
            class="pipeline-step"
          >
            <span class="step-num">{{ p.step }}</span>
            <span class="step-label">{{ p.label }}</span>
            <span class="step-desc">{{ p.desc }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats">
      <div class="stats-inner">
        <div v-for="stat in stats" :key="stat.label" class="stat">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="features">
      <div class="features-inner">
        <h2 class="section-title">Everything you need to ship faster</h2>
        <div class="feature-grid">
          <div v-for="f in features" :key="f.title" class="feature-card">
            <h3>{{ f.title }}</h3>
            <p>{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Final CTA -->
    <section class="final-cta">
      <div class="final-cta-inner">
        <h2>Ready to build?</h2>
        <p>Start with 3 free generations. No credit card required.</p>
        <router-link to="/generate" class="btn-primary">Start generating</router-link>
      </div>
    </section>
  </div>
</template>

<style scoped>
.landing {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.hero {
  padding: var(--v-space-3xl) var(--v-space-md);
  text-align: center;
}

.hero-inner {
  max-width: 720px;
  margin: 0 auto;
}

.hero-title {
  font-size: clamp(2.5rem, 6vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
  color: var(--v-fg);
}

.hero-subtitle {
  margin-top: var(--v-space-lg);
  font-size: 1.25rem;
  color: var(--v-fg-muted);
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
}

.hero-cta {
  margin-top: var(--v-space-xl);
  display: flex;
  gap: var(--v-space-sm);
  justify-content: center;
  flex-wrap: wrap;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  border-radius: var(--v-radius-md);
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-weight: 600;
  font-size: 1rem;
  transition: opacity 0.15s;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  padding: 12px 24px;
  border-radius: var(--v-radius-md);
  border: 1px solid var(--v-border);
  color: var(--v-fg);
  font-weight: 500;
  font-size: 1rem;
  transition: border-color 0.15s;
}

.btn-secondary:hover {
  border-color: var(--v-border-strong);
}

.pipeline {
  padding: var(--v-space-3xl) var(--v-space-md);
  border-top: 1px solid var(--v-border);
  border-bottom: 1px solid var(--v-border);
  background: var(--v-bg-subtle);
}

.pipeline-inner {
  max-width: 960px;
  margin: 0 auto;
}

.section-title {
  text-align: center;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: var(--v-space-2xl);
}

.pipeline-steps {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--v-space-lg);
}

.pipeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--v-space-sm);
  padding: var(--v-space-xl);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  background: var(--v-bg-elevated);
  text-align: center;
  transition: all 0.15s;
}

.pipeline-step:hover {
  border-color: var(--v-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.step-num {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--v-primary);
  color: var(--v-primary-fg);
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 1.125rem;
}

.step-label {
  font-size: 1.25rem;
  font-weight: 600;
}

.step-desc {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
}

.stats {
  padding: var(--v-space-2xl) var(--v-space-md);
}

.stats-inner {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  justify-content: center;
  gap: var(--v-space-2xl);
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--v-space-xs);
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--v-fg);
}

.stat-label {
  font-size: 0.875rem;
  color: var(--v-fg-muted);
}

.features {
  padding: var(--v-space-3xl) var(--v-space-md);
  border-top: 1px solid var(--v-border);
}

.features-inner {
  max-width: 960px;
  margin: 0 auto;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--v-space-lg);
}

.feature-card {
  padding: var(--v-space-lg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  background: var(--v-bg-elevated);
}

.feature-card h3 {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: var(--v-space-sm);
}

.feature-card p {
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
  line-height: 1.6;
}

.final-cta {
  padding: var(--v-space-3xl) var(--v-space-md);
  text-align: center;
  border-top: 1px solid var(--v-border);
}

.final-cta-inner {
  max-width: 560px;
  margin: 0 auto;
}

.final-cta h2 {
  font-size: 2rem;
  font-weight: 700;
}

.final-cta p {
  margin-top: var(--v-space-sm);
  color: var(--v-fg-muted);
  font-size: 1.125rem;
}

.final-cta .btn-primary {
  margin-top: var(--v-space-xl);
  display: inline-flex;
}
</style>
