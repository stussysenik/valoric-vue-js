import { App, Refusal, parse } from '@valoric/kernel';
import { emitVue, emitApp } from '@valoric/emitter-vue';
import { ProviderConfig, LoopState, FetchFn, ProviderKind } from './types.js';
import { buildCreatePrompt, buildRepairPrompt, buildAppPrompt, AppPromptOptions } from './prompt.js';
import { callProvider } from './provider.js';

export function initLoopState(maxAttempts = 2): LoopState {
  return {
    attempts: 0,
    maxAttempts,
    proposals: [],
    refusals: [],
    done: false,
    success: false,
  };
}

export function stepLoop(
  state: LoopState,
  proposal: string,
  parseFn: (bytes: string) => App | Refusal = parse,
): { nextState: LoopState; app?: App; refusal?: Refusal } {
  const attempts = state.attempts + 1;
  const proposals = [...state.proposals, proposal];

  // Stop if identical proposal repeated (no progress possible)
  const isDuplicate = state.proposals.includes(proposal);

  const result = parseFn(proposal);
  const isRefusal = 'rule' in result;

  if (!isRefusal) {
    return {
      nextState: {
        ...state,
        attempts,
        proposals,
        done: true,
        success: true,
      },
      app: result as App,
    };
  }

  const refusal = result as Refusal;
  const refusals = [...state.refusals, refusal];
  const done = attempts >= state.maxAttempts || isDuplicate;

  return {
    nextState: {
      ...state,
      attempts,
      proposals,
      refusals,
      done,
      success: false,
    },
    refusal,
  };
}

export async function create(
  prompt: string,
  config: ProviderConfig,
  customFetch?: FetchFn,
): Promise<string | Refusal> {
  const formattedPrompt = buildCreatePrompt(prompt);
  return callProvider(formattedPrompt, config, customFetch);
}

export async function repair(
  bytes: string,
  refusal: Refusal,
  config: ProviderConfig,
  customFetch?: FetchFn,
): Promise<string | Refusal> {
  const formattedPrompt = buildRepairPrompt(bytes, refusal.message);
  return callProvider(formattedPrompt, config, customFetch);
}

// ---------------------------------------------------------------------------
// Legacy component loop (IR-based)
// ---------------------------------------------------------------------------

export interface RunLoopResult {
  app?: App;
  sfc?: string;
  bytes?: string;
  refusal?: Refusal;
  attempts: number;
}

export async function runGenerativeLoop(
  userPrompt: string,
  config: ProviderConfig,
  customFetch?: FetchFn,
): Promise<RunLoopResult> {
  let loopState = initLoopState(2);

  // 1. Initial generation
  const initialResult = await create(userPrompt, config, customFetch);
  if (typeof initialResult !== 'string') {
    return { refusal: initialResult, attempts: 1 };
  }

  const firstStep = stepLoop(loopState, initialResult);
  loopState = firstStep.nextState;

  if (firstStep.app) {
    const sfc = emitVue(firstStep.app);
    if (typeof sfc === 'string') {
      return { app: firstStep.app, sfc, bytes: initialResult, attempts: loopState.attempts };
    }
    return { refusal: sfc, bytes: initialResult, attempts: loopState.attempts };
  }

  // 2. Repair loop if needed and not exceeded attempts
  if (!loopState.done && firstStep.refusal) {
    const repairResult = await repair(initialResult, firstStep.refusal, config, customFetch);
    if (typeof repairResult === 'string') {
      const secondStep = stepLoop(loopState, repairResult);
      loopState = secondStep.nextState;
      if (secondStep.app) {
        const sfc = emitVue(secondStep.app);
        if (typeof sfc === 'string') {
          return { app: secondStep.app, sfc, bytes: repairResult, attempts: loopState.attempts };
        }
        return { refusal: sfc, bytes: repairResult, attempts: loopState.attempts };
      }
    }
  }

  return {
    refusal: loopState.refusals[loopState.refusals.length - 1] ?? {
      rule: 'provider-malformed',
      path: '/',
      message: 'Failed to generate valid component IR',
    },
    attempts: loopState.attempts,
  };
}

// ---------------------------------------------------------------------------
// App-level generation — full stateful Vue 3 SFCs
// ---------------------------------------------------------------------------

export interface AppGenerationResult {
  sfc: string;
  appName: string;
  description: string;
  attempts: number;
}

export interface AppGenerationOptions {
  appType?: AppPromptOptions['appType'];
  /** Refine an existing SFC (iteration mode). */
  previousSfc?: string;
  refinement?: string;
}

/**
 * Detect the app type from the user's prompt.
 */
function detectAppType(prompt: string): AppPromptOptions['appType'] {
  const lower = prompt.toLowerCase();
  if (lower.includes('birthday') || lower.includes('birth day') || lower.includes('anniversary')) {
    return 'birthday-tracker';
  }
  if (lower.includes('todo') || lower.includes('to-do') || lower.includes('to do') || lower.includes('task')) {
    return 'todo';
  }
  return 'generic';
}

/**
 * Generate a full stateful Vue 3 SFC application.
 *
 * This is the chargeable path. It bypasses the IR grammar and goes straight to
 * SFC output because a full application has state, logic, and lifecycle concerns
 * that don't fit the declarative IR model.
 */
export async function generateApp(
  userPrompt: string,
  config: ProviderConfig,
  customFetch?: FetchFn,
  options: AppGenerationOptions = {},
): Promise<AppGenerationResult> {
  const appType = options.appType ?? detectAppType(userPrompt);

  // For fast/known apps with no refinement needed, use the deterministic emitter
  // (zero latency, always correct, no API call needed).
  if (!options.previousSfc && !options.refinement && appType !== 'generic') {
    const result = emitApp({
      prompt: userPrompt,
      appName: deriveAppName(appType),
    });
    return {
      sfc: result.sfc,
      appName: result.appName,
      description: result.description,
      attempts: 0,
    };
  }

  // Otherwise: use Cerebras to generate/refine the SFC
  const prompt = buildAppPrompt(userPrompt, {
    appType,
    previousSfc: options.previousSfc,
    refinement: options.refinement,
  });

  const result = await callProvider(prompt, { ...config, raw: true }, customFetch);

  if (typeof result !== 'string') {
    // Provider refusal — fall back to deterministic emitter for known types
    if (appType !== 'generic') {
      const fallback = emitApp({ prompt: userPrompt, appName: deriveAppName(appType) });
      return {
        sfc: fallback.sfc,
        appName: fallback.appName,
        description: fallback.description,
        attempts: 0,
      };
    }
    throw new Error(result.message);
  }

  // Extract the SFC from the provider response (strip markdown fences if present)
  const sfc = extractSfc(result);
  const appName = deriveAppName(appType);

  return {
    sfc,
    appName,
    description: `Generated from: ${userPrompt}`,
    attempts: 1,
  };
}

function deriveAppName(appType: AppPromptOptions['appType']): string {
  switch (appType) {
    case 'birthday-tracker': return 'Birthday Tracker';
    case 'todo': return 'Todo App';
    default: return 'Generated App';
  }
}

/**
 * Extract a Vue SFC from raw provider output, stripping markdown fences.
 */
function extractSfc(raw: string): string {
  const trimmed = raw.trim();

  // Strip markdown code fences
  const fenceMatch = trimmed.match(/```(?:vue|html|typescript|ts)?\s*\n([\s\S]*?)\n\s*```/i);
  if (fenceMatch?.[1]) return fenceMatch[1].trim();

  // If it starts with <template>, take from there
  const templateIdx = trimmed.indexOf('<template>');
  if (templateIdx !== -1) {
    return trimmed.slice(templateIdx).trim();
  }

  // Otherwise return as-is
  return trimmed;
}
