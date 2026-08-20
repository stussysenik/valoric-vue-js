import { Refusal } from '@valoric/kernel';
import { ProviderConfig, ProviderKind, FetchFn } from './types.js';
import { SYSTEM_PROMPT } from './prompt.js';

const DEFAULT_ENDPOINTS: Record<ProviderKind, string> = {
  cerebras: 'https://api.cerebras.ai/v1/chat/completions',
  openai: 'https://api.openai.com/v1/chat/completions',
  anthropic: 'https://api.anthropic.com/v1/messages',
  byok: 'https://api.cerebras.ai/v1/chat/completions',
  managed: 'https://api.cerebras.ai/v1/chat/completions',
};

const DEFAULT_MODELS: Record<ProviderKind, string> = {
  cerebras: 'llama-3.3-70b',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-sonnet-20241022',
  byok: 'llama-3.3-70b',
  managed: 'llama-3.3-70b',
};

function sanitizeError(msg: string, apiKey?: string): string {
  if (!apiKey) return msg;
  return msg.split(apiKey).join('[REDACTED_KEY]');
}

export function extractJsonBytes(raw: string): string {
  const trimmed = raw.trim();
  const jsonMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (jsonMatch && jsonMatch[1]) {
    return jsonMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function callProvider(
  prompt: string,
  config: ProviderConfig,
  customFetch?: FetchFn,
): Promise<string | Refusal> {
  const fetchFn = customFetch ?? (globalThis.fetch as FetchFn);
  const endpoint = config.endpoint ?? DEFAULT_ENDPOINTS[config.kind];
  const model = config.modelId ?? DEFAULT_MODELS[config.kind];
  const timeoutMs = config.timeoutMs ?? 15000;

  if (!config.apiKey && config.kind !== 'managed') {
    return { rule: 'provider-quota', path: '/auth', message: 'API key is required' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    let response: Response;
    if (config.kind === 'anthropic') {
      response = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey ?? '',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: config.maxTokens ?? 2048,
        }),
        signal: controller.signal,
      });
    } else {
      // OpenAI / Cerebras / BYOK / Managed (OpenAI compatible)
      response = await fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey ?? ''}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
          max_tokens: config.maxTokens ?? 2048,
        }),
        signal: controller.signal,
      });
    }

    clearTimeout(timer);

    if (!response.ok) {
      if (response.status === 401 || response.status === 403 || response.status === 429) {
        return {
          rule: 'provider-quota',
          path: '/quota',
          message: `Provider quota or auth error: HTTP ${response.status}`,
        };
      }
      return {
        rule: 'provider-network',
        path: '/network',
        message: `Provider returned HTTP ${response.status}`,
      };
    }

    const data = await response.json();
    let text = '';
    if (config.kind === 'anthropic') {
      text = data?.content?.[0]?.text ?? '';
    } else {
      text = data?.choices?.[0]?.message?.content ?? '';
    }

    if (!text) {
      return {
        rule: 'provider-malformed',
        path: '/response',
        message: 'Empty or malformed provider response',
      };
    }

    return config.raw ? text : extractJsonBytes(text);
  } catch (err: unknown) {
    clearTimeout(timer);
    const errorObj = err as Error;
    if (errorObj?.name === 'AbortError') {
      return { rule: 'provider-timeout', path: '/timeout', message: 'Provider request timed out' };
    }
    const rawMsg = errorObj?.message || 'Network error';
    return {
      rule: 'provider-network',
      path: '/network',
      message: sanitizeError(rawMsg, config.apiKey),
    };
  }
}
