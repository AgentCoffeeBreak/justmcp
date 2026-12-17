import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  alternativesTitle,
  categoryPageTitle,
  clientTitle,
  compareTitle,
  fetchLead,
  homeTitle,
  listingContrast,
  serverAnswer,
  serverPageDescription,
  serverPageHeading,
  serverPageLead,
  serverPageTitle,
  serverTitle,
  skillHeading,
  skillIntro,
  skillPageDescription,
  skillPageHeading,
  skillPageLead,
  skillPageTitle,
  skillTitle,
} from "../src/lib/titles.ts";
import { skillOutline } from "../src/lib/skill-md.ts";
import { organizationJsonLd, websiteJsonLd } from "../src/lib/jsonld.ts";
import { relatedMcpForSkill } from "../src/content/skill-mcp-links.ts";
import { SKILLS } from "../src/data/skills.ts";
import { displayName, allListings } from "../src/lib/load.ts";
import { worktreeAnswer, worktreeFaqs } from "../src/content/git-worktree.ts";
import { GUIDES } from "../src/content/guides.ts";

const banned = /marketplace|市场/;

test("server titles stay within 60 characters and keep MCP", () => {
  const short = serverTitle("Fetch", "en");
  assert.equal(short, "Fetch MCP Server: Setup, Tools & Auth | JustMCP");
  assert.ok(short.length <= 60);
  const long = serverTitle("A Very Long Official Documentation Lookup Server Name", "en");
  assert.ok(long.length <= 60, long);
  assert.match(long, /MCP/);
  assert.match(long, /\| JustMCP$/);
  const zh = serverTitle("Fetch", "zh");
  assert.match(zh, /MCP/);
  assert.match(zh, /安装/);
  assert.ok(zh.length <= 60, zh);
  assert.equal(banned.test(`${short} ${long} ${zh}`), false);
});

test("skill titles differ in Chinese and name the install path in English", () => {
  const en = skillTitle("React Best Practices", "en");
  const zh = skillTitle("React Best Practices", "zh");
  assert.match(en, /Agent Skill: Install & Use/);
  assert.doesNotMatch(en, /SKILL\.md/);
  assert.ok(en.length <= 60, en);
  assert.match(zh, /SKILL\.md/);
  assert.match(zh, /安装与用法|Agent Skill/);
  assert.notEqual(en, zh);
  assert.match(skillHeading("React Best Practices", "zh"), /Agent Skill（SKILL\.md）/);
  assert.equal(skillHeading("Expo Native Ui", "en"), "Expo Native UI");
  assert.match(skillTitle("Expo Native Ui", "en"), /^Expo Native UI Agent Skill/);
  assert.equal(skillHeading("shadcn/ui", "en"), "shadcn/ui");
  assert.equal(banned.test(`${en} ${zh}`), false);
});

test("compare, alternatives, and client titles match the query patterns", () => {
  const compare = compareTitle("Firecrawl", "Tavily", "en");
  assert.match(compare, /Firecrawl vs Tavily/);
  assert.match(compare, /MCP/);
  assert.ok(compare.length <= 60, compare);
  const alts = alternativesTitle("Firecrawl", "en");
  assert.match(alts, /Firecrawl MCP Alternatives/);
  assert.ok(alts.length <= 60, alts);
  assert.equal(clientTitle("codex", "en", "Codex"), "Add MCP Servers to Codex (codex mcp add) | JustMCP");
  assert.equal(clientTitle("claude-code", "en", "Claude Code"), "Best MCP Servers for Claude Code | JustMCP");
  assert.equal(clientTitle("cursor", "en", "Cursor"), "Best MCP Servers for Cursor | JustMCP");
  const answer = serverAnswer({
    name: "Fetch",
    summary: "Fetch a URL and return it as markdown.",
    transport: "stdio",
    secrets: [],
    locale: "en",
  });
  assert.match(answer, /^Fetch a URL and return it as markdown\./);
  assert.match(answer, /stdio/);
  assert.match(answer, /does not name a secret/);
  assert.doesNotMatch(answer, /Skipped:/);
  assert.equal(banned.test(answer), false);
});

const doubledMcp = /(?:^|[\s-])MCP(?:\s+Server)?\s+MCP(?:\s+Server)?/i;

test("server titles do not repeat MCP when the name already ends with it", () => {
  const listing = "Search Stack Overflow questions by tag for sourced technical problem research.";
  const titled = serverTitle("Stackoverflow Question Research MCP", "en", listing);
  assert.equal(titled, "Stack Overflow Question Research MCP: Setup & Auth | JustMCP");
  assert.equal(doubledMcp.test(titled), false);
  assert.ok(titled.length <= 60, titled);
  const untouched = serverTitle("Stackoverflow Question Research MCP", "en");
  assert.match(untouched, /Stackoverflow/);
  assert.equal(doubledMcp.test(untouched), false);
  const serverNamed = serverTitle("Example MCP Server", "en");
  assert.equal(doubledMcp.test(serverNamed), false);
  assert.match(serverNamed, /Example MCP Server/);
  for (const server of allListings()) {
    const text = [server.summary_en, server.description_en, server.summary_zh, server.description_zh].filter(Boolean).join(" ");
    for (const locale of ["en", "zh"] as const) {
      const title = serverTitle(displayName(server, locale), locale, text);
      assert.equal(doubledMcp.test(title), false, `${server.owner}/${server.slug} ${locale}: ${title}`);
      assert.ok(title.length <= 60, title);
    }
  }
});

test("react Chinese copy stays Chinese while the English title answers the query", () => {
  const skills = JSON.parse(readFileSync(new URL("../src/data/skills.json", import.meta.url), "utf8")) as {
    slug: string;
    summary_zh: string;
  }[];
  const reactSummary = skills.find((skill) => skill.slug === "react-best-practices")?.summary_zh || "";
  const worktreeSummary = skills.find((skill) => skill.slug === "using-git-worktrees")?.summary_zh || "";
  assert.match(reactSummary, /React 与 Next\.js 性能约定/);
  assert.match(worktreeSummary, /单独的 git worktree/);
  const react = skillPageTitle("react-best-practices", "React best practices", "zh");
  assert.equal(react, "React 与 Next.js 性能约定（Vercel） | JustMCP");
  assert.equal(react.startsWith("React Best Practices"), false);
  assert.ok(react.length <= 60, react);
  const worktree = skillPageTitle("using-git-worktrees", "Using Git Worktrees", "zh");
  assert.equal(worktree, "列出并使用 git worktree | JustMCP");
  assert.equal(worktree.startsWith("Using Git Worktrees"), false);
  assert.ok(worktree.length <= 60, worktree);
  const reactDesc = skillPageDescription("react-best-practices", reactSummary, "zh");
  const worktreeDesc = skillPageDescription("using-git-worktrees", worktreeSummary, "zh");
  assert.match(reactDesc, /^Vercel 的 React 与 Next\.js 性能约定/);
  assert.equal(/^React Best Practices/.test(reactDesc), false);
  assert.equal(/^Using Git Worktrees/.test(worktreeDesc), false);
  assert.match(worktreeDesc, /git worktree add/);
  assert.ok(reactDesc.length <= 155, reactDesc);
  assert.ok(worktreeDesc.length <= 155, worktreeDesc);
  assert.equal(skillPageTitle("react-best-practices", "React best practices", "en"), "React Best Practices for React and Next.js | JustMCP");
  assert.equal(skillPageTitle("react-native", "React Native", "zh"), skillTitle("React Native", "zh"));
  assert.equal(banned.test(`${react} ${worktree} ${reactDesc} ${worktreeDesc}`), false);
});

test("Fetch lead uses the listing command and stays specific", () => {
  const lead = fetchLead({
    summary: "Fetch one URL and return its contents as markdown for an agent to read.",
    command: "uvx mcp-server-fetch",
    pypi: "mcp-server-fetch",
  });
  assert.match(lead, /^Fetch MCP Server\./);
  assert.match(lead, /uvx mcp-server-fetch/);
  assert.match(lead, /mcp-server-fetch/);
  assert.ok(lead.length <= 155, lead);
  assert.equal(serverTitle("Fetch", "en").includes("Fetch MCP Server"), true);
  assert.equal(banned.test(lead), false);
});

test("git worktree copy stays inside the official manual", () => {
  const blob = ["en", "zh"]
    .flatMap((locale) => {
      const copy = worktreeAnswer(locale as "en" | "zh");
      const faqs = worktreeFaqs(locale as "en" | "zh");
      return [copy.intro, copy.error, ...copy.commands.flatMap((item) => [item.text, item.example]), ...faqs.flatMap((item) => [item.q, item.a])];
    })
    .join("\n");
  for (const command of ["git worktree add", "git worktree list", "git worktree remove", "git worktree prune"]) {
    assert.match(blob, new RegExp(command));
  }
  assert.match(blob, /already used by worktree at/);
  assert.match(blob, /--force/);
  assert.match(blob, /git worktree add -b/);
  const flags = blob.match(/--[a-z0-9-]+/gi) || [];
  assert.deepEqual([...new Set(flags)], ["--force"]);
  assert.equal(/--ignore-other-worktrees|marketplace|市场|sourcetree/i.test(blob), false);
  assert.deepEqual(
    worktreeAnswer("en").commands.map((item) => item.example),
    ["git worktree add ../hotfix -b hotfix", "git worktree list", "git worktree remove ../hotfix", "git worktree prune"],
  );
  assert.equal(worktreeFaqs("en").length, 4);
  assert.equal(worktreeFaqs("zh").length, 4);
  assert.match(worktreeFaqs("en").map((item) => item.q).join("\n"), /different from git checkout/);
});

test("query titles stay within 60 characters without totals or banned words", () => {
  const titles = [
    skillPageTitle("react-best-practices", "React best practices", "en"),
    skillPageTitle("using-git-worktrees", "Using Git Worktrees", "en"),
    skillPageTitle("frameworks-on-cloudflare", "Frameworks On Cloudflare", "en"),
    serverPageTitle("stripe", "agent-toolkit", "Stripe MCP", "en"),
    serverPageTitle("siopenany", "stackoverflow-question-research-mcp", "Stackoverflow Question Research MCP", "en", "Search Stack Overflow questions by tag."),
    serverPageTitle("tavily-ai", "tavily-mcp", "Tavily MCP Server", "en"),
    serverPageTitle("modelcontextprotocol", "fetch", "Fetch", "en"),
    categoryPageTitle("leads-companies-jobs", "Companies, leads, and jobs", "en"),
    homeTitle("en"),
  ];
  for (const title of titles) {
    assert.ok(title.length <= 60, title);
    assert.match(title, /MCP/);
    assert.equal(banned.test(title), false, title);
    assert.equal(/\d/.test(title), false, title);
  }
  assert.equal(titles[0], "React Best Practices for React and Next.js | JustMCP");
  assert.equal(titles[1], "Git List Worktrees: Using Git Worktrees Skill | JustMCP");
  assert.equal(titles[3], "Stripe MCP Server (mcp.stripe.com): Setup & OAuth | JustMCP");
  assert.equal(titles[4], "Stack Overflow MCP: Search Questions by Tag | JustMCP");
  assert.equal(homeTitle("en"), "JustMCP (Just MCP): Find an MCP Server by Task");
  const descriptions = [
    skillPageDescription("react-best-practices", "Apply Vercel's React and Next.js performance guidelines while writing or reviewing UI code.", "en"),
    skillPageDescription("using-git-worktrees", "Do the work in a separate git worktree so the main checkout stays as it is.", "en"),
    serverPageDescription("stripe", "agent-toolkit", "en") || "",
    serverPageDescription("siopenany", "stackoverflow-question-research-mcp", "en") || "",
    serverPageDescription("tavily-ai", "tavily-mcp", "en") || "",
  ];
  for (const description of descriptions) {
    assert.ok(description.length > 0 && description.length <= 155, description);
    assert.equal(banned.test(description), false, description);
    assert.equal(/\b70\b/.test(description), false, description);
  }
});

test("server H1 contains MCP", () => {
  assert.equal(serverPageHeading("modelcontextprotocol", "fetch", "Fetch", ""), "Fetch MCP Server (mcp-server-fetch)");
  assert.equal(
    serverPageHeading("siopenany", "stackoverflow-question-research-mcp", "Stackoverflow Question Research MCP", "Search Stack Overflow questions by tag."),
    "Stack Overflow MCP: Question Research",
  );
  assert.equal(
    serverPageHeading("siopenany", "stackoverflow-question-research-mcp", "按标签搜索", "", "zh"),
    "Stack Overflow MCP：按标签搜索问题",
  );
  assert.match(serverPageTitle("siopenany", "stackoverflow-question-research-mcp", "按标签搜索", "zh"), /Stack Overflow MCP/);
  assert.equal(serverPageHeading("stripe", "agent-toolkit", "Stripe MCP", ""), "Stripe MCP Server");
  assert.equal(serverPageHeading("just-done", "just", "Just.", ""), "Just. MCP Server");
  for (const server of allListings()) {
    const text = [server.summary_en, server.description_en].filter(Boolean).join(" ");
    const heading = serverPageHeading(server.owner, server.slug, displayName(server, "en"), text);
    assert.match(heading, /mcp/i, `${server.owner}/${server.slug}: ${heading}`);
  }
});

test("skill outline drops numbering and document counts", () => {
  const markdown = readFileSync(new URL("../src/data/skill-docs/react-best-practices.md", import.meta.url), "utf8");
  const outline = skillOutline(markdown);
  assert.deepEqual(outline, [
    "Eliminating Waterfalls",
    "Bundle Size Optimization",
    "Server-Side Performance",
    "Client-Side Data Fetching",
    "Re-render Optimization",
    "Rendering Performance",
    "JavaScript Performance",
    "Advanced Patterns",
  ]);
  assert.equal(/\d/.test(outline.join(" ")), false);
  assert.equal(outline.join(" ").includes("70"), false);
  assert.equal(/full compiled document/i.test(outline.join(" ")), false);
  const intro = skillIntro({
    name: "React best practices",
    author: "Vercel",
    license: "MIT",
    summary: "Apply Vercel's React and Next.js performance guidelines while writing or reviewing UI code.",
    locale: "en",
  });
  assert.match(intro, /not an MCP server/);
  assert.equal(/\d/.test(intro), false);
  assert.equal(skillPageHeading("react-best-practices", "React best practices", "en"), "React best practices for React and Next.js");
  assert.equal(skillPageHeading("react-best-practices", "React best practices", "zh"), "React 与 Next.js 性能约定");
  assert.equal(skillPageHeading("using-git-worktrees", "Using Git Worktrees", "en"), "List and use git worktrees");
  assert.equal(skillPageHeading("using-git-worktrees", "Using Git Worktrees", "zh"), "列出并使用 git worktree");
});

test("skill to MCP links stay indexable and capped", () => {
  const listings = allListings();
  const skill = (slug: string) => SKILLS.find((item) => item.slug === slug);
  const stripe = relatedMcpForSkill(skill("stripe-docs")!, listings);
  assert.ok(stripe.some((item) => item.owner === "stripe" && item.slug === "agent-toolkit"));
  assert.ok(stripe.length <= 4);
  const pdf = relatedMcpForSkill(skill("pdf")!, listings);
  assert.ok(pdf.length > 0 && pdf.length <= 4);
  for (const item of pdf) {
    assert.equal(item.indexable, true);
    assert.match(`${item.name} ${item.summary_en}`, /pdf/i);
  }
  const docx = relatedMcpForSkill(skill("docx")!, listings);
  assert.ok(docx.length <= 4);
  for (const item of docx) {
    assert.equal(item.indexable, true);
    assert.match(`${item.name} ${item.summary_en}`, /docx|\bword\b|\boffice\b/i);
  }
  assert.deepEqual(relatedMcpForSkill({ slug: "not-a-real-skill", repo: "https://github.com/no-such-owner-xyz/none" }, listings), []);
  const view = readFileSync(new URL("../src/views/SkillDetail.astro", import.meta.url), "utf8");
  assert.match(view, /relatedMcp\.length > 0/);
  assert.doesNotMatch(view, /no related|没有相关/i);
});

test("query skill and server leads answer from listing text", () => {
  const stripe = skillPageTitle("stripe-docs", "Stripe docs", "en");
  const expo = skillPageTitle("expo-native-ui", "Expo Native Ui", "en");
  const spec = skillPageTitle("spec-driven-development", "Spec Driven Development", "en");
  const docx = skillPageTitle("docx", "Word documents", "en");
  const cloudflare = skillPageTitle("frameworks-on-cloudflare", "Frameworks On Cloudflare", "en");
  for (const title of [stripe, expo, spec, docx, cloudflare]) {
    assert.ok(title.length <= 60, title);
    assert.match(title, /MCP/);
    assert.equal(banned.test(title), false, title);
  }
  assert.match(stripe, /Stripe Docs Skill/);
  assert.match(stripe, /Not the Stripe MCP/);
  assert.match(expo, /Expo Native UI/);
  assert.match(spec, /Spec-Driven Development/);
  assert.match(docx, /DOCX Skill/);
  assert.match(cloudflare, /Cloudflare Workers/);
  assert.equal(skillPageHeading("expo-native-ui", "Expo Native Ui", "en"), "Expo Native UI");
  assert.equal(skillPageHeading("docx", "Word documents", "en"), "DOCX skill for Word documents");
  assert.equal(skillPageHeading("frameworks-on-cloudflare", "Frameworks On Cloudflare", "en"), "Frameworks on Cloudflare Workers");
  assert.match(skillPageHeading("spec-driven-development", "Spec Driven Development", "en"), /Spec-driven development/);
  assert.match(skillPageHeading("expo-native-ui", "Expo Native Ui", "zh"), /Expo Native UI/);
  const stripeLead = skillPageLead("stripe-docs", "en") || "";
  assert.match(stripeLead, /Stripe CLI/);
  assert.match(stripeLead, /not a Stripe MCP server/);
  assert.match(skillPageLead("expo-native-ui", "en") || "", /native iOS and Android/);
  assert.match(skillPageLead("spec-driven-development", "en") || "", /before code/);
  assert.match(skillPageLead("docx", "en") || "", /\.docx/);
  assert.match(skillPageLead("frameworks-on-cloudflare", "en") || "", /Cloudflare Workers/);
  assert.match(skillPageLead("frameworks-on-cloudflare", "en") || "", /not an MCP server/);
  const so = serverPageLead({
    owner: "siopenany",
    slug: "stackoverflow-question-research-mcp",
    locale: "en",
    command: "npx -y @openanysi/stackoverflow-question-research-mcp",
  }) || "";
  assert.match(so, /Stack Overflow MCP/);
  assert.match(so, /npx -y @openanysi\/stackoverflow-question-research-mcp/);
  assert.match(so, /OPENANY_API_KEY/);
  assert.ok(so.length <= 155, so);
  const gate = serverPageLead({ owner: "fortisil", slug: "gateco", locale: "en", command: "uvx gateco" }) || "";
  assert.match(gate, /permission-aware retrieval/);
  assert.match(gate, /uvx gateco/);
  assert.match(gate, /GATECO_API_KEY/);
  assert.doesNotMatch(gate, /gatekeeper|finviz/i);
  assert.ok(gate.length <= 155, gate);
  const fin = serverPageLead({ owner: "midasai", slug: "finvector", locale: "en", command: "https://api.finvector.ai/v1/mcp" }) || "";
  assert.match(fin, /SEC filings/);
  assert.match(fin, /does not mention Finviz/);
  assert.doesNotMatch(fin, /Finviz integration|integrates with Finviz/i);
  assert.ok(fin.length <= 155, fin);
  const contrast = listingContrast({
    leftSummary: "scrape and search",
    rightSummary: "web search and extract",
    leftTransport: "stdio",
    rightTransport: "stdio",
    leftAuth: "FIRECRAWL_API_KEY",
    rightAuth: "TAVILY_API_KEY",
    locale: "en",
  });
  assert.match(contrast, /stdio/);
  assert.match(contrast, /FIRECRAWL_API_KEY versus TAVILY_API_KEY/);
  assert.match(contrast, /summaries are not the same/);
  assert.equal(banned.test(`${stripeLead} ${so} ${gate} ${fin} ${contrast}`), false);
});

test("site schema names Just MCP", () => {
  assert.deepEqual(websiteJsonLd("Find an MCP by the task.").alternateName, ["Just MCP", "JustMCP directory"]);
  assert.deepEqual(organizationJsonLd().alternateName, ["Just MCP", "JustMCP directory"]);
});

test("Codex page lede answers how to add an MCP server", () => {
  const codex = GUIDES.find((guide) => guide.slug === "codex");
  assert.ok(codex);
  assert.equal(codex.title_en, "Add an MCP server to Codex");
  assert.match(codex.lede_en, /codex mcp add/);
  assert.match(codex.lede_en, /--url/);
  assert.match(codex.lede_en, /codex mcp add <name> -- <command>/);
  assert.ok(codex.lede_en.length <= 155, codex.lede_en);
  assert.match(codex.lede_zh, /codex mcp add/);
  assert.ok(codex.lede_zh.length <= 155, codex.lede_zh);
  assert.equal(banned.test(`${codex.lede_en} ${codex.lede_zh}`), false);
});
