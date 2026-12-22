# hemmingway-mcp-server

[![lukeckprobierts/hemmingway-mcp-server MCP server](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server/badges/score.svg)](https://glama.ai/mcp/servers/lukeckprobierts/hemmingway-mcp-server)

Zero-dependency Node.js (`>=18`) stdio [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for **Hemmingway-1.5** (`https://hemmingway.io/v1`) natural human-sounding writing, rewrites, screenplays, and offline AI-cliché scanning.

**[Hemmingway MCP →](https://hemmingway.io/mcp/)** · **[API Platform →](https://hemmingway.io/platform/)** · **[Try App →](https://hemmingway.io/app/)** · **[Hemmingway Studio →](https://hemmingway.io/studio/)** · **[API Docs →](https://hemmingway.io/docs/)**

> **Prefer keyless OAuth without an API key?**
> Hemmingway also hosts an official keyless remote MCP server at **`https://hemmingway.io/api/mcp`** (Streamable HTTP + OAuth). See [Official Keyless Remote MCP](#official-keyless-remote-mcp) below or [hemmingway.io/mcp](https://hemmingway.io/mcp/).

---

## Tools Exposed

| Tool | Endpoint / Mode | Default Model | Description |
| --- | --- | --- | --- |
| `draft_human_prose` | `https://hemmingway.io/v1/chat/completions` | `hemmingway-1.5` | Natural, human-sounding prose, rewrites, and screenplays (`hemmingway-1.5`, `hemmingway-1`, `hemmingway-script`; `262k` ctx, `$0.72 / $0.072 cached / $2.70` per 1M tokens) |
| `scan_ai_cliches` | Local (offline, no key needed) | — | Flags common AI clichés, em-dash overuse, and computes sentence-length burstiness metrics |
| `fast_complete` | Configurable (`HEMMINGWAY_CLOUD_BASE_URL`) | Custom OpenAI-compatible | General completion helper kept for backwards compatibility; point `HEMMINGWAY_CLOUD_BASE_URL` to `https://hemmingway.io/v1` and pass `model: "hemmingway-1.5"` (or use `draft_human_prose`) |

---

## Quick Start (`npx`)

Pay-as-you-go API credit from $5 at https://hemmingway.io/platform/ ($0.72/1M input, $0.072/1M cached, $2.70/1M output), or create subscription-backed API keys on Plus/Pro/Max plans.

```bash
export HEMMINGWAY_API_KEY="your_hemmingway_api_key"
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
        "HEMMINGWAY_API_KEY": "your_hemmingway_api_key"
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
        "HEMMINGWAY_API_KEY": "your_hemmingway_api_key"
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
        "HEMMINGWAY_API_KEY": "your_hemmingway_api_key"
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
        "HEMMINGWAY_API_KEY": "your_hemmingway_api_key"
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
          "HEMMINGWAY_API_KEY": "your_hemmingway_api_key"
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

OpenAI-compatible endpoint: **`https://hemmingway.io/v1`** · Pay-as-you-go API credit from $5 at https://hemmingway.io/platform/ ($0.72/1M input, $0.072/1M cached, $2.70/1M output), or subscription keys backed by Plus/Pro/Max allowances.

| Model ID | Specialty | Context | Max Output | Input / Cached / Output (USD per 1M) |
| --- | --- | --- | --- | --- |
| `hemmingway-1.5` | Undetectable human-sounding writing & rewriting (default) | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |
| `hemmingway-1` | Everyday writing & messages | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |
| `hemmingway-script` | Screenplay (Fountain) | 262,144 | 32,768 | `$0.72` / `$0.072` / `$2.70` |

---

## Hemmingway Ecosystem

- [Hemmingway MCP](https://hemmingway.io/mcp/) — Keyless OAuth Streamable HTTP remote server (`https://hemmingway.io/api/mcp`)
- [Hemmingway API Platform](https://hemmingway.io/platform/) — Create API keys for `https://hemmingway.io/v1` (pay-as-you-go credit from $5 or Plus/Pro/Max subscription keys)
- [Hemmingway App](https://hemmingway.io/app/) — Try `Hemmingway-1.5` on web, Mac, Windows, and Android
- [Hemmingway Studio](https://hemmingway.io/studio/) — Long-form drafting workspace powered by `Hemmingway-1.5`
- [API Docs](https://hemmingway.io/docs/) — Streaming, thinking levels, and endpoints
- [Hemmingway-1.5 on Hugging Face](https://huggingface.co/HemmingwayAI/Hemmingway-1.5) — Open 27B weights and AI detector benchmarks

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
