/**
 * Add a batch of public, recently updated MCP servers.
 * Checks the public GitHub page, the commit feed, and a README.
 * Does not send a GitHub token. Writes servers/<owner>/<slug>.json.
 *
 *   node scripts/add-quality-servers.mjs --limit 160
 */
import fs from "node:fs";
import path from "node:path";
import { classifySignals, loadOverrides } from "./lib/classify.mjs";
import { ROOT, SERVERS_DIR, checkSummary, repoParts, walkListings } from "./lib/rules.mjs";

const limit = numberArg("--limit", 160);
const maxPages = numberArg("--max-pages", 80);
const REGISTRY = "https://registry.modelcontextprotocol.io/v0/servers";
const AWESOME = "https://raw.githubusercontent.com/punkpeye/awesome-mcp-servers/main/README.md";
const CUTOFF = Date.now() - 366 * 24 * 60 * 60 * 1000;

function numberArg(flag, fallback) {
  const index = process.argv.indexOf(flag);
  if (index < 0) return fallback;
  const value = Number(process.argv[index + 1]);
  if (!Number.isFinite(value) || value < 1) process.exit(1);
  return value;
}

function strip(text) {
  return String(text || "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[`*_>#]/g, "")
    .replace(/\bmarketplace\b/gi, "directory")
    .replace(/\b(best|#1|number one|guaranteed|guarantee)\b/gi, "")
    .replace(/最好|第一|保证/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clamp(text, max) {
  const clean = String(text || "").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max).replace(/\s+\S*$/, "").replace(/[,\s;:]+$/, "");
  return cut.length >= 20 ? cut : clean.slice(0, max);
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const LEAD_VERB =
  /^(read|search|fetch|query|list|look up|check|convert|run|get|find|browse|scrape|extract|monitor|track|compare|translate|summarize|inspect|parse|send|create|manage|sync|download|build|deploy|import|publish|schedule|draft|diagnose|configure|generate|control|transcribe|capture|map|turn|write|call|add|open|reply|scaffold|move|group|remove|install|review|drive|automate)\b/i;

function summaryFrom(description, title) {
  let sentence = strip(description).split(/(?<=[.!?])\s/)[0] || "";
  sentence = sentence.replace(/[.]+$/, "");
  sentence = sentence.replace(/^(free|the|a|an)\s+/i, "");
  if (sentence.length < 24) sentence = strip(description);
  sentence = sentence.replace(/\bfree\b/gi, "").replace(/\$0[^.,;]*/g, "").replace(/\s+/g, " ").trim();
  if (!LEAD_VERB.test(sentence)) {
    const head = sentence.slice(0, 64).toLowerCase();
    let verb = "Look up";
    if (/law|court|record|patent|permit|article|ruling|regulation/.test(head)) verb = "Search";
    else if (/price|metric|sql|analytics|benchmark|report/.test(head)) verb = "Query";
    else if (/crm|calendar|email|contact|inbox|task|workflow/.test(head)) verb = "Manage";
    else if (/image|video|audio|film|storyboard/.test(head)) verb = "Generate";
    else if (/device|android|ios|browser/.test(head)) verb = "Control";
    else if (/deploy|host/.test(head)) verb = "Deploy";
    else if (/memory|sync/.test(head)) verb = "Sync";
    sentence = `${verb} ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}`;
  } else {
    sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  }
  let summary = clamp(sentence, 159);
  if (!/[.!?]$/.test(summary)) summary += ".";
  if (summary.length < 20) summary = `Look up ${title} results for the task in the repository.`;
  return clamp(summary, 160);
}

const existingRepos = new Set();
const existingNames = new Set();
const takenPaths = new Set();
for (const item of walkListings()) {
  if (!item.data) continue;
  const parts = repoParts(item.data.repo || "");
  if (parts) existingRepos.add(`${parts.owner}/${parts.name}`.toLowerCase());
  if (item.data.registry_name) existingNames.add(item.data.registry_name.toLowerCase());
  if (item.data.name) existingNames.add(item.data.name.toLowerCase());
  takenPaths.add(`${item.owner}/${item.slug}`.toLowerCase());
  existingNames.add(`${item.owner}/${item.slug}`.toLowerCase());
}
const importedPath = path.join(ROOT, "src/data/imported-servers.json");
if (fs.existsSync(importedPath)) {
  for (const item of JSON.parse(fs.readFileSync(importedPath, "utf8"))) {
    const parts = repoParts(item.repo || "");
    if (parts) existingRepos.add(`${parts.owner}/${parts.name}`.toLowerCase());
    if (item.registry_name) existingNames.add(String(item.registry_name).toLowerCase());
    if (item.name) existingNames.add(String(item.name).toLowerCase());
    if (item.owner && item.slug) takenPaths.add(`${item.owner}/${item.slug}`.toLowerCase());
  }
}

async function getText(url) {
  const response = await fetch(url, {
    redirect: "follow",
    headers: { "user-agent": "justmcp-catalog" },
    signal: AbortSignal.timeout(20_000),
  });
  return { ok: response.ok, status: response.status, text: response.ok ? await response.text() : "" };
}

async function verifyRepo(owner, name) {
  const page = await getText(`https://github.com/${owner}/${name}`);
  if (page.status === 404) return { ok: false, reason: "not_found" };
  if (!page.ok) return { ok: false, reason: `page_${page.status}` };
  if (/This repository was archived/i.test(page.text)) return { ok: false, reason: "archived" };
  const atom = await getText(`https://github.com/${owner}/${name}/commits.atom`);
  if (!atom.ok) return { ok: false, reason: "no_commits" };
  const updated = atom.text.match(/<updated>([^<]+)<\/updated>/);
  const pushed = updated ? Date.parse(updated[1]) : NaN;
  if (!Number.isFinite(pushed) || pushed < CUTOFF) return { ok: false, reason: "stale" };
  const branch = (atom.text.match(/\/commits\/([^<"\s]+)/) || [])[1] || "HEAD";
  let readme = false;
  for (const file of ["README.md", "readme.md", "README.rst", "README"]) {
    const raw = await fetch(`https://raw.githubusercontent.com/${owner}/${name}/${branch}/${file}`, {
      method: "GET",
      headers: { "user-agent": "justmcp-catalog" },
      signal: AbortSignal.timeout(15_000),
    });
    if (raw.ok) {
      readme = true;
      break;
    }
  }
  if (!readme) return { ok: false, reason: "no_readme" };
  return { ok: true, pushed: new Date(pushed).toISOString().slice(0, 10) };
}

async function packageExists(kind, name) {
  const url = kind === "npm"
    ? `https://registry.npmjs.org/${name.replace("/", "%2F")}`
    : `https://pypi.org/pypi/${encodeURIComponent(name)}/json`;
  const response = await fetch(url, { method: "GET", signal: AbortSignal.timeout(15_000) });
  return response.ok;
}

async function remoteReachable(url) {
  if (!url.startsWith("https://") || /[{}\s]/.test(url)) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, { method: "HEAD", redirect: "follow", signal: controller.signal });
    if ([200, 201, 204, 301, 302, 303, 307, 308, 401, 403, 405].includes(response.status)) return true;
    if (response.status === 404) return false;
    const get = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal });
    return [200, 201, 204, 401, 403, 405].includes(get.status);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function installOf(server) {
  const pkg = (server.packages || []).find((item) => item?.identifier);
  const remote = (server.remotes || []).find((item) => item?.url && String(item.url).startsWith("https://"));
  if (pkg?.registryType === "npm") {
    return { transport: "stdio", install: { npm: pkg.identifier, command: "npx", args: ["-y", pkg.identifier] } };
  }
  if (pkg?.registryType === "pypi") {
    return { transport: "stdio", install: { pypi: pkg.identifier, command: "uvx", args: [pkg.identifier] } };
  }
  if (pkg?.registryType === "oci") {
    return { transport: "stdio", install: { docker: pkg.identifier } };
  }
  if (remote?.url && !/[?&](utm_|api_key|token|key)=/i.test(remote.url)) {
    const url = remote.url.split("?")[0];
    if (!url.startsWith("https://") || /[{}\s]/.test(url)) return null;
    const type = remote.type === "sse" ? "sse" : "streamable-http";
    return { transport: type, install: { url } };
  }
  return null;
}

const candidates = [];
let cursor = "";
for (let page = 0; page < maxPages; page += 1) {
  const url = new URL(REGISTRY);
  url.searchParams.set("version", "latest");
  url.searchParams.set("limit", "100");
  if (cursor) url.searchParams.set("cursor", cursor);
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) break;
  const body = await response.json();
  for (const row of body.servers || []) {
    const server = row.server;
    if (!server?.name || !strip(server.description)) continue;
    candidates.push({ source: "registry", server });
  }
  cursor = body.metadata?.nextCursor || "";
  if (!cursor) break;
  process.stdout.write(`registry page ${page + 1} candidates ${candidates.length}\n`);
}

try {
  const awesome = await getText(AWESOME);
  const lines = awesome.text.split("\n");
  for (const line of lines) {
    const link = line.match(/\[([^\]]+)]\((https:\/\/github\.com\/([^/]+)\/([^/)\s]+))/);
    if (!link) continue;
    const description = strip(line.replace(/\[[^\]]+]\([^)]+\)/g, "")).replace(/^[-:\s]+/, "");
    if (description.length < 20) continue;
    candidates.push({
      source: "awesome-mcp-servers",
      server: {
        name: `github.${link[3]}/${link[4].replace(/\.git$/, "")}`,
        title: link[1],
        description,
        repository: { url: `https://github.com/${link[3]}/${link[4].replace(/\.git$/, "")}` },
        packages: [],
        remotes: [],
      },
    });
  }
} catch {
  process.stdout.write("awesome list unavailable\n");
}

const overrides = loadOverrides();
const written = [];
const skips = {};
function skip(reason) {
  skips[reason] = (skips[reason] || 0) + 1;
}

let index = 0;
async function worker() {
  while (index < candidates.length && written.length < limit) {
    const current = candidates[index];
    index += 1;
    const server = current.server;
    const description = strip(server.description);
    if (description.length < 20) {
      skip("short");
      continue;
    }
    const parts = repoParts(String(server.repository?.url || "").replace(/\.git$/, "").replace(/\/$/, ""));
    if (!parts) {
      skip("no_repo");
      continue;
    }
    const repoKey = `${parts.owner}/${parts.name}`.toLowerCase();
    if (existingRepos.has(repoKey) || existingNames.has(server.name.toLowerCase())) {
      skip("duplicate");
      continue;
    }
    if (current.source !== "registry") {
      skip("awesome_unverified_install");
      continue;
    }
    const chosen = installOf(server);
    if (!chosen) {
      skip("no_install");
      continue;
    }
    if (chosen.install.npm && !/^[A-Za-z0-9_@/.-]+$/.test(chosen.install.npm)) {
      skip("bad_install");
      continue;
    }
    existingRepos.add(repoKey);
    let check;
    try {
      check = await verifyRepo(parts.owner, parts.name);
    } catch {
      skip("network");
      continue;
    }
    if (!check.ok) {
      skip(check.reason);
      continue;
    }
    try {
      if (chosen.install.url && !(await remoteReachable(chosen.install.url))) {
        skip("remote");
        continue;
      }
      if (chosen.install.npm && !(await packageExists("npm", chosen.install.npm))) {
        skip("npm");
        continue;
      }
      if (chosen.install.pypi && !(await packageExists("pypi", chosen.install.pypi))) {
        skip("pypi");
        continue;
      }
    } catch {
      skip("network");
      continue;
    }
    const title = clamp(strip(server.title || parts.name), 60);
    const summary = summaryFrom(description, title);
    if (checkSummary(summary, "en").length) {
      skip("summary");
      continue;
    }
    const owner = parts.owner.toLowerCase();
    let slug = slugify(server.name.split("/").pop() || parts.name);
    if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(owner)) {
      skip("slug");
      continue;
    }
    let pathKey = `${owner}/${slug}`;
    if (takenPaths.has(pathKey)) {
      slug = slugify(`${parts.name}-${slug}`).slice(0, 80);
      pathKey = `${owner}/${slug}`;
    }
    if (!slug || takenPaths.has(pathKey) || existingNames.has(title.toLowerCase())) {
      skip("duplicate");
      continue;
    }
    const classified = classifySignals({
      registryName: server.name,
      text: `${title} ${description} ${server.name}`,
      primary: `${title} ${description}`,
      overrides,
    });
    const entry = {
      name: title,
      repo: `https://github.com/${parts.owner}/${parts.name}`,
      summary_en: summary,
      categories: [classified.category],
      tasks: classified.tasks.slice(0, 5),
      transport: chosen.transport,
      install: chosen.install,
      thin: true,
      status: "active",
      added: "2026-12-15",
    };
    if (current.source === "registry") entry.registry_name = server.name;
    if (server.repository?.subfolder && /^\S+$/.test(server.repository.subfolder)) entry.subfolder = server.repository.subfolder;
    const dir = path.join(SERVERS_DIR, owner);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${slug}.json`), `${JSON.stringify(entry, null, 2)}\n`);
    existingRepos.add(repoKey);
    existingNames.add(server.name.toLowerCase());
    existingNames.add(title.toLowerCase());
    takenPaths.add(pathKey);
    written.push(pathKey);
    process.stdout.write(`wrote ${written.length} ${pathKey}\n`);
  }
}

await Promise.all(Array.from({ length: 8 }, () => worker()));
fs.writeFileSync(
  "/tmp/justmcp-add-servers.json",
  JSON.stringify({ written: written.length, skips, scanned: candidates.length }, null, 2),
);
console.log(JSON.stringify({ written: written.length, skips, scanned: candidates.length }, null, 2));
