# joyehuang/skills

[![skills.sh](https://skills.sh/b/joyehuang/skills)](https://skills.sh/joyehuang/skills)

A curated collection of **16 portable [agent skills](https://skills.sh)** — reusable workflows, design systems, and engineering standards for AI coding agents (Claude Code, Codex, Cursor, OpenCode, pi, and any agent following the `SKILL.md` convention).

Every skill in this repository is self-contained, desensitized, and ready to install with zero machine-specific paths.

## Install

```bash
# Install a single skill
npx skills add joyehuang/skills --skill code-review
npx skills add joyehuang/skills --skill publish-artifact
npx skills add joyehuang/skills --skill handdrawn-ui
npx skills add joyehuang/skills --skill web-search

# List all available skills
npx skills add joyehuang/skills --list

# Install all skills in this repo
npx skills add joyehuang/skills
```

## Skills (16)

### Engineering & Research

| Skill | Description |
| --- | --- |
| [`code-review`](./code-review) | Engineering Code Review, PR audit, and test quality standard — rejects high-mock unit tests, prioritizes zero-mock pure logic tests and real-boundary verification, and triages real P0–P2 risks by business context. |
| [`publish-artifact`](./publish-artifact) | Readable single-file Light/Dark HTML report authoring workflow with a zero-dependency real-Chrome layout/readability gate (`check-report.js` at 1440px & 375px), starter template, and optional Cloudflare R2 publishing. |
| [`web-search`](./web-search) | Four-engine web search & page fetch routing (TinyFish free default → Tavily → Exa → Parallel) paired with 7 strict verification rules (freshness gate, constraint table, source matrix, confidence grading, dual-engine convergence). |

### Design & Presentation

| Skill | Description |
| --- | --- |
| [`handdrawn-ui`](./handdrawn-ui) | Excalidraw-inspired hand-drawn + macaron light UI design system (tokens, CSS utilities, component primitives) backed by a [3-round, 20-page cross-model validation gallery](./handdrawn-ui/README.md). |
| [`blog-style-html`](./blog-style-html) | Build calm, single-column HTML explainers and articles with Light/Dark theme support and scroll-triggered animated inline SVG diagrams. |
| [`terminal-slide-deck`](./terminal-slide-deck) | Single-file HTML slide decks in a cyan-on-near-black terminal aesthetic with a 15-component data-viz library ([live demo](https://joyehuang.github.io/skills/terminal-slide-deck/references/demo-reference.html)). |

### Site & Catalog Exploration

| Skill | Description |
| --- | --- |
| [`explore-site`](./explore-site) | Explore any website exposing a `/.well-known/*-manifest.json` agent manifest and answer questions or summarize content without scraping. |
| [`joye-lab`](./joye-lab) | Explore, search, and cite AI-coded films, browser games, interactive UI/Agent specimens, and model benchmarks on [Joye Lab](https://joyehuang.dev) via `/llms.txt`, `/llms-full.txt`, and `/catalog.json`. |

### Open-Source Learning & Writing Suite

> An 8-skill workflow for systematically studying open-source codebases and turning notes into articles or resume stories (responds in Chinese by default).

| Skill | Description |
| --- | --- |
| [`learn`](./learn) | Systematically learn an open-source repository with cross-session progress tracking. |
| [`deep-dive`](./deep-dive) | Source-level deep dive into a specific module or subsystem. |
| [`quiz`](./quiz) | Self-test and spaced verification on concepts covered in `/learn` or `/deep-dive`. |
| [`compare`](./compare) | Compare technical designs and trade-offs grounded in concrete code references. |
| [`brainstorm`](./brainstorm) | Explore secondary development ideas and extension directions for a codebase. |
| [`diff-story`](./diff-story) | Turn git commits and diffs into a coherent technical narrative. |
| [`blog`](./blog) | Transform learning notes or diff stories into publishable technical blog posts. |
| [`resume`](./resume) | Package engineering work into STAR-format resume bullets and interview prep. |

## Repository Structure

```
skills/
├── <skill-name>/          # One directory per portable skill
│   ├── SKILL.md           # Required: YAML frontmatter (name, description) + instructions
│   ├── scripts/           # Optional: standalone executable scripts
│   ├── references/        # Optional: detailed docs loaded on demand
│   ├── templates/         # Optional: starter templates
│   └── examples/          # Optional: screenshots / galleries
├── LICENSE
└── README.md
```

## License

[Apache License 2.0](./LICENSE), except [`terminal-slide-deck`](./terminal-slide-deck), which is licensed under the MIT License ([terminal-slide-deck/LICENSE](./terminal-slide-deck/LICENSE)).
