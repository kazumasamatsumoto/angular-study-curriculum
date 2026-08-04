# Week 3 — 組み合わせる③: 画面(ルーティング)と入力(Forms)

**今週作るもの:** プロジェクト④ `zukan-live` に継続して追加(新規スキャフォールドはなし)
**今週のゴール:** 「画面もまた合成の対象である」ことを理解する。URL ⇄ 画面の対応、画面間の状態共有、ユーザー入力のストリーム化。

---

## Day 1 — ルーティング: URL と画面の対応表

`app.routes.ts` に対応表を書く:

```ts
export const routes: Routes = [
  { path: '', component: PokemonListPage },
  { path: 'pokemon/:id', component: PokemonDetailPage },
];
```

```bash
npx ng generate component pages/pokemon-list-page
npx ng generate component pages/pokemon-detail-page
```

- 一覧・詳細を「ページ部品」に昇格させる。`App` のテンプレートは `<router-outlet />` だけになる
- カードから `[routerLink]="['/pokemon', p.id]"` で詳細へ飛ぶ
- **Elements タブで確認:** ページ遷移しても `index.html` は再取得されない。DOM が差し替わっているだけ(合言葉: ルーティング定義は「URL に応じて DOM を差し替える JS」になる)

## Day 2 — switchMap の主役回: ルートパラメータ → 詳細取得

詳細ページの核心:

```ts
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private service = inject(PokemonService);

  pokemon$ = this.route.paramMap.pipe(
    map(params => Number(params.get('id'))),
    switchMap(id => this.service.getDetail(id)),
  );
}
```

### switchMap の「switch」を体感する演習

「次へ」ボタン(id+1 へ遷移)を付け、**連打**する。Network タブで前のリクエストが `(canceled)` になるのを見る。`switchMap` は「新しい値が来たら、前の内側 Observable を捨てて乗り換える」。連打しても最後の1匹だけが表示される — これを自前の `fetch` でやると地獄になる(やらなくてよい)。

比較として `mergeMap` に一時的に替え、連打すると**古いレスポンスが後から勝つ**バグが出ることを確認 → `switchMap` に戻す。

## Day 3 — 検索ボックス: 入力もストリームである

```bash
npx ng generate component search-box
```

Reactive Forms の `FormControl` を使う:

```ts
search = new FormControl('', { nonNullable: true });

results$ = this.search.valueChanges.pipe(
  debounceTime(300),          // 打鍵が止まるまで待つ
  distinctUntilChanged(),     // 同じ値なら流さない
  map(q => q.trim().toLowerCase()),
  switchMap(q => this.service.searchByName(q)),   // 同梱JSONの日本語名も対象に
);
```

- `debounceTime` がないとどうなるか、**外して**打鍵ごとのリクエストを Network タブで見る → 戻す
- 検索も結局 Week 2 と同じ合成パターン(値が届く→整形→切り替え)であることを確認する

## Day 4 — BehaviorSubject: 画面をまたぐ状態(お気に入り)

一覧でお気に入りにしたポケモンを、詳細ページでも「★」表示したい。**画面同士は互いを知らない**(部品の契約と同じ)。共有はサービスに置いた状態経由で行う:

```bash
npx ng generate service favorites-service
```

> クラス名を `FavoritesService` にするため(Week 2 の注記と同じ理由)。

```ts
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private ids$ = new BehaviorSubject<ReadonlySet<number>>(new Set());
  readonly favorites$ = this.ids$.asObservable();

  toggle(id: number): void {
    const next = new Set(this.ids$.value);
    next.has(id) ? next.delete(id) : next.add(id);
    this.ids$.next(next);
  }
}
```

- `BehaviorSubject` = 「現在値を持ち、購読した瞬間にそれをくれる Observable」
- Week 1 の Output(子→親の通知)との対比: **兄弟間・画面間**の共有は DI されたサービスが担う
- これが **NgRx(storefront の状態管理)の原型**。Store とは巨大な BehaviorSubject である、という予告をここでしておく

## Day 5 — 購読の後始末と、フォームもう一歩

- `takeUntilDestroyed()` で購読解除。「`async` パイプは自動で解除される/手動 `subscribe` は自分で畳む」の線引きを覚える
- 週の仕上げ: 検索 + タイプフィルタ(Week 1 の `TypeBadge` ボタン列)+ お気に入りフィルタを**組み合わせる**:

```ts
filtered$ = combineLatest([this.query$, this.type$, this.favOnly$, this.list$]).pipe(
  map(([q, type, favOnly, list]) => list.filter(/* … */)),
);
```

`combineLatest` = 「複数の状態の最新値から画面を導出する」合成。宣言的 UI の完成形がここにある: **状態を定義すれば、画面は導出される。**

---

## 週末課題(答えは教材にない)

**進化系へのリンク:** 詳細ページに進化チェーン(`/evolution-chain`)を表示し、各進化先をクリックするとその詳細へ遷移できるようにする。Week 1 の再帰コンポーネント `EvolutionTree` を実データで動かすこと。ヒント: 進化チェーン API のレスポンスは再帰構造をしている(`evolves_to` が配列)。

## チェックポイント

1. SPA のページ遷移で、サーバに HTML を取りに行っているか。
2. `switchMap` と `mergeMap` の違いを、連打バグの観点で説明できるか。
3. 画面 A と画面 B が状態を共有したいとき、A が B を import してよいか。ダメならどうするか。
4. `async` パイプと手動 `subscribe`、購読解除が必要なのはどちらか。
