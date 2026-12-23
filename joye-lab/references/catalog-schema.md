# Joye Lab Catalog Schema & Route Reference

Reference for the machine-readable endpoints served by `https://joyehuang.dev`.

## Machine-Readable Endpoints

| Path | Content-Type | Purpose |
| --- | --- | --- |
| `/llms.txt` | `text/plain` | Concise `llmstxt.org` directory of the site |
| `/llms-full.txt` | `text/plain` | Complete public text index of all films, games, specimens, and evaluations |
| `/catalog.json` | `application/json` | Structured JSON catalog (`schema_version: "1.0"`) |
| `/agents.json` | `application/json` | Agent discovery links, capabilities, and access policies |
| `/skill.md` | `text/markdown` | Site-hosted `joye-lab` skill file |
| `/.well-known/skills/joye-lab/SKILL.md` | `text/markdown` | Standard well-known skill mirror |
| `/.well-known/skills/index.json` | `application/json` | Well-known skills registry listing `joye-lab` |
| `/sitemap.xml` | `application/xml` | Canonical URLs + video sitemap metadata |
| `/robots.txt` | `text/plain` | Crawler policy and sitemap location |

All public agent-discovery endpoints return `Access-Control-Allow-Origin: *`.

## `catalog.json` Structure

Top-level object:

```jsonc
{
  "schema_version": "1.0",
  "generated_at": "YYYY-MM-DD",
  "site": {
    "name": "Joye Lab",
    "origin": "https://joyehuang.dev",
    "language": "zh-CN",
    "description": "...",
    "author": { "name": "Joye Huang", "location": "...", "blog": "...", "x": "...", "github": "..." }
  },
  "endpoints": {
    "llms_txt": "...",
    "llms_full_txt": "...",
    "catalog_json": "...",
    "skill_md": "...",
    "well_known_skill": "...",
    "well_known_skills_index": "...",
    "agents_json": "...",
    "sitemap_xml": "...",
    "robots_txt": "..."
  },
  "counts": {
    "indexed_pages": 0,
    "films": 0,
    "games": 0,
    "specimens": 0,
    "handdrawn_shops": 0,
    "tactile_craft": 0,
    "interactive_toys_total": 0,
    "eval_suites": 0,
    "open_prompts_approx": 0
  },
  "sections": [ /* { id, name, url, description } */ ],
  "films": [ /* film items */ ],
  "games": [ /* game items */ ],
  "specimens": [ /* core UI/Agent specimen items */ ],
  "handdrawn": [ /* handdrawn design-system pages */ ],
  "craft": [ /* single-file tactile demos */ ],
  "evals": [ /* model benchmark suites + reports */ ],
  "elsewhere": [ /* related public projects */ ]
}
```

### Item Shapes

- **`films[]`**: `{ slug, title, en?, group, group_name, url, live_render_url?, poster_url, duration_sec, duration, aspect?, date, made_with?, summary, note?, tags[], shots[]?, chapters[]? }`
  - `group` values: `flagship` (`it-2027`), `jojo`, `site`, `made`, `jiajia`, `talk`.
- **`games[]`**: `{ slug, name, url, image_url, summary, how_to_play, tags[] }`
- **`specimens[]`**: `{ id, slug, name, zone, zone_name, collection_url, url, image_url, summary, how_to_try, source_url, tags[] }`
  - `zone` values:
    - `feel` — Core UI controls (`/frontend/`)
    - `island` — Dynamic Island transitions (`/frontend/island/`)
    - `review` — Tactile code-review & Git interactions (`/frontend/review/`)
    - `agent` — Agent UI cooperation, WebMCP & safety (`/evals/`)
    - `film` — Editing & imaging micro-tools (`/films/`)
    - `game` — Playful desktop audio/hardware toys (`/games/`)
- **`handdrawn[]`**: `{ slug, name, model, url, image_url, summary, tags[] }`
- **`craft[]`**: `{ slug, name, model, url, image_url, summary, has_prompt, tags[] }`
- **`evals[]`**: `{ id, name, kind, url, prompts_url?, models?, summary, findings, tags[], sub_collections[]?, cases[]?, showcase_cases[]?, component_cases[]?, tasks[]? }`
  - `id` values: `awwwards`, `x-classic`, `frontend-30`, `deepseek`, `muse`, `muse-objects`, `joye-bench`, `freefall`.
  - `kind` values: `eval` | `report`.
- **`elsewhere[]`**: `{ name, url, summary, tags[] }`

## Useful `jq` Recipes

```bash
# Find all works created with or evaluating a specific model (e.g., "Gemini")
curl -s https://joyehuang.dev/catalog.json | jq --arg m "Gemini" '
  {
    evals: [.evals[] | select((.models // []) | any(contains($m))) | {id, name, models, findings, url}],
    handdrawn: [.handdrawn[] | select(.model | contains($m)) | {name, model, url}]
  }
'

# Get all Joye-Bench engineering tasks where a model failed
curl -s https://joyehuang.dev/catalog.json | jq '
  .evals[] | select(.id == "joye-bench") | .tasks[]
  | select((.helium.pass | not) or (.hydrogen.pass | not))
  | {id, track, title, helium, hydrogen}
'

# Get all Frontend-30 tasks grouped by aesthetic verdict
curl -s https://joyehuang.dev/catalog.json | jq '
  .evals[] | select(.id == "frontend-30") | .cases
  | group_by(.winner) | map({winner: .[0].winner, count: length})
'

# Get the 17-shot breakdown of 《它 / 2027》
curl -s https://joyehuang.dev/catalog.json | jq '
  .films[] | select(.slug == "it-2027") | {title, url, live_render_url, shots}
'

# List all open-source specimen links in joyehuang/neon-ui for a zone
curl -s https://joyehuang.dev/catalog.json | jq '
  .specimens[] | select(.zone == "review") | {name, url, source_url}
'
```

## Public Section Map

| Section | Canonical URL |
| --- | --- |
| Home | `https://joyehuang.dev/` |
| All Films | `https://joyehuang.dev/films/` |
| Flagship Film 《它 / 2027》 | `https://joyehuang.dev/film/` (Live WebGL: `/film/live/`) |
| Browser Games & Toys | `https://joyehuang.dev/games/` |
| Tactile UI Lab (手感) | `https://joyehuang.dev/frontend/` |
| Dynamic Island Series | `https://joyehuang.dev/frontend/island/` |
| Code Review UI Series | `https://joyehuang.dev/frontend/review/` |
| Handdrawn Design System Shops | `https://joyehuang.dev/frontend/handdrawn/` |
| Tactile Single-File Demos | `https://joyehuang.dev/frontend/craft/` |
| Model Evaluations Overview | `https://joyehuang.dev/evals/` |
| Prompt Archive | `https://joyehuang.dev/evals/prompts/` |
| Author's Long-Form Blog | `https://www.joyehuang.me/` |
