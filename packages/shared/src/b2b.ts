export interface Refusal {
  rule: string;
  path: string;
  message: string;
}

export const Tier = {
  free: 'free',
  pro: 'pro',
  team: 'team',
} as const;

export type Tier = (typeof Tier)[keyof typeof Tier];

export const Role = {
  owner: 'owner',
  editor: 'editor',
  viewer: 'viewer',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const Feature = {
  project: 'project',
  workspace: 'workspace',
  sync: 'sync',
  audit: 'audit',
  managedAi: 'managed-ai',
  export: 'export',
} as const;

export type Feature = (typeof Feature)[keyof typeof Feature];

export interface TierLimits {
  tier: Tier;
  maxProjects: number;
  maxSeats: number;
  features: Feature[];
  monthlyCostUsd: number;
}

export const TIER_CONFIG: Record<Tier, TierLimits> = {
  free: {
    tier: 'free',
    maxProjects: 3,
    maxSeats: 1,
    features: [Feature.project, Feature.export],
    monthlyCostUsd: 0,
  },
  pro: {
    tier: 'pro',
    maxProjects: 1000,
    maxSeats: 1,
    features: [Feature.project, Feature.export, Feature.sync, Feature.managedAi],
    monthlyCostUsd: 40,
  },
  team: {
    tier: 'team',
    maxProjects: 10000,
    maxSeats: 5,
    features: [
      Feature.project,
      Feature.export,
      Feature.sync,
      Feature.managedAi,
      Feature.workspace,
      Feature.audit,
    ],
    monthlyCostUsd: 200,
  },
};

export function can(tier: Tier, feature: Feature): boolean {
  const config = TIER_CONFIG[tier];
  if (!config) return false;
  return config.features.includes(feature);
}

export function assertTier(current: Tier, required: Tier): Refusal | null {
  const ranks: Record<Tier, number> = { free: 0, pro: 1, team: 2 };
  if (ranks[current] < ranks[required]) {
    return {
      rule: 'b2b-tier-upgrade-required',
      path: '/tier',
      message: `Feature requires ${required.toUpperCase()} tier (current: ${current.toUpperCase()})`,
    };
  }
  return null;
}
