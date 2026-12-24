// 公開前の検査（依存なし）: node --test tests/check.mjs
// 全幅の崩れ検査は別: node scripts/sweep.cjs <URL>（Chrome と puppeteer-core を使う。重いので1つずつ）
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs'; import { createHash } from 'node:crypto';
const R = new URL('../', import.meta.url).pathname, read = (f) => readFileSync(R + f, 'utf8');
const pages = ['index.html', 'privacy.html', '404.html'], idx = read('index.html');
const sha = (s) => createHash('sha256').update(s).digest('hex');

test('ヒーローとマニフェストは確定デザインのまま（1文字も変えない）', () => {
  assert.equal(sha(idx.match(/<section id="top" data-hero[^>]*>[\s\S]*?<\/section>/)[0]), '0582c644fc2bbf716aa7f4a4b1cd3d1568ce5f4513018e310f986004c60e17f9');
  assert.equal(sha(idx.match(/<section[^>]*data-man[^>]*>[\s\S]*?<\/section>/)[0]), '3df16184a3d7d177d43576a7897e96f8f6fb511934d70f869b3d0b747a0838cb');
});
test('ページ内の行き先・読み込むファイルがある', () => {
  for (const f of pages) { const s = read(f);
    for (const [, h] of s.matchAll(/href="#([^"]*)"/g)) assert.ok(h && s.includes(`id="${h}"`), `${f} #${h}`);
    for (const [, u] of s.matchAll(/(?:src|href)="(?!https?:|mailto:|#)\/?([^"?#]*)/g)) assert.ok(u === '' || existsSync(R + u), `${f} → ${u}`);
  }
  assert.ok(existsSync(R + 'assets/og.jpg'));
});
test('h1 は1つ・id は重複なし・題名はページごとに違う', () => {
  const titles = pages.map((f) => { const s = read(f); assert.equal((s.match(/<h1/g) || []).length, 1, f); const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]); assert.equal(new Set(ids).size, ids.length, f); return s.match(/<title>(.*?)</)[1]; });
  assert.equal(new Set(titles).size, titles.length);
});
test('別タブのリンクには rel="noopener"', () => { for (const f of pages) for (const [t] of read(f).matchAll(/<a [^>]*target="_blank"[^>]*>/g)) assert.match(t, /rel="noopener"/, f); });
test('絵文字を使わない', () => { for (const f of pages) assert.ok(!/\p{Emoji_Presentation}|\uFE0F/u.test(read(f).replace(/<script>[\s\S]*?<\/script>/g, '')), f); });
test('写真はすべて代替テキスト（飾りは空＋読み上げ対象外）と遅延読み込み付き', () => { const im = idx.match(/<img [^>]*>/g); assert.equal(im.length, 8); for (const t of im) { assert.ok(/alt="[^"]+"/.test(t) || (/alt=""/.test(t) && /aria-hidden="true"/.test(t)), t.slice(0, 80)); assert.match(t, /loading="lazy"/); } });
test('相談への道: ボタンは用件つきで glyce.jp へ、サービスのカードは相談へ進む', () => {
  assert.ok(!idx.includes('href="https://glyce.jp/contact"'));
  assert.ok(idx.includes('href="https://glyce.jp/contact?topic=ai-consulting"'));
  const cards = idx.match(/<div class="sv rv"[^>]*>[\s\S]*?<div class="ar"/g); assert.equal(cards.length, 4);
  for (const c of cards) assert.match(c, /<a class="sv-go" href="#contact" aria-label="[^"]+について相談する"><\/a>/);
  assert.match(idx, /\.sv>\.sv-go\{position:absolute;inset:0;z-index:2\}/);
  assert.ok(idx.includes('href="https://lin.ee/'));
});
test('GA4 で計測し、そのことをプライバシーポリシーに書き、フッターから行ける', () => {
  assert.match(read('assets/analytics.js'), /GA_MEASUREMENT_ID = 'G-YLS6HS4WT1'/);
  for (const f of ['index.html', 'privacy.html']) assert.ok(read(f).includes('assets/analytics.js'), f);
  const foot = idx.match(/<footer[\s\S]*?<\/footer>/)[0]; assert.ok(foot.includes('href="privacy.html"') && foot.includes('href="https://glyce.jp/"'));
  const pv = read('privacy.html'); for (const w of ['Google アナリティクス 4', 'Cookie', 'gaoptout', 'Google Fonts', 'info@glyce.jp', 'glyce.jp/privacy']) assert.ok(pv.includes(w), w);
});
test('見出しと文の1文字落ちを防ぐ: 文節の切れ目でだけ折り返す（ヒーローとマニフェストは対象外）', () => {
  assert.ok(idx.includes('section:not([data-hero]):not([data-man]) :is(h2,h3,summary,p){word-break:keep-all;overflow-wrap:anywhere}'));
  assert.ok(idx.includes('section:not([data-hero]):not([data-man]) :is(h2,h3,summary){text-wrap:balance}'));
  const body = idx.replace(/<section id="top" data-hero[^>]*>[\s\S]*?<\/section>/, '').replace(/<section[^>]*data-man[^>]*>[\s\S]*?<\/section>/, '');
  // 文章を直したら node scripts/phrase_breaks.cjs を流し直す（流し忘れるとここで落ちる）
  for (const [el, tag] of body.matchAll(/<(h2|h3|summary|p)\b[^>]*>[\s\S]*?<\/\1>/g)) for (const [, run] of el.matchAll(/>([^<]+)</g)) if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(run)) assert.ok(run.length <= 16, `${tag}: 切れ目のない長い文「${run.slice(0, 20)}」`);
  assert.ok(idx.includes('AIコンサルティング<wbr>です。')); assert.ok((idx.match(/<wbr>/g) || []).length > 500);
});
test('OGP と正規URL', () => {
  for (const [k, v] of [['og:url', 'https://ai-consulting.glyce.jp/'], ['og:image', 'https://ai-consulting.glyce.jp/assets/og.jpg']]) assert.ok(idx.includes(`property="${k}" content="${v}"`), k);
  assert.ok(idx.includes('rel="canonical" href="https://ai-consulting.glyce.jp/"'));
  assert.equal(read('CNAME').trim(), 'ai-consulting.glyce.jp');
  assert.ok(read('sitemap.xml').includes('https://ai-consulting.glyce.jp/privacy.html'));
  assert.ok(read('404.html').includes('noindex'));
});
test('公開される README・ページに社内の情報を書かない（このサイトは全ファイルが誰でも開ける）', () => {
  // 載せてはいけない語そのものはここに書かない（このファイルも公開される）。手元で NG_WORDS="語1|語2" を渡して調べる
  const ng = new RegExp(['claude\\.ai/', process.env.NG_WORDS].filter(Boolean).join('|'), 'i');
  for (const f of ['README.md', ...pages, 'assets/analytics.js']) assert.ok(!ng.test(read(f)), f);
});
test('左下の固定表示がフッターの文字に重ならないよう、下に場所を空けている', () => { assert.match(idx, /@media\(min-width:900px\)\{footer\{padding-bottom:88px!important\}\}/); });
