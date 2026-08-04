# Week 4 講師用リファレンス実装

Day 1〜3(ビルド解剖・遅延読み込み・404の罠)は Week 3 の `zukan-live` に対する演習なので、専用プロジェクトはない。Day 2 の変更は次の1箇所だけ:

```ts
// app.routes.ts — component: を loadComponent: に変えるだけで chunk が分かれる
{ path: 'pokemon/:id', loadComponent: () =>
    import('./pages/pokemon-detail-page/pokemon-detail-page').then(m => m.PokemonDetailPage) },
```

## zukan-ngmodule(Day 4: 現場様式)

```bash
cd zukan-ngmodule
npm install   # 初回のみ
npx ng serve
```

Week 3 の `zukan-live` の**全機能を NgModule + zone.js に移植したもの**。standalone 版と並べて diff 的に読むための教材。

- 各コンポーネント: `standalone: false` を付け、`imports: [...]` を削除(コメントで差分を明示)
- `app-module.ts`: 消した imports の束ね直し先。**declarations / imports の機械的な判定基準**をコメントに記載
- `app-routing-module.ts`: `provideRouter` → `RouterModule.forRoot` の対応
- `main.ts`: `bootstrapApplication` → `platformBrowser().bootstrapModule(AppModule)`
- ビルド出力に **`polyfills` チャンク(= zone.js)が現れる**。standalone/zoneless 版には無いので、見せると効く

サービス層(`pokemon-service.ts` / `favorites-service.ts`)は**1文字も変えていない**。「登録の作法が変わっても、コンポーネント・DI・テンプレートの本質は同じ」の実証。

## zukan-signal(Day 5: 最新様式)

```bash
cd zukan-signal
npm install   # 初回のみ
npx ng serve  # Volta 利用時は volta pin 済みなので自動で Node 24.15 が使われる
```

- **Angular v22** でスキャフォールド(`httpResource` が v21 では experimental のため)
- **注意: v22 は Node `^22.22.3 || ^24.15.0 || >=26` を要求する。** このプロジェクトは `volta pin node@24.15.0` 済み。Volta がない環境では Node を上げること
- 一覧のみ移植。`httpResource` の URL が `limit` signal に依存しており、**件数ボタンを押すだけで自動再リクエスト**される(RxJS 版との対比はソースコメント参照)
- ローディング/エラーは `resource.isLoading()` / `resource.error()` で最初から付いてくる

## 3様式の比較ポイント(授業用)

| 見る場所 | ⑤ zukan-ngmodule | ④ zukan-live(Week 3) | ⑥ zukan-signal |
|---|---|---|---|
| 部品の登録 | `app-module.ts` の declarations | 各コンポーネントの imports | 各コンポーネントの imports |
| 非同期 | RxJS + async パイプ | RxJS + async パイプ | `httpResource` + `computed` |
| ビルド出力 | polyfills チャンクあり | なし | なし |
| サービス層 | Week 3 と同一 | — | `map` が `computed` に |
