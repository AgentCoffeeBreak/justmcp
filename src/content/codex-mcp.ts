/**
 * Codex CLI MCP setup quoted from https://learn.chatgpt.com/docs/extend/mcp
 * on 2026-12-17. The JustMCP URL below is this directory's own endpoint,
 * written with the same url field the docs use for a Streamable HTTP server.
 */

export const CODEX_DOCS = "https://learn.chatgpt.com/docs/extend/mcp";

export const CODEX_STDIO_ADD = "codex mcp add <server-name> -- <stdio server-command>";
export const CODEX_STDIO_EXAMPLE = "codex mcp add context7 -- npx -y @upstash/context7-mcp";
export const CODEX_REMOTE_EXAMPLE = "codex mcp add example --url https://mcp.example.com";
export const CODEX_JUSTMCP_ADD = "codex mcp add justmcp --url https://justmcp.openany.si/mcp";

export const CODEX_STDIO_TOML = `[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp"]`;

export const CODEX_HTTP_TOML = `[mcp_servers.figma]
url = "https://mcp.figma.com/mcp"`;

export const CODEX_JUSTMCP_TOML = `[mcp_servers.justmcp]
url = "https://justmcp.openany.si/mcp"`;

/** Server pages whose install matches one of the two forms above. */
export const CODEX_LISTING_IDS = [
  "modelcontextprotocol/fetch",
  "tavily-ai/tavily-mcp",
  "stripe/agent-toolkit",
] as const;
