import { createInterface } from 'node:readline';

export const DEFAULT_CLOUD_BASE_URL = 'https://cloud.hemmingway.io/v1';
export const DEFAULT_WRITING_BASE_URL = 'https://hemmingway.io/v1';
export const REMOTE_MCP_URL = 'https://hemmingway.io/api/mcp';
export const DEFAULT_FAST_MODEL = 'qwen4-35b';
export const DEFAULT_WRITING_MODEL = 'hemmingway-1.5';
export const PROTOCOL_VERSION = '2024-11-05';

const AI_CLICHE_PATTERNS = [
  { phrase: 'delve', pattern: /\bdelve(?:s|d|ing)?\b/gi, category: 'overused-verb' },
  { phrase: 'tapestry', pattern: /\btapestry\b/gi, category: 'overused-noun' },
  { phrase: 'testament', pattern: /\btestament\b/gi, category: 'overused-noun' },
  { phrase: 'pivotal', pattern: /\bpivotal\b/gi, category: 'overused-adjective' },
  { phrase: 'myriad', pattern: /\bmyriad\b/gi, category: 'overused-noun' },
  { phrase: 'plethora', pattern: /\bplethora\b/gi, category: 'overused-noun' },
  { phrase: 'seamless', pattern: /\bseamless(?:ly)?\b/gi, category: 'overused-adjective' },
  { phrase: 'embark on a journey', pattern: /\bembark(?:ing|ed)?\s+on\s+a\s+journey\b/gi, category: 'stock-phrase' },
  { phrase: 'double-edged sword', pattern: /\bdouble[- ]edged\s+sword\b/gi, category: 'stock-phrase' },
  { phrase: 'in conclusion', pattern: /\bin\s+conclusion\b/gi, category: 'formulaic-transition' },
  { phrase: 'moreover', pattern: /\bmoreover\b/gi, category: 'formulaic-transition' },
  { phrase: 'furthermore', pattern: /\bfurthermore\b/gi, category: 'formulaic-transition' },
  { phrase: 'it is worth noting', pattern: /\bit(?:'s|\s+is)\s+worth\s+noting\b/gi, category: 'hedging-filler' },
  { phrase: "in today's fast-paced world", pattern: /\bin\s+today['’]s\s+fast[- ]paced\s+world\b/gi, category: 'stock-phrase' },
  { phrase: 'navigate the complexities', pattern: /\bnavigat(?:e|ing)\s+the\s+complexit(?:y|ies)\b/gi, category: 'stock-phrase' },
  { phrase: 'underscore the importance', pattern: /\bunderscor(?:e|es|ing)\s+the\s+importance\b/gi, category: 'stock-phrase' },
  { phrase: 'beacon of', pattern: /\bbeacon\s+of\b/gi, category: 'stock-phrase' },
  { phrase: 'game-changer', pattern: /\bgame[- ]changer\b/gi, category: 'buzzword' },
  { phrase: 'ever-evolving', pattern: /\bever[- ]evolving\b/gi, category: 'buzzword' },
  { phrase: 'leverage', pattern: /\bleverag(?:e|es|ed|ing)\b/gi, category: 'buzzword' },
];

export const TOOLS = [
  {
    name: 'fast_complete',
    description:
      'Run ultra-fast chat completion via Hemmingway Cloud (https://cloud.hemmingway.io/v1, default model qwen4-35b at 1,500 tok/s, 1M context). Requires HEMMINGWAY_API_KEY.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'User prompt to complete.' },
        system: { type: 'string', description: 'Optional system instruction.' },
        model: {
          type: 'string',
          description: 'Model ID (default: qwen4-35b).',
          default: DEFAULT_FAST_MODEL,
        },
        max_tokens: { type: 'integer', minimum: 1, description: 'Optional max output tokens.' },
        temperature: { type: 'number', minimum: 0, maximum: 2, description: 'Sampling temperature (default: 0.3).' },
      },
      required: ['prompt'],
      additionalProperties: false,
    },
  },
  {
    name: 'draft_human_prose',
    description:
      'Draft or rewrite natural, human-sounding prose via Hemmingway Writing API (https://hemmingway.io/v1, default model hemmingway-1.5; also supports hemmingway-1 and hemmingway-script). Requires HEMMINGWAY_API_KEY (or use the keyless OAuth remote MCP at https://hemmingway.io/api/mcp).',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Writing brief or passage + rewrite instructions.' },
        system: { type: 'string', description: 'Optional style or voice system prompt.' },
        model: {
          type: 'string',
          enum: ['hemmingway-1.5', 'hemmingway-1', 'hemmingway-script'],
          description: 'Hemmingway writing model (default: hemmingway-1.5).',
          default: DEFAULT_WRITING_MODEL,
        },
        max_tokens: { type: 'integer', minimum: 1, description: 'Optional max output tokens.' },
        temperature: { type: 'number', minimum: 0, maximum: 2, description: 'Sampling temperature (default: 0.7).' },
      },
      required: ['prompt'],
      additionalProperties: false,
    },
  },
  {
    name: 'scan_ai_cliches',
    description:
      'Offline local analyzer that flags common AI writing cliches, em-dash overuse, and computes sentence-length burstiness metrics without network calls or an API key.',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Prose text to analyze locally.' },
      },
      required: ['text'],
      additionalProperties: false,
    },
  },
];

/**
 * Analyze prose locally for AI cliche patterns and sentence-length burstiness.
 */
export function scanAiCliches(text) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('scan_ai_cliches requires a non-empty "text" string.');
  }

  const flags = [];
  let totalMatches = 0;
  for (const item of AI_CLICHE_PATTERNS) {
    const matches = text.match(item.pattern);
    if (matches && matches.length > 0) {
      totalMatches += matches.length;
      flags.push({
        phrase: item.phrase,
        category: item.category,
        count: matches.length,
        matches: [...new Set(matches.map((m) => m.toLowerCase()))],
      });
    }
  }

  const emDashCount = (text.match(/—|--/g) || []).length;
  const words = text.trim().split(/\s+/).filter(Boolean);
  const rawSentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const sentenceLengths = rawSentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const count = sentenceLengths.length;
  const mean = count ? sentenceLengths.reduce((a, b) => a + b, 0) / count : 0;
  const variance =
    count > 1
      ? sentenceLengths.reduce((acc, n) => acc + (n - mean) ** 2, 0) / count
      : 0;
  const stdDev = Math.sqrt(variance);
  const burstiness = mean > 0 ? stdDev / mean : 0;

  if (words.length >= 40 && emDashCount / (words.length / 100) > 2.5) {
    flags.push({
      phrase: 'em-dash-density',
      category: 'punctuation-tell',
      count: emDashCount,
      matches: ['—'],
    });
  }

  const round2 = (n) => Math.round(n * 100) / 100;
  const burstinessLabel =
    count < 3
      ? 'insufficient-sentences'
      : burstiness >= 0.45
        ? 'high-human-variation'
        : burstiness >= 0.25
          ? 'moderate-variation'
          : 'low-uniform-cadence';

  return {
    wordCount: words.length,
    sentenceCount: count,
    emDashCount,
    clicheMatchCount: totalMatches,
    flags,
    burstiness: {
      meanSentenceWords: round2(mean),
      stdDevSentenceWords: round2(stdDev),
      minSentenceWords: count ? Math.min(...sentenceLengths) : 0,
      maxSentenceWords: count ? Math.max(...sentenceLengths) : 0,
      coefficientOfVariation: round2(burstiness),
      assessment: burstinessLabel,
    },
  };
}

async function callChatCompletions({
  baseUrl,
  apiKey,
  model,
  prompt,
  system,
  maxTokens,
  temperature,
  fetchImpl,
}) {
  if (!apiKey) {
    throw new Error(
      `HEMMINGWAY_API_KEY is not set. Set it in your MCP server env, or use Hemmingway's keyless OAuth remote MCP server at ${REMOTE_MCP_URL}.`
    );
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    throw new Error('A non-empty "prompt" string is required.');
  }

  const messages = [];
  if (typeof system === 'string' && system.trim()) {
    messages.push({ role: 'system', content: system.trim() });
  }
  messages.push({ role: 'user', content: prompt });

  const body = { model, messages };
  if (Number.isInteger(maxTokens) && maxTokens > 0) body.max_tokens = maxTokens;
  if (typeof temperature === 'number' && Number.isFinite(temperature)) body.temperature = temperature;

  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const res = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  const rawText = await res.text();
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    // non-JSON response handled below
  }

  if (!res.ok) {
    const errMsg = parsed?.error?.message || rawText || `HTTP ${res.status}`;
    throw new Error(`Hemmingway API error (${res.status}): ${errMsg}`);
  }

  const content = parsed?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') {
    throw new Error('Unexpected response format from Hemmingway API: missing choices[0].message.content.');
  }

  return {
    model: parsed.model || model,
    content,
    usage: parsed.usage || null,
  };
}

/**
 * Create an in-process MCP JSON-RPC 2.0 request handler.
 */
export function createServer({
  cloudBaseUrl = process.env.HEMMINGWAY_CLOUD_BASE_URL || DEFAULT_CLOUD_BASE_URL,
  writingBaseUrl = process.env.HEMMINGWAY_BASE_URL || DEFAULT_WRITING_BASE_URL,
  apiKey = process.env.HEMMINGWAY_API_KEY || '',
  fetchImpl = globalThis.fetch,
} = {}) {
  async function executeTool(name, args = {}) {
    if (name === 'fast_complete') {
      const result = await callChatCompletions({
        baseUrl: cloudBaseUrl,
        apiKey,
        model: args.model || DEFAULT_FAST_MODEL,
        prompt: args.prompt,
        system: args.system,
        maxTokens: args.max_tokens,
        temperature: args.temperature ?? 0.3,
        fetchImpl,
      });
      return {
        content: [{ type: 'text', text: result.content }],
        _meta: { model: result.model, usage: result.usage, endpoint: cloudBaseUrl },
      };
    }

    if (name === 'draft_human_prose') {
      const result = await callChatCompletions({
        baseUrl: writingBaseUrl,
        apiKey,
        model: args.model || DEFAULT_WRITING_MODEL,
        prompt: args.prompt,
        system: args.system,
        maxTokens: args.max_tokens,
        temperature: args.temperature ?? 0.7,
        fetchImpl,
      });
      return {
        content: [{ type: 'text', text: result.content }],
        _meta: { model: result.model, usage: result.usage, endpoint: writingBaseUrl },
      };
    }

    if (name === 'scan_ai_cliches') {
      const report = scanAiCliches(args.text);
      return {
        content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
      };
    }

    const err = new Error(`Unknown tool: ${name}`);
    err.code = -32602;
    throw err;
  }

  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
      return {
        jsonrpc: '2.0',
        id: msg?.id ?? null,
        error: { code: -32600, message: 'Invalid JSON-RPC 2.0 Request' },
      };
    }

    const hasId = Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined;

    if (msg.method === 'notifications/initialized' || msg.method === 'notifications/cancelled') {
      return null;
    }

    if (!hasId) {
      return null;
    }

    try {
      if (msg.method === 'initialize') {
        return {
          jsonrpc: '2.0',
          id: msg.id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: { tools: {} },
            serverInfo: {
              name: 'hemmingway-mcp-server',
              version: '1.0.0',
            },
          },
        };
      }

      if (msg.method === 'ping') {
        return { jsonrpc: '2.0', id: msg.id, result: {} };
      }

      if (msg.method === 'tools/list') {
        return {
          jsonrpc: '2.0',
          id: msg.id,
          result: { tools: TOOLS },
        };
      }

      if (msg.method === 'tools/call') {
        const params = msg.params || {};
        if (typeof params.name !== 'string' || !params.name) {
          return {
            jsonrpc: '2.0',
            id: msg.id,
            error: { code: -32602, message: 'Missing required parameter: name' },
          };
        }
        try {
          const result = await executeTool(params.name, params.arguments || {});
          return { jsonrpc: '2.0', id: msg.id, result };
        } catch (toolErr) {
          if (toolErr?.code === -32602) {
            return {
              jsonrpc: '2.0',
              id: msg.id,
              error: { code: -32602, message: toolErr.message },
            };
          }
          return {
            jsonrpc: '2.0',
            id: msg.id,
            result: {
              isError: true,
              content: [{ type: 'text', text: toolErr.message || String(toolErr) }],
            },
          };
        }
      }

      return {
        jsonrpc: '2.0',
        id: msg.id,
        error: { code: -32601, message: `Method not found: ${msg.method}` },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id: msg.id,
        error: { code: -32603, message: err?.message || 'Internal error' },
      };
    }
  }

  return { handleMessage };
}

/**
 * Attach newline-delimited JSON-RPC 2.0 stdio transport to a server instance.
 */
export function startStdioServer(server, input = process.stdin, output = process.stdout) {
  const rl = createInterface({ input, crlfDelay: Infinity });
  let queue = Promise.resolve();

  const writeResponse = (res) => {
    if (res !== null && res !== undefined) {
      output.write(`${JSON.stringify(res)}\n`);
    }
  };

  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue.then(async () => {
      let msg;
      try {
        msg = JSON.parse(trimmed);
      } catch {
        writeResponse({
          jsonrpc: '2.0',
          id: null,
          error: { code: -32700, message: 'Parse error' },
        });
        return;
      }
      const res = await server.handleMessage(msg);
      writeResponse(res);
    });
  });

  return rl;
}
