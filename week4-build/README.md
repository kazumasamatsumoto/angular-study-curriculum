# Week 4 — 畳まれる

**今週作るもの:**
- プロジェクト⑤ `zukan-ngmodule` — 現場様式(NgModule + RxJS + zone.js)への移植
- プロジェクト⑥ `zukan-signal` — 最新様式(signal / httpResource)への移植

**今週のゴール:** Week 0 で見せたゴールに戻ってくる。「組み合わせて作ったものが、1組の HTML / JS / CSS に畳まれる」を自分のコードで確認し、**3つの様式を並べて「Angular の本質はどれにも共通している部分だ」と見抜く。**

---

## Day 1 — ビルド成果物の解剖

`zukan-live` で:

```bash
npx ng build
ls -la dist/zukan-live/browser/
```

対応表を1行ずつ、実物で確認する:

| 開発時(組み合わせる) | ビルド後(畳まれる) | 確認方法 |
|---|---|---|
| コンポーネントのツリー | 1つの JS バンドル | `main-*.js` を開いて自分のクラス名を検索 |
| `.html` テンプレート | JS 内のレンダリング命令 | 同上。HTML 文字列ではなく DOM 生成命令になっている |
| コンポーネント CSS | 属性セレクタ付き CSS | `styles-*.css` で `[_ngcontent-...]` を探す |
| `*.spec.ts` | **どこにもない** | 検索してヒットしないことを確認 |

CSS スコープは特に見る価値がある: 書いた `.pokemon-card` が `.pokemon-card[_ngcontent-xxx]` に書き換わっている。**「部品が互いに干渉しない」という合成の前提は、ビルド時のこの書き換えで実現されている。**

## Day 2 — 遅延読み込み: 設計判断がバイト数になる

詳細ページを遅延読み込みに変える:

```ts
{ path: 'pokemon/:id', loadComponent: () =>
    import('./pages/pokemon-detail-page/pokemon-detail-page').then(m => m.PokemonDetailPage) },
```

```bash
npx ng build
```

**`dist/` に JS ファイルが1つ増えている。** 開発サーバでも確認する: 一覧を見ている間、詳細ページのチャンクはダウンロードされない。カードをクリックした瞬間に Network タブへ chunk が現れる。

> **2本の軸がここで合流する。** 組み合わせ方の設計(遅延境界をどこに引くか)が、そのままユーザーがダウンロードするファイルの分かれ方になる。

## Day 3 — デプロイと 404 の罠(わざと踏む)

```bash
npx ng build
npx http-server dist/zukan-live/browser -p 8080
```

1. トップページから詳細へ遷移する → 動く
2. **詳細ページの URL を直接リロードする → 404**

なぜか: サーバには `index.html` しか実体がない。`/pokemon/25` というファイルは存在しない。SPA のルーティングは**ブラウザ内の**対応表にすぎない。

直す: `http-server` なら `--proxy http://localhost:8080?` でフォールバック、実際のホスティング(Netlify / Firebase / nginx)なら「全パスを `index.html` に書き換える」設定を入れる。**「SPA はサーバから見れば index.html 1枚」**という理解が、この体験1回で固定される。

## Day 4 — 現場様式への移植: `zukan-ngmodule`

**3回目のスキャフォールド。今回はフラグが違う:**

```bash
cd week4-build
npx @angular/cli@21 new zukan-ngmodule --no-standalone --zoneless=false --style=tailwind --ssr=false --ai-config=none
```

生成物を `zukan-live` と**並べて**diff 的に読む:

- `app.module.ts` が存在する。`declarations` / `imports` / `bootstrap`
- `main.ts` が `bootstrapApplication` ではなく `platformBrowserDynamic().bootstrapModule(AppModule)`
- `package.json` に `zone.js` がいる

移植作業(一覧と詳細だけでよい):

1. Week 2〜3 のコンポーネントをコピーし、`standalone: false` を付け、各自の `imports` を消す
2. 消した imports を `AppModule` の `declarations`(自作部品)と `imports`(CommonModule 等)に**束ね直す**

**standalone を先に知っているから言えること:** NgModule とは「各コンポーネントに書いていた imports を、モジュール単位にまとめて肩代わりする箱」。それだけ。`declarations` と `imports` の取り違えエラーも、「自作部品は declarations / よそのモジュールは imports」と機械的に判定できる。

現場で読むコードはこの様式で書かれている(Week 5 で使う storefront も同様)。

## Day 5 — 最新様式への移植: `zukan-signal`

`httpResource` は v21 では experimental のため、**v22 でスキャフォールドする**(バージョンを固定して CLI を使い分ける練習でもある):

```bash
cd week4-build
npx @angular/cli@22 new zukan-signal --style=tailwind --ssr=false --zoneless --ai-config=none
```

> **注意: Angular v22 は Node `^22.22.3 || ^24.15.0 || >=26` を要求する**(検証済み 2026-08-04)。古い Node だと `ng new` が「Please update your Node.js version」で止まる。Volta 利用時は `volta run --node 24.15.0 -- npx @angular/cli@22 new ...` で作成し、プロジェクト内で `volta pin node@24.15.0` しておくとよい。「フレームワークのバージョンを上げると実行環境の要求も上がる」という現場で必ず遭遇する事象なので、教材ではあえてこの躓きを踏ませてもよい。

一覧だけ移植する。RxJS のサービス層がこう変わる:

```ts
// RxJS 版(Week 2)
pokemons$ = this.http.get<ListResponse>(URL).pipe(map(toItems), shareReplay(1));

// signal 版
listResource = httpResource<ListResponse>(() => URL);
pokemons = computed(() => toItems(this.listResource.value()));
```

テンプレートから `| async` が消え、`pokemons()` になる。ローディング・エラー状態が `resource.isLoading()` / `resource.error()` として最初から付いてくる。

### 3つを並べて見る(今週の結論)

| | ⑤ 現場様式 | ④ 標準様式 | ⑥ 最新様式 |
|---|---|---|---|
| 部品の登録 | NgModule | standalone imports | standalone imports |
| 非同期 | RxJS | RxJS | signal / httpResource(+境界で RxJS) |
| 変更検知 | zone.js | zoneless | zoneless |
| **コンポーネント・DI・テンプレート** | **同じ** | **同じ** | **同じ** |

**Angular の本質は最下行。** 登録の作法と非同期の道具は時代ごとの流儀にすぎない。だから現場(⑤)に配属されても、数年後に(⑥)へ移行しても、あなたの理解は腐らない。

---

## 週末課題(答えは教材にない)

`zukan-live` のバンドルサイズを削る: `npx ng build` の出力サイズを記録 → 遅延境界を1つ追加(検索ページなど)→ 何 KB 動いたかを報告する。`npx ng build --stats-json` と [esbuild bundle analyzer](https://esbuild.github.io/analyze/) を使ってよい。

## チェックポイント

1. コンポーネント CSS が他の部品に漏れないのは、ビルド時に何が起きているからか。
2. 詳細 URL 直リロードで 404 になる理由を「サーバにあるファイル」の観点で説明できるか。
3. `declarations` と `imports` の使い分けを一言で言えるか。
4. 3様式で**変わらなかったもの**を3つ挙げられるか。
