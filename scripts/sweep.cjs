// AIコンサルLPの全幅検査: はみ出し・見出しの1文字落ち・文字の潰れ・コンソールエラー・読み込み失敗
const p = require(process.env.PUPPETEER_CORE || 'puppeteer-core');
const url = process.argv[2] || 'https://ai-consulting.glyce.jp/';
const widths = (process.argv[3] || '280,320,340,360,375,390,414,430,480,560,600,700,768,800,900,1024,1100,1280,1366,1440,1536,1920,2560').split(',').map(Number);
(async () => {
  const b = await p.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000 });
  const issues = [];
  for (const reduce of [true, false]) for (const W of widths) {
    const g = await b.newPage(); const errs = [];
    g.on('console', (m) => m.type() === 'error' && errs.push('console: ' + m.text()));
    g.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    g.on('requestfailed', (r) => { if (!/google-analytics|googletagmanager|collect/.test(r.url())) errs.push('failed: ' + r.url()); });
    g.on('response', (r) => { if (r.status() >= 400) errs.push(r.status() + ': ' + r.url()); });
    await g.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }]);
    await g.setViewport({ width: W, height: 900, isMobile: W < 768, hasTouch: W < 768, deviceScaleFactor: 1 });
    // Mac が混んでいると networkidle まで待てないことがあるので load で進み、時間切れの幅は記録して次へ
    try { await g.goto(url, { waitUntil: 'load', timeout: 120000 }); } catch (e) { issues.push([W + (reduce ? ' (reduced)' : ''), ['読み込みが時間切れ: ' + e.message.slice(0, 60)]]); await g.close(); continue; }
    await g.evaluate(async () => { await document.fonts.ready; const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } scrollTo(0, 0); await new Promise((r) => setTimeout(r, 600)); });
    const r = await g.evaluate(() => {
      const vw = document.documentElement.clientWidth, out = [];
      if (document.documentElement.scrollWidth > vw + 1) out.push('page overflow ' + document.documentElement.scrollWidth + '>' + vw);
      const clipped = (el) => { for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(hidden|clip)/.test(s.overflowX + s.overflow)) { const ar = a.getBoundingClientRect(); if (ar.right <= vw + 1 && ar.left >= -1) return true; } } return false; };
      const vis = (el) => { const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0 && el.getClientRects().length; };
      const txt = [...document.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,summary,a,span,div')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      for (const el of txt) {
        if (!vis(el)) continue; const rc = el.getBoundingClientRect(); if (!rc.width) continue;
        if ((rc.right > vw + 1 || rc.left < -1) && !clipped(el) && getComputedStyle(el).position !== 'fixed') out.push('sticks out: ' + el.tagName + ' "' + el.textContent.trim().slice(0, 24) + '" ' + Math.round(rc.left) + '..' + Math.round(rc.right));
        if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible' && el.clientWidth) out.push('text cut: ' + el.tagName + ' "' + el.textContent.trim().slice(0, 24) + '"');
      }
      // 見出し・短い文の1文字落ち（最後の行が1文字だけ）
      for (const el of document.querySelectorAll('h1,h2,h3,h4,summary,dt,[class] > p')) {
        if (!vis(el)) continue; const t = el.textContent.replace(/\s+/g, ''); if (t.length < 4) continue;
        const rg = document.createRange(); const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const chars = [];
        let n; while ((n = walker.nextNode())) for (let i = 0; i < n.textContent.length; i++) { if (!n.textContent[i].trim()) continue; rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects()[0]; if (q && q.width) chars.push([n.textContent[i], Math.round(q.top)]); }
        if (chars.length < 4) continue; const lines = {}; for (const [c, y] of chars) { const k = Object.keys(lines).find((t) => Math.abs(t - y) < 6) ?? y; (lines[k] = lines[k] || []).push(c); }
        const ls = Object.values(lines); const last = ls.at(-1).join('').replace(/[。、．，.,!?！？」』）)]/g, '');
        if (ls.length > 1 && last.length === 1) out.push('orphan: ' + el.tagName + ' "' + t.slice(0, 30) + '" last line "' + ls.at(-1).join('') + '"');
      }
      return out;
    });
    const all = [...new Set([...r, ...errs])];
    if (all.length) issues.push([W + (reduce ? ' (reduced)' : ''), all]);
    await g.close();
  }
  await b.close();
  if (!issues.length) console.log('OK', widths.length * 2, 'patterns'); else for (const [w, a] of issues) console.log('W' + w + '\n  ' + a.slice(0, 15).join('\n  ') + (a.length > 15 ? `\n  ...+${a.length - 15}` : ''));
})().catch((e) => { console.error(e); process.exit(1); });
