# Week 2 講師用リファレンス実装

## rxjs-dojo(Day 1)

```bash
cd rxjs-dojo
npm install     # 初回のみ
npm run dojo    # tsx watch main.ts
```

`main.ts` は教材 Day 1 の全項目+ switchMap/mergeMap/forkJoin の予習デモ。実行ログで「switchMap は最後の1件しか届かない/mergeMap は全部届く」が見える。

## zukan-live(Day 2〜5)

```bash
cd zukan-live
npm install   # 初回のみ
npx ng serve
```

| 教材 | 実装 |
|---|---|
| Day 2: 移植 | `pokemon-card/` ほかは Week 1 からのコピー(契約が正しければコピーで動く、の実証) |
| Day 3: サービスと DI | `pokemon-service.ts`(`inject(HttpClient)` + `map` で整形)。`app.config.ts` に `provideHttpClient()` |
| Day 4: catchError / shareReplay | 一覧は `shareReplay` でキャッシュ。存在しない ID(99999)のデモが画面下部にある |
| Day 5: forkJoin(N+1) | `getListWithDetail()` = `getList()` → `switchMap` → `forkJoin` |
| 週末課題 | `detailCache`(`Map<number, Observable<Pokemon>>` によるメモ化)実装済み |

## 講師メモ

- v21 の `ng generate service` はクラス名にサフィックスを付けない(2025 スタイルガイド)。教材のクラス名 `PokemonService` に合わせるため `npx ng generate service pokemon-service` で生成している
- Network タブで確認させるポイント: リロードなしの再表示でリクエストが飛ばないこと(shareReplay)、一覧表示時に詳細20件が並列で飛ぶこと(forkJoin)
