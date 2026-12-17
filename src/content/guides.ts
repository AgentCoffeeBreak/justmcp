export interface GuideDef {
  slug: string;
  title_en: string;
  title_zh: string;
  lede_en: string;
  lede_zh: string;
  steps_en: string[];
  steps_zh: string[];
  config: string;
  cli?: string;
  verify_en: string;
  verify_zh: string;
  faq_en: { q: string; a: string }[];
  faq_zh: { q: string; a: string }[];
}

const placeholder = `{
  "mcpServers": {
    "example-mcp": {
      "command": "npx",
      "args": ["-y", "example-mcp"],
      "env": { "EXAMPLE_API_KEY": "YOUR_EXAMPLE_API_KEY" }
    }
  }
}`;

export const GUIDES: GuideDef[] = [
  {
    slug: "claude",
    title_en: "Use an MCP server with Claude Desktop",
    title_zh: "在 Claude Desktop 里接入 MCP",
    lede_en:
      "Claude Desktop reads a local JSON config. Merge the server entry, restart the app, and ask it to list the server's tools.",
    lede_zh: "Claude Desktop 读取本机 JSON 配置。合并服务器条目，重启应用，然后让它列出该服务器的工具。",
    steps_en: [
      "Install Node.js 22 or newer if the server runs through npx.",
      "Open Settings → Developer → Edit Config.",
      "Merge the mcpServers object. Keep servers you already added.",
      "Replace every YOUR_* value locally. Do not commit it.",
      "Restart Claude Desktop.",
    ],
    steps_zh: [
      "如果服务器通过 npx 运行，先安装 Node.js 22 或更高版本。",
      "打开 Settings → Developer → Edit Config。",
      "合并 mcpServers 对象，保留已经添加的服务器。",
      "在本机替换每一个 YOUR_* 值，不要提交到仓库。",
      "重启 Claude Desktop。",
    ],
    config: placeholder,
    verify_en: "Ask Claude to list the tools for example-mcp. If the process fails, the Developer panel shows the server error.",
    verify_zh: "让 Claude 列出 example-mcp 的工具。如果进程失败，Developer 面板会显示服务器错误。",
    faq_en: [
      {
        q: "Where is the config file?",
        a: "Use Settings → Developer → Edit Config so Claude Desktop opens the file it actually reads.",
      },
      {
        q: "The example package is not a real server.",
        a: "example-mcp is a placeholder. Copy the command from the server page you want to install.",
      },
    ],
    faq_zh: [
      {
        q: "配置文件在哪里？",
        a: "用 Settings → Developer → Edit Config，让 Claude Desktop 打开它真正读取的文件。",
      },
      {
        q: "示例包不是真的服务器。",
        a: "example-mcp 只是占位。请从你要安装的服务器页面复制命令。",
      },
    ],
  },
  {
    slug: "cursor",
    title_en: "Use an MCP server with Cursor",
    title_zh: "在 Cursor 里接入 MCP",
    lede_en: "Cursor reads ~/.cursor/mcp.json. Merge the server entry, then refresh the MCP server list.",
    lede_zh: "Cursor 读取 ~/.cursor/mcp.json。合并服务器条目，然后刷新 MCP 服务器列表。",
    steps_en: [
      "Open ~/.cursor/mcp.json. Create it if it does not exist.",
      "Merge the mcpServers object without removing other servers.",
      "Put secrets only in this file or your shell, not in the chat.",
      "Refresh the MCP server list in Cursor settings.",
    ],
    steps_zh: [
      "打开 ~/.cursor/mcp.json，没有就新建。",
      "合并 mcpServers 对象，不要删掉其他服务器。",
      "密钥只放在这个文件或 shell 里，不要贴到对话中。",
      "在 Cursor 设置里刷新 MCP 服务器列表。",
    ],
    config: placeholder,
    verify_en: "Open the MCP settings and confirm example-mcp is connected, then ask for its tool list.",
    verify_zh: "打开 MCP 设置，确认 example-mcp 已连接，然后让它列出工具。",
    faq_en: [
      {
        q: "Does this belong in the project repo?",
        a: "Keep secrets in your user config. A project mcp.json is fine only when it has no secret values.",
      },
    ],
    faq_zh: [
      {
        q: "要写进项目仓库吗？",
        a: "密钥放在用户配置里。项目里的 mcp.json 只有在不含密钥时才适合提交。",
      },
    ],
  },
  {
    slug: "codex",
    title_en: "Add an MCP server to Codex",
    title_zh: "把 MCP 服务器加到 Codex",
    lede_en:
      "Add MCP to Codex: codex mcp add <name> -- <command>, or codex mcp add <name> --url <url>. Config is [mcp_servers] in ~/.codex/config.toml.",
    lede_zh:
      "把 MCP 加到 Codex：codex mcp add <名字> -- <命令>，或 codex mcp add <名字> --url <url>。配置写在 ~/.codex/config.toml 的 [mcp_servers]。",
    steps_en: [
      "Install the CLI and Node.js 22 or newer for npx servers.",
      "Export any required secret in the shell first.",
      "Run the add command. Replace example-mcp with the package from the server page.",
      "Start a new session so the client reloads the server list.",
    ],
    steps_zh: [
      "安装 CLI。通过 npx 运行的服务器需要 Node.js 22 或更高版本。",
      "先在 shell 里导出需要的密钥。",
      "运行添加命令。把 example-mcp 换成服务器页面上的包名。",
      "新开一个会话，让客户端重新加载服务器列表。",
    ],
    config: placeholder,
    cli: `# Codex
codex mcp add example-mcp -- npx -y example-mcp

# Claude Code
claude mcp add --transport stdio example-mcp -- npx -y example-mcp`,
    verify_en: "Ask the agent which tools example-mcp exposes. A missing command usually means the package name or Node version is wrong.",
    verify_zh: "问 Agent，example-mcp 暴露了哪些工具。找不到命令时，通常是包名或 Node 版本不对。",
    faq_en: [
      {
        q: "Where do secrets go?",
        a: "In the environment of the process that starts Codex or Claude Code. The directory listing never stores secret values.",
      },
    ],
    faq_zh: [
      {
        q: "密钥放哪里？",
        a: "放在启动 Codex 或 Claude Code 的进程环境里。目录里的条目从不保存密钥的值。",
      },
    ],
  },
  {
    slug: "claude-code",
    title_en: "Use an MCP server with Claude Code",
    title_zh: "在 Claude Code 里接入 MCP",
    lede_en: "Claude Code stores a project server in .mcp.json and a user server in ~/.claude.json. A remote URL needs type http.",
    lede_zh: "Claude Code 把项目服务器写在 .mcp.json，把用户服务器写在 ~/.claude.json。远程地址要带 type http。",
    steps_en: [
      "For every project on this machine, run the command below. It writes ~/.claude.json.",
      "To share the server with the repo, add --scope project. That writes .mcp.json.",
      "An entry with a url and no type is skipped. Keep type set to http.",
      "Start a new Claude Code session and run /mcp.",
    ],
    steps_zh: [
      "要在这台机器的各个项目里使用，运行下面的命令。它写入 ~/.claude.json。",
      "要跟仓库一起分享，加上 --scope project。那会写入 .mcp.json。",
      "只有 url、没有 type 的条目会被跳过。type 保持为 http。",
      "新开一个 Claude Code 会话，运行 /mcp。",
    ],
    config: `{
  "mcpServers": {
    "justmcp": {
      "type": "http",
      "url": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    cli: "claude mcp add --transport http justmcp https://justmcp.openany.si/mcp",
    verify_en: "Run /mcp and confirm justmcp is connected, then ask it to list tools.",
    verify_zh: "运行 /mcp，确认 justmcp 已连接，然后让它列出工具。",
    faq_en: [
      { q: "Which file is the project file?", a: ".mcp.json in the project root. ~/.claude.json is the user file." },
    ],
    faq_zh: [
      { q: "项目文件是哪一个？", a: "项目根目录的 .mcp.json。~/.claude.json 是用户文件。" },
    ],
  },
  {
    slug: "windsurf",
    title_en: "Use an MCP server with Windsurf",
    title_zh: "在 Windsurf 里接入 MCP",
    lede_en: "Windsurf's Cascade agent reads mcpServers from ~/.codeium/windsurf/mcp_config.json. Open that file from the MCP settings screen.",
    lede_zh: "Windsurf 的 Cascade 代理从 ~/.codeium/windsurf/mcp_config.json 读取 mcpServers。从 MCP 设置页打开这个文件。",
    steps_en: [
      "Open the MCP settings from the Cascade panel.",
      "Merge the justmcp entry under mcpServers.",
      "Use serverUrl for this remote directory endpoint.",
      "Save the file and start a new Cascade turn.",
    ],
    steps_zh: [
      "从 Cascade 面板打开 MCP 设置。",
      "把 justmcp 条目合并进 mcpServers。",
      "这个远程目录端点使用 serverUrl。",
      "保存文件，然后新开一轮 Cascade。",
    ],
    config: `{
  "mcpServers": {
    "justmcp": {
      "serverUrl": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    verify_en: "Ask Cascade to list the justmcp tools. If the tab uses a different agent, open the MCP settings again and confirm which file it wrote.",
    verify_zh: "让 Cascade 列出 justmcp 的工具。如果当前标签用的是另一个代理，再打开 MCP 设置，确认它写的是哪一个文件。",
    faq_en: [
      { q: "Where is the file?", a: "Cascade uses ~/.codeium/windsurf/mcp_config.json. The settings screen opens the file it reads." },
    ],
    faq_zh: [
      { q: "文件在哪里？", a: "Cascade 使用 ~/.codeium/windsurf/mcp_config.json。设置页会打开它真正读取的文件。" },
    ],
  },
  {
    slug: "vscode",
    title_en: "Use an MCP server with VS Code",
    title_zh: "在 VS Code 里接入 MCP",
    lede_en: "VS Code reads .vscode/mcp.json for one project. The top-level key is servers, and a remote URL sets type to http.",
    lede_zh: "VS Code 用 .vscode/mcp.json 管一个项目。顶层键是 servers，远程地址把 type 设为 http。",
    steps_en: [
      "Create .vscode/mcp.json in the project, or run MCP: Open User Configuration for your user file.",
      "Put justmcp under servers, with type http and the directory URL.",
      "Save the file.",
      "Open the MCP view and confirm the server is running.",
    ],
    steps_zh: [
      "在项目里创建 .vscode/mcp.json，或运行 MCP: Open User Configuration 打开用户文件。",
      "把 justmcp 放在 servers 下，type 为 http，地址用目录端点。",
      "保存文件。",
      "打开 MCP 视图，确认服务器在运行。",
    ],
    config: `{
  "servers": {
    "justmcp": {
      "type": "http",
      "url": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    verify_en: "In the MCP view, justmcp should list its tools. A local server uses type stdio plus command and args.",
    verify_zh: "在 MCP 视图里，justmcp 应列出它的工具。本地服务器用 type stdio，再加上 command 和 args。",
    faq_en: [
      { q: "Is the key mcpServers?", a: "Not in .vscode/mcp.json. That file uses servers. A portable .mcp.json in some other tools uses mcpServers." },
    ],
    faq_zh: [
      { q: "键名是 mcpServers 吗？", a: "在 .vscode/mcp.json 里不是。这个文件用 servers。另一些工具的 .mcp.json 才用 mcpServers。" },
    ],
  },
  {
    slug: "cline",
    title_en: "Use an MCP server with Cline",
    title_zh: "在 Cline 里接入 MCP",
    lede_en: "Cline reads ~/.cline/data/settings/cline_mcp_settings.json. A remote directory URL needs type streamableHttp.",
    lede_zh: "Cline 读取 ~/.cline/data/settings/cline_mcp_settings.json。远程目录地址要带 type streamableHttp。",
    steps_en: [
      "Open Cline, then the MCP Servers icon, then Configure MCP Servers.",
      "Or edit ~/.cline/data/settings/cline_mcp_settings.json.",
      "Set type to streamableHttp. Omitting type selects the older SSE transport.",
      "Save. Cline reloads the server without a full app restart.",
    ],
    steps_zh: [
      "打开 Cline，点 MCP Servers 图标，再点 Configure MCP Servers。",
      "或直接编辑 ~/.cline/data/settings/cline_mcp_settings.json。",
      "type 设为 streamableHttp。不写 type 会走较旧的 SSE。",
      "保存。Cline 会重新加载服务器，不必整个应用重启。",
    ],
    config: `{
  "mcpServers": {
    "justmcp": {
      "type": "streamableHttp",
      "url": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    verify_en: "The MCP server list should show justmcp. Ask for its tool list.",
    verify_zh: "MCP 服务器列表里应出现 justmcp。再让它列出工具。",
    faq_en: [
      { q: "Can the file live somewhere else?", a: "Set CLINE_MCP_SETTINGS_PATH to move it. The default path is under ~/.cline/data/settings/." },
    ],
    faq_zh: [
      { q: "文件能放在别处吗？", a: "设置 CLINE_MCP_SETTINGS_PATH 可以改位置。默认路径在 ~/.cline/data/settings/ 下。" },
    ],
  },
  {
    slug: "kiro",
    title_en: "Use an MCP server with Kiro",
    title_zh: "在 Kiro 里接入 MCP",
    lede_en: "Kiro reads .kiro/settings/mcp.json for one workspace and ~/.kiro/settings/mcp.json for every workspace. A remote server uses url.",
    lede_zh: "Kiro 用 .kiro/settings/mcp.json 管一个工作区，用 ~/.kiro/settings/mcp.json 管所有工作区。远程服务器使用 url。",
    steps_en: [
      "Run Kiro: Open user MCP config from the command palette, or create ~/.kiro/settings/mcp.json.",
      "For one repo, use .kiro/settings/mcp.json. Workspace settings win when both exist.",
      "Add justmcp with a url. Do not put a command on this remote entry.",
      "Save. Kiro reconnects the server.",
    ],
    steps_zh: [
      "从命令面板运行 Kiro: Open user MCP config，或创建 ~/.kiro/settings/mcp.json。",
      "只给一个仓库用时，写 .kiro/settings/mcp.json。两份都在时，工作区设置优先。",
      "给 justmcp 写 url。这个远程条目不要再写 command。",
      "保存。Kiro 会重新连接服务器。",
    ],
    config: `{
  "mcpServers": {
    "justmcp": {
      "url": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    verify_en: "Open the MCP servers tab in the Kiro panel and confirm justmcp is connected.",
    verify_zh: "打开 Kiro 面板里的 MCP 服务器标签，确认 justmcp 已连接。",
    faq_en: [
      { q: "Which file wins?", a: "The workspace file .kiro/settings/mcp.json overrides ~/.kiro/settings/mcp.json for the same server name." },
    ],
    faq_zh: [
      { q: "哪一份生效？", a: "同名服务器以工作区里的 .kiro/settings/mcp.json 为准，盖过 ~/.kiro/settings/mcp.json。" },
    ],
  },
  {
    slug: "trae",
    title_en: "Use an MCP server with TRAE",
    title_zh: "在 TRAE 里接入 MCP",
    lede_en: "TRAE reads .trae/mcp.json after project MCP is enabled. A remote server uses url under mcpServers.",
    lede_zh: "打开项目级 MCP 之后，TRAE 读取 .trae/mcp.json。远程服务器在 mcpServers 下使用 url。",
    steps_en: [
      "Open Settings, then MCP, and turn on project MCP if you want the file in the repo.",
      "Create .trae/mcp.json in the project root.",
      "Add justmcp with a url.",
      "Save. TRAE loads the file when it needs the tools.",
    ],
    steps_zh: [
      "打开设置里的 MCP。如果希望文件跟仓库走，先打开项目级 MCP。",
      "在项目根目录创建 .trae/mcp.json。",
      "给 justmcp 写 url。",
      "保存。TRAE 在需要这些工具时加载该文件。",
    ],
    config: `{
  "mcpServers": {
    "justmcp": {
      "url": "https://justmcp.openany.si/mcp"
    }
  }
}`,
    verify_en: "In Settings, MCP, justmcp should appear. Ask the agent to list its tools.",
    verify_zh: "在设置的 MCP 里应出现 justmcp。再让 Agent 列出它的工具。",
    faq_en: [
      { q: "Can I paste a config from another editor?", a: "TRAE's manual add box accepts the same mcpServers JSON. A local server still uses command and args." },
    ],
    faq_zh: [
      { q: "能贴别的编辑器里的配置吗？", a: "TRAE 的手动添加框接受同一份 mcpServers JSON。本地服务器仍然使用 command 和 args。" },
    ],
  },
];

export function guideBySlug(slug: string): GuideDef | undefined {
  return GUIDES.find((item) => item.slug === slug);
}
