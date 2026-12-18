# ミエカタ

就活・転職の性格検査対策のための Web アプリです。116問に答えると、次のことがわかります。

- 5つの性格（ビッグファイブ）が、採用担当にどう見えやすいか
- 目立つ特徴を、面接でどう話せばよいか
- 答えに食い違いがないか（回答の一貫性）
- 極端な答えや「良く見せすぎ」がないか（答え方のクセ）

サーバーはありません。採点はブラウザの中だけで行い、回答はどこにも送信しません。

## 使っている技術

- React 19、TypeScript 7、Vite 8
- Tailwind CSS v4（`@tailwindcss/vite`）
- React Router 7（ライブラリとして使用）
- oxlint

## はじめかた

Node.js 22 以降が必要です。

```sh
npm install
npm run dev       # 開発サーバー（http://localhost:5173/）
```

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動します |
| `npm run build` | 型チェック、本番ビルド、各ページの HTML の書き出しを行います |
| `npm run preview` | ビルドしたものを手元で確認します |
| `npm run lint` | oxlint でチェックします |

## ビルドと公開

GitHub Pages で、独自ドメイン https://job-personality-test.m-shokida.com/ に公開しています。

- ふだんの作業は `develop` で行います。`develop` を `main` にマージして push すると、[.github/workflows/deploy.yml](.github/workflows/deploy.yml) がビルドして公開します。
- GitHub のリポジトリ設定で、Settings → Pages → Source を「GitHub Actions」にしておく必要があります。
- 公開先の URL は、[src/seo.ts](src/seo.ts) の `SITE_URL` の1か所で決めています。正規 URL（canonical）、`og:url`、`og:image` に使います。
- 独自ドメインなので、サイトはルート（`/`）で配信します（[vite.config.ts](vite.config.ts) の `base`）。`https://ユーザー名.github.io/リポジトリ名/` のようにパスの下で配信する場合は、`base` をそのパスにしてください。ルーターのパスは、この値から自動で決まります（[src/basename.ts](src/basename.ts)）。
- 独自ドメインは、GitHub の Settings → Pages → Custom domain で設定します。GitHub Actions で公開しているので、`CNAME` ファイルはいりません。

手元でビルドするときは、次のようにします。

```sh
npm run build
npm run preview   # http://localhost:4173/
```

- `npm run build` は、ふつうのビルドのあとにサーバー側の描画（SSR）用ビルドを作ります。それを使って、各ページの HTML を書き出します（[scripts/prerender.mjs](scripts/prerender.mjs)）。
  - 書き出すページは、[src/seo.ts](src/seo.ts) の `pages` にある `/`、`/examination`、`/result`、`/history`、`/about`、`/privacy` です。
  - 検索エンジンやリンクのプレビューは、JavaScript を動かさなくても中身とメタ情報を読めます。
  - それ以外のパス用に、トップページと同じ中身の `404.html` も書き出します。GitHub Pages は、存在しないパスにこれを返します。
  - 検索エンジン向けに `sitemap.xml` と `robots.txt` も書き出します。`sitemap.xml` に載せるのは、[src/seo.ts](src/seo.ts) の `pages` のうち `noindex` でないページです（履歴ページは、端末に保存した内容しか出さないので `noindex` にしています）。
  - 正規 URL と `sitemap.xml` の URL は、`/about/` のように末尾に `/` を付けます。GitHub Pages は `/about` を `/about/` に転送するためです。
- 環境変数 `SITE_URL` を付けてビルドすると、`src/seo.ts` の値の代わりにその URL を使います。空にすると、正規 URL などのタグは出力されません。

### OGP 画像

リンクのプレビュー画像 [public/og-image.png](public/og-image.png) は、スクリプトで作っています。文言を変えたら作り直してください。

```sh
node scripts/og-image.mjs [通常の太さのフォント] [太字のフォント]
```

フォントを指定しないと、WSL から Windows の BIZ UDGothic を使います。可変フォントは太さを選べないので、太さごとに分かれたフォントファイルを指定してください。

## 構成

```
src/
  data/
    ipip-neo-120.ts     性格・側面・選択肢の定義
    items.ts            120問の英文と日本語訳
    test.ts             実際に出す116問（O6 を除く）
    interpretation.ts   結果の文面（見え方・注意点・伝え方・面接での話し方）
  scoring.ts            採点
  analysis.ts           レベルの判定、回答の一貫性、答え方のクセ
  navigation.ts         各ページの URL（ここで1か所にまとめています）
  attempt.ts            途中の検査の状態（終わったか、どこまで答えたか）
  progress.ts           途中の回答の保存（localStorage）
  history.ts            過去の結果の保存（localStorage、最大20回分）
  pages/
    TopPage.tsx         トップ（/）。はじめるときに、途中の検査があれば再開するか聞きます
    ExaminationPage.tsx 検査（/examination）。新しくはじめるときは最初に説明の画面を出します。再読み込みしても続きから再開します
    ResultPage.tsx      結果（/result、過去の結果は /result?id=…）
    HistoryPage.tsx     履歴（/history）。途中の検査の再開と、過去の結果
    AboutPage.tsx       ミエカタについて
    PrivacyPage.tsx     プライバシーポリシー
  components/           画面の部品
  assets/               ページで使う画像（about-image.webp は「ミエカタについて」のイメージ画像）
  seo.ts                各ページのタイトルと説明文
  entry-server.tsx      ページの書き出し用の入口
scripts/
  prerender.mjs         各ページの HTML を書き出します
  og-image.mjs          OGP 画像を作ります
docs/
  design.md             色・レイアウト・文章のきまり
```

見た目や文章を変える前に、[docs/design.md](docs/design.md) を読んでください。

## 質問と採点

- 質問は、IPIP-NEO-120（Johnson, 2014）をもとにしています。IPIP の質問はパブリックドメインで公開されています（[ipip.ori.org](https://ipip.ori.org/)）。
- 日本語訳はこのプロジェクトで作ったもので、心理測定としての妥当性は確かめていません。
- 政治的な考え方を問う側面（O6）は除いています。採用の場で思想・信条を聞くことは避けるべきとされているためです。そのため、質問は全部で116問です。
- 「神経症傾向」は向きを反対にして、「情緒の安定」として表しています。5つの性格がどれも「高いほど評価されやすい」向きにそろうようにするためです。
- SPI など、特定の検査の問題や判定を再現したものではありません。

## 保存するデータ

保存先は、ブラウザの localStorage だけです。

| キー | 中身 |
|---|---|
| `personality-test:ipip-neo-120:v2` | 途中の検査の回答。問題のセット（[src/data/test.ts](src/data/test.ts) の `itemSetId`）も一緒に保存し、今の問題と合わないときは捨てます |
| `personality-test:history:v1` | 終わった検査の回答（最大20回分） |

アクセス解析、広告、Cookie は使っていません。外部のフォントも読み込みません。これらを足す場合は、[プライバシーポリシー](src/pages/PrivacyPage.tsx)も直してください。
