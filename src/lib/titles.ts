import { SONGWRITER_LEAD } from "../content/songwriter.ts";
import { worktreeSkillLead, worktreeSkillMeta } from "../content/worktree-skill.ts";

/** Document titles and citation-ready answers. No catalog totals. */

const BRAND = " | JustMCP";

export function fitTitle(candidates: string[], limit = 60): string {
  for (const candidate of candidates) {
    const text = candidate.replace(/\s+/g, " ").trim();
    if (text.length <= limit && text.includes("MCP")) return text;
  }
  const last = candidates[candidates.length - 1]?.replace(/\s+/g, " ").trim() || "MCP" + BRAND;
  if (last.length <= limit) return last;
  return `${last.slice(0, limit - 1).trim()}…`;
}

function clipName(name: string, budget: number): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (clean.length <= budget) return clean;
  return clean.slice(0, Math.max(1, budget)).trim();
}

/** Collapse a suffix that is already repeated, such as "MCP MCP". */
function collapseRepeatedMcp(name: string): string {
  let clean = name.replace(/\s+/g, " ").trim();
  let previous = "";
  while (clean && clean !== previous) {
    previous = clean;
    clean = clean
      .replace(/(\s+MCP Server)\s+MCP Server$/i, "$1")
      .replace(/((?:\s+|-)MCP)\s+MCP$/i, "$1")
      .trim();
  }
  return clean;
}

/**
 * Use "Stack Overflow" in an English title only when the listing text already
 * writes it that way. The stored name may say "Stackoverflow".
 */
function stackOverflowName(name: string, listingText: string): string {
  if (!/\bStack Overflow\b/.test(listingText)) return name;
  return name.replace(/\bStackoverflow\b/g, "Stack Overflow");
}

function fitMcpTail(stem: string): string {
  const suffix = ` MCP${BRAND}`;
  if (`${stem}${suffix}`.length <= 60) return `${stem}${suffix}`;
  const budget = 60 - suffix.length - 1;
  let cut = stem.slice(0, Math.max(1, budget));
  const space = cut.lastIndexOf(" ");
  if (space >= 18) cut = cut.slice(0, space);
  const text = `${cut.trim()}…${suffix}`;
  return text.length <= 60 ? text : `${text.slice(0, 59).trim()}…`;
}

export function titleLabels(name: string): { server: string; short: string; stem: string } {
  const clean = collapseRepeatedMcp(name);
  if (/(?:^|[\s-])MCP Server$/i.test(clean) || /(?:^|[\s-])MCP-Server$/i.test(clean)) {
    return { server: clean, short: clean.replace(/(?:\s+Server|-Server)$/i, ""), stem: clean.replace(/(?:\s+MCP Server|-MCP-Server)$/i, "") || "MCP" };
  }
  if (/(?:^|[\s-])MCP$/i.test(clean)) {
    return { server: `${clean} Server`, short: clean, stem: clean.replace(/(?:\s+MCP|-MCP)$/i, "") || "MCP" };
  }
  return { server: `${clean} MCP Server`, short: `${clean} MCP`, stem: clean || "MCP" };
}

const ACRONYMS = new Set(["UI", "API", "PDF", "MCP", "CLI", "SDK", "AWS", "GKE"]);

/** Title-case tokens such as "Ui" become "UI". All-lowercase brand spellings stay. */
export function fixSkillAcronyms(name: string): string {
  return name.replace(/\b[A-Za-z]{2,3}\b/g, (word) => {
    const upper = word.toUpperCase();
    if (!ACRONYMS.has(upper) || word === word.toLowerCase()) return word;
    return upper;
  });
}

export function serverHeading(name: string, listingText = ""): string {
  return titleLabels(stackOverflowName(name, listingText)).server;
}

/** Visible H1. Fetch and Stack Overflow use the query phrase already in the listing. */
export function serverPageHeading(
  owner: string,
  slug: string,
  name: string,
  listingText = "",
  locale: "en" | "zh" = "en",
): string {
  if (owner === "modelcontextprotocol" && slug === "fetch") return "Fetch MCP Server (mcp-server-fetch)";
  if (owner === "siopenany" && slug === "stackoverflow-question-research-mcp") {
    return locale === "zh" ? "Stack Overflow MCP：按标签搜索问题" : "Stack Overflow MCP: Question Research";
  }
  return serverHeading(name, listingText);
}

const EN_QUERY_TITLES: Record<string, { titles: string[]; description?: string }> = {
  "stripe/agent-toolkit": {
    titles: [
      `Stripe MCP Server (mcp.stripe.com): Setup & OAuth${BRAND}`,
      `Stripe MCP Server: Hosted Setup & OAuth${BRAND}`,
    ],
    description:
      "Connect an MCP client to Stripe's hosted MCP server at mcp.stripe.com (OAuth). The old agent toolkit packages are deprecated per the stripe/ai README.",
  },
  "siopenany/stackoverflow-question-research-mcp": {
    titles: [
      `Stack Overflow MCP: Search Questions by Tag${BRAND}`,
      `Stack Overflow MCP Server: Search Questions by Tag${BRAND}`,
    ],
    description:
      "Stack Overflow MCP searches questions by tag and keeps links. npx -y @openanysi/stackoverflow-question-research-mcp. Data tools need OPENANY_API_KEY.",
  },
  "tavily-ai/tavily-mcp": {
    titles: [`Tavily MCP Server (tavily-mcp): Setup & API Key${BRAND}`],
    description:
      "Tavily MCP server (tavily-mcp): web search and page extraction for agents. Needs TAVILY_API_KEY. Setup for Claude Code, Cursor, Codex, VS Code and more.",
  },
  "modelcontextprotocol/fetch": {
    titles: [`Fetch MCP Server: uvx mcp-server-fetch${BRAND}`],
    description:
      "Fetch MCP Server. It fetches one URL and returns markdown. Run uvx mcp-server-fetch. The PyPI package is mcp-server-fetch.",
  },
  "onkasolutions/songwriter": {
    titles: [`OnMusic Songwriter MCP (Free, No Sign-in)${BRAND}`],
    description: SONGWRITER_LEAD,
  },
};

const ZH_SERVER_QUERY: Record<string, string> = {
  "siopenany/stackoverflow-question-research-mcp": `Stack Overflow MCP：按标签搜索问题${BRAND}`,
};

export function serverPageTitle(owner: string, slug: string, name: string, locale: "en" | "zh", listingText = ""): string {
  if (locale === "zh") {
    const zhTitle = ZH_SERVER_QUERY[`${owner}/${slug}`];
    if (zhTitle) return fitTitle([zhTitle]);
  }
  if (locale === "en") {
    const row = EN_QUERY_TITLES[`${owner}/${slug}`];
    if (row) return fitTitle(row.titles);
  }
  return serverTitle(name, locale, listingText);
}

export function serverPageDescription(owner: string, slug: string, locale: "en" | "zh"): string | undefined {
  if (locale !== "en") return undefined;
  return EN_QUERY_TITLES[`${owner}/${slug}`]?.description;
}

export function serverTitle(name: string, locale: "en" | "zh", listingText = ""): string {
  const labeledName = stackOverflowName(name, locale === "en" ? listingText : "");
  const labels = titleLabels(labeledName);
  const endedWithMcp = /(?:^|[\s-])MCP(?:\s+Server|-Server)?$/i.test(collapseRepeatedMcp(labeledName));
  const clipped = endedWithMcp
    ? fitMcpTail(labels.stem)
    : `${clipName(labels.stem, 60 - " MCP | JustMCP".length)} MCP${BRAND}`;
  if (locale === "zh") {
    return fitTitle([
      `${labels.server}：安装配置、工具与认证${BRAND}`,
      `${labels.short}：安装与认证${BRAND}`,
      clipped,
    ]);
  }
  return fitTitle([
    `${labels.server}: Setup, Tools & Auth${BRAND}`,
    `${labels.short}: Setup & Auth${BRAND}`,
    `${labels.server}${BRAND}`,
    clipped,
  ]);
}

/** First paragraph for the Fetch listing. The command and package are the listing's install fields. */
export function fetchLead(input: { summary: string; command: string; pypi?: string }): string {
  const command = input.command.replace(/\s+/g, " ").trim();
  const pkg = input.pypi ? ` The PyPI package is ${input.pypi}.` : "";
  return `Fetch MCP Server. It fetches one URL and returns markdown. Run ${command}.${pkg}`;
}

export function skillTitle(name: string, locale: "en" | "zh"): string {
  const clean = fixSkillAcronyms(name.replace(/\s+/g, " ").trim());
  if (locale === "zh") {
    return fitTitle([
      `${clean} Agent Skill（SKILL.md）安装与用法${BRAND}`,
      `${clean} Agent Skill（SKILL.md）${BRAND}`,
      `${clipName(clean, 60 - " Skill（SKILL.md）| JustMCP".length)} Skill（SKILL.md）${BRAND}`,
    ]);
  }
  return fitTitle([
    `${clean} Agent Skill: Install & Use${BRAND}`,
    `${clean} Agent Skill${BRAND}`,
    `${clipName(clean, 60 - " Skill | JustMCP".length)} Skill${BRAND}`,
  ]);
}

/**
 * Locale-specific titles. The React Chinese page stays in Chinese: an English
 * title on /zh/ is what Search Console showed for the English query.
 * Other Chinese titles may still open with a name that is already English.
 */
const ZH_SKILL_QUERY: Record<string, { title: string; describe: (summary: string) => string }> = {
  "react-best-practices": {
    title: `React 与 Next.js 性能约定（Vercel）${BRAND}`,
    describe: (summary) => {
      const lead =
        "Vercel 的 React 与 Next.js 性能约定，按影响排序：先消除请求瀑布，再减小打包体积，然后是服务端、客户端取数和重渲染。";
      return summary ? `${lead}${summary}` : `${lead}这是 Agent Skill，不是 MCP 服务器。`;
    },
  },
  "using-git-worktrees": {
    title: `列出并使用 git worktree${BRAND}`,
    describe: () => worktreeSkillMeta("zh"),
  },
  "stripe-docs": {
    title: `Stripe Docs：用 CLI 查 Stripe 文档${BRAND}`,
    describe: () => "Stripe docs 是一份 Agent Skill，用 Stripe CLI 的 stripe docs 查阅文档和 API 参考。它不是 Stripe MCP 服务器。",
  },
  "expo-native-ui": {
    title: `Expo Native UI：原生 iOS 与 Android 界面${BRAND}`,
    describe: () => "Expo Native UI 是一份 Agent Skill，用来按 iOS 和 Android 的原生习惯做 Expo 界面。它不是 MCP 服务器。",
  },
  "spec-driven-development": {
    title: `Spec-Driven Development：先写规格再写代码${BRAND}`,
    describe: () => "Spec-driven development 是给 AI agent 的 Agent Skill：先写规格，再计划、拆任务、实现。它不是 MCP 服务器。",
  },
  docx: {
    title: `DOCX Skill：创建和编辑 Word 文档${BRAND}`,
    describe: () => "DOCX Skill 用来创建、阅读和编辑 Word 文档（.docx 和 .dotx）。它是 Agent Skill，不是 DOCX MCP 服务器。",
  },
  "frameworks-on-cloudflare": {
    title: `Cloudflare Workers 框架 Skill${BRAND}`,
    describe: () => "Frameworks on Cloudflare 是一份 Agent Skill，把 Web 框架部署到 Cloudflare Workers。它不是 MCP 服务器。",
  },
};

const EN_SKILL_QUERY: Record<string, { titles: string[]; description: string }> = {
  "react-best-practices": {
    titles: [
      `React Best Practices for React and Next.js${BRAND}`,
      `React Best Practices Skill (Vercel)${BRAND}`,
    ],
    description:
      "React best practices from Vercel Engineering for React and Next.js: eliminate waterfalls, shrink bundles, then server, client fetching, and re-renders.",
  },
  "using-git-worktrees": {
    titles: [
      `Git List Worktrees: Using Git Worktrees Skill${BRAND}`,
      `List and Use Git Worktrees Skill${BRAND}`,
    ],
    description: worktreeSkillMeta("en"),
  },
  "frameworks-on-cloudflare": {
    titles: [`Frameworks on Cloudflare Workers Agent Skill${BRAND}`],
    description:
      "Frameworks on Cloudflare is an Agent Skill for deploying a web framework onto Cloudflare Workers. It is not an MCP server.",
  },
  "stripe-docs": {
    titles: [`Stripe Docs Skill, Not the Stripe MCP${BRAND}`],
    description:
      "Stripe docs is an Agent Skill that looks up Stripe documentation with the Stripe CLI. It is not a Stripe MCP server.",
  },
  "expo-native-ui": {
    titles: [`Expo Native UI Agent Skill${BRAND}`],
    description:
      "Expo Native UI is an Agent Skill for Expo screens that follow native iOS and Android patterns. It is not an MCP server.",
  },
  "spec-driven-development": {
    titles: [`Spec-Driven Development for AI Agents${BRAND}`],
    description:
      "Spec-driven development for an AI agent: write the spec before code, then plan, split tasks, and implement. An Agent Skill, not an MCP server.",
  },
  docx: {
    titles: [`DOCX Skill for Word Documents (.docx)${BRAND}`],
    description:
      "The DOCX skill creates, reads, and edits Word documents (.docx and .dotx). It is an Agent Skill, not a DOCX MCP server.",
  },
};

const EN_SKILL_HEADING: Record<string, string> = {
  "react-best-practices": "React best practices for React and Next.js",
  "using-git-worktrees": "List and use git worktrees",
  "stripe-docs": "Stripe docs skill",
  "expo-native-ui": "Expo Native UI",
  "spec-driven-development": "Spec-driven development for AI agents",
  docx: "DOCX skill for Word documents",
  "frameworks-on-cloudflare": "Frameworks on Cloudflare Workers",
};

const ZH_SKILL_HEADING: Record<string, string> = {
  "react-best-practices": "React 与 Next.js 性能约定",
  "using-git-worktrees": "列出并使用 git worktree",
  "stripe-docs": "Stripe docs：查阅 Stripe 文档",
  "expo-native-ui": "Expo Native UI：原生界面",
  "spec-driven-development": "Spec-driven development：先写规格",
  docx: "DOCX Skill：Word 文档",
  "frameworks-on-cloudflare": "Cloudflare Workers 上的框架",
};

export function skillPageTitle(slug: string, name: string, locale: "en" | "zh"): string {
  if (locale === "en") {
    const row = EN_SKILL_QUERY[slug];
    if (row) return fitTitle(row.titles);
  }
  const row = locale === "zh" ? ZH_SKILL_QUERY[slug] : undefined;
  if (row) return fitTitle([row.title]);
  return skillTitle(name, locale);
}

export function skillPageDescription(slug: string, summary: string, locale: "en" | "zh"): string {
  if (locale === "en") {
    const row = EN_SKILL_QUERY[slug];
    if (row?.description) return metaDescription(row.description);
  }
  const row = locale === "zh" ? ZH_SKILL_QUERY[slug] : undefined;
  if (row) return metaDescription(row.describe(summary));
  return metaDescription(summary);
}

/** English document title with the brand suffix removed, for the zh language switch. */
export function skillTitlePlain(slug: string, name: string): string {
  return skillPageTitle(slug, name, "en").replace(/\s*\|\s*JustMCP\s*$/, "");
}

export function skillHeading(name: string, locale: "en" | "zh"): string {
  const clean = fixSkillAcronyms(name.replace(/\s+/g, " ").trim());
  if (locale === "zh") return `${clean} Agent Skill（SKILL.md）`;
  return clean;
}

export function skillPageHeading(slug: string, name: string, locale: "en" | "zh"): string {
  if (locale === "en" && EN_SKILL_HEADING[slug]) return EN_SKILL_HEADING[slug];
  if (locale === "zh" && ZH_SKILL_HEADING[slug]) return ZH_SKILL_HEADING[slug];
  return skillHeading(name, locale);
}

const SKILL_LEADS = new Set([
  "react-best-practices",
  "stripe-docs",
  "expo-native-ui",
  "spec-driven-development",
  "docx",
  "frameworks-on-cloudflare",
]);

/** First paragraph for a skill page when the summary alone does not answer the query. */
export function skillPageLead(slug: string, locale: "en" | "zh"): string | undefined {
  if (slug === "using-git-worktrees") return worktreeSkillLead(locale);
  if (!SKILL_LEADS.has(slug)) return undefined;
  if (locale === "zh") return ZH_SKILL_QUERY[slug]?.describe("");
  return EN_SKILL_QUERY[slug]?.description || undefined;
}

/**
 * Visible first paragraph for a server page. Facts are the listing summary,
 * install command, and named secret. Returns undefined for the generic answer.
 */
export function serverPageLead(input: {
  owner: string;
  slug: string;
  locale: "en" | "zh";
  command: string;
}): string | undefined {
  const id = `${input.owner}/${input.slug}`;
  const command = input.command.replace(/\s+/g, " ").trim();
  if (id === "siopenany/stackoverflow-question-research-mcp") {
    if (input.locale === "zh") {
      return `Stack Overflow MCP 按标签搜索公开问题，用来做有来源的技术研究。用 stdio 连接：${command}。数据工具需要 OPENANY_API_KEY。`;
    }
    return `Stack Overflow MCP searches questions by tag and keeps links. ${command}. Data tools need OPENANY_API_KEY.`;
  }
  if (id === "fortisil/gateco" && input.locale === "en") {
    return `Gateco is an MCP server for permission-aware retrieval for AI systems. Connect with ${command}. It requires GATECO_API_KEY.`;
  }
  if (id === "midasai/finvector" && input.locale === "en") {
    return `FinVector searches SEC filings by meaning and cites each result on sec.gov. Connect at ${command}. It does not mention Finviz.`;
  }
  if (id === "onkasolutions/songwriter" && input.locale === "en") return SONGWRITER_LEAD;
  return undefined;
}

/** One sentence naming only the listing fields that differ between two servers. */
export function listingContrast(input: {
  leftSummary: string;
  rightSummary: string;
  leftTransport: string;
  rightTransport: string;
  leftAuth: string;
  rightAuth: string;
  locale: "en" | "zh";
}): string {
  const zh = input.locale === "zh";
  const bits: string[] = [];
  if (input.leftTransport !== input.rightTransport) {
    bits.push(
      zh
        ? `传输是 ${input.leftTransport} 与 ${input.rightTransport}`
        : `transport is ${input.leftTransport} versus ${input.rightTransport}`,
    );
  } else {
    bits.push(zh ? `传输都是 ${input.leftTransport}` : `both use ${input.leftTransport}`);
  }
  if (input.leftAuth !== input.rightAuth) {
    bits.push(
      zh
        ? `密钥是 ${input.leftAuth} 与 ${input.rightAuth}`
        : `the secrets named are ${input.leftAuth} versus ${input.rightAuth}`,
    );
  } else {
    bits.push(zh ? `密钥字段相同（${input.leftAuth}）` : `the secret fields match (${input.leftAuth})`);
  }
  if (input.leftSummary.replace(/\s+/g, " ").trim() !== input.rightSummary.replace(/\s+/g, " ").trim()) {
    bits.push(zh ? "条目摘要不同" : "the summaries are not the same");
  }
  return zh ? `条目对照：${bits.join("；")}。` : `In the listings, ${bits.join("; ")}.`;
}

export function skillIntro(input: {
  name: string;
  author: string;
  license: string;
  summary: string;
  locale: "en" | "zh";
}): string {
  const name = fixSkillAcronyms(input.name.replace(/\s+/g, " ").trim());
  const summary = input.summary.replace(/\s+/g, " ").trim().replace(/[.。]+$/, "");
  if (input.locale === "zh") {
    return `${name} 是来自 ${input.author} 的 Agent Skill（一份 SKILL.md 目录），许可为 ${input.license}。${summary}。用下面的命令安装。它不是 MCP 服务器。`;
  }
  return `${name} is an Agent Skill (a SKILL.md folder) from ${input.author}, licensed ${input.license}. ${summary}. Install it with the command below. It is not an MCP server.`;
}

export function homeTitle(locale: "en" | "zh"): string {
  if (locale === "zh") return "JustMCP：按任务找 MCP 服务器";
  return "JustMCP (Just MCP): Find an MCP Server by Task";
}

export function categoryPageTitle(slug: string, name: string, locale: "en" | "zh"): string {
  if (locale === "en" && slug === "leads-companies-jobs") {
    return fitTitle([`Company, Lead & Job Research MCP Servers${BRAND}`]);
  }
  return `${name} — JustMCP`;
}

function plainName(name: string): string {
  return name.replace(/\s+/g, " ").trim().replace(/\s+MCP Server$/i, "").replace(/\s+MCP$/i, "");
}

export function compareTitle(left: string, right: string, locale: "en" | "zh"): string {
  const a = plainName(left);
  const b = plainName(right);
  if (locale === "zh") {
    return fitTitle([
      `${a} 与 ${b} MCP：怎么选${BRAND}`,
      `${clipName(a, 12)} 与 ${clipName(b, 12)} MCP${BRAND}`,
    ]);
  }
  return fitTitle([
    `${a} vs ${b} MCP Server: Which to Use${BRAND}`,
    `${a} vs ${b} MCP${BRAND}`,
    `${clipName(a, 16)} vs ${clipName(b, 16)} MCP${BRAND}`,
  ]);
}

export function alternativesTitle(name: string, locale: "en" | "zh"): string {
  const clean = plainName(name);
  if (locale === "zh") {
    return fitTitle([
      `${clean} MCP 的其他选择${BRAND}`,
      `${clipName(clean, 60 - " MCP 其他选择 | JustMCP".length)} MCP 其他选择${BRAND}`,
    ]);
  }
  return fitTitle([
    `${clean} MCP Alternatives: Verified Options${BRAND}`,
    `${clean} MCP Alternatives${BRAND}`,
    `${clipName(clean, 60 - " MCP Alternatives | JustMCP".length)} MCP Alternatives${BRAND}`,
  ]);
}

const CLIENT_TITLES: Record<string, { en: string; zh: string }> = {
  "claude-code": {
    en: "Best MCP Servers for Claude Code | JustMCP",
    zh: "Claude Code 接入 MCP（claude mcp add）| JustMCP",
  },
  cursor: {
    en: "Best MCP Servers for Cursor | JustMCP",
    zh: "Cursor 的 MCP 配置（mcp.json）| JustMCP",
  },
  codex: {
    en: "Add MCP Servers to Codex (codex mcp add) | JustMCP",
    zh: "Codex 接入 MCP（codex mcp add）| JustMCP",
  },
  claude: {
    en: "Add MCP Servers to Claude Desktop | JustMCP",
    zh: "Claude Desktop 的 MCP 配置 | JustMCP",
  },
  vscode: {
    en: "Add MCP Servers in VS Code (.vscode/mcp.json) | JustMCP",
    zh: "VS Code 接入 MCP（.vscode/mcp.json）| JustMCP",
  },
  windsurf: {
    en: "Add MCP Servers in Windsurf | JustMCP",
    zh: "Windsurf 接入 MCP（mcp_config.json）| JustMCP",
  },
  cline: {
    en: "Add MCP Servers in Cline | JustMCP",
    zh: "Cline 接入 MCP（streamableHttp）| JustMCP",
  },
  kiro: {
    en: "Add MCP Servers in Kiro | JustMCP",
    zh: "Kiro 接入 MCP（mcp.json）| JustMCP",
  },
  trae: {
    en: "Add MCP Servers in TRAE | JustMCP",
    zh: "TRAE 接入 MCP（.trae/mcp.json）| JustMCP",
  },
};

export function clientTitle(slug: string, locale: "en" | "zh", fallback: string): string {
  const row = CLIENT_TITLES[slug];
  if (!row) return fitTitle([fallback]);
  return fitTitle([row[locale], fallback]);
}

export function metaDescription(text: string, limit = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).trim()}…`;
}

export function serverAnswer(input: {
  name: string;
  summary: string;
  transport: string;
  secrets: string[];
  locale: "en" | "zh";
}): string {
  const summary = input.summary.replace(/\s+/g, " ").trim().replace(/[.。]$/, "");
  const transport =
    input.transport === "stdio"
      ? input.locale === "zh"
        ? "传输是 stdio。"
        : "Transport is stdio."
      : input.transport === "sse"
        ? input.locale === "zh"
          ? "传输是 SSE。"
          : "Transport is SSE."
        : input.locale === "zh"
          ? "传输是远程 HTTP。"
          : "Transport is remote HTTP.";
  const auth = input.secrets.length
    ? input.locale === "zh"
      ? `条目写了密钥 ${input.secrets.join("、")}。`
      : `The listing names ${input.secrets.join(", ")}.`
    : input.locale === "zh"
      ? "条目没有列出密钥。"
      : "The listing does not name a secret.";
  const clients =
    input.locale === "zh"
      ? "本站写了 Claude Desktop、Claude Code、Cursor、Codex、VS Code、Windsurf、Cline、Kiro 和 TRAE 的配置。"
      : "JustMCP has setup guides for Claude Desktop, Claude Code, Cursor, Codex, VS Code, Windsurf, Cline, Kiro, and TRAE.";
  if (input.locale === "zh") return `${summary}。${clients}${transport}${auth}`;
  return `${summary}. ${clients} ${transport} ${auth}`;
}
