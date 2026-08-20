import { describe, it, expect } from 'vitest';
import { can, assertTier, Feature, ValoricDatabase } from './index.js';

describe('shared b2b & db module', () => {
  it('enforces tier limits and feature gating', () => {
    expect(can('free', Feature.project)).toBe(true);
    expect(can('free', Feature.workspace)).toBe(false);
    expect(can('team', Feature.workspace)).toBe(true);
    expect(can('team', Feature.audit)).toBe(true);

    expect(assertTier('free', 'pro')).not.toBeNull();
    expect(assertTier('pro', 'pro')).toBeNull();
    expect(assertTier('team', 'pro')).toBeNull();
  });

  it('manages multi-tenant workspaces, projects and components in DB', () => {
    const db = new ValoricDatabase();
    const ws = db.createWorkspace('Acme Corp', 'user_1', 'pro');
    expect(ws.name).toBe('Acme Corp');

    const proj = db.createProject(ws.id, 'App Redesign', 'Vue 3 rewrite');
    expect(proj.name).toBe('App Redesign');

    const comp = db.saveComponent(proj.id, 'Header', '{"children":[]}', '<template></template>');
    expect(comp.version).toBe(1);

    const updated = db.saveComponent(proj.id, 'Header', '{"children":[]}', '<template>Updated</template>', comp.id);
    expect(updated.version).toBe(2);

    const ledger = db.getLedger(comp.id);
    expect(ledger.length).toBe(2);

    db.recordUsage(ws.id, 450);
    expect(db.getTotalTokens(ws.id)).toBe(450);
  });
});
