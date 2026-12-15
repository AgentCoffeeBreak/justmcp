function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveLink(href: string, base: string): string {
  if (/^(https?:|mailto:|#)/.test(href)) return href;
  const clean = href.replace(/^\.\//, "");
  return `${base}${clean}`;
}

function inline(text: string, base: string): string {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const url = resolveLink(href, base);
      return `<a href="${url}">${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^\*])\*([^*]+)\*/g, "$1<em>$2</em>");
}

function stripFrontmatter(markdown: string): string {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

/** Render a SKILL.md body. HTML from the file is escaped. Relative links point at the source tree. */
export function renderSkillMarkdown(markdown: string, linkBase: string): string {
  const base = linkBase.endsWith("/") ? linkBase : `${linkBase}/`;
  const source = stripFrontmatter(markdown).replace(/\r\n/g, "\n").trim();
  const blocks: string[] = [];
  const text = source.replace(/```([^\n]*)\n([\s\S]*?)```/g, (_, _lang, code) => {
    const html = `<pre><code>${escapeHtml(String(code).replace(/\n$/, ""))}</code></pre>`;
    blocks.push(html);
    return `\n\n@@BLOCK${blocks.length - 1}@@\n\n`;
  });

  const lines = text.split("\n");
  const html: string[] = [];
  let i = 0;

  const flushParagraph = (buf: string[]) => {
    const joined = buf.join(" ").trim();
    if (joined) html.push(`<p>${inline(joined, base)}</p>`);
    buf.length = 0;
  };

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const block = line.match(/^@@BLOCK(\d+)@@$/);
    if (block) {
      html.push(blocks[Number(block[1])] ?? "");
      i += 1;
      continue;
    }
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = Math.min(6, heading[1].length + 1);
      html.push(`<h${level}>${inline(heading[2], base)}</h${level}>`);
      i += 1;
      continue;
    }
    if (/^\|/.test(line)) {
      const raw: string[] = [];
      while (i < lines.length && (/^\|/.test(lines[i] ?? "") || /^:/.test(lines[i] ?? ""))) {
        raw.push(lines[i] ?? "");
        i += 1;
      }
      const rows = raw
        .filter((row) => row.startsWith("|"))
        .map((row) =>
          row
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((cell) => cell.trim()),
        )
        .filter((row) => !row.every((cell) => /^:?-{3,}:?$/.test(cell)));
      if (rows.length > 0) {
        const [head, ...rest] = rows;
        html.push(
          `<div class="table-wrap"><table><thead><tr>${head.map((cell) => `<th>${inline(cell, base)}</th>`).join("")}</tr></thead><tbody>${rest
            .map((row) => `<tr>${row.map((cell) => `<td>${inline(cell, base)}</td>`).join("")}</tr>`)
            .join("")}</tbody></table></div>`,
        );
      }
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i] ?? "")) {
        items.push(`<li>${inline((lines[i] ?? "").replace(/^[-*]\s+/, ""), base)}</li>`);
        i += 1;
      }
      html.push(`<ul>${items.join("")}</ul>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? "")) {
        items.push(`<li>${inline((lines[i] ?? "").replace(/^\d+\.\s+/, ""), base)}</li>`);
        i += 1;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }
    if (line.startsWith(">")) {
      const quote: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith(">")) {
        quote.push((lines[i] ?? "").replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote><p>${inline(quote.join(" "), base)}</p></blockquote>`);
      continue;
    }
    const para: string[] = [];
    const paragraphStart = i;
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() &&
      !/^(#{1,6})\s+/.test(lines[i] ?? "") &&
      !/^[-*]\s+/.test(lines[i] ?? "") &&
      !/^\d+\.\s+/.test(lines[i] ?? "") &&
      !/^@@BLOCK/.test(lines[i] ?? "") &&
      !/^\|/.test(lines[i] ?? "") &&
      !(lines[i] ?? "").startsWith(">")
    ) {
      para.push(lines[i] ?? "");
      i += 1;
    }
    if (i === paragraphStart) {
      html.push(`<p>${inline(line, base)}</p>`);
      i += 1;
      continue;
    }
    flushParagraph(para);
  }
  return html.join("\n");
}

export function skillTreeUrl(repo: string, skillPath: string): string {
  const folder = skillPath.replace(/\/SKILL\.md$/, "");
  return `${repo}/tree/main/${folder}`;
}
