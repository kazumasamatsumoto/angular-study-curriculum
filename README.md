# Angular 習得カリキュラム — ポケモン図鑑を作りながら学ぶ

**最終ゴール:** SAP Commerce Cloud, composable storefront(Spartacus)の開発に参加できる状態
**そのための土台:** 素の Angular アプリを自力で設計・実装・ビルド・デプロイできる状態

> **▶ はじめて研修を受ける人へ:** 環境構築から順番に手を動かせる **[作業手順書(HANDSON.md)](./HANDSON.md)** から始めること。各週にも `HANDSON.md`(コピペで進められる作業手順)がある。この README は全体像を示す「地図」。

---

## 課題別トレーニング(8リポジトリ)

実務スキルを課題単位で身につけるための独立リポジトリ群。**1課題 = 1日(約7時間)** を想定し、各リポジトリは次の3点セットで構成される。上から順に進めることを推奨。

- **README.md** — 午前の手順書。「ここにこれをコピペ → 保存 → ブラウザで確認」粒度
- **EXERCISES.md** — 午後の練習課題。手順書より自力度を上げた課題群(目安時間付き)
- **ANSWERS.md** — 練習課題の回答例(別ページ。まず自力で30分粘ってから見る)
- **`exercises-answers` ブランチ** — 回答例を実際に適用した動くソースコード(全リポジトリ・ビルド/テスト検証済み)

回答版デモ(練習課題を全部やるとこうなる): [課題01](https://kadai01-answers.vercel.app) / [課題02](https://kadai02-answers.vercel.app) / [課題03](https://kadai03-answers.vercel.app) / [課題05](https://kadai05-answers.vercel.app) / [課題06](https://kadai06-answers.vercel.app) / [課題08](https://kadai08-answers.vercel.app) / [課題09参照実装](https://kadai09-reference.vercel.app)(04・07はテスト/リント結果が成果のためデモなし)

| # | 課題 | リポジトリ | 教材の形式 |
|---|---|---|---|
| 01 | アプリケーションを作成する | [angular-training-01-create](https://github.com/kazumasamatsumoto/angular-training-01-create) | ゼロから作る手順書+完成形([デモ](https://angular-training-01-create.vercel.app)) |
| 02 | 設計する | [angular-training-02-design](https://github.com/kazumasamatsumoto/angular-training-02-design) | 完成品から設計を逆算→新機能を設計してから実装([デモ](https://angular-training-02-design.vercel.app)) |
| 03 | 開発手順を身につける | [angular-training-03-workflow](https://github.com/kazumasamatsumoto/angular-training-03-workflow) | ブランチ→実装→確認→コミットのループを2周 |
| 04 | テストを行う | [angular-training-04-testing](https://github.com/kazumasamatsumoto/angular-training-04-testing) | 純関数/HTTP/DOM の3種のテストを Vitest で書く |
| 05 | デバッグを行う | [angular-training-05-debugging](https://github.com/kazumasamatsumoto/angular-training-05-debugging) | **バグ4つ仕込み済み**。DevTools 4タブで特定・修正 |
| 06 | パフォーマンスチューニング | [angular-training-06-performance](https://github.com/kazumasamatsumoto/angular-training-06-performance) | **わざと遅いアプリ**を計測→修正→再計測 |
| 07 | 品質を上げる(リント/フォーマット) | [angular-training-07-quality](https://github.com/kazumasamatsumoto/angular-training-07-quality) | **汚いコード**に ESLint / Prettier を導入して直す |
| 08 | PR を出す | [angular-training-08-pull-request](https://github.com/kazumasamatsumoto/angular-training-08-pull-request) | ブランチ→push→PR→レビュー対応→マージを完走 |
| 09 | 実装シナリオ演習(2日分) | [angular-training-09-scenarios](https://github.com/kazumasamatsumoto/angular-training-09-scenarios) | 実務風の要件6本を「分解→技術選定→実装順序」の型で解く。回答例は思考手順が主役。実装1〜4は `reference-implementation` ブランチで動作確認可 |

以下の週次カリキュラム(Week 0〜5)は概念理解編として併用する。

設計方針の議論の記録は [idea.md](./idea.md) にある。本 README はその方針を実行に落としたカリキュラム本体の地図。

---

## Day 1 に覚える、たった1つのこと

> **すべてのウェブサイトは HTML と CSS と JS でできている。**
> **そして JS が触るのは、HTML から作られた DOM というツリーである。**

フロントエンドに魔法はない。この教材で何を書いても、最後は必ずこの3つに変換されてブラウザに届く。詰まったら常にこの問いに立ち返る:

> **「今書いているこれは、最終的に HTML・CSS・JS のどれになりますか」**

---

## 前提環境

| ツール | バージョン | 確認コマンド |
|---|---|---|
| Node.js | v20.19 以上(v24 推奨) | `node -v` |
| npm | v10 以上 | `npm -v` |
| エディタ | VS Code + Angular Language Service 拡張 | — |

**Angular CLI はグローバルインストールしない。** プロジェクト作成は常に**バージョンを固定した npx** で行う:

```bash
npx @angular/cli@21 new <プロジェクト名> ...
```

理由: グローバルの `ng` はマシンごとにバージョンがずれ、研修で「人によって生成物が違う」事故を起こす。`npx @angular/cli@21` なら誰がいつ実行しても v21 系でスキャフォールドされる(Week 4 では意図的に `@22` を使い、バージョンの使い分けも練習する)。

プロジェクト作成後の `ng generate` / `ng serve` / `ng build` は、プロジェクト内で `npm run ng -- <コマンド>` か `npx ng <コマンド>` で実行する(`node_modules` 内のローカル CLI が使われるためバージョンは常に正しい)。以降の教材では簡潔に `npx ng ...` と表記する。

---

## カリキュラム全体像 — 7つのプロジェクトを CLI で作る

各週のディレクトリに詳細ガイド(README.md)がある。プロジェクトはすべて**学習者自身が CLI で作る**。`npx @angular/cli@21 new` を何度も打つこと自体が練習になる。

| 週 | テーマ | 作るプロジェクト | 主な CLI 操作 |
|---|---|---|---|
| [Week 0](./week0-map/) | 地図を渡す | ① `zukan-vanilla` — 素の HTML/CSS/JS | `npm init` / `npm install` / `npx esbuild` |
| [Week 1](./week1-components/) | 組み合わせる①: 部品 | ② `zukan-static` — 静的データの図鑑 | `npx @angular/cli@21 new` / `npx ng generate component` / `npx ng serve` |
| [Week 2](./week2-rxjs-di/) | 組み合わせる②: 非同期と依存 | ③ `rxjs-dojo` — RxJS 素振り場<br>④ `zukan-live` — PokeAPI 接続版 | `npm init` + `tsx` / `npx @angular/cli@21 new`(2回目) / `npx ng generate service` |
| [Week 3](./week3-routing-forms/) | 組み合わせる③: 画面と入力 | ④ `zukan-live` に継続追加 | `npx ng generate` 各種 / ルーティング設定 |
| [Week 4](./week4-build/) | 畳まれる | ⑤ `zukan-ngmodule` — 現場様式移植<br>⑥ `zukan-signal` — 最新様式移植 | `npx ng build` / `npx @angular/cli@21 new --no-standalone` / `npx @angular/cli@22 new` |
| [Week 5](./week5-storefront-bridge/) | Storefront への橋 | ⑦ `mini-storefront` — CMS 駆動レンダリングの模倣 | `npx @angular/cli@21 new --no-standalone` / 遅延 feature module |

Week 0 で見せたゴール(`dist/` と Network タブ)に Week 4 で戻ってくる構造。Week 5 は Angular 一般から SAP composable storefront 固有の世界への接続路。

## 完成形デモ(Vercel)

各週の講師用リファレンス実装のデプロイ。Week 0 Day 1 の「サイトの解剖」は、この URL に対して DevTools でそのまま実施できる。

| 週 | デモ URL | 見どころ |
|---|---|---|
| Week 1 | https://zukan-week1-static.vercel.app | 静的データ・再帰進化ツリー |
| Week 2 | https://zukan-week2-live.vercel.app | PokeAPI 接続・catchError デモ |
| Week 3 | https://zukan-week3-live.vercel.app | ルーティング・検索・お気に入り(詳細 URL 直リロードが 404 にならないのはフォールバック設定済みのため → Week 4 Day 3) |
| Week 4 | https://zukan-week4-ngmodule.vercel.app / https://zukan-week4-signal.vercel.app | 現場様式と最新様式(見た目は同じ、Network タブの polyfills の有無を比較) |
| Week 5 | https://zukan-week5-mini-storefront.vercel.app | CMS 駆動レンダリング(/cms/homepage.json が画面構成を決めている)・カートの遅延 chunk |
| **完成版** | https://pekemon-zukan.vercel.app | カリキュラム修了後の到達点([pekemon-zukan/](./pekemon-zukan/)): 全151匹・検索・タイプフィルタ・お気に入り永続化・進化チェーン・SSR |

リポジトリ: https://github.com/kazumasamatsumoto/angular-study-curriculum

## リポジトリ構成

```
angular-study/
├── README.md                  ← この地図
├── idea.md                    ← 設計方針の議論記録
├── assets/
│   └── pokemon-gen1-ja.json   ← 第1世代151匹の日本語名(全プロジェクトで同梱利用)
├── week0-map/                 ← 各週の教材ガイド。プロジェクトはこの中に作る
│   └── (solution/ がある週は講師用リファレンス実装。受講者は自力で作ってから見ること)
├── week1-components/
├── week2-rxjs-di/
├── week3-routing-forms/
├── week4-build/
├── week5-storefront-bridge/
└── pekemon-zukan/             ← 完成版アプリ(全機能入り・SSR対応。修了後の到達点)
```

---

## 進め方のルール

1. **コードは必ず自分の手で打つ。** コピペで動いたものは詰まったとき助けてくれない。
2. **各週末の「自分で1機能追加」課題は飛ばさない。** なぞるだけでは定着しない(答えは教材に書いていない)。
3. **詰まったら合言葉に戻る。** 「これは最終的に HTML・CSS・JS のどれになるか」。答えられない概念が出てきたら、それが今週の学習対象。
4. **エラーは読む。** Angular のエラーメッセージは長いが、最初の3行とファイルパスだけ読めばだいたい足りる。
5. **PokeAPI には礼儀正しく。** キャッシュせずにループでリクエストを投げない(Week 2 で `shareReplay` を学ぶ理由でもある)。

## なぜ「現場様式」と「標準様式」の両方をやるのか

SAP composable storefront のコードベースは **NgModule + RxJS** で書かれている。一方、いま `ng new` すると **standalone + zoneless** の世界が生まれる。この教材は:

- **Week 1〜3 は standalone(標準様式)で作る。** 概念の見通しが圧倒的に良く、理解が速いため。
- **Week 4 で NgModule(現場様式)に自分の手で移植する。** standalone を知った後なら「各コンポーネントの imports をモジュール単位に束ねただけ」と一発で腑に落ちる。逆順は挫折コース。
- **Week 5 で storefront 固有のパターン(CMS 駆動、設定 DI、feature module の遅延読込)に接続する。**

RxJS は逆に前倒しで厚くやる。storefront では `HttpClient` も状態管理(NgRx)も全部 Observable であり、毎日書くことになるため。

## 技術検証メモ(2026-08-04 実施)

- `ng new --no-standalone` は **CLI v21.1 で動作する**(`--standalone` boolean, default true)。Week 4・5 で使用。
- `httpResource` は **@angular/common v21.2 時点で `@experimental`**(JSDoc 記載 `@experimental 19.2`)。安定版は v22。→ Week 4 の「最新様式」は v22 でスキャフォールドする。
- **Angular v22 は Node `^22.22.3 || ^24.15.0 || >=26` を要求する**(検証済み 2026-08-04)。満たさない Node では `ng new` 自体が止まる。Volta 環境では `volta run --node 24.15.0 -- npx @angular/cli@22 new ...` + プロジェクトへの `volta pin` で回避(Week 4 参照)。
- composable storefront のライブラリ(`@spartacus/*` の 2211 系)は**公開 npm では配布されていない**(公開 npm は 4.3.8 で停止)。SAP の RBSC(Repository Based Shipment Channel)経由で、S-user アカウントが必要。→ Week 5 は「S-user なしでもパターンを学べる模倣演習」を主軸にし、実セットアップ手順は付録とした。
