<script setup lang="ts">
import { ref } from 'vue';

type Tier = 'free' | 'pro' | 'team';

const billing = ref<'monthly' | 'annual'>('monthly');

const tiers: Array<{
  id: Tier;
  name: string;
  price: number;
  annualPrice: number;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
}> = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    annualPrice: 0,
    description: 'For trying Valoric',
    features: [
      '3 component generations',
      'Basic component gallery',
      'Single user',
      'Community support',
    ],
    cta: 'Start free',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 40,
    annualPrice: 32,
    description: 'For individual developers',
    features: [
      'Unlimited generations',
      'Full component gallery',
      'Refinement & variants',
      '20 section compositions',
      'BYOK or managed AI',
      'Email support',
    ],
    cta: 'Start Pro',
    highlighted: true,
  },
  {
    id: 'team',
    name: 'Team',
    price: 200,
    annualPrice: 160,
    description: 'For design & engineering teams',
    features: [
      'Everything in Pro',
      'Unlimited compositions',
      'Full site generation & deploy',
      'Team workspaces & seats',
      'Activity feed & history',
      'Priority support',
    ],
    cta: 'Contact sales',
    highlighted: false,
  },
];

function displayPrice(tier: (typeof tiers)[number]) {
  if (tier.price === 0) return '$0';
  const val = billing.value === 'monthly' ? tier.price : tier.annualPrice;
  return `$${val}`;
}
</script>

<template>
  <div class="pricing">
    <header class="header">
      <h1>Simple, transparent pricing</h1>
      <p>Start free. Scale as you grow.</p>
      <div class="billing-toggle" role="group" aria-label="Billing period">
        <button :class="{ active: billing === 'monthly' }" @click="billing = 'monthly'">Monthly</button>
        <button :class="{ active: billing === 'annual' }" @click="billing = 'annual'">Annual <span class="save-badge">-20%</span></button>
      </div>
    </header>

    <div class="tier-grid">
      <div
        v-for="tier in tiers"
        :key="tier.id"
        class="tier-card"
        :class="{ highlighted: tier.highlighted }"
      >
        <div v-if="tier.highlighted" class="tier-badge">Most popular</div>
        <h2 class="tier-name">{{ tier.name }}</h2>
        <div class="tier-price">
          <span class="price">{{ displayPrice(tier) }}</span>
          <span v-if="tier.price > 0" class="period">/mo</span>
        </div>
        <p class="tier-desc">{{ tier.description }}</p>
        <ul class="tier-features">
          <li v-for="f in tier.features" :key="f">
            <span class="check">✓</span>
            {{ f }}
          </li>
        </ul>
        <router-link :to="tier.id === 'free' ? '/generate' : '/generate'" class="tier-cta" :class="{ primary: tier.highlighted }">
          {{ tier.cta }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pricing {
  padding: var(--v-space-3xl) var(--v-space-md);
  max-width: 1120px;
  margin: 0 auto;
}

.header {
  text-align: center;
  margin-bottom: var(--v-space-2xl);
}

.header h1 {
  font-size: clamp(2rem, 4vw, 2.5rem);
  font-weight: 700;
}

.header p {
  margin-top: var(--v-space-sm);
  color: var(--v-fg-muted);
  font-size: 1.125rem;
}

.billing-toggle {
  display: inline-flex;
  margin-top: var(--v-space-lg);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-md);
  overflow: hidden;
}

.billing-toggle button {
  padding: 8px 20px;
  border: none;
  background: var(--v-bg);
  color: var(--v-fg-muted);
  font-size: 0.875rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}

.billing-toggle button.active {
  background: var(--v-primary);
  color: var(--v-primary-fg);
}

.save-badge {
  font-size: 0.75rem;
  font-weight: 600;
  opacity: 0.85;
}

.tier-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--v-space-lg);
  align-items: start;
}

.tier-card {
  position: relative;
  padding: var(--v-space-xl);
  border: 1px solid var(--v-border);
  border-radius: var(--v-radius-lg);
  background: var(--v-bg-elevated);
  display: flex;
  flex-direction: column;
}

.tier-card.highlighted {
  border-color: var(--v-primary);
  box-shadow: 0 0 0 1px var(--v-primary);
}

.tier-badge {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 12px;
  border-radius: var(--v-radius-sm);
  background: var(--v-primary);
  color: var(--v-primary-fg);
  font-size: 0.75rem;
  font-weight: 600;
}

.tier-name {
  font-size: 1.25rem;
  font-weight: 600;
}

.tier-price {
  margin-top: var(--v-space-md);
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
}

.period {
  font-size: 1rem;
  color: var(--v-fg-muted);
}

.tier-desc {
  margin-top: var(--v-space-sm);
  color: var(--v-fg-muted);
  font-size: 0.9375rem;
}

.tier-features {
  list-style: none;
  padding: 0;
  margin: var(--v-space-lg) 0 0;
  flex: 1;
}

.tier-features li {
  display: flex;
  align-items: flex-start;
  gap: var(--v-space-sm);
  padding: var(--v-space-sm) 0;
  font-size: 0.9375rem;
  color: var(--v-fg);
}

.check {
  color: var(--v-primary);
  font-weight: 700;
  flex-shrink: 0;
}

.tier-cta {
  display: block;
  text-align: center;
  margin-top: var(--v-space-xl);
  padding: 12px 24px;
  border-radius: var(--v-radius-md);
  border: 1px solid var(--v-border);
  color: var(--v-fg);
  font-weight: 600;
  font-size: 1rem;
  transition: border-color 0.15s;
}

.tier-cta:hover {
  border-color: var(--v-border-strong);
}

.tier-cta.primary {
  background: var(--v-primary);
  color: var(--v-primary-fg);
  border-color: var(--v-primary);
}

.tier-cta.primary:hover {
  opacity: 0.9;
  border-color: var(--v-primary);
}
</style>
