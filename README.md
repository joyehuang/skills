# joyehuang/skills

[![skills.sh](https://skills.sh/b/joyehuang/skills)](https://skills.sh/joyehuang/skills)

7 [agent skills](https://skills.sh) I actually use, for Claude Code, Codex, Cursor, OpenCode, pi, and any agent that reads `SKILL.md`.

## Install

```bash
npx skills add joyehuang/skills --skill <name>   # one skill
npx skills add joyehuang/skills                  # all of them
```

## Skills

| Skill | What it does | Start here |
| --- | --- | --- |
| [`joye-lab`](./joye-lab) | Search and cite the AI-coded films, browser games, UI specimens, and model evals on Joye Lab. | [joyehuang.dev](https://joyehuang.dev) |
| [`explore-site`](./explore-site) | Answer questions about any site that ships a `/.well-known/*-manifest.json` agent manifest, without crawling. | [SKILL.md](./explore-site/SKILL.md) |
| [`publish-artifact`](./publish-artifact) | Write single-file Light/Dark HTML reports, check layout in real Chrome (1440px and 375px), optionally publish to Cloudflare R2. | [starter.html](./publish-artifact/templates/starter.html) · [check-report.js](./publish-artifact/scripts/check-report.js) |
| [`handdrawn-ui`](./handdrawn-ui) | Excalidraw-style hand-drawn UI design system in light macaron colors. | [Gallery](./handdrawn-ui/README.md) |
| [`terminal-slide-deck`](./terminal-slide-deck) | Single-file HTML slide decks in a cyan-on-black terminal style. | [demo-reference.html](./terminal-slide-deck/references/demo-reference.html) |
| [`code-review`](./code-review) | Code review and test-quality standard: real bugs over checklists, real execution over heavy mocks. | [SKILL.md](./code-review/SKILL.md) |
| [`web-search`](./web-search) | Route search and page fetches across TinyFish, Tavily, Exa, and Parallel, with rules for verifying results. | [SKILL.md](./web-search/SKILL.md) |

## License

[Apache 2.0](./LICENSE), except `terminal-slide-deck`, which is [MIT](./terminal-slide-deck/LICENSE).
