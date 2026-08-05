# Week 2 作業手順書 — 組み合わせる②: 非同期と依存

今週作るものは2つ。**`rxjs-dojo`**(Angular なしの RxJS 素振り場)と **`zukan-live`**(PokeAPI に本当に接続する図鑑)である。

## この手順書の使い方

- **上から順に進める。** Step を飛ばすと後の Step が動かなくなる。
- **各 Step の「✅ 確認」を飛ばさない。** 確認が通らないまま先に進むと、どこで壊れたか分からなくなる。
- **コードは自分の手で打つのが推奨。** ただし、まず動かしたいときはコピペでもよい。
- **詰まったら末尾の「うまくいかないとき」を見る。**
- 作業ディレクトリはリポジトリ内の `week2-rxjs-di/` である。ターミナルの現在地を常に意識すること。

---

## Day 1 — RxJS 素振り場を作る(Angular を混ぜない)

RxJS は Angular の一部ではない。それを体で理解するため、Angular なしの素の Node.js プロジェクトで始める。今日のテーマは1つ: **すべて「関数を合成している」だけ**。

### Step 1-1: rxjs-dojo プロジェクトを作る

やること: ターミナルで次を実行する。

```bash
cd week2-rxjs-di
mkdir rxjs-dojo && cd rxjs-dojo
npm init -y
npm install rxjs
npm install --save-dev tsx typescript
```

✅ 確認: `package.json` が生成され、`dependencies` に `rxjs`、`devDependencies` に `tsx` と `typescript` が入っている。`node_modules/` フォルダができている。

> 補足: `tsx` は TypeScript ファイルをコンパイルなしで直接実行するツール。`npx tsx main.ts` で1回実行、`npx tsx watch main.ts` で保存のたびに再実行される。この手順書では Step ごとに `npx tsx main.ts` で実行するが、watch モードで進めてもよい。

### Step 1-2: Observable = 「値が(時間をおいて)複数回届く」という約束

やること: `rxjs-dojo/main.ts` を新規作成し、次を書く。

```ts
import { of } from 'rxjs';

// ─────────────────────────────────────────────
// 1. Observable = 「値が(時間をおいて)複数回届く」という約束
// ─────────────────────────────────────────────
console.log('--- 1. subscribe ---');
of(1, 2, 3).subscribe(v => console.log(v)); // 同期的に 1, 2, 3
```

実行する。

```bash
npx tsx main.ts
```

✅ 確認: コンソールに次が出る。

```
--- 1. subscribe ---
1
2
3
```

`subscribe` を消して実行すると**何も出ない**ことも確認する(Observable は subscribe されるまで動かない。これが今週いちばん大事な性質)。確認したら `subscribe` は戻しておく。

### Step 1-3: pipe = 合成。配列の map / filter と見た目まで同じ

やること: `main.ts` の中身を次に**丸ごと置き換える**(以降の Step も同様に置き換えていく)。

```ts
import { of, map, filter } from 'rxjs';

// ─────────────────────────────────────────────
// 2. pipe = 合成。配列の map / filter と見た目まで同じ
// ─────────────────────────────────────────────
console.log('--- 2. pipe = 合成 ---');
of(1, 2, 3).pipe(
  map(v => v * 10),
  filter(v => v > 15),
).subscribe(console.log); // 20, 30

// 比較: 配列でも同じ形になることを見せる
console.log([1, 2, 3].map(v => v * 10).filter(v => v > 15)); // [20, 30]
```

```bash
npx tsx main.ts
```

✅ 確認: コンソールに次が出る。Observable 版と配列版が**同じ結果・同じ見た目**であることを見比べる。

```
--- 2. pipe = 合成 ---
20
30
[ 20, 30 ]
```

### Step 1-4: 時間が絡んでも書き方が変わらない

やること: `main.ts` を次に置き換える。

```ts
import { interval, map, take } from 'rxjs';

// ─────────────────────────────────────────────
// 3. 時間が絡んでも書き方が変わらない(ここが配列との違い)
// ─────────────────────────────────────────────
console.log('--- 3. 時間 ---');
interval(500).pipe(
  take(5),
  map(i => `tick ${i}`),
).subscribe(console.log);
```

```bash
npx tsx main.ts
```

✅ 確認: 0.5秒おきに1行ずつ、計5行出てからプロセスが終了する。**配列は「今ある値」、Observable は「これから届く値」も同じ書き方で扱える**ことを確認する。

```
--- 3. 時間 ---
tick 0
tick 1
tick 2
tick 3
tick 4
```

### Step 1-5: Promise は「1回だけ届く Observable」

やること: `main.ts` を次に置き換える。

```ts
import { of, from, firstValueFrom } from 'rxjs';

// ─────────────────────────────────────────────
// 4. Promise は「1回だけ届く Observable」
//    await の連鎖 ⇄ pipe の連鎖 が対応する
// ─────────────────────────────────────────────
console.log('--- 4. Promise との相互変換 ---');
from(Promise.resolve('promise から来た値')).subscribe(console.log);
firstValueFrom(of('observable から来た値')).then(console.log);
```

```bash
npx tsx main.ts
```

✅ 確認: 次の2行が出る(2行の順序は入れ替わることがある)。相互に変換できる = 本質的に近い概念、ということ。違いは Observable が**複数回届く**ことと**キャンセルできる**こと。

```
--- 4. Promise との相互変換 ---
promise から来た値
observable から来た値
```

### Step 1-6: switchMap vs mergeMap — 「Observable を返す関数」を合成する

やること: `main.ts` を次に置き換える。`fakeRequest` は「300ms かかる HTTP リクエスト」の模型である。

```ts
import { interval, timer, map, take, switchMap, mergeMap } from 'rxjs';

// ─────────────────────────────────────────────
// 5. switchMap の予習: 「Observable を返す関数」を合成する
//    新しい値が来ると、前の内側 Observable は捨てられる
// ─────────────────────────────────────────────
console.log('--- 5. switchMap vs mergeMap ---');
const fakeRequest = (id: number) => timer(300).pipe(map(() => `response for ${id}`));

// 100ms 間隔で id 0,1,2 のリクエストを発行(レスポンスは 300ms かかる)
interval(100).pipe(
  take(3),
  switchMap(id => fakeRequest(id)),
).subscribe(v => console.log('[switchMap]', v)); // 最後の1件しか届かない(前は自動キャンセル)

interval(100).pipe(
  take(3),
  mergeMap(id => fakeRequest(id)),
).subscribe(v => console.log('[mergeMap] ', v)); // 3件全部届く(キャンセルされない)
```

```bash
npx tsx main.ts
```

✅ 確認: 次のように出る(最後の2行の順序は入れ替わることがある)。**switchMap は最後の1件しか届かない**(新しいリクエストが来ると前のは自動キャンセル)、**mergeMap は3件全部届く**。この違いが来週、検索やルーティングで効いてくる。

```
--- 5. switchMap vs mergeMap ---
[mergeMap]  response for 0
[mergeMap]  response for 1
[switchMap] response for 2
[mergeMap]  response for 2
```

### Step 1-7: forkJoin = 並列合成(Promise.all に相当)

やること: `main.ts` を次に置き換える。

```ts
import { timer, map, forkJoin } from 'rxjs';

const fakeRequest = (id: number) => timer(300).pipe(map(() => `response for ${id}`));

// ─────────────────────────────────────────────
// 6. forkJoin = 並列合成(Promise.all に相当)
// ─────────────────────────────────────────────
console.log('--- 6. forkJoin ---');
forkJoin([fakeRequest(1), fakeRequest(2), fakeRequest(3)])
  .subscribe(all => console.log('forkJoin:', all)); // 3件そろってから1回だけ届く
```

```bash
npx tsx main.ts
```

✅ 確認: 約0.3秒後に**1回だけ**、3件そろった配列が届く。

```
--- 6. forkJoin ---
forkJoin: [ 'response for 1', 'response for 2', 'response for 3' ]
```

### Step 1-8: 全部まとめて watch モードで眺める

やること: `main.ts` を、Step 1-2〜1-7 を全部つなげた完成形(= `solution/rxjs-dojo/main.ts` と同じ)に置き換える。

```ts
// Week 2 Day 1 — RxJS 素振り場(講師用リファレンス)
// 実行: npx tsx watch main.ts
//
// テーマ: すべて「関数を合成している」だけ。

import {
  of, from, interval, firstValueFrom,
  map, filter, take, switchMap, mergeMap, forkJoin, timer,
} from 'rxjs';

// ─────────────────────────────────────────────
// 1. Observable = 「値が(時間をおいて)複数回届く」という約束
// ─────────────────────────────────────────────
console.log('--- 1. subscribe ---');
of(1, 2, 3).subscribe(v => console.log(v)); // 同期的に 1, 2, 3

// ─────────────────────────────────────────────
// 2. pipe = 合成。配列の map / filter と見た目まで同じ
// ─────────────────────────────────────────────
console.log('--- 2. pipe = 合成 ---');
of(1, 2, 3).pipe(
  map(v => v * 10),
  filter(v => v > 15),
).subscribe(console.log); // 20, 30

// 比較: 配列でも同じ形になることを見せる
console.log([1, 2, 3].map(v => v * 10).filter(v => v > 15)); // [20, 30]

// ─────────────────────────────────────────────
// 3. 時間が絡んでも書き方が変わらない(ここが配列との違い)
// ─────────────────────────────────────────────
console.log('--- 3. 時間 ---');
interval(500).pipe(
  take(5),
  map(i => `tick ${i}`),
).subscribe(console.log);

// ─────────────────────────────────────────────
// 4. Promise は「1回だけ届く Observable」
//    await の連鎖 ⇄ pipe の連鎖 が対応する
// ─────────────────────────────────────────────
console.log('--- 4. Promise との相互変換 ---');
from(Promise.resolve('promise から来た値')).subscribe(console.log);
firstValueFrom(of('observable から来た値')).then(console.log);

// ─────────────────────────────────────────────
// 5. switchMap の予習: 「Observable を返す関数」を合成する
//    新しい値が来ると、前の内側 Observable は捨てられる
// ─────────────────────────────────────────────
console.log('--- 5. switchMap vs mergeMap ---');
const fakeRequest = (id: number) => timer(300).pipe(map(() => `response for ${id}`));

// 100ms 間隔で id 0,1,2 のリクエストを発行(レスポンスは 300ms かかる)
interval(100).pipe(
  take(3),
  switchMap(id => fakeRequest(id)),
).subscribe(v => console.log('[switchMap]', v)); // 最後の1件しか届かない(前は自動キャンセル)

interval(100).pipe(
  take(3),
  mergeMap(id => fakeRequest(id)),
).subscribe(v => console.log('[mergeMap] ', v)); // 3件全部届く(キャンセルされない)

// ─────────────────────────────────────────────
// 6. forkJoin = 並列合成(Promise.all に相当)
// ─────────────────────────────────────────────
console.log('--- 6. forkJoin ---');
forkJoin([fakeRequest(1), fakeRequest(2), fakeRequest(3)])
  .subscribe(all => console.log('forkJoin:', all)); // 3件そろってから1回だけ届く
```

watch モードで起動する。

```bash
npx tsx watch main.ts
```

✅ 確認: まず**同期の出力**(セクション見出し6つ、`1 2 3`、`20 30`、`[ 20, 30 ]`、Promise の2行)が一気に出て、その後**時間差の出力**(`forkJoin:` → `[mergeMap]` → `tick` の列)が混ざって届く。「同期の値」と「これから届く値」が同じ `subscribe` に流れ込んでいることを観察する。数値を変えて保存すると即座に再実行されることも試す。確認できたら `Ctrl + C` で止める。

> 素振りの余地: `map(v => v * 10)` の数を変える、`take(5)` を `take(10)` にする、`switchMap` と `mergeMap` を入れ替える — 手を動かした分だけ身につく。

---

## Day 2 — 図鑑プロジェクト(2回目のスキャフォールド)

今日は `zukan-live` を作り、Week 1 の部品(`PokemonCard` / `TypeBadge` / `StatBar`)を移植する。**部品が契約(input / output)だけで外とつながっていれば、コピーするだけで動く** — Week 1 の設計が正しかったかのテストでもある。

### Step 2-1: zukan-live をスキャフォールドする

やること: `week2-rxjs-di/` ディレクトリで実行する(`rxjs-dojo` の中にいる場合は `cd ..` で戻る)。

```bash
cd week2-rxjs-di
npx @angular/cli@21 new zukan-live --style=tailwind --ssr=false --zoneless --ai-config=none
cd zukan-live
```

✅ 確認: `zukan-live/` ディレクトリができ、`src/app/` に `app.ts` / `app.html` / `app.config.ts` などが生成されている。`src/styles.css` に `@import 'tailwindcss';` が入っている(`--style=tailwind` の効果)。2回目なので、生成物に驚かないはず。

### Step 2-2: 起動して素の状態を確認する

やること:

```bash
npx ng serve
```

✅ 確認: ブラウザで http://localhost:4200 を開くと、Angular の初期ページ(Hello, zukan-live)が表示される。以降、`ng serve` は起動したままにしておく(保存のたび自動リロードされる)。

### Step 2-3: 日本語名 JSON を同梱する

やること: 別のターミナルで、`zukan-live/` ディレクトリから実行する。リポジトリ直下の `assets/pokemon-gen1-ja.json` をコピーする。

```bash
mkdir -p src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

✅ 確認: `src/assets/pokemon-gen1-ja.json` が存在し、開くと `{ "id": 1, "en": "bulbasaur", "ja": "フシギダネ" }` のような配列が入っている。

### Step 2-4: tsconfig.json で JSON import を有効にする

やること: `zukan-live/tsconfig.json` を開き、`compilerOptions` に `"resolveJsonModule": true` が**あるか確認する。なければ追加する**(TypeScript で `.json` ファイルを import するのに必要)。

```jsonc
  "compilerOptions": {
    // ...既存の設定はそのまま...
    "resolveJsonModule": true,
```

✅ 確認: `tsconfig.json` の `compilerOptions` 内に `"resolveJsonModule": true` の行がある。

### Step 2-5: 型と補助関数(pokemon.ts)を作る

やること: `src/app/pokemon.ts` を新規作成し、次の全文を書く。Week 1 と違い、**静的データは持たない**(データは API から来る)。

```ts
import pokemonNames from '../assets/pokemon-gen1-ja.json';

// ─── 表示用の型(部品の契約)。API のレスポンス型とは分けて考える ───

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface Pokemon {
  id: number;
  name: string; // 日本語名
  types: string[];
  stats: PokemonStats;
}

/** 一覧 API は name と url しか返さないので、一覧段階の型はこれだけ */
export interface PokemonListItem {
  id: number;
  name: string; // 日本語名
  imageUrl: string;
}

/** 画像は ID から URL を組み立てられる(一覧段階では追加リクエストゼロ) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/** 日本語名は同梱 JSON から引く(/pokemon-species を叩くとリクエストが倍増するため) */
export function japaneseName(id: number, fallback: string): string {
  return pokemonNames.find(n => n.id === id)?.ja ?? fallback;
}
```

✅ 確認: `ng serve` のターミナルにコンパイルエラーが出ていない(JSON import のエラーが出る場合は Step 2-4 を見直す)。

### Step 2-6: TypeBadge を移植する

やること: まずスキャフォールドする。

```bash
npx ng generate component type-badge
```

生成された3ファイルを次の内容にする(Week 1 で作ったものと同一のはず。Week 1 の自分のファイルからコピーしてもよい)。`*.spec.ts` が生成された場合、今週は使わないので削除してよい。

`src/app/type-badge/type-badge.ts`(全文):

```ts
import { Component, computed, input } from '@angular/core';

// CSS で沼らないよう、タイプ→色はクラス名の対応表で与える(教材方針)
const TYPE_COLORS: Record<string, string> = {
  grass: 'bg-green-500', fire: 'bg-red-500', water: 'bg-blue-500',
  electric: 'bg-yellow-400', poison: 'bg-purple-500', flying: 'bg-sky-400',
  bug: 'bg-lime-500', normal: 'bg-gray-400', ground: 'bg-amber-600',
  fairy: 'bg-pink-300', fighting: 'bg-orange-700', psychic: 'bg-pink-500',
  rock: 'bg-stone-500', ghost: 'bg-indigo-600', ice: 'bg-cyan-300',
  dragon: 'bg-violet-600', steel: 'bg-slate-400', dark: 'bg-neutral-700',
};

const TYPE_LABELS: Record<string, string> = {
  grass: 'くさ', fire: 'ほのお', water: 'みず', electric: 'でんき',
  poison: 'どく', flying: 'ひこう', bug: 'むし', normal: 'ノーマル',
  ground: 'じめん', fairy: 'フェアリー', fighting: 'かくとう', psychic: 'エスパー',
  rock: 'いわ', ghost: 'ゴースト', ice: 'こおり', dragon: 'ドラゴン',
  steel: 'はがね', dark: 'あく',
};

@Component({
  selector: 'app-type-badge',
  imports: [],
  templateUrl: './type-badge.html',
  styleUrl: './type-badge.css',
})
export class TypeBadge {
  // 契約: タイプ名(英語スラッグ)を受け取るだけ。どこで使われるかは知らない
  type = input.required<string>();

  color = computed(() => TYPE_COLORS[this.type()] ?? 'bg-gray-300');
  label = computed(() => TYPE_LABELS[this.type()] ?? this.type());
}
```

`src/app/type-badge/type-badge.html`(全文):

```html
<span class="inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white {{ color() }}">
  {{ label() }}
</span>
```

`src/app/type-badge/type-badge.css` は**空のまま**でよい。

✅ 確認: コンパイルエラーが出ていない。

### Step 2-7: StatBar を移植する

やること:

```bash
npx ng generate component stat-bar
```

`src/app/stat-bar/stat-bar.ts`(全文):

```ts
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stat-bar',
  imports: [],
  templateUrl: './stat-bar.html',
  styleUrl: './stat-bar.css',
})
export class StatBar {
  // 契約: ラベルと数値(0〜255)だけ。「何のステータスか」は知らない
  label = input.required<string>();
  value = input.required<number>();

  percent = computed(() => Math.min(100, (this.value() / 255) * 100));
}
```

`src/app/stat-bar/stat-bar.html`(全文):

```html
<div class="flex items-center gap-2 text-xs">
  <span class="w-16 shrink-0 text-gray-500">{{ label() }}</span>
  <span class="w-8 shrink-0 text-right font-mono">{{ value() }}</span>
  <div class="h-2 grow rounded bg-gray-200">
    <div class="h-2 rounded bg-emerald-500" [style.width.%]="percent()"></div>
  </div>
</div>
```

`stat-bar.css` は空のままでよい。

✅ 確認: コンパイルエラーが出ていない。

### Step 2-8: PokemonCard を移植する

やること:

```bash
npx ng generate component pokemon-card
```

`src/app/pokemon-card/pokemon-card.ts`(全文):

```ts
import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';
import { TypeBadge } from '../type-badge/type-badge';
import { StatBar } from '../stat-bar/stat-bar';

@Component({
  selector: 'app-pokemon-card',
  imports: [TypeBadge, StatBar],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCard {
  // ─── 契約(外に見えるのはここだけ)───
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>(); // id を通知するだけ。お気に入り一覧は持たない(親の仕事)

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(3, '0'));
}
```

`src/app/pokemon-card/pokemon-card.html`(全文):

```html
<div class="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
  <div class="flex items-start justify-between">
    <span class="font-mono text-sm text-gray-400">No.{{ paddedId() }}</span>
    <button
      type="button"
      class="text-xl leading-none"
      [class.grayscale]="!favorite()"
      (click)="favoriteToggle.emit(pokemon().id)"
      [attr.aria-pressed]="favorite()"
    >
      ⭐
    </button>
  </div>

  <img [src]="imageUrl()" [alt]="pokemon().name" class="mx-auto h-28 w-28 object-contain" loading="lazy" />

  <h2 class="text-center text-lg font-bold">{{ pokemon().name }}</h2>

  <div class="mt-1 flex justify-center gap-1">
    @for (t of pokemon().types; track t) {
      <app-type-badge [type]="t" />
    }
  </div>

  <div class="mt-3 space-y-1">
    <app-stat-bar label="HP" [value]="pokemon().stats.hp" />
    <app-stat-bar label="こうげき" [value]="pokemon().stats.attack" />
    <app-stat-bar label="ぼうぎょ" [value]="pokemon().stats.defense" />
    <app-stat-bar label="とくこう" [value]="pokemon().stats.spAttack" />
    <app-stat-bar label="とくぼう" [value]="pokemon().stats.spDefense" />
    <app-stat-bar label="すばやさ" [value]="pokemon().stats.speed" />
  </div>
</div>
```

`pokemon-card.css` は空のままでよい。

✅ 確認: コンパイルエラーが出ていない。画面はまだ初期ページのまま(部品はまだどこにも置いていない)。**Week 1 のファイルがそのまま通った = 部品が契約だけで外とつながっていた証拠。**

### Step 2-9: HttpClient を有効にする(app.config.ts)

やること: `src/app/app.config.ts` を次の全文に置き換える。`provideHttpClient()` を DI に登録することで、アプリ内のどこでも `HttpClient` を注入できるようになる。

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
  ]
};
```

✅ 確認: コンパイルエラーが出ておらず、ブラウザに初期ページが表示されたままである。これで Day 2 は完了。

---

## Day 3 — サービスと DI: 「あなたが既に知っているあれ」

DI とは: **部品が必要とするものを外から差し込む仕組み**。コンポーネント合成と同じことを値のレベルでやっているだけ。Spring や .NET の DI コンテナと同じ概念である。

### Step 3-1: サービスを生成する

やること:

```bash
npx ng generate service pokemon-service
```

> v21 の generate はクラス名にサフィックスを付けない(`pokemon` だとクラス名が `Pokemon` になり、モデルの型名と衝突する)。`pokemon-service` と指定するとクラス名が `PokemonService` になる。

✅ 確認: `src/app/pokemon-service.ts` が生成され、`@Injectable({ providedIn: 'root' })` の付いた空の `PokemonService` クラスがある。`pokemon-service.spec.ts` も生成された場合は削除してよい。

### Step 3-2: 一覧取得を実装する(今日は追加リクエストをしない)

**一覧 API の罠(PokeAPI 固有):** `/pokemon?limit=20` は `name` と `url` しか返さない。画像もタイプもない。今日は追加リクエストをせず、画像は ID から URL を組み立て、日本語名は同梱 JSON を引く。N+1 問題は Day 5 の題材に取っておく。

やること: `src/app/pokemon-service.ts` を次の全文に置き換える。

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { PokemonListItem, artworkUrl, japaneseName } from './pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

// ─── API レスポンスの型(必要なフィールドだけ書けばよい)───

interface ListResponse {
  results: { name: string; url: string }[];
}

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  // DI: 「部品が必要とするものを外から差し込む」。コンポーネント合成と同じ原理の値バージョン
  private http = inject(HttpClient);

  getList(): Observable<PokemonListItem[]> {
    return this.http.get<ListResponse>(`${BASE_URL}/pokemon?limit=20`).pipe(
      map(res => res.results.map(toListItem)), // 整形は map(変換の合成)
    );
  }
}

// ─── レスポンス → 表示用の型への整形(純粋関数にしておくとテストしやすい)───

function toListItem(r: { name: string; url: string }): PokemonListItem {
  // url 例: https://pokeapi.co/api/v2/pokemon/25/ → 末尾から id を取り出す
  const id = Number(r.url.split('/').filter(Boolean).pop());
  return { id, name: japaneseName(id, r.name), imageUrl: artworkUrl(id) };
}
```

✅ 確認: コンパイルエラーが出ていない。Day 1 の素振りと**同じ `pipe` + `map`** が、HTTP レスポンスの整形に使われていることを確認する。

### Step 3-3: コンポーネントから使う(inject + async パイプ)

やること: `src/app/app.ts` を次の全文に置き換える。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { PokemonService } from './pokemon-service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private service = inject(PokemonService);

  pokemons$ = this.service.getList();
}
```

続けて `src/app/app.html` を次の全文に置き換える。`async` パイプが subscribe(と破棄時の unsubscribe)を代行してくれる。まだ `PokemonCard` は使わない(一覧段階の `PokemonListItem` にはタイプもステータスもなく、カードの契約 `Pokemon` を満たせないため。Day 5 で解決する)。

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 2: PokeAPI 接続版)</h1>

  @if (pokemons$ | async; as pokemons) {
    <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      @for (p of pokemons; track p.id) {
        <div class="rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm">
          <img [src]="p.imageUrl" [alt]="p.name" class="mx-auto h-28 w-28 object-contain" loading="lazy" />
          <h2 class="text-lg font-bold">{{ p.name }}</h2>
        </div>
      }
    </div>
  } @else {
    <p class="mt-6 text-gray-500">読み込み中…</p>
  }
</main>
```

✅ 確認: ブラウザに**フシギダネ〜20匹の画像と日本語名**がグリッド表示される。DevTools の Network タブで `pokemon?limit=20` へのリクエストが**1回だけ**飛んでいる(画像は GitHub の CDN から)。一瞬「読み込み中…」が見えることもある。

**合言葉チェック:** `PokemonService` は最終的に HTML・CSS・JS のどれになるか?(→ JS。テンプレートを持たない普通のクラス)

---

## Day 4 — catchError と shareReplay

| 演習 | オペレータ |
|---|---|
| 存在しない ID の詳細を取りに行き、画面を壊さずエラー表示する | `catchError` |
| 同じ一覧を何度も取りに行かない(PokeAPI の Fair Use ポリシーはキャッシュを推奨) | `shareReplay(1)` |

### Step 4-1: 一覧を shareReplay でキャッシュし、詳細取得を足す

やること: `src/app/pokemon-service.ts` を次の全文に置き換える。変更点は3つ: 一覧をフィールド `list$` に持たせて `shareReplay` でキャッシュ、詳細 API のレスポンス型 `ApiPokemon`、詳細取得 `getDetail` と整形関数 `toPokemon`。

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { Pokemon, PokemonListItem, artworkUrl, japaneseName } from './pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

// ─── API レスポンスの型(必要なフィールドだけ書けばよい)───

interface ListResponse {
  results: { name: string; url: string }[];
}

interface ApiPokemon {
  id: number;
  name: string;
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  // DI: 「部品が必要とするものを外から差し込む」。コンポーネント合成と同じ原理の値バージョン
  private http = inject(HttpClient);

  // 一覧のキャッシュ: PokeAPI の Fair Use ポリシーはキャッシュを推奨している
  private list$ = this.http.get<ListResponse>(`${BASE_URL}/pokemon?limit=20`).pipe(
    map(res => res.results.map(toListItem)), // 整形は map(変換の合成)
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  getList(): Observable<PokemonListItem[]> {
    return this.list$;
  }

  getDetail(id: number): Observable<Pokemon> {
    return this.http.get<ApiPokemon>(`${BASE_URL}/pokemon/${id}`).pipe(
      map(toPokemon),
    );
  }
}

// ─── レスポンス → 表示用の型への整形(純粋関数にしておくとテストしやすい)───

function toListItem(r: { name: string; url: string }): PokemonListItem {
  // url 例: https://pokeapi.co/api/v2/pokemon/25/ → 末尾から id を取り出す
  const id = Number(r.url.split('/').filter(Boolean).pop());
  return { id, name: japaneseName(id, r.name), imageUrl: artworkUrl(id) };
}

function toPokemon(api: ApiPokemon): Pokemon {
  const stat = (name: string) => api.stats.find(s => s.stat.name === name)?.base_stat ?? 0;
  return {
    id: api.id,
    name: japaneseName(api.id, api.name),
    types: api.types.map(t => t.type.name),
    stats: {
      hp: stat('hp'),
      attack: stat('attack'),
      defense: stat('defense'),
      spAttack: stat('special-attack'),
      spDefense: stat('special-defense'),
      speed: stat('speed'),
    },
  };
}
```

✅ 確認: コンパイルエラーが出ておらず、画面は Day 3 と同じ20匹表示のまま。

### Step 4-2: catchError — 存在しない ID でも画面を壊さない

やること: `src/app/app.ts` を次の全文に置き換える(`broken$` を追加)。

```ts
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { catchError, of } from 'rxjs';
import { PokemonService } from './pokemon-service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private service = inject(PokemonService);

  pokemons$ = this.service.getList();

  // catchError のデモ: 存在しない ID へのアクセス
  broken$ = this.service.getDetail(99999).pipe(
    catchError(() => of(null)),
  );
}
```

`src/app/app.html` の `</main>` の直前(`@else` ブロックの後)に次のセクションを追加する。

```html
  <!-- catchError のデモ: 存在しない ID(99999)を取りに行っても画面は壊れない -->
  <section class="mt-10 rounded-lg border border-dashed border-gray-300 p-4">
    <h2 class="font-bold">エラーハンドリングのデモ</h2>
    @if (broken$ | async; as p) {
      <p>{{ p.name }}</p>
    } @else {
      <p class="text-sm text-red-500">ID 99999 のポケモンは取得できませんでした(catchError が握って null を流している)</p>
    }
  </section>
```

✅ 確認: 画面下部に破線枠の「エラーハンドリングのデモ」が出て、赤字のメッセージが表示される。Network タブでは `pokemon/99999` が **404(赤)** になっているが、**20匹の一覧は壊れずに表示されたまま**である。`catchError(() => of(null))` を一時的に外すとコンソールにエラーが出ることも確認してよい(確認後は戻す)。

### Step 4-3: shareReplay の効果を Network タブで見る

やること: `src/app/app.html` の `<h1>` の直後に、**実験用の1行**を追加する(`pokemons$` への2つ目の購読になる)。

```html
  <p class="mt-1 text-sm text-gray-500">取得件数: {{ (pokemons$ | async)?.length }}匹</p>
```

保存したら DevTools の Network タブ(フィルタに `pokeapi` と入力すると見やすい)を見る。

✅ 確認: `async` パイプが2つ = 購読が2つあるのに、`pokemon?limit=20` へのリクエストは**1回だけ**。次に `pokemon-service.ts` の `shareReplay({ bufferSize: 1, refCount: false }),` の行を一時的にコメントアウトして保存すると、同じリクエストが**2回**飛ぶ。**自分の目で見比べたら、必ず shareReplay を元に戻す。** 実験用の1行は残しても消してもよい(Day 5 でどのみち置き換える)。Week 0 の道具(Network タブ)は一生使う。

---

## Day 5 — forkJoin: N+1 問題に正面から当たる

詳細情報(タイプ・ステータス)付きの一覧を作る。一覧20件 → 各詳細で20リクエスト。これを**並列に合成**する。

- `forkJoin` = 並列合成(`Promise.all` に相当)
- `switchMap` = 「Observable を返す関数」の合成(Day 1 の素振りで見たあれ。来週ルーティングで主役になる)

### Step 5-1: getListWithDetail を実装する

やること: `src/app/pokemon-service.ts` の import 行を次に変更する。

```ts
import { Observable, forkJoin, map, shareReplay, switchMap } from 'rxjs';
```

そして `PokemonService` クラスの `getDetail` の下に次のメソッドを追加する。

```ts
  /** N+1 に正面から当たる: 一覧 → 各詳細を forkJoin で並列合成 */
  getListWithDetail(): Observable<Pokemon[]> {
    return this.getList().pipe(
      switchMap(items => forkJoin(items.map(i => this.getDetail(i.id)))),
    );
  }
```

✅ 確認: コンパイルエラーが出ていない。読み下してみる: 「一覧が届いたら(`switchMap`)、各要素の詳細取得を並列で走らせ、全部そろったら1回で流す(`forkJoin`)」。

### Step 5-2: 画面を完成形にする(PokemonCard 復活)

やること: `src/app/app.ts` を次の全文に置き換える(完成形)。

```ts
import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { catchError, of } from 'rxjs';
import { PokemonService } from './pokemon-service';
import { PokemonCard } from './pokemon-card/pokemon-card';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, PokemonCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private service = inject(PokemonService);

  // 一覧20件+各詳細(forkJoin 並列取得)。失敗したら null を流して画面を壊さない
  pokemons$ = this.service.getListWithDetail().pipe(
    catchError(() => of(null)),
  );

  // catchError のデモ: 存在しない ID へのアクセス
  broken$ = this.service.getDetail(99999).pipe(
    catchError(() => of(null)),
  );

  // お気に入り(Week 1 と同じく、状態は親が持つ)
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}
```

`src/app/app.html` を次の全文に置き換える(完成形)。

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 2: PokeAPI 接続版)</h1>

  @if (pokemons$ | async; as pokemons) {
    <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      @for (p of pokemons; track p.id) {
        <app-pokemon-card
          [pokemon]="p"
          [favorite]="favoriteIds().has(p.id)"
          (favoriteToggle)="toggleFavorite($event)"
        />
      }
    </div>
  } @else {
    <p class="mt-6 text-gray-500">読み込み中…</p>
  }

  <!-- catchError のデモ: 存在しない ID(99999)を取りに行っても画面は壊れない -->
  <section class="mt-10 rounded-lg border border-dashed border-gray-300 p-4">
    <h2 class="font-bold">エラーハンドリングのデモ</h2>
    @if (broken$ | async; as p) {
      <p>{{ p.name }}</p>
    } @else {
      <p class="text-sm text-red-500">ID 99999 のポケモンは取得できませんでした(catchError が握って null を流している)</p>
    }
  </section>
</main>
```

✅ 確認:

- 20匹が **No. / お気に入り⭐ / 画像 / 日本語名 / タイプバッジ / 6本のステータスバー** 付きのカードで表示される(Week 1 の完成形と同じ見た目が、今度は本物の API データで出ている)。
- ⭐ をクリックすると色が付き、もう一度で戻る。
- Network タブ: `pokemon?limit=20` が1回 → 直後に `pokemon/1` 〜 `pokemon/20` の**20リクエストが並列**で飛ぶ(ウォーターフォールが縦に揃う)。これが N+1 の姿である。
- `pokemon/99999` は 404 だが画面は壊れていない。

**礼儀:** `shareReplay` を必ず併用し、リロード連打で PokeAPI を叩かないこと。

---

## 週末課題(答えは教材にない)— 自力で挑戦

`getDetail(id)` を**メモ化**する: 同じ ID の詳細は2度取得しない `Map<number, Observable<Pokemon>>` をサービス内に持つ。

- ヒント: `shareReplay` した Observable は Map に入れて使い回せる。
- 動作確認の方法もここまでで全部学んだ(Network タブ)。答えはこの手順書には書かない。**まず自力で30分粘ること。**

## チェックポイント(Week 2 README より再掲)

1. `map` / `switchMap` / `forkJoin` をそれぞれ一言で(「〜の合成」の形で)言えるか。
2. `Promise` と `Observable` の違いを2つ言えるか。
3. `providedIn: 'root'` のサービスは何個生成されるか。
4. `shareReplay` を外すと Network タブがどうなるか、実際に外して確認したか。

---

## うまくいかないとき

### 1. `NullInjectorError: No provider for HttpClient!` と出る

`app.config.ts` に `provideHttpClient()` を登録し忘れている(Step 2-9)。`inject(HttpClient)` は、DI に登録されたものしか取り出せない。`providers` 配列に `provideHttpClient(),` を追加し、`@angular/common/http` からの import も忘れないこと。

### 2. エラーは出ないのに、リクエストも飛ばず何も起きない

Observable は **subscribe されるまで1ミリも動かない**(Day 1 の Step 1-2 で確認したとおり)。テンプレートで `| async` を付け忘れていないか、`@if (pokemons$ | async; as pokemons)` の形になっているかを確認する。`getList()` を呼んだだけでは何も起きない。

### 3. `Cannot find module '../assets/pokemon-gen1-ja.json'` などの JSON import エラー

原因は2つのどちらか。(a) `src/assets/pokemon-gen1-ja.json` をコピーしていない(Step 2-3)。(b) `tsconfig.json` に `"resolveJsonModule": true` がない(Step 2-4)。tsconfig を直した後は `ng serve` を `Ctrl + C` で止めて起動し直すと確実。

### 4. PokeAPI へのリクエストが失敗する(一覧が「読み込み中…」のまま)

まず Network タブで該当リクエストのステータスを見る。真っ赤な `(failed)` ならネットワーク断か会社プロキシの遮断。`429` や `403` なら短時間にリクエストを投げすぎ(リロード連打をやめ、数分待つ。`shareReplay` が入っているか確認)。なお `pokemon/99999` の 404 は**わざと出している**エラーなので正常である。

### 5. コンソールに CORS エラーらしきものが出る

PokeAPI は CORS を許可しているので、正しい URL なら CORS では失敗しない。実際の原因はほぼ URL の打ち間違い(`https://pokeapi.co/api/v2` を一字ずつ確認)か、ネットワーク/プロキシの問題である。エラーメッセージの1行目に出ている**実際にリクエストした URL** を読むこと。

### 6. `rxjs-dojo` で `Cannot find module 'rxjs'` / `tsx` が見つからない

`npm install` を実行したディレクトリと `npx tsx main.ts` を実行するディレクトリが違う。`rxjs-dojo/` の中にいるか(`package.json` と `node_modules/` が見えるか)確認し、なければ Step 1-1 のインストールをやり直す。

### 7. `ng serve` が「保存したのに反映されない」「挙動が変」

いったん `Ctrl + C` で止めて `npx ng serve` を起動し直す。それでも変なら、ブラウザをスーパーリロード(Ctrl/Cmd + Shift + R)する。tsconfig や angular.json など**設定ファイル**を変えたときは再起動が必須である。
