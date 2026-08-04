# Week 2 — 組み合わせる②: 非同期(RxJS)と依存(DI)

**今週作るもの:**
- プロジェクト③ `rxjs-dojo` — Angular なしの RxJS 素振り場
- プロジェクト④ `zukan-live` — PokeAPI に本当に接続する図鑑(**2回目のスキャフォールド**)

**今週のゴール:** RxJS を「オペレータの暗記」ではなく「非同期処理の組み合わせ方の語彙」として使えるようになる。DI を「既に知っているあれ」と認識する。

---

## Day 1 — RxJS 素振り場を作る(Angular を混ぜない)

RxJS は Angular の一部ではない。それを体で理解するため、**Angular なしのプロジェクト**で始める:

```bash
cd week2-rxjs-di
mkdir rxjs-dojo && cd rxjs-dojo
npm init -y
npm install rxjs
npm install --save-dev tsx typescript
npx tsx watch main.ts   # 保存するたび再実行される
```

`main.ts` で次を順に試す。**すべて「関数を合成している」だけ**であることに注目:

```ts
import { of, interval, map, filter, take } from 'rxjs';

// 1. Observable = 「値が(時間をおいて)複数回届く」という約束
of(1, 2, 3).subscribe(v => console.log(v));

// 2. pipe = 合成。配列の map/filter と見た目まで同じ
of(1, 2, 3).pipe(
  map(v => v * 10),
  filter(v => v > 15),
).subscribe(console.log);

// 3. 時間が絡んでも同じ書き方
interval(500).pipe(take(5), map(i => `tick ${i}`)).subscribe(console.log);
```

**サーバサイド経験者への翻訳:** `Promise` は「1回だけ届く Observable」。`await` の連鎖が `pipe` の連鎖に対応する。違いは**複数回届く**ことと**キャンセルできる**こと。

## Day 2 — 図鑑プロジェクト(2回目のスキャフォールド)

```bash
cd week2-rxjs-di
npx @angular/cli@21 new zukan-live --style=tailwind --ssr=false --zoneless --ai-config=none
cd zukan-live
```

2回目なので、生成物に驚かないはず。**Week 1 の部品(`PokemonCard` / `TypeBadge` / `StatBar`)を自分の手でコピーして移植する。** 部品が契約だけで外とつながっていれば、コピーするだけで動く — Week 1 の設計が正しかったかのテストでもある。

HttpClient を有効にする(`app.config.ts`):

```ts
provideHttpClient()
```

## Day 3 — サービスと DI: 「あなたが既に知っているあれ」

```bash
npx ng generate service pokemon-service
```

> v21 の generate はクラス名にサフィックスを付けない(`pokemon` だとクラス名が `Pokemon` になり、モデルの型名と衝突する)。`pokemon-service` と指定するとクラス名が `PokemonService` になる。

```ts
@Injectable({ providedIn: 'root' })
export class PokemonService {
  private http = inject(HttpClient);

  getList(limit = 20): Observable<PokemonListItem[]> {
    return this.http.get<ListResponse>(`https://pokeapi.co/api/v2/pokemon?limit=${limit}`)
      .pipe(map(res => res.results.map(toListItem)));   // ← 整形は map(合成)
  }
}
```

- **DI とは:** 部品が必要とするものを外から差し込む仕組み。コンポーネント合成と同じことを**値のレベル**でやっているだけ。Spring や .NET の DI コンテナと同じ概念(Week 5 で、これが storefront のカスタマイズ機構そのものだと分かる)。
- コンポーネント側は `inject(PokemonService)` して `subscribe` せず、まずは **`async` パイプではなく signal に格納**でもよいが、今週は素直に:

```html
@if (pokemons$ | async; as pokemons) {
  @for (p of pokemons; track p.id) { <app-pokemon-card [pokemon]="p" /> }
}
```

**合言葉チェック:** `PokemonService` は最終的に HTML・CSS・JS のどれになるか?(→ JS。テンプレートを持たない普通のクラス)

### 一覧 API の罠(PokeAPI 固有)

`/pokemon?limit=20` は `name` と `url` しか返さない。画像もタイプもない。**今日は追加リクエストをしない:** 画像は ID から URL を組み立て、日本語名は同梱 JSON(`pokemon-gen1-ja.json`)を引く。N+1 問題は Day 5 の題材に取っておく。

## Day 4 — catchError と shareReplay

| 演習 | オペレータ |
|---|---|
| 存在しない ID(例: 9999)の詳細を取りに行き、画面を壊さずエラー表示する | `catchError` |
| 同じ一覧を何度も取りに行かない(PokeAPI の Fair Use ポリシーはキャッシュを推奨) | `shareReplay(1)` |

```ts
private list$ = this.http.get<ListResponse>(URL).pipe(
  map(toItems),
  shareReplay({ bufferSize: 1, refCount: false }),
);
```

DevTools の Network タブで、**2回目の表示でリクエストが飛ばない**ことを自分の目で確認する(Week 0 の道具は一生使う)。

## Day 5 — forkJoin: N+1 問題に正面から当たる

詳細情報(タイプ・ステータス)付きの一覧を作る。一覧20件 → 各詳細で20リクエスト。これを**並列に合成**する:

```ts
getListWithDetail(limit = 20): Observable<PokemonDetail[]> {
  return this.getList(limit).pipe(
    switchMap(items => forkJoin(items.map(i => this.getDetail(i.id)))),
  );
}
```

- `forkJoin` = 並列合成(`Promise.all` に相当)
- ここで `switchMap` が初登場する。「Observable を返す関数を合成する」道具。来週ルーティングで主役になる

**礼儀:** `shareReplay` を必ず併用し、リロード連打で PokeAPI を叩かないこと。

---

## 週末課題(答えは教材にない)

`getDetail(id)` を**メモ化**する: 同じ ID の詳細は2度取得しない `Map<number, Observable<PokemonDetail>>` をサービス内に持つ。ヒント: `shareReplay` した Observable は Map に入れて使い回せる。

## チェックポイント

1. `map` / `switchMap` / `forkJoin` をそれぞれ一言で(「〜の合成」の形で)言えるか。
2. `Promise` と `Observable` の違いを2つ言えるか。
3. `providedIn: 'root'` のサービスは何個生成されるか。
4. `shareReplay` を外すと Network タブがどうなるか、実際に外して確認したか。
