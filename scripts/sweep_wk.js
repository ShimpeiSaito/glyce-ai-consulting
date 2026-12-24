// Safari（WebKit）用の全幅検査。WKWebView でページを開き、この JS に widths と height を渡して実行する道具（wk.swift）で使う。
// 例: /tmp/lp_wk https://ai-consulting.glyce.jp/ scripts/sweep_wk.js /tmp sweep 320,375,390,768,1440
// 調べること: はみ出し・文字の切れ・見出しと文の1文字落ち
const out = [];
for (const W of widths) {
  const f = document.createElement('iframe');
  f.style.cssText = `position:absolute;left:-99999px;top:0;width:${W}px;height:${height}px;border:0`;
  // 画面外の WebView ではタイマーが間引かれて遅いので、読み込みは15秒で打ち切って次へ進む
  const loaded = await Promise.race([new Promise((r) => { f.onload = () => r(true); f.src = location.href.split('#')[0]; document.body.appendChild(f); }), new Promise((r) => setTimeout(() => r(false), 15000))]);
  if (!loaded) { out.push(W + ': 読み込みが15秒で終わらず'); f.remove(); continue; }
  const w = f.contentWindow, d = f.contentDocument;
  try { await Promise.race([d.fonts.ready, new Promise((r) => setTimeout(r, 4000))]); } catch (e) {}
  // 折り返しと幅はスクロールしなくても決まるので、スクロールはしない（画面外ではタイマーが遅く、全幅で数十分かかるため）
  await new Promise((r) => setTimeout(r, 300));
  const vw = d.documentElement.clientWidth, res = [];
  if (d.documentElement.scrollWidth > vw + 1) res.push('page overflow ' + d.documentElement.scrollWidth + '>' + vw);
  const cs = (e) => w.getComputedStyle(e);
  const clipped = (el) => { for (let a = el.parentElement; a && a !== d.body; a = a.parentElement) { const s = cs(a); if (/(hidden|clip)/.test(s.overflowX + s.overflow)) { const ar = a.getBoundingClientRect(); if (ar.right <= vw + 1 && ar.left >= -1) return true; } } return false; };
  const vis = (el) => { const s = cs(el); return s.visibility !== 'hidden' && s.display !== 'none' && el.getClientRects().length; };
  for (const el of d.querySelectorAll('h1,h2,h3,h4,p,li,dt,dd,summary,a,span,div')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !vis(el)) continue;
    const rc = el.getBoundingClientRect(); if (!rc.width) continue;
    if ((rc.right > vw + 1 || rc.left < -1) && !clipped(el) && cs(el).position !== 'fixed') res.push('sticks out: ' + el.tagName + ' "' + el.textContent.trim().slice(0, 24) + '"');
  }
  for (const el of d.querySelectorAll('h1,h2,h3,h4,summary,dt,[class] > p')) {
    if (!vis(el)) continue; const t = el.textContent.replace(/\s+/g, ''); if (t.length < 4) continue;
    const rg = d.createRange(), tw = d.createTreeWalker(el, 4), chars = []; let n;
    while ((n = tw.nextNode())) for (let i = 0; i < n.textContent.length; i++) { if (!n.textContent[i].trim()) continue; rg.setStart(n, i); rg.setEnd(n, i + 1); const q = rg.getClientRects()[0]; if (q && q.width) chars.push([n.textContent[i], Math.round(q.top)]); }
    if (chars.length < 4) continue; const lines = []; for (const [c, y] of chars) { const L = lines.find((l) => Math.abs(l.y - y) < 6); L ? L.c.push(c) : lines.push({ y, c: [c] }); }
    const last = lines.at(-1).c.join('').replace(/[。、．，.,!?！？」』）)+]/g, '');
    if (lines.length > 1 && last.length === 1) res.push('orphan: ' + el.tagName + ' "' + t.slice(0, 30) + '" → "' + lines.at(-1).c.join('') + '"');
  }
  out.push(W + ': ' + (res.length ? '\n  ' + [...new Set(res)].join('\n  ') : 'OK'));
  f.remove();
}
return out.join('\n');
