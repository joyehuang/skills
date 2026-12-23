---
name: joye-lab
description: Explore, search, inspect, and cite public AI-coded films, browser games, interactive UI/Agent craft specimens, model evaluations, and prompts on Joye Lab (https://joyehuang.dev). Use when the user asks about Joye Lab, joyehuang.dev, Joye's AI films (such as 《它 / 2027》), browser games (Paperstrike, 哼哼号, Lettera, One Lap), interactive UI/Dynamic Island/code-review/WebMCP specimens, or multi-model frontend/engineering benchmarks (Claude, Gemini, DeepSeek, Muse, Joye-Bench) and their prompts.
argument-hint: "[topic | films | games | frontend | evals | prompts]"
homepage: https://joyehuang.dev/
metadata:
  author: Joye Huang
  catalog: https://joyehuang.dev/catalog.json
  llms_txt: https://joyehuang.dev/llms.txt
  llms_full_txt: https://joyehuang.dev/llms-full.txt
  agents_json: https://joyehuang.dev/agents.json
---

# /joye-lab — Joye Lab Public Explorer & Reference

Use this skill to discover, query, compare, and cite works on **Joye Lab** (`https://joyehuang.dev`) — Joye Huang's public AI lab featuring AI-coded short films, zero-install browser games, interactive UI & Agent craft specimens, and reproducible multi-model evaluations with full prompts.

## Language Rule

Match the user's language (Chinese or English). Keep URLs, slugs, endpoint paths, and technical terms (`llms.txt`, `catalog.json`, `jq`, `WebMCP`) intact.

## Step 1: Pick the Right Endpoint

Never crawl HTML when a machine-readable endpoint already answers the question. Fetch directly from `https://joyehuang.dev`:

| Endpoint | Format | Best for |
| --- | --- | --- |
| [`/llms.txt`](https://joyehuang.dev/llms.txt) | Markdown | Quick overview of sections, flagship works, and access notes (`llmstxt.org` format) |
| [`/llms-full.txt`](https://joyehuang.dev/llms-full.txt) | Plain text / Markdown | Complete public knowledge base (all films, games, specimens, eval findings, and task tables) |
| [`/catalog.json`](https://joyehuang.dev/catalog.json) | JSON (`schema_version: "1.0"`) | Programmatic search, filtering by zone/group/model/tag, exact counts, and canonical URLs |
| [`/agents.json`](https://joyehuang.dev/agents.json) | JSON | Discovery map, capabilities, and site policies |
| [`/skill.md`](https://joyehuang.dev/skill.md) | Markdown | Site-hosted skill mirror (also at `/.well-known/skills/joye-lab/SKILL.md` and `/.well-known/skills/index.json`) |
| [`/sitemap.xml`](https://joyehuang.dev/sitemap.xml) | XML | Full list of indexed canonical URLs and video metadata |

For exact `catalog.json` field definitions, zone/group enums, and section URLs, read [references/catalog-schema.md](./references/catalog-schema.md).

## Step 2: Query `catalog.json` or `llms-full.txt`

### Quick overview

```bash
# Lightweight Markdown index
curl -s https://joyehuang.dev/llms.txt

# Site summary, counts, and discovery endpoints
curl -s https://joyehuang.dev/catalog.json | jq '{site: .site.name, generated_at, counts, endpoints}'
```

### Query by category

```bash
# 1. List all films with duration, series, and canonical watch URL
curl -s https://joyehuang.dev/catalog.json | jq '.films[] | {slug, title, duration, group_name, url}'

# 2. List all browser games
curl -s https://joyehuang.dev/catalog.json | jq '.games[] | {name, url, summary, how_to_play}'

# 3. Filter core interactive specimens by zone:
#    feel | island | review | agent | film | game
curl -s https://joyehuang.dev/catalog.json | jq '.specimens[] | select(.zone == "agent") | {name, url, summary, source_url}'

# 4. List handdrawn design-system pages and tactile single-file demos
curl -s https://joyehuang.dev/catalog.json | jq '{handdrawn: (.handdrawn | length), craft: (.craft | length)}'

# 5. Inspect multi-model evaluation suites and key findings
curl -s https://joyehuang.dev/catalog.json | jq '.evals[] | {id, name, models, findings, url, prompts_url}'

# 6. Keyword search across all public works
curl -s https://joyehuang.dev/catalog.json | jq --arg q "灵动岛" '
  [
    (.films[] | {type: "film", name: .title, url, summary}),
    (.games[] | {type: "game", name, url, summary}),
    (.specimens[] | {type: "specimen", name, url, summary}),
    (.handdrawn[] | {type: "handdrawn", name, url, summary}),
    (.craft[] | {type: "craft", name, url, summary}),
    (.evals[] | {type: "eval", name, url, summary})
  ]
  | map(select(((.name // "") + " " + (.summary // "")) | ascii_downcase | contains($q | ascii_downcase)))
'
```

## Step 3: Retrieve Prompts & Benchmark Details

- **Central prompt archive**: `https://joyehuang.dev/evals/prompts/` (DeepSeek Graphics 12 / Showcase 8 / Micro-components 18, Muse vs DeepSeek Frontend 20, Muse Tactile Objects 11 — including system prompts).
- **Suites with inline per-task prompts**:
  - `https://joyehuang.dev/evals/awwwards/` — 10 motion-heavy single-file pages (Claude Opus 5.6 vs Claude Opus 5.5 vs Gemini 4 Neon)
  - `https://joyehuang.dev/evals/x-classic/` — 5 classic 3D web scenes (Claude Opus 5.6 vs Claude Opus 5.5)
  - `https://joyehuang.dev/evals/frontend-30/` — 30 frontend tasks across 6 dimensions (Gemini Helium vs Gemini 4 Hydrogen)
  - `https://joyehuang.dev/frontend/craft/` — 7 tactile single-file HTML demos (Muse Ember 1.1)
  - `https://joyehuang.dev/film/` — Flagship 65s Three.js procedural film 《它 / 2027》 with original prompts, 17-shot breakdown, and live WebGL version (`/film/live/`)
- **Engineering benchmark & architecture study**:
  - `https://joyehuang.dev/evals/joye-bench/` — 20 script-graded software engineering tasks (concurrency, forensics, security, 4-viewport frontend)
  - `https://joyehuang.dev/evals/freefall/` — Interactive architecture breakdown of the Freefall desktop-control agent

Fetch the specific canonical page only when you need full prompt text, code-level notes, or per-task details not summarized in `catalog.json` / `llms-full.txt`.

## Step 4: Synthesize & Cite

1. **Be accurate**: Never invent counts, benchmark scores, model verdicts, or prompt wording — verify from live `/catalog.json` or `/llms-full.txt`.
2. **Cite canonical URLs**: Always link to `https://joyehuang.dev/...` for Joye Lab works, `https://github.com/joyehuang/neon-ui` for open-source specimen code when relevant, and `https://www.joyehuang.me/` for Joye Huang's long-form technical blog posts.
3. **Keep answers concise**: Summarize relevant works with clickable canonical URLs, and offer 1–2 concrete next steps (e.g., pulling exact prompts or comparing two models' verdicts).

## Rules & Boundaries

- **Public-only**: Joye Lab exposes strictly public works with no login or paywall. Respect `/robots.txt` and never probe unlisted or private paths.
- **No direct video scraping**: Full film `.mp4` streams are browser-player only and intentionally redirect direct download requests back to the watch page. Always direct users to the canonical watch page (`/film/` or `/films/<slug>/`).
- **Live data over memory**: Counts and evaluations may grow over time; always read `counts` and items from live `/catalog.json` or `/llms.txt` instead of assuming static totals.
