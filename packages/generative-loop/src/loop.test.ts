import { describe, it, expect } from 'vitest';
import { App, VERSION } from '@valoric/kernel';
import {
  ProviderKind,
  stepLoop,
  initLoopState,
  extractJsonBytes,
  callProvider,
  runGenerativeLoop,
} from './index.js';

const VALID_APP_JSON = JSON.stringify({
  version: VERSION,
  children: [
    { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['hero'] },
    { id: 'hero', kind: 'section', fields: { tag: 'section' }, children: ['h1'] },
    { id: 'h1', kind: 'text', fields: { tag: 'h1', text: 'Hello World' }, children: [] },
  ],
});

const INVALID_APP_JSON = JSON.stringify({
  version: VERSION,
  children: [
    { id: 'root', kind: 'root', fields: { tag: 'div' }, children: ['missing-child'] },
  ],
});

describe('generative-loop', () => {
  it('extracts clean JSON from raw markdown fences or mixed output', () => {
    const raw = `Here is the component:\n\`\`\`json\n${VALID_APP_JSON}\n\`\`\`\nHope this helps!`;
    const extracted = extractJsonBytes(raw);
    expect(JSON.parse(extracted)).toEqual(JSON.parse(VALID_APP_JSON));
  });

  it('steps through loop correctly on valid proposal', () => {
    const s0 = initLoopState(2);
    const { nextState, app } = stepLoop(s0, VALID_APP_JSON);
    expect(nextState.attempts).toBe(1);
    expect(nextState.done).toBe(true);
    expect(nextState.success).toBe(true);
    expect(app).toBeDefined();
    expect(app?.children.length).toBe(3);
  });

  it('accumulates refusal trail on invalid proposal and respects maxAttempts', () => {
    const s0 = initLoopState(2);
    const step1 = stepLoop(s0, INVALID_APP_JSON);
    expect(step1.nextState.attempts).toBe(1);
    expect(step1.nextState.done).toBe(false);
    expect(step1.nextState.refusals.length).toBe(1);

    const step2 = stepLoop(step1.nextState, INVALID_APP_JSON);
    expect(step2.nextState.attempts).toBe(2);
    expect(step2.nextState.done).toBe(true);
    expect(step2.nextState.success).toBe(false);
  });

  it('stops early on duplicate invalid proposal without wasting attempts', () => {
    const s0 = initLoopState(3);
    const step1 = stepLoop(s0, INVALID_APP_JSON);
    const step2 = stepLoop(step1.nextState, INVALID_APP_JSON);
    expect(step2.nextState.done).toBe(true);
  });

  it('handles provider call with mock fetch against Cerebras endpoint format', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: VALID_APP_JSON,
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );

    const res = await callProvider(
      'A hero section',
      {
        kind: ProviderKind.cerebras,
        apiKey: 'csk-testkey123',
      },
      mockFetch as any,
    );

    expect(typeof res).toBe('string');
    expect(JSON.parse(res as string)).toEqual(JSON.parse(VALID_APP_JSON));
  });

  it('never leaks API keys into error messages or refusals', async () => {
    const SECRET_KEY = 'csk-super-secret-key-12345';
    const mockFetch = async () => {
      throw new Error(`Failed to connect to Cerebras with key ${SECRET_KEY}`);
    };

    const res = await callProvider(
      'A hero section',
      {
        kind: ProviderKind.cerebras,
        apiKey: SECRET_KEY,
      },
      mockFetch as any,
    );

    expect(typeof res).toBe('object');
    if (typeof res === 'object') {
      expect(res.message).not.toContain(SECRET_KEY);
      expect(res.message).toContain('[REDACTED_KEY]');
    }
  });

  it('runs full generative loop successfully', async () => {
    const mockFetch = async () =>
      new Response(
        JSON.stringify({
          choices: [{ message: { content: VALID_APP_JSON } }],
        }),
        { status: 200 },
      );

    const result = await runGenerativeLoop(
      'A hero section',
      { kind: ProviderKind.cerebras, apiKey: 'csk-test' },
      mockFetch as any,
    );

    expect(result.app).toBeDefined();
    expect(result.sfc).toBeDefined();
    expect(result.sfc).toContain('<template>');
    expect(result.sfc).toContain('h1Text');
    expect(result.app?.children.find((c) => c.id === 'h1')?.fields.text).toBe('Hello World');
  });
});
