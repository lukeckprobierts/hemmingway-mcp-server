#!/usr/bin/env node
import { createServer, startStdioServer } from '../src/server.mjs';

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  process.stdout.write(
    [
      'hemmingway-mcp-server — stdio MCP server for Hemmingway Cloud & Writing',
      '',
      'Usage:',
      '  npx -y hemmingway-mcp-server',
      '',
      'Environment variables:',
      '  HEMMINGWAY_API_KEY         API key for cloud.hemmingway.io / hemmingway.io',
      '  HEMMINGWAY_CLOUD_BASE_URL  Override (default: https://cloud.hemmingway.io/v1)',
      '  HEMMINGWAY_BASE_URL        Override (default: https://hemmingway.io/v1)',
      '',
      'Prefer keyless OAuth remote MCP? Connect to: https://hemmingway.io/api/mcp',
      '',
    ].join('\n')
  );
  process.exit(0);
}

const server = createServer();
startStdioServer(server);
