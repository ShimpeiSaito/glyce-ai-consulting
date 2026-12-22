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
- `assets/analytics.js` … Google アナリティクス 4（測定ID G-YLS6HS4WT1・GA のアカウント「Rimoru」内のプロパティ「GLYCE AIコンサルティング LP」）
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

## 元のデザイン
claude.ai のデザイン「GLYCE AIコンサルティング」（https://claude.ai/artifact/7q4Y6i4BHNybkyAaE5as3h）から書き出したものです。

## 未対応
- フッターに会社情報とプライバシーポリシーへのリンクがありません。
