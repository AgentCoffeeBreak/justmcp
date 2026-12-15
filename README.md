# JustMCP

JustMCP is a neutral, open directory of [MCP](https://modelcontextprotocol.io/) servers. The site is [https://justmcp.openany.si](https://justmcp.openany.si). English pages are at the root. Chinese pages are under `/zh/` and exist only when a listing has a Chinese summary.

Listings are data, one JSON file per server under `servers/<owner>/<slug>.json`. Code and data in this repository are [Apache-2.0](LICENSE). Submitting a listing means that data file is Apache-2.0 as well.

The site does not proxy MCP servers and does not call them. Third-party pages do not promote OpenAny. The header and footer link (“Powered by OpenAny” / “由 OpenAny 提供”) and the About page are the site-level mentions. Pages for servers published by OpenAny are labeled and can explain `OPENANY_API_KEY`. Ordering does not read that label.

Star counts, user counts, and ratings are not invented. A star count appears only when a build has fetched it and it is at least 10. This MVP does not fetch stars, so the pages do not show them.

## Submit a server or a skill

Three ways, same review. Nothing merges automatically. Merges usually happen within 2 days. That is a target, not a guarantee.

Before review, star [siopenany/justmcp](https://github.com/siopenany/justmcp) and open the pull request from your [fork](https://github.com/siopenany/justmcp/fork). The same two steps apply to an MCP server and to a skill. See [CONTRIBUTING.md](CONTRIBUTING.md).

**Pull request.** Star the repository, fork it, add `servers/<owner>/<slug>.json`, and open the pull request from that fork. `<owner>` is the GitHub owner of the source repository, in lowercase. The schema is [`schema/server.v1.json`](schema/server.v1.json). Use the pull request template checklist. Do not set `first_party`.

**Issue.** If you cannot open a pull request, use the [Submit an MCP server](https://github.com/siopenany/justmcp/issues/new?choose) form. A workflow opens a pull request labeled `from-issue` and does not merge it.

**Agent.** Give your agent this sentence:

```
Submit the MCP in this repo to JustMCP, following the instructions at https://justmcp.openany.si/submit.md.
```

[`submit.md`](submit.md) is also published at `/submit.md`. It tells the agent how to read the repo, write the JSON, and open the pull request with your `gh` login. A CLI named `@openany/justmcp` is planned for later and is not in this repository.

Questions: [team@openany.si](mailto:team@openany.si) or [GitHub Issues](https://github.com/siopenany/justmcp/issues).

## Local development

Node.js 22 or newer.

```sh
npm install
npm test
npm run validate
npm run build
npm run preview
```

`npm run validate:online` also checks that each GitHub repository, npm or PyPI package, registry id, and remote URL exists. CI runs that check. It does not execute code from a pull request.

The dev server is `npm run dev` (Astro). Search works from the directory data on the page. The Pagefind index is built by `npm run build`.

### Data scripts

```sh
# Rewrite the 88 OpenAny listings from a local just-mcps checkout.
JUST_MCPS_DIR=/path/to/just-mcps npm run seed:first-party

# Import thin listings from the official MCP Registry.
# Default cap is 3000 files per run. The sample in git used a smaller limit.
node scripts/import-registry.mjs --limit 40 --max-pages 20
```

Imported listings set `"thin": true`. Those pages are `noindex` and stay out of the sitemap until someone completes the summary, tools, and prompts and removes `thin`. The site build also refuses to emit more than 3,000 detail pages.

## Search engines

Real pages are indexable. `robots.txt` allows crawlers and points at `/sitemap.xml`. Thin registry imports stay `noindex` and out of the sitemap. `/search/` and `/submit.md` stay `noindex`.

Set the Actions variable `SITE_NOINDEX` to `true` only to put the whole site back behind `noindex`. Any other value, including leaving it unset, keeps indexing on.

Cloudflare can still block crawlers outside this repository: AI Crawl Control, “Block AI bots”, a custom WAF rule, or a managed robots.txt. Those are dashboard settings, not files in this repo.

## Deploy

The site is a static build in `dist/`, deployed to the existing Cloudflare Worker named `justmcp`. Static files are [Workers static assets](https://developers.cloudflare.com/workers/static-assets/). `worker/index.ts` runs for the paths in `assets.run_worker_first`: `/api/*`, `/mcp`, the old sitemap path, and `/servers/midplaneai/*`. It records view counts in D1 and redirects the old Midplane path. `wrangler.jsonc` does not declare routes or a custom domain, so DNS is left as it is. `workers_dev` and `preview_urls` stay false. The custom domain `justmcp.openany.si` should stay attached to that Worker in the dashboard.

View counts use one D1 database. Create it in this account only, then paste the id into `wrangler.jsonc`:

```sh
npx wrangler d1 create justmcp-views
npx wrangler d1 execute justmcp-views --remote --file=migrations/0001_listing_views.sql
```

Expected binding:

```jsonc
"d1_databases": [
  {
    "binding": "VIEWS_DB",
    "database_name": "justmcp-views",
    "database_id": "<id printed by wrangler d1 create>",
    "migrations_dir": "migrations"
  }
]
```

`database_id` is `b387ff64-7fc3-4b5e-9c8a-bb233fab2c1a` (`justmcp-views`). The `listing_views` table is already created. Do not bind `alephant_*`, `comunion-dev`, or `image-versions`.

Do this once, as the account owner:

1. Create an API token on the Cloudflare account that owns the `justmcp` Worker.
   - Permission: **Account → Workers Scripts → Edit**
   - Scope: that account only
   - A Workers Scripts Edit token can upload the script. Attaching the `VIEWS_DB` binding may also require **Account → D1 → Edit**. If deploy reports an authentication or binding error, add that D1 permission on the same token. Do not add zone DNS or account-wide admin permissions.
2. In this GitHub repository, add Actions secrets:
   - `CLOUDFLARE_API_TOKEN` — the token
   - `CLOUDFLARE_ACCOUNT_ID` — the account id (Workers overview, or the dashboard URL)
3. Push to `main`, or run the Deploy workflow.

If either secret is missing, the workflow builds and then skips deploy with a log line. It does not fail the job for a missing token. The workflow never merges pull requests.

Confirm after the first deploy that `justmcp.openany.si` still points at the Worker. A scripts-only token cannot repair DNS.

## Layout

| Path | Role |
| --- | --- |
| `servers/` | One JSON listing per server |
| `schema/server.v1.json` | Listing schema, also served at `/schema/server.v1.json` |
| `src/` | Astro pages, English at `/`, Chinese under `/zh/` |
| `scripts/validate.mjs` | Schema, duplicates, copy rules, link rules; online checks with `--online` |
| `.github/workflows/ci.yml` | Validate, test, and build |
| `.github/workflows/pr-comment.yml` | Comment using the base branch's checker |
| `.github/workflows/deploy.yml` | Build and `wrangler deploy` when the secrets exist |
| `.github/workflows/issue-to-pr.yml` | Open a pull request from the submission form |
| `.github/workflows/import-registry.yml` | Daily batch of thin registry imports, opened as a pull request |

## License

[Apache-2.0](LICENSE)
