# GLYCE AIコンサルティング LP

公開URL: https://ai-consulting.glyce.jp/ （GitHub Pages・main ブランチのルート）

## ファイル
- `index.html` … LP 本体（文章・デザイン・動き）
- `404.html` … 存在しないURLを開いたときのページ
- `CNAME` … 独自ドメイン（ai-consulting.glyce.jp）
- `.nojekyll` … GitHub Pages の変換を止める
- `robots.txt` / `sitemap.xml` … 検索エンジン向け
- `favicon.svg` / `assets/icon-*.png` … タブとホーム画面のアイコン
- `assets/og.jpg` … SNS でシェアしたときの画像（1200×630）
- `privacy.html` … プライバシーポリシー（GA4 と Google Fonts の利用、相談の受付先）
- `assets/analytics.js` … Google アナリティクス 4（測定ID G-YLS6HS4WT1）。相談ボタンと LINE のクリックも計測
- `tests/check.mjs` … 公開前の検査（依存なし）
- `scripts/` … 全幅の崩れ検査（Chrome / Safari）と、文節の切れ目を入れる道具
- `assets/img/*.jpg` … 写真

## 写真の差し替え
高解像度版が届いたら、`assets/img/` の同じファイル名で上書きして push するだけで反映されます。

| ファイル | 場所 |
| --- | --- |
| position.jpg | POSITION（会議室の経営者とコンサルタント） |
| service.jpg | SERVICE（ホワイトボードを囲むチーム） |
| case01.jpg | WORKS CASE 01（空席のオフィス） |
| flagship.jpg | FLAGSHIP CASE 02（モニターを見守る人） |
| case03.jpg | CASE 03 広告代理店 |
| case04.jpg | CASE 04 システム開発会社 |
| case05.jpg | CASE 05 SNS運用 |
| contact.jpg | CONTACT の背景 |

## DNS
Cloudflare（glyce.jp）に `CNAME ai-consulting → shimpeisaito.github.io`（プロキシはオフ＝DNS only）。

## 直したら
1. 文章を直したら、文節の切れ目を入れ直す（見出しや文の最後の行に1文字だけ落ちるのを防ぐため）。
   BudouX が要る: `npm install budoux` した場所を NODE_PATH に渡して `node scripts/phrase_breaks.cjs`
2. `node --test tests/check.mjs`（ヒーローとマニフェストは確定デザインなので、1文字でも変わると落ちる）
3. 全幅の崩れ検査（重いので1つずつ）
   - Chrome: `node scripts/sweep.cjs <URL>`（手元の Google Chrome と puppeteer-core を使う）
   - Safari: `wk.swift`（WKWebView で開く小さな道具）に `scripts/sweep_wk.js` を渡す
4. main に push すると数分で公開される。本番の画面で確かめる。
