---
name: publish-artifact
description: Readable single-file HTML report and artifact publishing pipeline — authors zero-dependency responsive Light/Dark HTML reports gated by check-report.js (real Chrome 1440px/375px layout & readability audit), with optional Cloudflare R2 or static host publishing that returns a clickable [Title](url) link. Do NOT use for routine Q&A/explanations (answer directly in chat).
---

# Publish Artifact (Readable HTML → `check-report.js` Gate → Static Host / R2)

This skill works in two independent layers:
1. **Local report authoring + automated quality gate** (works standalone on any machine with Node.js + Chrome/Chromium, zero npm dependencies): writing rules, `templates/starter.html`, and `scripts/check-report.js`.
2. **Optional publishing** (`scripts/report.sh` + `scripts/publish.sh`): upload verified HTML or binary artifacts to Cloudflare R2 (or any S3-compatible static host) and return a clickable `[Title](url)` link.

## Trigger Boundary (Strict)

1. **Routine Q&A / analysis / discussion stays in chat**: Do **not** generate or upload HTML for ordinary conversational answers ("讲讲 X / 分析下 Y"). Answer directly and completely in the chat box.
2. **When to publish HTML**: Only when the user explicitly requests a report, benchmark/eval writeup, or rich visual document (charts, multi-section tables, architecture diagrams).
3. **No Markdown auto-conversion**: Never write a `.md` file and auto-convert it into barebones HTML (`report.sh` rejects `.md`/`.txt` inputs). Always author a standalone, responsive engineering HTML document directly.

## 写作顺序（先内容，后版式）

所有模型都按这个顺序做，不要一上来就写 HTML：

1. **写一句话答案**：读者问的是什么，答案是什么。写不出来说明还没想清楚，先回去查。
2. **列出支撑它的 3–6 个发现**，每个配最有力的一条证据。每个发现就是一节，发现本身就是小标题。
3. **写成纯文字**，从头读一遍，删掉不影响结论的内容。
4. **最后套版式**：复制 `templates/starter.html`，删掉用不到的部分。它是起点，不是要填满的清单。

如果收到的是别人定好的内容、只负责写 HTML：不改结论、数字和限定语，不新增事实；发现问题在回执里说明。

## 可读性规范（硬性要求）

标了【查】的由 `scripts/check-report.js` 检查，不通过就不能上传。改写示例和阈值来历见 `references/readability.md`，第一次写报告前先读。

**内容**

- **先结论，后证据。** 标题下第一段就回答问题，并写明需要读者决定什么。只读这一段的人也应该能行动。没有验证的部分在开头就说，不要藏到最后。
- **小标题写发现，不写类别。** 写「甲快一倍，但只在缓存命中时成立」，不写「二、性能对比分析」。不加「一、」「01」之类的编号。
- **每件事只说一次。** 开头写过的结论，正文直接给证据，不再换个说法重复；结尾不写总结。
- **控制字数【查】。** 默认可见的字数以 3,000–6,000 为宜，超过 7,000 提醒，超过 9,000 不通过。简单问题可以更短，不要凑字数。
- **说人话。** 不自造名词，不用比喻代替事实，不写「核心结论先行」「四大硬伤」「彻底根治」这类套话和夸张词，不写「下面将从三个维度分析」这类预告。缩写和内部名称第一次出现时用几个字解释。
- **一句话只讲一件事。** 超过 90 字的句子要拆开。
- **行业对标、学术综述默认不写。** 只有某条外部做法直接改变了本次结论，才用一两句引用并附链接。
- **数字要能核对。** 写清单位、范围和来源；自己推算的要注明。素材里互相矛盾的说法要指出来，不要挑一个当事实。
- **源码行号、变量名、命令输出放进 `<details>` 附录**，正文用中文说明它们的意思。

**版式**

- **正文直接落在页面上【查】。** 用段落和列表承载主要内容，行宽约 46rem，章节之间靠留白和标题分隔。落在框里的正文不超过 35%。
- **框是例外【查】。** 有边框、底色或阴影的块都算框，换类名没有用。全页不超过 12 个，不能框里套框。只有必须和正文区分开的内容才用框，例如一段可以直接复制的消息。不要把每个要点、每个时间点、每节内容都做成卡片。
- **胶囊标签是例外【查】。** 表格外不超过 6 个，全页不超过 20 个，标题里和标题旁不放。状态直接写成文字。
- **不做指标卡墙。** 数字写进句子；确实需要并排比较时，用一行不带框的数字，最多四个。
- **选对形式。** 因果用段落，并列用列表，先后用时间线（时间加一句话），多对象多属性用表格，数量差距用图。表格单元格写短语，不写段落。
- **图和交互要帮读者看懂。** 交互图表和对比视图适合同一组对象有多种看法的情况。去掉后读者不损失信息的图就删掉。示意图放在 `<figure>` 里，图注写读者该看出什么。
- **颜色只表示含义。** 一个强调色加一个警示色，全页警示标记不超过三处。加粗只给每节最重要的一句。

## 工程底线

- **手写单文件 HTML**，不引用外部脚本、样式或字体【查】。
- **浅色和深色两套主题【查】**：默认跟随 `prefers-color-scheme`，并提供按钮手动切换，用 `localStorage` 记住。覆盖正文、代码、表格和内联 SVG。
- **吸顶章节导航【查】**；页面容器居中，最宽 `max-w-6xl`（72rem），数字用 `tabular-nums`。不用渐变大横幅、厚重阴影和蓝紫色 AI 风格。
- **手机可读**：按下面的清单在 375 宽度逐屏检查，不能只看桌面或首屏。
- **本地留档**：上传前保存到本地目录（如 `./artifacts/YYYY-MM-DD/<name>.html`），远端路径以 `.html` 结尾。

## Mobile (375px) UX & HTML Polish Hard Acceptance Checklist (Mandatory)

Every HTML report or interactive page MUST pass ALL four gates before publishing. `check-report.js` covers horizontal overflow, script errors, table wrappers and control height; everything visual still needs your own eyes:

1. **Full-Page Real-Device Visual Review (`375×812`, Light + Dark)**:
   - Never rely solely on desktop screenshots or above-the-fold `document.body.scrollWidth <= innerWidth`.
   - Use Playwright (or headless Chrome) at `375×812` (`deviceScaleFactor: 2`, `isMobile: true`, `hasTouch: true`) to capture **full-page screenshots** in both **Light** and **Dark** themes (scroll screen by screen or slice tall screenshots) **plus key interactive states** (tabs, sandboxes, drawers, expanded `<details>`), and visually inspect every slice before publishing.
   - Verify zero console/page errors and `document.documentElement.scrollWidth <= window.innerWidth` across desktop (`1440×900`) and mobile (`375×812`).

2. **Touch Targets, Controls & Sticky Navigation**:
   - All tappable controls (buttons, tabs, step pills, theme toggle, nav links, `<summary>`) MUST provide comfortable touch targets (**min-height / min-width ≥ 40–44px** on mobile).
   - Badges, `.pill` tags, and `<details> summary::after` labels MUST set `white-space: nowrap; flex-shrink: 0;` so short tags never collapse into vertical multi-line circles; the pill limits above still apply.
   - Buttons containing mixed text and inline `<code>` inside `display: inline-flex` MUST wrap the label in a single `<span>` so flex layout never splits text and code into ragged columns; stack long option buttons full-width left-aligned on narrow screens, and render `.seg-control` tabs in even mobile grids instead of ragged partial rows.
   - Always include `[hidden] { display: none !important; }` so `display: flex`/`grid` classes cannot leak hidden toolbars or panels when toggling modes.
   - Sticky top navigation on `≤ 640px` MUST scroll horizontally smoothly with a subtle right-edge fade hint (or collapse cleanly) without blocking body copy, and `html { scroll-padding-top }` MUST exceed the actual mobile sticky nav height (+12px buffer) so anchor jumps never clip section headings.

3. **SVG, Architecture Diagrams, Timelines & Animations**:
   - **Never** let complex horizontal SVGs shrink into microscopic unreadable text or silently clip half the diagram off-screen at `375px`. On narrow viewports, either provide a **native vertical-flow SVG** with legible typography (`≥ 11.5–14px`) OR wrap wide diagrams/timelines in a smooth horizontal scroll container with an explicit mobile swipe hint (`← 左右滑动查看完整… →`).
   - Timeline bars and segmented metric bars MUST never crush or clip labels into fragments (use scrollable wide tracks for dense timelines, and width-aware concise/hidden labels with legend chips below for proportional bars).
   - Interactive sandbox/animation overlays MUST NOT use hardcoded `position: absolute` coordinates that collide with or cover text on narrow screens (attach highlight rings directly to target elements and place status/cursor indicators in a non-overlapping dock); respect `@media (prefers-reduced-motion: reduce)`.

4. **Typography, Contrast & Zero-Defect HTML Details**:
   - Always reset `button { font-family: inherit; color: inherit; }` and set explicit `color: var(--text)` on interactive controls so native UA button styles never render invisible dark text on dark surfaces in Dark Mode.
   - Prevent container blowouts with `overflow-wrap: anywhere` on prose/values/cells; style inline `<code>` cleanly; keep `<pre>` code blocks independently horizontally scrollable; wrap every `<table>` in `.table-wrap` with a mobile scroll hint (and keep code-path columns readable with `white-space: nowrap` inside scrollable tables).
   - Stack side-by-side narrow layouts (e.g. narrator badge+text boxes, `.spec-row` key-value pairs) vertically on `≤ 640px` so right-hand text is never squeezed into a narrow jagged column.
   - Verify Light & Dark contrast across all surfaces/borders/badges (no invisible text, no jarring pure-white/pure-black blocks), and audit copy for zero truncated labels, mismatched counts (e.g. heading says "5 items" but lists 4), or dead/misleading controls.

## Pipeline

```bash
S="<skill-dir>/scripts"

# 1. Local quality gate (zero npm deps; runs standalone on any machine with Node + Chrome/Chromium)
node "$S/check-report.js" ./artifacts/YYYY-MM-DD/<name>.html

# 2. Optional: gate + upload to Cloudflare R2 (requires rclone + R2 credentials)
bash "$S/report.sh" --check ./artifacts/YYYY-MM-DD/<name>.html reports/<name>.html
```

- **Reports always use `--check`.** It re-runs `check-report.js` and uploads nothing on failure. Fix the page; never drop the flag, raise the limits, or restyle boxes to dodge detection. If the check cannot run (exit 3, no Chrome found — set `CHROME_PATH` if Chrome is in a custom location), publish only after a manual pass over the 【查】 rules, and note in the receipt that it was not checked.
- **No `--check`** for pages that are not reports: session exports, galleries, portals, interactive demos, scheduled jobs. The readability limits do not apply to them.
- Put the stats line printed by `check-report.js` in the receipt.
- `.html` → uploaded as-is to `https://assets.example.com/reports/<name>.html`
- other files (`png`/`pdf`/`zip`…) → uploaded under `https://assets.example.com/artifacts/...`
- `.md` / `.txt` → rejected (author standalone HTML directly)
- Reply to the user with `[报告标题](https://assets.example.com/reports/<name>.html)` + 1–2 sentence takeaway (never paste the full report body again in chat).

## Optional R2 / Static Hosting Setup

If you want to use `report.sh` / `publish.sh` to upload to Cloudflare R2 (requires `rclone`):

- Set env vars directly or store them in `~/.config/r2-upload/env` (`chmod 600`, or override via `R2_UPLOAD_ENV_FILE`):
  ```bash
  R2_ACCOUNT_ID="<your-cloudflare-account-id>"
  R2_ACCESS_KEY_ID="<your-r2-access-key-id>"
  R2_SECRET_ACCESS_KEY="<your-r2-secret-access-key>"
  R2_BUCKET="<your-bucket>"
  R2_PUBLIC_BASE="https://assets.example.com"
  ```
- Browse bucket via `rclone`: `rclone lsf r2:<your-bucket>`, `rclone size r2:<your-bucket>`.
- Optional for `pi` users: export a session via `pi --export <session-file> <out.html>`, then upload via `report.sh <out.html>`.
- If you host artifacts elsewhere (Cloudflare Pages, GitHub Pages, S3, Vercel, Netlify), you can still use the writing rules, `templates/starter.html`, and `scripts/check-report.js` as-is and deploy the HTML with your own tool.
- Never print secrets; read only from environment variables or a `0600` env file.
