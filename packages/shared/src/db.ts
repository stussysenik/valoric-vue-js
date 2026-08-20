import { Tier, Role, TIER_CONFIG } from './b2b.js';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: number;
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  tier: Tier;
  createdAt: number;
}

export interface WorkspaceMember {
  workspaceId: string;
  userId: string;
  role: Role;
  joinedAt: number;
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
}

export interface ComponentRecord {
  id: string;
  projectId: string;
  name: string;
  irJson: string;
  sfcCode: string;
  version: number;
  createdAt: number;
  updatedAt: number;
}

export interface LedgerEvent {
  id: string;
  componentId: string;
  eventType: string;
  payloadJson: string;
  createdAt: number;
}

export interface UsageRecord {
  id: string;
  workspaceId: string;
  tokensUsed: number;
  provider: string;
  model: string;
  timestamp: number;
}

export class ValoricDatabase {
  private users = new Map<string, User>();
  private workspaces = new Map<string, Workspace>();
  private members = new Map<string, WorkspaceMember[]>();
  private projects = new Map<string, Project>();
  private components = new Map<string, ComponentRecord>();
  private ledger = new Map<string, LedgerEvent[]>();
  private usage: UsageRecord[] = [];

  constructor() {
    this.seedDefault();
  }

  private seedDefault() {
    const defaultUser: User = {
      id: 'usr_dev_1',
      email: 'founder@valoric.dev',
      name: 'Valoric Founder',
      createdAt: Date.now(),
    };
    this.users.set(defaultUser.id, defaultUser);

    const defaultWs: Workspace = {
      id: 'ws_valoric_main',
      name: 'Default Workspace',
      ownerId: defaultUser.id,
      tier: 'team',
      createdAt: Date.now(),
    };
    this.workspaces.set(defaultWs.id, defaultWs);
    this.members.set(defaultWs.id, [
      {
        workspaceId: defaultWs.id,
        userId: defaultUser.id,
        role: 'owner',
        joinedAt: Date.now(),
      },
    ]);

    const defaultProj: Project = {
      id: 'proj_marketing_1',
      workspaceId: defaultWs.id,
      name: 'Marketing Engine',
      description: 'SaaS landing pages and conversion components',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.projects.set(defaultProj.id, defaultProj);
  }

  // Workspaces & Users
  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  getWorkspace(id: string): Workspace | undefined {
    return this.workspaces.get(id);
  }

  listWorkspacesForUser(userId: string): Workspace[] {
    const result: Workspace[] = [];
    for (const [wsId, memberList] of this.members.entries()) {
      if (memberList.some((m) => m.userId === userId)) {
        const ws = this.workspaces.get(wsId);
        if (ws) result.push(ws);
      }
    }
    return result;
  }

  createWorkspace(name: string, ownerId: string, tier: Tier = 'free'): Workspace {
    const id = `ws_${Math.random().toString(36).slice(2, 9)}`;
    const ws: Workspace = {
      id,
      name,
      ownerId,
      tier,
      createdAt: Date.now(),
    };
    this.workspaces.set(id, ws);
    this.members.set(id, [
      {
        workspaceId: id,
        userId: ownerId,
        role: 'owner',
        joinedAt: Date.now(),
      },
    ]);
    return ws;
  }

  // Projects
  listProjects(workspaceId: string): Project[] {
    return [...this.projects.values()].filter((p) => p.workspaceId === workspaceId);
  }

  createProject(workspaceId: string, name: string, description = ''): Project {
    const ws = this.workspaces.get(workspaceId);
    if (!ws) throw new Error('Workspace not found');

    const currentCount = this.listProjects(workspaceId).length;
    const limit = TIER_CONFIG[ws.tier].maxProjects;
    if (currentCount >= limit) {
      throw new Error(`Project limit of ${limit} reached for ${ws.tier.toUpperCase()} tier`);
    }

    const id = `proj_${Math.random().toString(36).slice(2, 9)}`;
    const project: Project = {
      id,
      workspaceId,
      name,
      description,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.projects.set(id, project);
    return project;
  }

  // Components
  listComponents(projectId: string): ComponentRecord[] {
    return [...this.components.values()].filter((c) => c.projectId === projectId);
  }

  getComponent(id: string): ComponentRecord | undefined {
    return this.components.get(id);
  }

  saveComponent(
    projectId: string,
    name: string,
    irJson: string,
    sfcCode: string,
    existingId?: string,
  ): ComponentRecord {
    const now = Date.now();
    if (existingId && this.components.has(existingId)) {
      const existing = this.components.get(existingId)!;
      const updated: ComponentRecord = {
        ...existing,
        name,
        irJson,
        sfcCode,
        version: existing.version + 1,
        updatedAt: now,
      };
      this.components.set(existingId, updated);
      this.appendLedger(existingId, 'component_updated', { version: updated.version });
      return updated;
    }

    const id = existingId ?? `cmp_${Math.random().toString(36).slice(2, 9)}`;
    const comp: ComponentRecord = {
      id,
      projectId,
      name,
      irJson,
      sfcCode,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };
    this.components.set(id, comp);
    this.appendLedger(id, 'component_created', { version: 1 });
    return comp;
  }

  // Ledger & Audit
  appendLedger(componentId: string, eventType: string, payload: Record<string, any>) {
    const current = this.ledger.get(componentId) ?? [];
    const event: LedgerEvent = {
      id: `evt_${Math.random().toString(36).slice(2, 9)}`,
      componentId,
      eventType,
      payloadJson: JSON.stringify(payload),
      createdAt: Date.now(),
    };
    this.ledger.set(componentId, [...current, event]);
  }

  getLedger(componentId: string): LedgerEvent[] {
    return this.ledger.get(componentId) ?? [];
  }

  // Usage
  recordUsage(workspaceId: string, tokensUsed: number, provider = 'cerebras', model = 'llama-3.3-70b') {
    this.usage.push({
      id: `usg_${Math.random().toString(36).slice(2, 9)}`,
      workspaceId,
      tokensUsed,
      provider,
      model,
      timestamp: Date.now(),
    });
  }

  getTotalTokens(workspaceId: string): number {
    return this.usage
      .filter((u) => u.workspaceId === workspaceId)
      .reduce((sum, u) => sum + u.tokensUsed, 0);
  }
}

export const defaultDb = new ValoricDatabase();
