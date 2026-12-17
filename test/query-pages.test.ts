import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { REACT_PRACTICES, reactPracticeIntro } from "../src/content/react-practices.ts";
import { SPEC_INSTALL_NPX, SPEC_RELATED, specUseCases } from "../src/content/spec-skill.ts";
import { CODEX_DOCS, CODEX_HTTP_TOML, CODEX_LISTING_IDS, CODEX_REMOTE_EXAMPLE, CODEX_STDIO_ADD, CODEX_STDIO_TOML } from "../src/content/codex-mcp.ts";
import { FETCH_DOCKER, FETCH_PIP, FETCH_PYTHON, FETCH_UVX } from "../src/content/fetch-page.ts";
import { SONGWRITER_LEAD, SONGWRITER_URL } from "../src/content/songwriter.ts";
import { TAVILY_DOC_TOOLS, TAVILY_LOCAL, TAVILY_REMOTE, TAVILY_REMOTE_COMMANDS } from "../src/content/tavily-page.ts";
import { worktreeSkillLead } from "../src/content/worktree-skill.ts";
import { skillOutline } from "../src/lib/skill-md.ts";
import { alternatesFor } from "../src/lib/seo.ts";
import { serverPageLead, skillPageDescription, skillPageLead } from "../src/lib/titles.ts";

const banned = /marketplace|市场|first directory|only directory|唯一|第一家/i;

test("react practices follow the skill outline and stay off catalog totals", () => {
  const markdown = readFileSync(new URL("../src/data/skill-docs/react-best-practices.md", import.meta.url), "utf8");
  assert.deepEqual(
    REACT_PRACTICES.map((item) => item.en),
    skillOutline(markdown),
  );
  const blob = [
    reactPracticeIntro("en"),
    reactPracticeIntro("zh"),
    ...REACT_PRACTICES.flatMap((item) => [item.en, item.zh, ...item.rules.flatMap((rule) => [rule.id, rule.en, rule.zh])]),
  ].join("\n");
  assert.equal(/\b70\b/.test(blob), false);
  assert.equal(banned.test(blob), false);
  assert.match(blob, /async-parallel/);
  assert.match(blob, /Promise\.all/);
  assert.match(reactPracticeIntro("zh"), /性能约定/);
  const zh = skillPageDescription("react-best-practices", "在编写或复查界面代码时采用 Vercel 的 React 与 Next.js 性能约定。", "zh");
  assert.match(zh, /^Vercel 的 React 与 Next\.js 性能约定/);
  assert.equal(zh.includes("React Best Practices (Vercel)"), false);
  const en = skillPageLead("react-best-practices", "en") || "";
  assert.match(en, /waterfalls/);
  assert.ok(en.length <= 155, en);
});

test("spec and tavily copy names verified installs and related pages", () => {
  const spec = specUseCases("en").map((item) => item.body).join(" ");
  assert.match(spec, /before a person has reviewed|reviewed the current/);
  assert.match(spec, /30 minutes/);
  assert.match(spec, /single-line fix/);
  assert.match(SPEC_INSTALL_NPX, /npx skills add/);
  assert.ok(SPEC_RELATED.includes("planning-and-task-breakdown"));
  assert.equal(TAVILY_REMOTE, "https://mcp.tavily.com/mcp/");
  assert.equal(TAVILY_LOCAL, "npx -y tavily-mcp@latest");
  assert.ok(TAVILY_REMOTE_COMMANDS.some((line) => line.includes("codex mcp add tavily --url")));
  assert.deepEqual(
    TAVILY_DOC_TOOLS.map((tool) => tool.name),
    ["tavily_search", "tavily_extract", "tavily_crawl", "tavily_map", "tavily_research"],
  );
  const view = readFileSync(new URL("../src/views/SkillDetail.astro", import.meta.url), "utf8");
  assert.match(view, /Stripe MCP server/);
  assert.match(view, /embedEnglishDoc/);
  assert.match(view, /serverPath\(locale, stripeServer\)/);
  assert.match(view, /https:\/\/mcp\.stripe\.com/);
  const detail = readFileSync(new URL("../src/views/Detail.astro", import.meta.url), "utf8");
  assert.match(detail, /firecrawl-vs-tavily/);
  assert.match(detail, /TAVILY_REMOTE/);
  const joined = `${spec} ${specUseCases("zh").map((item) => item.body).join(" ")}`;
  assert.equal(banned.test(joined), false);
});

test("git worktree English answer comes from the skill and hreflang points at it", () => {
  const en = worktreeSkillLead("en");
  const zh = worktreeSkillLead("zh");
  assert.match(en, /git rev-parse --git-dir/);
  assert.match(en, /git rev-parse --git-common-dir/);
  assert.match(en, /ls -d \.worktrees/);
  assert.match(en, /git worktree add/);
  assert.equal(/git worktree list|git worktree remove|git worktree prune/.test(en), false);
  assert.equal(zh.startsWith("Using Git Worktrees"), false);
  assert.match(zh, /git worktree add/);
  assert.equal(skillPageLead("using-git-worktrees", "en"), en);
  const alts = alternatesFor("/skills/using-git-worktrees/", true);
  const english = alts.find((item) => item.hreflang === "en")?.href;
  const fallback = alts.find((item) => item.hreflang === "x-default")?.href;
  assert.equal(english, "https://justmcp.openany.si/skills/using-git-worktrees/");
  assert.equal(fallback, english);
  assert.equal(alts.some((item) => item.hreflang === "zh-Hans" && item.href.endsWith("/zh/skills/using-git-worktrees/")), true);
  const view = readFileSync(new URL("../src/views/SkillDetail.astro", import.meta.url), "utf8");
  assert.match(view, /embedEnglishDoc = !\(zh && \(reactPage \|\| Boolean\(worktree\)\)\)/);
  assert.equal(banned.test(`${en} ${zh}`), false);
});

test("codex, fetch, and songwriter pages cite their sources", () => {
  assert.equal(CODEX_DOCS, "https://learn.chatgpt.com/docs/extend/mcp");
  assert.match(CODEX_STDIO_ADD, /codex mcp add <server-name> -- <stdio server-command>/);
  assert.match(CODEX_REMOTE_EXAMPLE, /codex mcp add example --url https:\/\/mcp\.example\.com/);
  assert.match(CODEX_STDIO_TOML, /\[mcp_servers\.context7\]/);
  assert.match(CODEX_HTTP_TOML, /\[mcp_servers\.figma\]/);
  assert.deepEqual(CODEX_LISTING_IDS, ["modelcontextprotocol/fetch", "tavily-ai/tavily-mcp", "stripe/agent-toolkit"]);
  assert.equal(FETCH_UVX, "uvx mcp-server-fetch");
  assert.equal(FETCH_PIP, "pip install mcp-server-fetch");
  assert.equal(FETCH_PYTHON, "python -m mcp_server_fetch");
  assert.equal(FETCH_DOCKER, "docker run -i --rm mcp/fetch");
  assert.equal(SONGWRITER_URL, "https://mcp.onmusic.ai/songwriter");
  const lead = serverPageLead({ owner: "onkasolutions", slug: "songwriter", locale: "en", command: SONGWRITER_URL }) || "";
  assert.equal(lead, SONGWRITER_LEAD);
  assert.match(lead, /free, no-sign-in, text-only/);
  assert.ok(lead.length <= 155, lead);
  assert.equal(banned.test(`${lead} ${CODEX_STDIO_TOML} ${CODEX_HTTP_TOML}`), false);
  const guide = readFileSync(new URL("../src/views/Guide.astro", import.meta.url), "utf8");
  assert.match(guide, /CODEX_DOCS/);
  assert.match(guide, /codexListings/);
  const detail = readFileSync(new URL("../src/views/Detail.astro", import.meta.url), "utf8");
  assert.match(detail, /FETCH_UVX_CONFIG/);
  assert.match(detail, /SONGWRITER_README/);
});
