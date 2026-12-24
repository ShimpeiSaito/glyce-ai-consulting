// 見出し・FAQ・本文の日本語に、文節の切れ目（<wbr>）を入れる。CSS の word-break:keep-all と組み合わせて、
// どのブラウザでも「す」「化」など1文字だけが次の行に落ちないようにする。ヒーローとマニフェストは確定デザインなので触らない。
// 使い方: node scripts/phrase_breaks.cjs [index.html]（BudouX が要る: NODE_PATH に budoux の入った node_modules を渡す）
// 文章を直したら、もう一度流す（何度流しても同じ結果になる）。
const fs = require('fs'); const { loadDefaultJapaneseParser } = require('budoux');
const parser = loadDefaultJapaneseParser(); const file = process.argv[2] || 'index.html';
let s = fs.readFileSync(file, 'utf8');
const skip = [/<section id="top" data-hero[^>]*>[\s\S]*?<\/section>/, /<section[^>]*data-man[^>]*>[\s\S]*?<\/section>/, /<script>[\s\S]*?<\/script>/, /<style>[\s\S]*?<\/style>/, /<head>[\s\S]*?<\/head>/]
  .map((r) => { const m = s.match(r); return m ? [m.index, m.index + m[0].length] : null; }).filter(Boolean);
// BudouX が1つの文節にまとめるが、狭い画面で1文字落ちになるもの
const EXTRA = { 'AIコンサルティングです。': ['AIコンサルティング', 'です。'], '運営しています': ['運営', 'しています'], '派遣できます': ['派遣', 'できます'] };
let n = 0;
s = s.replace(/<(h2|h3|summary|p)\b[^>]*>[\s\S]*?<\/\1>/g, (whole, tag, off) => {
  if (skip.some(([a, b]) => off >= a && off < b)) return whole;
  // 入っている切れ目をいったん外してから入れ直す（何度流しても同じ結果にするため）
  return whole.replace(/<wbr>/g, '').replace(/>([^<]+)</g, (m, text) => {
    if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) return m;
    const parts = parser.parse(text.replace(/&amp;/g, '\u0000')).flatMap((t) => EXTRA[t] || [t]).map((t) => t.replace(/\u0000/g, '&amp;'));
    n += parts.length - 1; return '>' + parts.join('<wbr>') + '<';
  });
});
fs.writeFileSync(file, s); console.log('inserted', n);
