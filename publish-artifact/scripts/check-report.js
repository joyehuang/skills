#!/usr/bin/env node
/**
 * check-report.js — 报告发布前的可读性与版式检查。
 *
 * 用本机 Chrome 把页面真实渲染成 1440 和 375 两种宽度，再按「看起来是什么」计数：
 * 有边框或底色的块算框，带底色的短文字算胶囊，与类名无关。
 *
 * Usage: node check-report.js <file.html> [--json]
 * Exit:  0 通过（可能有提醒） / 1 不通过 / 2 用法错误 / 3 找不到浏览器或渲染失败，没有检查
 *
 * 阈值依据见 references/readability.md。改阈值前先用那里列出的样本重新校准。
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const LIMITS = {
  boxedRatio: 0.35,   // 正文（不含表格、折叠区）落在框里的字数占比
  boxes: 12,          // 框的总数
  nested: 0,          // 框里再套框
  pills: 20,          // 胶囊总数
  pillsOutside: 6,    // 表格以外的胶囊
  headingPills: 0,    // 标题里或标题旁的胶囊
  mainChars: 9000,    // 默认可见字数（不含折叠区），超过不通过
  mainCharsWarn: 7000,
};

// 套话和夸张词。只提醒，不拦截：引用原话时可能合理。
const CLICHES = ['核心结论先行', '综上所述', '值得注意的是', '不难发现', '众所周知', '赋能', '抓手', '范式', '底层逻辑',
  '深度剖析', '深度架构', '全方位', '多维度', '四大', '五大', '硬伤', '灾难', '根治', '彻底', '完美', '精准', '极致',
  '毫秒级', '工业级', '生产级', '物理隔离', '红线', '悬崖', '绝非', '从来不是', '恰恰'];

const args = process.argv.slice(2);
const file = args.find(a => !a.startsWith('--'));
const asJson = args.includes('--json');
if (!file || !fs.existsSync(file)) { console.error('usage: check-report.js <file.html> [--json]'); process.exit(2); }
const html = fs.readFileSync(file, 'utf8');

/* ---------- 在浏览器里执行 ---------- */
function measure(win) {
  const doc = win.document, body = doc.body;
  const cs = el => win.getComputedStyle(el);
  const len = s => s.replace(/\s+/g, '').length;
  const clear = c => !c || c === 'transparent' || /, 0\)$|\/ 0\)$/.test(c);
  const SKIP = 'script,style,noscript,template,svg,nav';
  const bgUnder = el => {
    for (let p = el.parentElement; p; p = p.parentElement) { const b = cs(p).backgroundColor; if (!clear(b)) return b; }
    return 'rgb(255, 255, 255)';
  };
  const look = el => {
    const s = cs(el);
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter(k => parseFloat(s['border' + k + 'Width']) > 0 &&
      s['border' + k + 'Style'] !== 'none' && !clear(s['border' + k + 'Color'])).length;
    const filled = (!clear(s.backgroundColor) && s.backgroundColor !== bgUnder(el)) || s.backgroundImage !== 'none';
    return { s, framed: sides >= 3 || filled || s.boxShadow !== 'none', radius: parseFloat(s.borderTopLeftRadius) || 0 };
  };
  const inTable = el => !!el.closest('table');
  const inFold = el => !!el.closest('details');

  const boxes = [], pills = [];
  for (const el of body.querySelectorAll('*')) {
    if (el.closest(SKIP) || el.closest('pre,button,select,label') || /^(CODE|KBD|A|INPUT|MARK|TABLE|THEAD|TBODY|TR|TH|TD|DETAILS|SUMMARY|IMG|VIDEO|CANVAS|MAIN)$/.test(el.tagName)) continue;
    const text = el.textContent.trim(), n = len(text);
    if (!n) continue;
    const { s, framed, radius } = look(el);
    if (!framed || s.display === 'contents' || /sticky|fixed/.test(s.position)) continue;
    const h = el.getBoundingClientRect().height;
    if (n <= 26 && h <= 40 && radius > 0) { pills.push(el); continue; }
    if (s.display === 'inline' || n < 12 || inTable(el)) continue;
    if (h && h < 34) continue;
    const t = el.querySelector('table,pre,svg,canvas');       // 表格、代码、图的外框不算
    if (t && len(t.textContent) >= n * 0.7) continue;
    if (el.closest('summary')) continue;
    const fig = el.closest('figure');                        // 示意图的节点不算；figure 里塞正文照算
    if (fig && len(fig.textContent) <= 500) continue;
    boxes.push(el);
  }
  const boxSet = new Set(boxes);
  const boxOf = el => { for (let p = el; p; p = p.parentElement) if (boxSet.has(p)) return p; return null; };

  let main = 0, folded = 0, table = 0, boxed = 0;
  const walker = doc.createTreeWalker(body, 4);
  for (let t; (t = walker.nextNode());) {
    const p = t.parentElement, n = len(t.data);
    if (!n || !p || p.closest(SKIP)) continue;
    if (inFold(p) && !p.closest('summary')) { folded += n; continue; }
    main += n;
    if (inTable(p)) table += n; else if (boxOf(p)) boxed += n;
  }
  const sentences = [];
  for (const el of body.querySelectorAll('p,li')) {
    if (el.closest('details,table,pre,nav') || el.querySelector('p,li')) continue;
    for (const q of el.textContent.split(/[。！？；\n]/)) if (len(q) > 90) sentences.push(q.trim());
  }
  const heads = [...body.querySelectorAll('h1,h2,h3,h4')];
  const headingPills = pills.filter(p => heads.some(h => h.contains(p) ||
    (h.parentElement === p.parentElement && Math.abs(h.getBoundingClientRect().top - p.getBoundingClientRect().top) < 40 && !h.parentElement.matches('main,section,article,header,body')))).length;
  const visible = el => el.getClientRects().length > 0;
  const small = [...body.querySelectorAll('button,summary,nav a')].filter(el => visible(el) && el.getBoundingClientRect().height < 40);
  return {
    main, folded, table, boxed,
    boxes: boxes.length, nested: boxes.filter(b => boxOf(b.parentElement)).length,
    boxNames: boxes.slice(0, 40).map(b => b.tagName.toLowerCase() + (b.className && typeof b.className === 'string' ? '.' + b.className.trim().split(/\s+/)[0] : '')),
    pills: pills.length, pillsOutside: pills.filter(p => !inTable(p)).length, headingPills,
    strong: body.querySelectorAll('p strong,li strong,p b').length,
    code: [...body.querySelectorAll('code')].filter(c => !c.closest('pre,details,table')).length,
    longSentences: sentences, h2: [...body.querySelectorAll('h2')].map(h => h.textContent.trim()),
    text: body.innerText || '',
    stickyNav: [...body.querySelectorAll('nav,header')].some(e => /sticky|fixed/.test(cs(e).position) || (e.parentElement && /sticky|fixed/.test(cs(e.parentElement).position))),
    unwrapped: [...body.querySelectorAll('table')].filter(t => { for (let p = t.parentElement; p && p !== body; p = p.parentElement) if (/auto|scroll/.test(cs(p).overflowX)) return false; return true; }).length,
    overflow: doc.documentElement.scrollWidth - win.innerWidth, smallTargets: small.length,
  };
}

/* ---------- 渲染 ---------- */
function findChrome() {
  const list = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  for (const root of [path.join(os.homedir(), '.cache/ms-playwright'), path.join(os.homedir(), 'Library/Caches/ms-playwright')]) {
    if (!fs.existsSync(root)) continue;
    for (const d of fs.readdirSync(root).filter(d => /^chromium-/.test(d)).sort().reverse())
      list.push(path.join(root, d, 'chrome-linux64/chrome'), path.join(root, d, 'chrome-linux/chrome'));
  }
  return list.find(p => p && fs.existsSync(p));
}
function render() {
  const chrome = findChrome();
  if (!chrome) return { error: '找不到 Chrome（可用 CHROME_PATH 指定）' };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-report-'));
  try {
    // 错误监听必须先于页面自己的脚本
    const hook = '<script>window.__err=[];addEventListener("error",e=>{if(e.message)__err.push(e.message)});addEventListener("unhandledrejection",e=>__err.push(String(e.reason)));</script>';
    const page = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + hook) : hook + html;
    const data = JSON.stringify(page).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
    fs.writeFileSync(path.join(dir, 'wrap.html'), `<!doctype html><meta charset="utf-8"><body><pre id="out"></pre><script>
const measure=${measure.toString()};const src=${data};const out={};
const run=w=>new Promise(r=>{const f=document.createElement('iframe');f.style.cssText='border:0;height:900px;width:'+w+'px';f.srcdoc=src;
f.onload=()=>setTimeout(()=>{try{out[w]=measure(f.contentWindow);out[w].errors=f.contentWindow.__err}catch(e){out.fail=String(e.stack||e)}r()},400);document.body.append(f)});
(async()=>{await run(1440);await run(375);document.querySelectorAll('iframe').forEach(f=>f.remove());
document.getElementById('out').textContent='@@'+btoa(unescape(encodeURIComponent(JSON.stringify(out))))+'@@'})()</script>`);
    const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', `--user-data-dir=${dir}/p`,
      '--window-size=1500,1000', '--virtual-time-budget=8000', '--dump-dom', `file://${dir}/wrap.html`],
      { encoding: 'utf8', timeout: 60000, maxBuffer: 1 << 28 });
    const m = /@@([A-Za-z0-9+/=]+)@@/.exec(r.stdout || '');
    if (!m) return { error: '渲染没有返回结果：' + (r.error ? r.error.message : (r.stderr || '').slice(-300)) };
    const o = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
    return o.fail ? { error: o.fail } : o;
  } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); }
}

let r = render();
if (r.error && !/找不到/.test(r.error)) r = render(); // 外链媒体偶尔拖住首次渲染，重试一次
if (r.error) { console.error('check-report: 未检查 — ' + r.error); process.exit(3); }
const d = r[1440], m = r[375], errors = [], warns = [];
const ratio = d.main - d.table > 0 ? d.boxed / (d.main - d.table) : 0;
const pct = x => Math.round(x * 100) + '%';

/* 可读性 */
if (ratio > LIMITS.boxedRatio) errors.push(`${pct(ratio)} 的正文装在框里（上限 ${pct(LIMITS.boxedRatio)}）。把框拆掉，改成段落或列表`);
if (d.boxes > LIMITS.boxes) errors.push(`${d.boxes} 个框（上限 ${LIMITS.boxes}）：${[...new Set(d.boxNames)].slice(0, 8).join('、')}`);
if (d.nested > LIMITS.nested) errors.push(`${d.nested} 个框套在别的框里`);
if (d.pills > LIMITS.pills) errors.push(`${d.pills} 个胶囊（上限 ${LIMITS.pills}）。多数可以直接写进句子`);
if (d.pillsOutside > LIMITS.pillsOutside) errors.push(`表格外有 ${d.pillsOutside} 个胶囊（上限 ${LIMITS.pillsOutside}）`);
if (d.headingPills > LIMITS.headingPills) errors.push(`${d.headingPills} 个标题挂着胶囊。删掉，或把信息写进标题`);
if (d.main > LIMITS.mainChars) errors.push(`默认可见 ${d.main} 字（上限 ${LIMITS.mainChars}）。先删重复和铺垫，再把取证细节折叠`);
else if (d.main > LIMITS.mainCharsWarn) warns.push(`默认可见 ${d.main} 字，超过 ${LIMITS.mainCharsWarn}，确认没有重复`);
if (d.longSentences.length) warns.push(`${d.longSentences.length} 句超过 90 字，例如「${d.longSentences[0].slice(0, 36)}…」`);
const per = n => n / Math.max(d.main, 1) * 1000;
if (per(d.strong) > 6 && d.strong > 12) warns.push(`加粗 ${d.strong} 处，每千字 ${per(d.strong).toFixed(1)} 处；都强调等于没有强调`);
if (per(d.code) > 6 && d.code > 15) warns.push(`正文有 ${d.code} 处行内代码；能用中文说清的就不要贴标识符`);
const hits = CLICHES.map(w => [w, d.text.split(w).length - 1]).filter(x => x[1]);
const hitCount = hits.reduce((a, x) => a + x[1], 0);
if (hitCount > 3) warns.push(`套话或夸张词 ${hitCount} 处：${hits.sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x.join('×')).join('、')}`);
const numbered = d.h2.filter(t => /^([一二三四五六七八九十]+、|\d+[.、]|Chapter)/i.test(t));
if (numbered.length > 1) warns.push(`章节标题带编号（「${numbered[0].slice(0, 20)}」）；标题应直接写这一节的结论`);

/* 工程底线 */
if (/<script\b[^>]*\bsrc\s*=\s*["']?(https?:)?\/\//i.test(html) || /<link\b(?=[^>]*stylesheet)[^>]*href\s*=\s*["']?(https?:)?\/\//i.test(html) || /@import\s+(url\()?\s*["']?(https?:)?\/\//i.test(html)) errors.push('引用了外部脚本或样式；报告必须是单文件');
if (!/<meta[^>]+viewport/i.test(html)) errors.push('缺少 viewport meta');
if (!/prefers-color-scheme/.test(html) || !/localStorage/.test(html)) errors.push('缺少跟随系统的深色模式，或缺少会记住选择的主题按钮');
if (!d.stickyNav) errors.push('没有吸顶导航');
if (d.unwrapped) errors.push(`${d.unwrapped} 个表格没有放进可横向滚动的容器`);
for (const [w, x] of [[1440, d], [375, m]]) {
  if (x.overflow > 1) errors.push(`${w} 宽时页面横向溢出 ${x.overflow}px`);
  if (x.errors && x.errors.length) errors.push(`${w} 宽时脚本报错：${x.errors[0]}`);
}
if (m.smallTargets) warns.push(`375 宽时有 ${m.smallTargets} 个按钮、折叠标题或导航链接高度不足 40px`);

const stats = { 可见字数: d.main, 折叠字数: d.folded, 框: d.boxes, 套框: d.nested, 框内正文: pct(ratio), 胶囊: d.pills, 表格外胶囊: d.pillsOutside, 标题胶囊: d.headingPills, 长句: d.longSentences.length, 加粗: d.strong, 行内代码: d.code, 套话: hitCount };
if (asJson) console.log(JSON.stringify({ pass: !errors.length, stats, errors, warns }, null, 2));
else {
  console.log(Object.entries(stats).map(([k, v]) => `${k} ${v}`).join(' · '));
  for (const s of errors) console.log('✗ ' + s);
  for (const s of warns) console.log('! ' + s);
  console.log(errors.length ? `check-report: 不通过（${errors.length} 项）` : `check-report: 通过${warns.length ? `（${warns.length} 条提醒）` : ''}`);
}
process.exit(errors.length ? 1 : 0);
