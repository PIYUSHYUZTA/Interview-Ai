import type { LLMProvider, ProviderOptions, StructuredTask } from '../LLMProvider.js';
import type { AIProvider, AIProviderOptions } from '../AIProvider.js';
import { postJson } from './http.js';
import { JSON_INSTRUCTION, parseJsonData } from '../../ai/json.js';

export interface AnthropicConfig {
  readonly apiKey: string;
  readonly baseUrl?: string;
  readonly model?: string;
}

/** Used when ANTHROPIC_MODEL is not set. */
const DEFAULT_MODEL = 'claude-opus-5-6';

/**
 * Sent with the default model only, because older ones reject them. Low effort keeps the wait for a
 * score short. If a safety filter stops the model, the API lets another Claude model answer instead.
 */
const DEFAULT_MODEL_SETTINGS = { output_config: { effort: 'low' }, fallbacks: 'default' };
const DEFAULT_MODEL_HEADERS = { 'anthropic-beta': 'server-side-fallback-2026-07-01' };

/**
 * Anthropic Messages API provider (fetch only, no SDK).
 * Implements both the Section 20 unified AIProvider interface and legacy LLMProvider.
 */
export class AnthropicProvider implements LLMProvider, AIProvider {
  readonly name = 'anthropic';
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(private readonly config: AnthropicConfig) {
    this.baseUrl = config.baseUrl ?? 'https://api.anthropic.com/v1';
    this.model = config.model ?? DEFAULT_MODEL;
  }

  async complete(prompt: string, options?: ProviderOptions): Promise<string> {
    const model = options?.model ?? this.model;
    const data = (await postJson(
      `${this.baseUrl}/messages`,
      {
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01',
        ...(model === DEFAULT_MODEL ? DEFAULT_MODEL_HEADERS : {}),
      },
      {
        model,
        // No temperature: current models reject it. They think first, and that counts towards this limit.
        max_tokens: options?.maxTokens ?? 16000,
        ...(model === DEFAULT_MODEL ? DEFAULT_MODEL_SETTINGS : {}),
        messages: [{ role: 'user', content: prompt }],
      },
    )) as { stop_reason?: string; content?: { type?: string; text?: string }[] };

    if (data.stop_reason === 'refusal') throw new Error('Anthropic declined to answer');
    // The first block can be the model's thinking, so look for the text.
    const text = data.content?.filter((block) => block.type === 'text').map((block) => block.text).join('');
    if (!text) throw new Error('Anthropic response has no text');
    return text;
  }

  async completeStructured<T>(task: StructuredTask, prompt: string, options?: ProviderOptions): Promise<T | null> {
    try {
      const text = await this.complete(`${JSON_INSTRUCTION}\n\nTask: ${task}\n\n${prompt}`, {
        ...options,
        temperature: 0,
      });
      return parseJsonData(text) as T | null;
    } catch {
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // Section 20 Unified AIProvider Implementation
  // ---------------------------------------------------------------------------

  async generate(prompt: string, options?: AIProviderOptions): Promise<string> {
    const formatted = options?.json ? `${JSON_INSTRUCTION}\n\nTask: generate_question\n\n${prompt}` : prompt;
    return this.complete(formatted, options);
  }

  async evaluate(prompt: string, options?: AIProviderOptions): Promise<string> {
    const formatted = options?.json ? `${JSON_INSTRUCTION}\n\nTask: evaluate_answer\n\n${prompt}` : prompt;
    return this.complete(formatted, options);
  }

  async extract(prompt: string, options?: AIProviderOptions): Promise<string> {
    const formatted = options?.json ? `${JSON_INSTRUCTION}\n\nTask: extract_resume_claims\n\n${prompt}` : prompt;
    return this.complete(formatted, options);
  }
}