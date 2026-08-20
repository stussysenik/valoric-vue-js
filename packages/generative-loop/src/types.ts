import { Refusal } from '@valoric/kernel';

export const ProviderKind = {
  cerebras: 'cerebras',
  openai: 'openai',
  anthropic: 'anthropic',
  byok: 'byok',
  managed: 'managed',
} as const;

export type ProviderKind = (typeof ProviderKind)[keyof typeof ProviderKind];

export interface ProviderConfig {
  kind: ProviderKind;
  apiKey?: string;
  endpoint?: string;
  modelId?: string;
  maxTokens?: number;
  timeoutMs?: number;
  /** If true, return raw text instead of extracting JSON (for app SFC generation). */
  raw?: boolean;
}

export interface LoopState {
  attempts: number;
  maxAttempts: number;
  proposals: string[];
  refusals: Refusal[];
  done: boolean;
  success: boolean;
}

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;
