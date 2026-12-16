# hemmingway-mcp-server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-lukeckprobierts-hemmingway-mcp-server-3f43f5b0/badge.svg)](https://www.tensorblock.co/mcp/servers/github-lukeckprobierts-hemmingway-mcp-server-3f43f5b0)

[![lukeckprobierts/hemmingway-mcp-server MCP server](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server)

Zero-dependency Node.js (`>=18`) stdio [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **Hemmingway Cloud** (`qwen4-35b` at 1,500 tok/s), **Hemmingway Writing** (`hemmingway-1.5`), and offline AI-cliché scanning.

> **Prefer keyless OAuth without an API key?**
> Hemmingway also hosts an official keyless remote MCP server at **`https://hemmingway.io/api/mcp`** (Streamable HTTP + OAuth). See [Remote Keyless MCP](#official-keyless-remote-mcp) below or [hemmingway.io/mcp](https://hemmingway.io/mcp/).

---

## Tools Exposed

| Tool | Endpoint / Mode | Default Model | Description |
| --- | --- | --- | --- |
| `fast_complete` | `https://cloud.hemmingway.io/v1/chat/completions` | `qwen4-35b` | Ultra-fast general coding, reasoning, and Q&A (`1,500 tok/s`, `1M` ctx, `$0.30 / $0.06 cached / $1.00` per 1M tokens) |
| `draft_human_prose` | `https://hemmingway.io/v1/chat/completions` | `hemmingway-1.5` | Natural, human-sounding prose, rewrites, and screenplays (`hemmingway-1.5`, `hemmingway-1`, `hemmingway-script`; `256k` ctx, `$0.72 / $0.072 cached / $2.70` per 1M tokens) |
| `scan_ai_cliches` | Local (offline, no key needed) | — | Flags common AI clichés, em-dash overuse, and computes sentence-length burstiness metrics |

---

## Quick Start (`npx`)

```bash
export HEMMINGWAY_API_KEY="hwc_live_..."
npx -y hemmingway-mcp-server
```

---

## Client Setup (Local Stdio via `npx`)

### Claude Desktop

Add to `claude_desktop_config.json`:
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "hemmingway": {
      "command": "npx",
      "args": ["-y", "hemmingway-mcp-server"],
      "env": {
        "HEMMINGWAY_API_KEY": "hwc_live_your_key_here"
      }
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "hemmingway": {
      "command": "npx",
      "args": ["-y", "hemmingway-mcp-server"],
      "env": {
        "HEMMINGWAY_API_KEY": "hwc_live_your_key_here"
      }
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "hemmingway": {
      "command": "npx",
      "args": ["-y", "hemmingway-mcp-server"],
      "env": {
        "HEMMINGWAY_API_KEY": "hwc_live_your_key_here"
      }
    }
  }
}
```

### Cline (VS Code)

Open Cline → **MCP Servers** → **Configure MCP Servers** (`cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "hemmingway": {
      "command": "npx",
      "args": ["-y", "hemmingway-mcp-server"],
      "env": {
        "HEMMINGWAY_API_KEY": "hwc_live_your_key_here"
      }
    }
  }
}
```

### Zed

Add to Zed's `settings.json`:

```json
{
  "context_servers": {
    "hemmingway": {
      "command": {
        "path": "npx",
        "args": ["-y", "hemmingway-mcp-server"],
        "env": {
          "HEMMINGWAY_API_KEY": "hwc_live_your_key_here"
        }
      }
    }
  }
}
```

---

## Official Keyless Remote MCP

If your client supports **Streamable HTTP + OAuth**, you don't need an API key or local Node process—connect directly to Hemmingway's hosted MCP server:

- **URL**: `https://hemmingway.io/api/mcp`
- **Docs**: [https://hemmingway.io/mcp/](https://hemmingway.io/mcp/)

### Codex CLI

```bash
codex mcp add hemmingway --url https://hemmingway.io/api/mcp
```

### Claude Custom Connectors / OAuth MCP Clients

Add a remote MCP server with URL `https://hemmingway.io/api/mcp` and sign in with your Hemmingway account via OAuth.

---

## Models & Pricing Reference

| Model ID | Speed / Specialty | Context | Max Output | Input / Cached / Output (USD per 1M) |
| --- | --- | --- | --- | --- |
| `qwen4-35b` | 1,500 tok/s · General & code | 1,048,576 | 65,536 | `$0.30` / `$0.06` / `$1.00` |
| `hemmingway-1.5` | Specialist writing | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |
| `hemmingway-1` | Everyday writing | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |
| `hemmingway-script` | Screenplay (Fountain) | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |

---

## Interactive Tools

- [MCP Config Generator](https://cloud.hemmingway.io/tools/mcp-config-generator/) — Generate valid MCP client configurations (Remote OAuth & local `npx` stdio)
- [BYOK Config Generator](https://cloud.hemmingway.io/tools/byok-config-generator/) — Generate ready-to-paste `https://cloud.hemmingway.io/v1` configs for editors, agents, and SDKs
- [Prompt Caching Savings Calculator](https://cloud.hemmingway.io/tools/prompt-caching-calculator/) — Estimate multi-turn coding-agent caching savings (`$0.06/1M` cached on `qwen4-35b`)
- [LLM Throughput & Latency Calculator](https://cloud.hemmingway.io/tools/llm-throughput-calculator/) — Compare wall-clock decode latency at 1,500 tok/s (`qwen4-35b`) vs standard 75 tok/s endpoints

---

## Development & Tests

```bash
npm test
npm pack --dry-run
```

## License

MIT — see [LICENSE](./LICENSE).

## Try it on Glama

[![lukeckprobierts/hemmingway-mcp-server MCP server](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server)

Inspect all exposed MCP tools, view the live quality score, and test the server online using [MCP Inspector on Glama](https://glama.ai/mcp/inspector): **[glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server)**.

## Cloud Inference Guides & Tools

- [RAG vs Fine-Tuning vs 1M Prefix Caching](https://cloud.hemmingway.io/blog/rag-vs-fine-tuning/) — Build cost & `$0.06/1M` cache read math
- [Claude Code Pricing vs 1,500 tok/s BYOK](https://cloud.hemmingway.io/blog/claude-code-pricing/) — Starter (`$7.50/mo`) & Pro (`$24/mo`) token math
- [GLM-5 vs Qwen4 35B for Coding Agents](https://cloud.hemmingway.io/compare/glm-5-2-vs-qwen4-35b/) — 1,500 tok/s always-warm FP8 & 1M context comparison
- [OpenClaw & Coding Agent Alternatives](https://cloud.hemmingway.io/compare/openclaw-alternatives/) — Hermes, NanoClaw, OpenCode & Cline benchmarks
- [BYOK Config Generator](https://cloud.hemmingway.io/tools/byok-config-generator/) · [MCP Config Generator](https://cloud.hemmingway.io/tools/mcp-config-generator/)
