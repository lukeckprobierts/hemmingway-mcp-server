import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createServer, scanAiCliches } from '../src/server.mjs';

function startMockApi() {
  const requests = [];
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      const json = JSON.parse(body || '{}');
      requests.push({ url: req.url, headers: req.headers, body: json });

      if (req.headers.authorization !== 'Bearer hwc_live_test') {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'Invalid API key' } }));
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: 'chatcmpl-mock',
          model: json.model,
          choices: [
            {
              index: 0,
              message: { role: 'assistant', content: `mock-reply:${json.model}:${json.messages.at(-1).content}` },
              finish_reason: 'stop',
            },
          ],
          usage: { prompt_tokens: 10, completion_tokens: 8, total_tokens: 18 },
        })
      );
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}/v1`,
        requests,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

test('initialize, notifications/initialized, and tools/list follow MCP JSON-RPC 2.0', async () => {
  const server = createServer({ apiKey: 'hwc_live_test' });

  const init = await server.handleMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  assert.equal(init.id, 1);
  assert.equal(init.result.serverInfo.name, 'hemmingway-mcp-server');
  assert.ok(init.result.capabilities.tools);

  const notif = await server.handleMessage({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(notif, null);

  const list = await server.handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  const names = list.result.tools.map((t) => t.name);
  assert.deepEqual(names, ['fast_complete', 'draft_human_prose', 'scan_ai_cliches']);
});

test('fast_complete calls Hemmingway Cloud endpoint with default qwen4-35b', async () => {
  const mock = await startMockApi();
  try {
    const server = createServer({
      cloudBaseUrl: mock.baseUrl,
      writingBaseUrl: mock.baseUrl,
      apiKey: 'hwc_live_test',
    });

    const res = await server.handleMessage({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: { name: 'fast_complete', arguments: { prompt: 'hello world' } },
    });

    assert.equal(res.result.isError, undefined);
    assert.equal(res.result.content[0].text, 'mock-reply:qwen4-35b:hello world');
    assert.equal(mock.requests[0].url, '/v1/chat/completions');
    assert.equal(mock.requests[0].body.model, 'qwen4-35b');
  } finally {
    await mock.close();
  }
});

test('draft_human_prose calls Hemmingway Writing endpoint with default hemmingway-1.5', async () => {
  const mock = await startMockApi();
  try {
    const server = createServer({
      cloudBaseUrl: mock.baseUrl,
      writingBaseUrl: mock.baseUrl,
      apiKey: 'hwc_live_test',
    });

    const res = await server.handleMessage({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: {
        name: 'draft_human_prose',
        arguments: { prompt: 'Rewrite this cleanly.', system: 'Be concise.' },
      },
    });

    assert.equal(res.result.content[0].text, 'mock-reply:hemmingway-1.5:Rewrite this cleanly.');
    assert.equal(mock.requests[0].body.messages[0].role, 'system');
    assert.equal(mock.requests[0].body.model, 'hemmingway-1.5');
  } finally {
    await mock.close();
  }
});

test('missing API key returns MCP tool isError explaining remote keyless OAuth MCP', async () => {
  const server = createServer({ apiKey: '' });
  const res = await server.handleMessage({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: { name: 'fast_complete', arguments: { prompt: 'test' } },
  });

  assert.equal(res.result.isError, true);
  assert.match(res.result.content[0].text, /HEMMINGWAY_API_KEY/);
  assert.match(res.result.content[0].text, /https:\/\/hemmingway\.io\/api\/mcp/);
});

test('scan_ai_cliches detects cliches and computes sentence burstiness offline', async () => {
  const sample =
    'In today\'s fast-paced world, we must delve into a rich tapestry of ideas. Moreover, it is worth noting this pivotal testament. Short punch.';
  const report = scanAiCliches(sample);
  assert.ok(report.clicheMatchCount >= 5);
  assert.equal(report.sentenceCount, 3);
  assert.ok(report.burstiness.meanSentenceWords > 0);
  assert.ok(report.burstiness.coefficientOfVariation > 0);

  const server = createServer({ apiKey: '' });
  const res = await server.handleMessage({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: { name: 'scan_ai_cliches', arguments: { text: sample } },
  });
  const parsed = JSON.parse(res.result.content[0].text);
  assert.equal(parsed.sentenceCount, 3);
});

test('stdio binary speaks newline-delimited JSON-RPC 2.0 end-to-end', async () => {
  const mock = await startMockApi();
  try {
    const child = spawn(process.execPath, ['./bin/hemmingway-mcp.mjs'], {
      cwd: new URL('..', import.meta.url).pathname,
      env: {
        ...process.env,
        HEMMINGWAY_API_KEY: 'hwc_live_test',
        HEMMINGWAY_CLOUD_BASE_URL: mock.baseUrl,
        HEMMINGWAY_BASE_URL: mock.baseUrl,
      },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const lines = [];
    let buffer = '';
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const parts = buffer.split('\n');
      buffer = parts.pop() ?? '';
      for (const p of parts) {
        if (p.trim()) lines.push(JSON.parse(p));
      }
    });

    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    child.stdin.write(
      JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: { name: 'fast_complete', arguments: { prompt: 'stdio-ok' } },
      }) + '\n'
    );
    child.stdin.end();

    await new Promise((resolve, reject) => {
      child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`exit ${code}`))));
    });

    assert.equal(lines.length, 2);
    assert.equal(lines[0].id, 1);
    assert.equal(lines[1].id, 2);
    assert.equal(lines[1].result.content[0].text, 'mock-reply:qwen4-35b:stdio-ok');
  } finally {
    await mock.close();
  }
});
