/**
 * Install lines copied from modelcontextprotocol/servers src/fetch/README.md
 * on 2026-12-17. The listing's install field is the uvx command.
 */

export const FETCH_README = "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch";

export const FETCH_UVX = "uvx mcp-server-fetch";
export const FETCH_PIP = "pip install mcp-server-fetch";
export const FETCH_PYTHON = "python -m mcp_server_fetch";
export const FETCH_DOCKER = "docker run -i --rm mcp/fetch";

export const FETCH_UVX_CONFIG = `{
  "mcpServers": {
    "fetch": {
      "command": "uvx",
      "args": ["mcp-server-fetch"]
    }
  }
}`;

export const FETCH_RELATED_IDS = [
  "tavily-ai/tavily-mcp",
  "firecrawl/firecrawl-mcp-server",
  "brave/brave-search-mcp-server",
] as const;
