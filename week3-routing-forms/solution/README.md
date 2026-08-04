# Week 3 講師用リファレンス実装

Week 2 の `zukan-live` に継続追加した完了時点。

```bash
cd zukan-live
npm install   # 初回のみ
npx ng serve
```

| 教材 | 実装 |
|---|---|
| Day 1: ルーティング | `app.routes.ts`(一覧・詳細)。`app.html` は `<router-outlet />` を持つシェルに |
| Day 2: switchMap の主役回 | `pokemon-detail-page.ts` の `paramMap → switchMap`。「次へ」リンクを連打すると Network タブで `(canceled)` が見える |
| Day 3: 検索ボックス | `search-box/`(`FormControl` + `debounceTime` + `distinctUntilChanged`、`outputFromObservable` で通知) |
| Day 4: BehaviorSubject | `favorites-service.ts`。一覧・詳細の両画面で ★ が同期する |
| Day 5: combineLatest + takeUntilDestroyed | `pokemon-list-page.ts` の `filtered$`(検索×タイプ×お気に入りの合成)。手動 subscribe の例は詳細ページのスクロールリセット |
| 週末課題 | 進化チェーン実装済み: `getEvolutionTree()`(species → chain、再帰レスポンス→再帰変換関数)+ Week 1 の `EvolutionTree` を実データで使用。クリックで遷移(`select` output が再帰を上へ中継) |

## 講師メモ

- 検索は同梱 JSON(151匹・日本語/英語)で ID を確定してから `forkJoin(getDetail)`。メモ化済みなら追加リクエスト 0
- カードはリンク(`<a routerLink>`)で包むため、⭐ ボタンだけ `$event.preventDefault()` を追加している(Week 1 との唯一の差分)
- v21 の命名規約に合わせ、サービスは `npx ng generate service favorites-service` で生成(クラス名 `FavoritesService`)
