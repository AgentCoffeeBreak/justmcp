import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { compareSkillsNewest } from "../src/lib/skill-order.ts";
import { renderSkillMarkdown } from "../src/lib/skill-md.ts";

const skills = JSON.parse(readFileSync(new URL("../src/data/skills.json", import.meta.url), "utf8")) as {
  slug: string;
  summary_en: string;
  summary_zh: string;
  source_url: string;
  license: string;
  path: string;
  install: string;
  install_command: string;
  files: string[];
  updated?: string;
  added?: string;
}[];

test("All Skills order is newest catalog added date, then slug", () => {
  const olderPush = { slug: "older-push", added: "2026-12-10", updated: "2026-12-12T00:00:00Z" };
  const newerCatalog = { slug: "newer-catalog", added: "2026-12-13", updated: "2026-01-01T00:00:00Z" };
  const sameDayLaterSlug = { slug: "zeta", added: "2026-12-13", updated: "2026-12-13T00:00:00Z" };
  const ordered = [olderPush, sameDayLaterSlug, newerCatalog].sort(compareSkillsNewest);
  assert.deepEqual(ordered.map((skill) => skill.slug), ["newer-catalog", "zeta", "older-push"]);

  for (const skill of skills) assert.match(skill.added || "", /^\d{4}-\d{2}-\d{2}$/);
  const catalog = [...skills].sort(compareSkillsNewest);
  for (let i = 1; i < catalog.length; i += 1) {
    const prev = catalog[i - 1]!;
    const next = catalog[i]!;
    const byDate = (next.added || "").localeCompare(prev.added || "");
    assert.ok(byDate <= 0, `${prev.slug} should be at least as new as ${next.slug}`);
    if (byDate === 0) assert.ok(prev.slug.localeCompare(next.slug) <= 0);
  }
});

test("skill entries point at a confirmed SKILL.md and a named license", () => {
  const slugs = new Set<string>();
  for (const skill of skills) {
    assert.equal(slugs.has(skill.slug), false);
    slugs.add(skill.slug);
    assert.match(skill.source_url, /\/SKILL\.md$/);
    assert.match(skill.path, /SKILL\.md$/);
    assert.ok(["Apache-2.0", "MIT", "MPL-2.0", "ISC"].includes(skill.license));
    assert.match(skill.install_command, /^npx skills add https:\/\/github\.com\//);
    assert.ok(skill.files.includes("SKILL.md"));
    assert.equal(/marketplace/i.test(skill.summary_en + skill.summary_zh + skill.install + skill.install_command), false);
    assert.equal(/\b\d+\+?\s+skills\b/i.test(skill.summary_en), false);
  }
});

test("a table row after a wrapped cell still renders", () => {
  const markdown = [
    "| Criteria | Autopilot | Standard |",
    "| --- | --- | --- |",
    "| Pricing | Pay per pod | Pay per node |",
    ": : request : :",
    "| Node customization | Via ComputeClasses | Full control |",
  ].join("\n");
  const started = Date.now();
  const html = renderSkillMarkdown(markdown, "https://example.com/skill/");
  assert.ok(Date.now() - started < 1000);
  assert.match(html, /Node customization/);
  assert.match(html, /ComputeClasses/);
});

test("every copied SKILL.md renders without stalling", () => {
  const started = Date.now();
  for (const file of readdirSync(new URL("../src/data/skill-docs/", import.meta.url))) {
    if (!file.endsWith(".md")) continue;
    const markdown = readFileSync(new URL(`../src/data/skill-docs/${file}`, import.meta.url), "utf8");
    const html = renderSkillMarkdown(markdown, "https://example.com/skill/");
    assert.equal(html.length > 0, true, file);
  }
  assert.ok(Date.now() - started < 5000);
});
