import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { AnthropicProvider } from './AnthropicProvider.js';
import { OpenAIProvider } from './OpenAIProvider.js';

type Reply = [status: number, body: unknown];
type Vendor = (body: any, headers: http.IncomingHttpHeaders) => Reply;

const SCORE = '{"score":7}';
/** Current models think before they answer, and the thinking counts towards the token limit. */
const THINKING_TOKENS = 3000;
const thinking = { type: 'thinking', thinking: '', signature: 'abc' };

/** Refuses what OpenAI's documentation says its current models refuse (read in December 2026). */
const openAI: Vendor = (body) => {
  if (body.model !== 'gpt-6-luna') return [404, { error: { message: `The model ${body.model} does not exist` } }];
  if ('temperature' in body) return [400, { error: { message: "'temperature' is not supported with this model" } }];
  if ('max_tokens' in body) return [400, { error: { message: "'max_tokens' is not supported, use 'max_completion_tokens'" } }];
  const cutOff = body.max_completion_tokens <= THINKING_TOKENS;
  return [200, { choices: [{ finish_reason: cutOff ? 'length' : 'stop', message: { content: cutOff ? '' : SCORE } }] }];
};

/** The same for Anthropic. Claude 4.5 stands for the older models that don't know the newer settings. */
const anthropic: Vendor = (body, headers) => {
  if (body.model === 'claude-haiku-4-5') {
    if ('output_config' in body || 'fallbacks' in body) return [400, { error: { message: 'unknown setting for this model' } }];
    return [200, { stop_reason: 'end_turn', content: [{ type: 'text', text: SCORE }] }];
  }
  if (body.model !== 'claude-opus-5-6') return [404, { error: { message: `model: ${body.model}` } }];
  if ('temperature' in body) return [400, { error: { message: 'temperature is not supported for this model' } }];
  if ('fallbacks' in body && headers['anthropic-beta'] !== 'server-side-fallback-2026-07-01') return [400, { error: { message: 'fallbacks needs its beta header' } }];
  if (body.max_tokens <= THINKING_TOKENS) return [200, { stop_reason: 'max_tokens', content: [thinking] }];
  return [200, { stop_reason: 'end_turn', content: [thinking, { type: 'text', text: SCORE }] }];
};

describe('OpenAI and Anthropic without a model setting', () => {
  let server: http.Server | undefined;
  async function standIn(vendor: Vendor): Promise<{ apiKey: string; baseUrl: string }> {
    server = http.createServer((req, res) => {
      let raw = '';
      req.on('data', (part) => { raw += part; });
      req.on('end', () => {
        const [status, body] = vendor(JSON.parse(raw), req.headers);
        res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
      });
    });
    await new Promise<void>((ready) => server!.listen(0, '127.0.0.1', ready));
    return { apiKey: 'test-key', baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
  }
  afterEach(() => { server?.close(); server = undefined; });

  // Scoring asks for temperature 0, so every call here does too.
  it('gets an answer from a current OpenAI model', async () => {
    const provider = new OpenAIProvider(await standIn(openAI));
    await expect(provider.complete('Rate this answer.', { temperature: 0 })).resolves.toBe(SCORE);
  });

  it('gets an answer from a current Claude model', async () => {
    const provider = new AnthropicProvider(await standIn(anthropic));
    await expect(provider.complete('Rate this answer.', { temperature: 0 })).resolves.toBe(SCORE);
  });

  it('sends an older Claude model no settings it does not know', async () => {
    const provider = new AnthropicProvider({ ...(await standIn(anthropic)), model: 'claude-haiku-4-5' });
    await expect(provider.complete('Rate this answer.', { temperature: 0 })).resolves.toBe(SCORE);
  });

  it('does not score from a reply that a safety filter stopped', async () => {
    const provider = new AnthropicProvider(await standIn(() => [200, { stop_reason: 'refusal', content: [{ type: 'text', text: SCORE }] }]));
    await expect(provider.completeStructured('score_open_response', 'Rate this answer.')).resolves.toBeNull();
  });
});
