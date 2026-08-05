# Week 3 作業手順書 — 組み合わせる③: 画面と入力

## この手順書の使い方

- 上から順に、Step を1つずつ進める。Step を飛ばさない。
- 各 Step は「やること」と「✅ 確認」のセット。**✅ を満たしてから次へ進む。**
- コードは必ず自分の手で打つ(進め方のルール参照)。打ち終わったら保存し、`npx ng serve` の再コンパイルとブラウザを確認する。
- コマンドはすべて `zukan-live` プロジェクトのルート(`package.json` がある場所)で実行する。
- この手順書を終えると、コードは `week3-routing-forms/solution/zukan-live` と一致する(週末課題の分を除く。週末課題は自力で挑戦する)。
- 詰まったら末尾の「うまくいかないとき」と合言葉(「これは最終的に HTML・CSS・JS のどれになるか」)に戻る。

**前提: Week 2 の `zukan-live` が完成していること。** 未完成の場合は `week2-rxjs-di/solution/zukan-live` を丸ごと写し(コピーし)、その中で `npm install` を実行してから始めてよい。

今週は新規プロジェクトを作らない。Week 2 で作った `zukan-live` に継続して追加していく。

---

## Day 1 — ルーティング: URL と画面の対応表

いまの `zukan-live` は `App` がすべてを描画している。今日はこれを「一覧ページ」と「詳細ページ」の2画面に分割し、URL と画面の対応表(ルーティング)で切り替える。

### Step 3-1: 開発サーバを起動し、Week 2 の状態を確認する

やること:

```bash
cd zukan-live
npx ng serve
```

✅ 確認: `http://localhost:4200` でポケモン20匹のカード一覧が表示される(Week 2 完了時の画面)。エラーが出る場合は Week 2 を完成させるか、前提に書いた通り solution を写してから進む。

### Step 3-2: ページ部品を2つ generate する

やること: 別のターミナルで(`ng serve` は起動したまま)実行する。

```bash
npx ng generate component pages/pokemon-list-page
npx ng generate component pages/pokemon-detail-page
```

✅ 確認: `src/app/pages/pokemon-list-page/` と `src/app/pages/pokemon-detail-page/` が作られ、それぞれに `.ts` / `.html` / `.css` がある。「ページ」も再帰ツリーもカードも、Angular にとっては同じ「部品」である。置き場所を `pages/` に分けたのは人間のための整理にすぎない。

### Step 3-3: 一覧ページに Week 2 の `App` の中身を移す

やること: `src/app/pages/pokemon-list-page/pokemon-list-page.ts` を以下の内容に書き換える(Week 2 の `App` からロジックを移設する)。

```ts
import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';

@Component({
  selector: 'app-pokemon-list-page',
  imports: [AsyncPipe, RouterLink, PokemonCard],
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);

  // 一覧20件+各詳細(Week 2 の App から移設)
  pokemons$ = this.service.getListWithDetail().pipe(
    catchError(() => of(null)),
  );

  // お気に入り(いまは Week 2 と同じく画面が持つ。Day 4 でサービスへ移す)
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}
```

続けて `src/app/pages/pokemon-list-page/pokemon-list-page.html` を以下に書き換える。各カードを `<a [routerLink]>` で包むのが Week 2 との違い。

```html
<main class="mx-auto max-w-5xl p-6">
  @if (pokemons$ | async; as pokemons) {
    <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      @for (p of pokemons; track p.id) {
        <a [routerLink]="['/pokemon', p.id]" class="block">
          <app-pokemon-card
            [pokemon]="p"
            [favorite]="favoriteIds().has(p.id)"
            (favoriteToggle)="toggleFavorite($event)"
          />
        </a>
      }
    </div>
  } @else {
    <p class="mt-6 text-gray-500">読み込み中…</p>
  }
</main>
```

なお、Week 2 の `catchError` デモ(ID 99999 のセクションと `broken$`)は役目を終えたので移設しない。このあと Step 3-5 で `App` ごと消える。

✅ 確認: `ng serve` のターミナルにコンパイルエラーが出ていない。画面はまだ Week 2 のまま(この部品はまだどこにも置かれていない)。

### Step 3-4: `app.routes.ts` に URL と画面の対応表を書く

やること: `src/app/app.routes.ts` を以下に書き換える。Week 2 では `routes: Routes = []` と空だった。

```ts
import { Routes } from '@angular/router';
import { PokemonListPage } from './pages/pokemon-list-page/pokemon-list-page';
import { PokemonDetailPage } from './pages/pokemon-detail-page/pokemon-detail-page';

// URL と画面の対応表。「ルーティング定義は、URL に応じて DOM を差し替える JS になる」
export const routes: Routes = [
  { path: '', component: PokemonListPage },
  { path: 'pokemon/:id', component: PokemonDetailPage },
];
```

`:id` はプレースホルダ。`/pokemon/25` の `25` が `id` という名前で画面に渡る(Day 2 で受け取る)。`app.config.ts` の `provideRouter(routes)` は `ng new` の時点で設定済みなので変更不要。

✅ 確認: コンパイルエラーが出ていない。

### Step 3-5: `App` を「シェル」にする

やること: `src/app/app.ts` を以下に書き換える。Week 2 で持っていたロジックはすべて一覧ページへ移設済みなので、空になる。

```ts
import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
```

続けて `src/app/app.html` を以下に書き換える。全ページ共通のヘッダー+`<router-outlet />`(対応表が選んだ画面の差し込み口)だけになる。

```html
<header class="border-b border-gray-200 bg-white">
  <div class="mx-auto flex max-w-5xl items-center gap-4 p-4">
    <a routerLink="/" class="text-xl font-bold">ポケモン図鑑</a>
    <span class="text-sm text-gray-400">Week 3: ルーティング + フォーム版</span>
  </div>
</header>

<!-- ページ遷移しても index.html は再取得されない。ここの DOM が差し替わるだけ -->
<router-outlet />
```

✅ 確認: `http://localhost:4200/` を開くと、ヘッダー付きで20匹の一覧が表示される。カードをクリックすると URL が `/pokemon/25` のように変わり、「pokemon-detail-page works!」(generate 直後の仮テンプレート)が表示される。ブラウザの「戻る」で一覧に戻れる。

さらに **Elements タブで確認**: DevTools の Network タブを開いたままカードをクリックする。`index.html` は再取得されない(Doc タイプのリクエストが増えない)。DOM が差し替わっているだけ — これが SPA のページ遷移である。

### Step 3-6: ⭐ ボタンがリンクに食われないようにする

やること: カードが `<a>` に包まれたため、いまは ⭐ を押すと詳細ページに遷移してしまう。`src/app/pokemon-card/pokemon-card.html` の ⭐ ボタンの `(click)` を修正する(Week 1 以来のカードへの唯一の変更)。

変更前:

```html
      (click)="favoriteToggle.emit(pokemon().id)"
```

変更後:

```html
      (click)="$event.preventDefault(); $event.stopPropagation(); favoriteToggle.emit(pokemon().id)"
```

`preventDefault()` がリンクの遷移を止め、`stopPropagation()` がクリックを親へ伝えるのを止める。

✅ 確認: 一覧で ⭐ をクリックすると色が付き、**詳細ページには遷移しない**。カードの ⭐ 以外の場所をクリックすると遷移する。

---

## Day 2 — switchMap の主役回: ルートパラメータ → 詳細取得

URL の `:id` を受け取り、その ID の詳細を取得して表示する。ルートパラメータも「ストリーム」であることが今日の核心。

### Step 3-7: 詳細ページを実装する

やること: `src/app/pages/pokemon-detail-page/pokemon-detail-page.ts` を以下に書き換える。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';

@Component({
  selector: 'app-pokemon-detail-page',
  imports: [AsyncPipe, RouterLink, PokemonCard],
  templateUrl: './pokemon-detail-page.html',
  styleUrl: './pokemon-detail-page.css',
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private service = inject(PokemonService);

  // ルートパラメータもストリーム。/pokemon/25 → /pokemon/26 の遷移で流れてくる
  private id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

  // switchMap: 新しい id が来たら前のリクエストは自動キャンセル(「次へ」連打しても最後の1匹だけ届く)
  readonly pokemon$ = this.id$.pipe(
    switchMap(id => this.service.getDetail(id).pipe(catchError(() => of(null)))),
  );
}
```

続けて `src/app/pages/pokemon-detail-page/pokemon-detail-page.html` を以下に書き換える。「前へ / 次へ」リンクは次の Step の実験用でもある。

```html
<main class="mx-auto max-w-2xl p-6">
  <a routerLink="/" class="text-sm text-blue-500 hover:underline">← 一覧へ戻る</a>

  @if (pokemon$ | async; as p) {
    <div class="mt-4 flex items-center justify-between">
      @if (p.id > 1) {
        <a [routerLink]="['/pokemon', p.id - 1]" class="text-blue-500 hover:underline">← No.{{ p.id - 1 }}</a>
      } @else {
        <span></span>
      }
      <a [routerLink]="['/pokemon', p.id + 1]" class="text-blue-500 hover:underline">No.{{ p.id + 1 }} →</a>
    </div>

    <div class="mt-4">
      <app-pokemon-card [pokemon]="p" />
    </div>
  } @else {
    <p class="mt-6 text-red-500">このポケモンは見つかりませんでした(存在しない ID か、通信エラー)</p>
  }
</main>
```

✅ 確認: `/pokemon/25` を開くとピカチュウの詳細が出る。「次へ」で `/pokemon/26`(ライチュウ)に変わる。ここで注目 — URL が変わっても**コンポーネントは作り直されない**。同じ `PokemonDetailPage` の `paramMap` に新しい値が流れてくるだけである(だからストリームで受ける)。アドレスバーに `/pokemon/99999` を直接入力すると「見つかりませんでした」が表示され、画面は壊れない。

### Step 3-8: switchMap の「switch」を体感する — 連打実験

やること: DevTools の Network タブ(Fetch/XHR)を開く。`/pokemon/21` あたりを表示し、「次へ」を**素早く連打**する。

> 注意: ID 1〜20 は一覧表示時にメモ化済み(Week 2 の `shareReplay`)なのでリクエスト自体が飛ばない。実験は 21 以降の未取得 ID で行うこと。

✅ 確認: Network タブで、前の ID のリクエストが `(canceled)` になっているのが見える。連打をやめると最後の1匹だけが表示される。`switchMap` は「新しい値が来たら、前の内側 Observable を捨てて乗り換える」。これを自前の `fetch` でやると地獄になる(やらなくてよい)。

### Step 3-9: mergeMap と比較して、switchMap に戻す

やること: `pokemon-detail-page.ts` の `pokemon$` の `switchMap` を**一時的に** `mergeMap` に替える(import も `mergeMap` に替える)。Step 3-8 と同じ連打をする。

✅ 確認: `mergeMap` では前のリクエストがキャンセルされず全部走る。回線状況によっては**古いレスポンスが後から届いて勝ち**、URL と違うポケモンが表示されるバグが観察できる(DevTools の Network タブで throttling を「3G」にすると再現しやすい)。観察できたら **`switchMap` に戻す**。戻したことをもう一度連打で確認してから Day 2 を終える。

---

## Day 3 — 検索ボックス: 入力もストリームである

キーボード入力を Reactive Forms でストリーム化し、名前検索をつなぐ。検索対象は同梱 JSON(151匹・日本語/英語)。PokeAPI に名前検索 API はない。

### Step 3-10: 検索関数を `pokemon.ts` に追加する

やること: `src/app/pokemon.ts` の末尾に以下を追記する。

```ts
/** 名前検索は同梱 JSON(151匹・日本語/英語)に対して行う。API に名前検索はない */
export function searchIds(query: string, limit = 12): number[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return pokemonNames
    .filter(n => n.ja.includes(query.trim()) || n.en.includes(q))
    .slice(0, limit)
    .map(n => n.id);
}
```

✅ 確認: コンパイルエラーが出ていない。日本語名は大文字小文字の概念がないため `query.trim()` のまま、英語名は小文字化した `q` で比較している点を読んでおく。

### Step 3-11: `searchByName` を `PokemonService` に追加する

やること: `src/app/pokemon-service.ts` に2箇所の変更を加える。

まず import の2行を変更する(`of` と `searchIds` の追加)。

変更前:

```ts
import { Observable, forkJoin, map, shareReplay, switchMap } from 'rxjs';
import { Pokemon, PokemonListItem, artworkUrl, japaneseName } from './pokemon';
```

変更後:

```ts
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import { Pokemon, PokemonListItem, artworkUrl, japaneseName, searchIds } from './pokemon';
```

次に、クラス内の `getListWithDetail()` の直後にメソッドを追加する。

```ts
  /** 名前検索: 同梱 JSON で ID を確定 → 各詳細を並列取得(メモ化済みなら 0 リクエスト) */
  searchByName(query: string): Observable<Pokemon[]> {
    const ids = searchIds(query);
    // forkJoin([]) は何も流さないので、空のときは明示的に [] を流す
    return ids.length === 0 ? of([]) : forkJoin(ids.map(id => this.getDetail(id)));
  }
```

流れは Week 2 の `getListWithDetail` と同じ合成パターン: ID 群を確定 → `forkJoin` で各詳細を並列取得。`getDetail` はメモ化済みなので、一度検索した ID の再検索はリクエスト 0 で返る。

✅ 確認: コンパイルエラーが出ていない。

### Step 3-12: `SearchBox` 部品を作る

やること:

```bash
npx ng generate component search-box
```

`src/app/search-box/search-box.ts` を以下に書き換える。

```ts
import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'app-search-box',
  imports: [ReactiveFormsModule],
  templateUrl: './search-box.html',
  styleUrl: './search-box.css',
})
export class SearchBox {
  // 入力もストリームである。打鍵 → debounce → 重複除去 → 整形、まで部品の中で完結させる
  search = new FormControl('', { nonNullable: true });

  // 契約: 確定した検索語を通知するだけ。検索の実行方法(API か JSON か)は知らない
  queryChange = outputFromObservable(
    this.search.valueChanges.pipe(
      debounceTime(300),          // 打鍵が止まるまで待つ
      distinctUntilChanged(),     // 同じ値なら流さない
      map(q => q.trim()),
    ),
  );
}
```

`src/app/search-box/search-box.html` を以下に書き換える。

```html
<input
  type="search"
  [formControl]="search"
  placeholder="なまえで検索(例: ピカ / char)"
  class="w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
/>
```

`FormControl` が入力値のストリーム(`valueChanges`)をくれる。`outputFromObservable` はストリームをそのまま Week 1 の `output()` と同じ「外への通知」にする橋。部品の契約は「確定した検索語を流す」だけで、検索の実行は親(一覧ページ)の仕事 — Week 1 の部品の契約と同じ考え方である。

✅ 確認: コンパイルエラーが出ていない(画面にはまだ出てこない)。

### Step 3-13: 一覧ページに検索を組み込む

やること: `src/app/pages/pokemon-list-page/pokemon-list-page.ts` を以下に書き換える(`query$` と `switchMap` の追加。お気に入りはまだ signal のまま)。

```ts
import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';
import { SearchBox } from '../../search-box/search-box';

@Component({
  selector: 'app-pokemon-list-page',
  imports: [AsyncPipe, RouterLink, PokemonCard, SearchBox],
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);

  // 検索語(空文字 = 検索していない)
  private query$ = new BehaviorSubject<string>('');

  // 検索語があれば全151匹から検索、なければ一覧20件(どちらもキャッシュ済み)
  readonly pokemons$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  // お気に入り(Day 4 でサービスへ移す)
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  onQuery(q: string): void {
    this.query$.next(q);
  }

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}
```

`src/app/pages/pokemon-list-page/pokemon-list-page.html` を以下に書き換える。

```html
<main class="mx-auto max-w-5xl p-6">
  <app-search-box (queryChange)="onQuery($event)" />

  @if (pokemons$ | async; as pokemons) {
    @if (pokemons.length === 0) {
      <p class="mt-6 text-gray-500">見つかりませんでした</p>
    }
    <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      @for (p of pokemons; track p.id) {
        <a [routerLink]="['/pokemon', p.id]" class="block">
          <app-pokemon-card
            [pokemon]="p"
            [favorite]="favoriteIds().has(p.id)"
            (favoriteToggle)="toggleFavorite($event)"
          />
        </a>
      }
    </div>
  } @else {
    <p class="mt-6 text-gray-500">読み込み中…</p>
  }
</main>
```

ここでも `switchMap` — 検索語が変わったら前の検索を捨てて乗り換える。Day 2 のルートパラメータと**まったく同じ合成パターン**(値が届く → 整形 → 切り替え)である。

✅ 確認: 検索欄に「ピカ」と打つとピカチュウだけが表示される。「char」と打つとヒトカゲ・リザード・リザードンが表示される(英語名 charmander 系に一致)。「zzz」では「見つかりませんでした」。入力を全部消すと元の20件に戻る。検索でヒットした ID 21 以降のポケモン(例: 「ライチュウ」= ID 26)は詳細リクエストが飛び、同じ検索を再度行うとリクエスト 0 で表示される(メモ化)。

### Step 3-14: debounceTime を外して、戻す

やること: `search-box.ts` の `debounceTime(300),` の行を**一時的に**コメントアウトする。Network タブ(Fetch/XHR)を開いたまま、未取得のポケモン名(例: 「ミュウ」)を1文字ずつ打つ。

✅ 確認: 打鍵のたびにリクエストが飛ぶのが見える。`debounceTime(300)` を**戻す**と、打鍵が 300ms 止まるまで待ってから1回だけ飛ぶようになる。確認できたら Day 3 は終わり。

---

## Day 4 — BehaviorSubject: 画面をまたぐ状態(お気に入り)

一覧で付けた ★ を詳細ページでも表示したい。しかし**画面同士は互いを知らない**(部品の契約と同じ)。共有は DI されたサービスに置いた状態経由で行う。

### Step 3-15: `FavoritesService` を作る

やること:

```bash
npx ng generate service favorites-service
```

> ファイル名を `favorites-service` にするのは、クラス名を `FavoritesService` にするため(Week 2 の注記と同じ理由。v21 の generate は入力名をほぼそのままクラス名にする)。

生成された `src/app/favorites-service.ts` を以下に書き換える。

```ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * 画面をまたぐ状態の共有。
 * 画面 A と画面 B は互いを知らない(部品の契約と同じ)。
 * 共有は DI されたサービスに置いた BehaviorSubject 経由で行う。
 * これが NgRx(storefront の状態管理)の原型 — Store とは巨大な BehaviorSubject である。
 */
@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private ids$ = new BehaviorSubject<ReadonlySet<number>>(new Set());

  /** 読み取り専用で公開する(next できるのはこのサービスだけ) */
  readonly favorites$ = this.ids$.asObservable();

  toggle(id: number): void {
    const next = new Set(this.ids$.value);
    next.has(id) ? next.delete(id) : next.add(id);
    this.ids$.next(next);
  }
}
```

`BehaviorSubject` = 「現在値を持ち、購読した瞬間にそれをくれる Observable」。`providedIn: 'root'` によりアプリ全体で1インスタンス — だからどの画面から `inject` しても同じ状態が見える。

✅ 確認: コンパイルエラーが出ていない。

### Step 3-16: 一覧ページのお気に入りをサービスに切り替える

やること: `src/app/pages/pokemon-list-page/pokemon-list-page.ts` から `signal` を消し、`FavoritesService` に置き換える。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';
import { SearchBox } from '../../search-box/search-box';

@Component({
  selector: 'app-pokemon-list-page',
  imports: [AsyncPipe, RouterLink, PokemonCard, SearchBox],
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  // 検索語(空文字 = 検索していない)
  private query$ = new BehaviorSubject<string>('');

  // お気に入り(状態はサービスが持ち、画面は購読するだけ)
  readonly favorites$ = this.favoritesService.favorites$;

  // 検索語があれば全151匹から検索、なければ一覧20件(どちらもキャッシュ済み)
  readonly pokemons$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  onQuery(q: string): void {
    this.query$.next(q);
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }
}
```

`src/app/pages/pokemon-list-page/pokemon-list-page.html` を以下に書き換える(`favoriteIds()` → `favorites$` の購読に変更)。

```html
<main class="mx-auto max-w-5xl p-6">
  <app-search-box (queryChange)="onQuery($event)" />

  @if (favorites$ | async; as favs) {
    @if (pokemons$ | async; as pokemons) {
      @if (pokemons.length === 0) {
        <p class="mt-6 text-gray-500">見つかりませんでした</p>
      }
      <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        @for (p of pokemons; track p.id) {
          <a [routerLink]="['/pokemon', p.id]" class="block">
            <app-pokemon-card
              [pokemon]="p"
              [favorite]="favs.has(p.id)"
              (favoriteToggle)="toggleFavorite($event)"
            />
          </a>
        }
      </div>
    } @else {
      <p class="mt-6 text-gray-500">読み込み中…</p>
    }
  }
</main>
```

✅ 確認: 一覧の ⭐ が今まで通り動く(見た目は Day 1 と同じだが、状態の置き場所がサービスに変わった)。

### Step 3-17: 詳細ページにも ★ を出す

やること: `src/app/pages/pokemon-detail-page/pokemon-detail-page.ts` に `FavoritesService` を足す。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';

@Component({
  selector: 'app-pokemon-detail-page',
  imports: [AsyncPipe, RouterLink, PokemonCard],
  templateUrl: './pokemon-detail-page.html',
  styleUrl: './pokemon-detail-page.css',
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  // ルートパラメータもストリーム。/pokemon/25 → /pokemon/26 の遷移で流れてくる
  private id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

  // switchMap: 新しい id が来たら前のリクエストは自動キャンセル(「次へ」連打しても最後の1匹だけ届く)
  readonly pokemon$ = this.id$.pipe(
    switchMap(id => this.service.getDetail(id).pipe(catchError(() => of(null)))),
  );

  readonly favorites$ = this.favoritesService.favorites$;

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }
}
```

`src/app/pages/pokemon-detail-page/pokemon-detail-page.html` のカード部分を書き換える。

変更前:

```html
    <div class="mt-4">
      <app-pokemon-card [pokemon]="p" />
    </div>
```

変更後:

```html
    @if (favorites$ | async; as favs) {
      <div class="mt-4">
        <app-pokemon-card
          [pokemon]="p"
          [favorite]="favs.has(p.id)"
          (favoriteToggle)="toggleFavorite($event)"
        />
      </div>
    }
```

✅ 確認: 一覧でピカチュウに ⭐ を付ける → ピカチュウの詳細を開くと ★ が付いている。詳細で ★ を外して一覧に戻ると外れている。**両画面が同期している**。Week 1 の Output は「子→親」の通知だったのに対し、兄弟間・画面間の共有は DI されたサービスが担う — この対比が今日の核心である。

---

## Day 5 — combineLatest と購読の後始末

仕上げとして、検索 × タイプフィルタ × お気に入りフィルタを**組み合わせる**。そして手動 `subscribe` の後始末を学ぶ。

### Step 3-18: タイプフィルタとお気に入りフィルタを合成する

やること: `src/app/pages/pokemon-list-page/pokemon-list-page.ts` を以下の完成形に書き換える(これが solution と同一の最終形)。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';
import { TypeBadge } from '../../type-badge/type-badge';
import { SearchBox } from '../../search-box/search-box';

@Component({
  selector: 'app-pokemon-list-page',
  imports: [AsyncPipe, RouterLink, PokemonCard, TypeBadge, SearchBox],
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  // ─── 状態(それぞれ独立したストリーム)───
  private query$ = new BehaviorSubject<string>('');
  readonly selectedType$ = new BehaviorSubject<string | null>(null);
  readonly favOnly$ = new BehaviorSubject<boolean>(false);
  readonly favorites$ = this.favoritesService.favorites$;

  // 検索語があれば全151匹から検索、なければ一覧20件(どちらもキャッシュ済み)
  private base$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  // フィルタボタン用: 読み込んだ一覧に登場する全タイプ
  readonly types$ = this.service.getListWithDetail().pipe(
    map(list => [...new Set(list.flatMap(p => p.types))]),
    catchError(() => of<string[]>([])),
  );

  // ─── 状態から画面を導出する(宣言的 UI の完成形)───
  readonly filtered$ = combineLatest([this.base$, this.selectedType$, this.favOnly$, this.favorites$]).pipe(
    map(([list, type, favOnly, favorites]) =>
      list
        .filter(p => type === null || p.types.includes(type))
        .filter(p => !favOnly || favorites.has(p.id)),
    ),
  );

  onQuery(q: string): void {
    this.query$.next(q);
  }

  selectType(type: string): void {
    this.selectedType$.next(this.selectedType$.value === type ? null : type);
  }

  toggleFavOnly(): void {
    this.favOnly$.next(!this.favOnly$.value);
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }
}
```

`src/app/pages/pokemon-list-page/pokemon-list-page.html` を以下の完成形に書き換える(`pokemons$` → `filtered$`、フィルタボタン列の追加)。

```html
<main class="mx-auto max-w-5xl p-6">
  <app-search-box (queryChange)="onQuery($event)" />

  <div class="mt-4 flex flex-wrap items-center gap-2">
    <!-- タイプフィルタ: TypeBadge をカードとは別の文脈で使い回す -->
    @if (types$ | async; as types) {
      @for (t of types; track t) {
        <button
          type="button"
          class="rounded-full transition"
          [class.ring-2]="(selectedType$ | async) === t"
          [class.ring-offset-1]="(selectedType$ | async) === t"
          (click)="selectType(t)"
        >
          <app-type-badge [type]="t" />
        </button>
      }
    }

    <button
      type="button"
      class="ml-auto rounded-full border px-3 py-0.5 text-sm transition"
      [class.bg-yellow-100]="favOnly$ | async"
      [class.border-yellow-400]="favOnly$ | async"
      (click)="toggleFavOnly()"
    >
      ⭐ お気に入りのみ
    </button>
  </div>

  @if (favorites$ | async; as favs) {
    @if (filtered$ | async; as pokemons) {
      @if (pokemons.length === 0) {
        <p class="mt-6 text-gray-500">見つかりませんでした</p>
      }
      <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        @for (p of pokemons; track p.id) {
          <a [routerLink]="['/pokemon', p.id]" class="block">
            <app-pokemon-card
              [pokemon]="p"
              [favorite]="favs.has(p.id)"
              (favoriteToggle)="toggleFavorite($event)"
            />
          </a>
        }
      </div>
    } @else {
      <p class="mt-6 text-gray-500">読み込み中…</p>
    }
  }
</main>
```

`combineLatest` = 「複数の状態の最新値から画面を導出する」合成。**状態を定義すれば、画面は導出される** — 宣言的 UI の完成形がここにある。`types$` は `getListWithDetail()` をもう一度呼んでいるが、`shareReplay` キャッシュ済みなので追加リクエストは飛ばない。

✅ 確認:

- 「くさ」バッジをクリックするとリング枠が付き、くさタイプだけに絞られる。もう一度クリックすると解除される。
- 何匹かに ⭐ を付けて「⭐ お気に入りのみ」をクリックすると、その子たちだけになる。
- 検索「ヒトカゲ」×「⭐ お気に入りのみ」など、**3条件の組み合わせ**が同時に効く。
- DevTools の Network タブで、フィルタ操作ではリクエストが飛ばないことを見る(手元の状態から導出しているだけ)。

### Step 3-19: takeUntilDestroyed — 手動 subscribe の後始末

やること: 詳細ページで「次へ」を押してもスクロール位置が残る問題を、手動 `subscribe` で直す。`src/app/pages/pokemon-detail-page/pokemon-detail-page.ts` に2箇所追加する。

import に1行追加:

```ts
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
```

(`import { AsyncPipe } ...` の行の直後に置く)

クラス内の `readonly favorites$ = ...` の直後に constructor を追加:

```ts
  constructor() {
    // 手動 subscribe の後始末は takeUntilDestroyed(async パイプは自動なので不要)
    this.id$.pipe(takeUntilDestroyed()).subscribe(() => window.scrollTo({ top: 0 }));
  }
```

線引きを覚える: **`async` パイプは画面破棄時に自動で購読解除される。手動 `subscribe` は自分で畳む。** 畳み方の現代標準が `takeUntilDestroyed()`(コンポーネント破棄時に自動で止まる)。ここまでの `pokemon$` などが全部 `async` パイプだったのは、後始末を Angular に任せるためでもあった。

✅ 確認: 詳細ページを下までスクロールして「次へ」を押すと、ページ先頭に戻る。一覧に戻ってもコンソールにエラーが出ない(破棄後の購読が残っていない)。

---

## 週末課題(答えは教材にない)

**進化系へのリンク:** 詳細ページに進化チェーン(`/evolution-chain`)を表示し、各進化先をクリックするとその詳細へ遷移できるようにする。Week 1 の再帰コンポーネント `EvolutionTree` を実データで動かすこと。ヒント: 進化チェーン API のレスポンスは再帰構造をしている(`evolves_to` が配列)。

この手順書には答えを書かない。**自力で挑戦**すること。完成すると `solution/zukan-live` と完全に一致する(逆に言えば、ここまでの手順との差分が課題の範囲である)。まず自力で粘り、どうしても詰まったら solution を「答え合わせ」として読む。

## チェックポイント(再掲)

1. SPA のページ遷移で、サーバに HTML を取りに行っているか。
2. `switchMap` と `mergeMap` の違いを、連打バグの観点で説明できるか。
3. 画面 A と画面 B が状態を共有したいとき、A が B を import してよいか。ダメならどうするか。
4. `async` パイプと手動 `subscribe`、購読解除が必要なのはどちらか。

---

## うまくいかないとき

**1. `routerLink` を書いたのに遷移しない/「Can't bind to 'routerLink'」エラーが出る**
`RouterLink` の import 忘れ。standalone では、テンプレートで使うディレクティブをそのコンポーネントの `imports: [...]` に自分で書く。`<router-outlet />` で同様のエラーなら `RouterOutlet` の import 忘れ。`app.ts` だけでなく、`routerLink` を使う各ページ(一覧・詳細)にも必要。

**2. `[formControl]` で「Can't bind to 'formControl'」エラーが出る**
`ReactiveFormsModule` の import 忘れ(`search-box.ts` の `imports` に入れる)。フォーム系のディレクティブは単体では import できず、モジュールごと入れるのが作法。

**3. 「次へ」を押すと URL は変わるのに画面が変わらない**
`this.route.snapshot.paramMap` で ID を1回だけ読んでいないか。同一ルート内の遷移(`/pokemon/25` → `/pokemon/26`)ではコンポーネントが再生成されないため、snapshot は初回の値のまま。`paramMap` を**ストリームとして** `pipe(map → switchMap)` で受けること(Step 3-7 の形)。

**4. カードの ⭐ を押すと詳細ページに遷移してしまう**
⭐ ボタンが `<a [routerLink]>` の中にあるため、クリックがリンクに伝わっている。Step 3-6 の `$event.preventDefault(); $event.stopPropagation();` を入れ忘れていないか確認する。

**5. `/pokemon/25` を直接開く・リロードすると 404 になる**
`ng serve` では起きない(開発サーバがどの URL でも `index.html` を返してくれる)。起きるのは `ng build` した成果物を素の静的サーバに置いたとき — サーバが `/pokemon/25` というファイルを探して 404 を返す。対処は「全 URL を `index.html` にフォールバックさせる」設定で、Week 4 Day 3 で扱う(Week 3 のデモサイトが 404 にならないのも設定済みのため)。

**6. リロードするとお気に入りが全部消える**
現時点では仕様。`BehaviorSubject` はメモリ上の状態なので、リロード(JS の再起動)で初期値に戻る。永続化するには `localStorage` に保存して起動時に読み戻す必要がある — これは完成版(`pekemon-zukan`)が実装している機能なので、余力があれば自力で挑戦してよい。
