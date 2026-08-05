# Week 1 作業手順書 — 組み合わせる①: 部品

**作るもの:** プロジェクト② `zukan-static`(HTTP なし、静的データだけのポケモン図鑑)
**ゴール:** 「1つ作って、並べる」という合成の原体験。部品が**契約(Input / Output)だけ**で外とつながる感覚を体に入れる。

完成形リファレンス: [solution/zukan-static/](./solution/zukan-static/)(まず自力で作ってから見ること)
完成形デモ: https://zukan-week1-static.vercel.app

---

## この手順書の使い方

- **上から順に進める。** Step を飛ばすと後の Step が動かなくなる。
- **各 Step の「✅ 確認」を飛ばさない。** 確認が通らないまま先に進むと、どこで壊れたか分からなくなる。
- **コードは自分の手で打つのが推奨。** ただし、まず動かしたいときはコピペでもよい(その場合も、貼った後に一度は読むこと)。
- 詰まったら末尾の **「うまくいかないとき」** を見る。それでもだめならエラーメッセージの**最初の3行とファイルパス**を読む。
- コードブロックが「ファイル全文」の Step では、ファイルの中身を**丸ごとその内容に置き換える**(継ぎ足しではない)。
- `npx ng generate` で `.spec.ts`(テストファイル)も生成されるが、**今週は使わない**。残しても消してもよい(リファレンス実装では削除している)。

---

## Day 1 — プロジェクトを作って、カード1枚を作って、20枚並べる

### Step 1-1: プロジェクトを作る

やること: リポジトリ直下から `week1-components` に入り、バージョン固定の npx でスキャフォールドする(グローバルの `ng` は使わない)。

```bash
cd week1-components
npx @angular/cli@21 new zukan-static --style=tailwind --ssr=false --zoneless --ai-config=none
```

途中でパッケージのインストール確認が出たら `Y` で進める。

✅ 確認: `week1-components/zukan-static/` フォルダができ、末尾に「✔ Packages installed successfully.」等が出て正常終了する。`zukan-static/src/app/` の下に `app.ts` / `app.html` / `app.css` がある。

### Step 1-2: 開発サーバを起動する

やること:

```bash
cd zukan-static
npx ng serve
```

> 以降、プロジェクト内での `ng` コマンドはすべて `npx ng ...` と表記する。`node_modules` にインストールされたローカル CLI(= プロジェクトと同じ v21 系)が実行される。

✅ 確認: ターミナルに「Application bundle generation complete.」と「Local: http://localhost:4200/」が出る。ブラウザで http://localhost:4200 を開くと Angular の雛形ページ(Hello, zukan-static)が表示される。**このサーバは起動したままにする**(以降の作業は別ターミナルで行う。ファイルを保存するたびに自動リロードされる)。

### Step 1-3: 生成物を読む(Week 0 の答え合わせ)

やること: コードを書く前に、次の3つを**開いて読む**。

1. `package.json` — dependencies(`@angular/core` など実行時に必要なもの)と devDependencies(`@angular/cli` など開発時だけ必要なもの)を見比べる
2. `angular.json` — `architect.build` の中に `ng build` の設定(エントリポイント `src/main.ts`、styles など)があることを見る
3. `src/main.ts` → `src/app/app.ts` → `src/app/app.html` の順に追う — `main.ts` の `bootstrapApplication(App, ...)` がアプリの入口

✅ 確認: 「このアプリの入口はどのファイルで、最初に表示されるコンポーネントは何か」に自分の言葉で答えられる(答え: 入口は `src/main.ts`、最初に表示されるのは `App`、その HTML が `app.html`)。

### Step 1-4: データを置く

やること: `zukan-static/` の直下で、教材同梱の JSON を `src/assets/` にコピーする。

```bash
mkdir src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

✅ 確認: `src/assets/pokemon-gen1-ja.json` が存在し、開くと `{ "id": 1, "en": "bulbasaur", "ja": "フシギダネ" }` のようなオブジェクトが151個並んでいる。

> **補足:** この JSON は TypeScript の `import` で直接読み込む(次の Step)。HttpClient はまだ使わない。import で読む場合、JSON はビルド時に JS へ束ねられるため、`angular.json` の `assets` 配列への追加は**不要**(リファレンス実装も追加していない)。

### Step 1-5: tsconfig.json で JSON import を許可する

やること: `tsconfig.json` を開き、`compilerOptions` に `"resolveJsonModule": true` を追加する(既にあればそのまま)。追加後の全文は以下(リファレンス実装と同一):

`tsconfig.json`

```json
/* To learn more about Typescript configuration file: https://www.typescriptlang.org/docs/handbook/tsconfig-json.html. */
/* To learn more about Angular compiler options: https://angular.dev/reference/configs/angular-compiler-options. */
{
  "compileOnSave": false,
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "ES2022",
    "module": "preserve"
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  },
  "files": [],
  "references": [
    {
      "path": "./tsconfig.app.json"
    },
    {
      "path": "./tsconfig.spec.json"
    }
  ]
}
```

✅ 確認: `npx ng serve` がエラーなく動き続けている(tsconfig を変えたら一度 Ctrl+C で止めて `npx ng serve` し直すと確実)。

### Step 1-6: 型定義と静的データ `pokemon.ts` を作る

やること: `src/app/pokemon.ts` を**新規作成**し、以下を書く。

> これは Day 1 時点の中間版。**Day 5 で「進化ツリー用の型とデータ」を追加して完成形になる**(追加箇所は Day 5 の Step で明示する)。

`src/app/pokemon.ts`(Day 1 版)

```ts
import pokemonNames from '../assets/pokemon-gen1-ja.json';

// ─── 部品の契約に使う型 ───────────────────────────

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

/** 画像は ID から URL を組み立てられる(追加リクエスト不要) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// ─── 静的データ(Week 1 は HTTP を使わない)──────────
// タイプとステータスは最初の20匹+イーブイ系のみ同梱。

type Detail = { types: string[]; base: [number, number, number, number, number, number] };

const DETAILS: Record<number, Detail> = {
  1: { types: ['grass', 'poison'], base: [45, 49, 49, 65, 65, 45] },
  2: { types: ['grass', 'poison'], base: [60, 62, 63, 80, 80, 60] },
  3: { types: ['grass', 'poison'], base: [80, 82, 83, 100, 100, 80] },
  4: { types: ['fire'], base: [39, 52, 43, 60, 50, 65] },
  5: { types: ['fire'], base: [58, 64, 58, 80, 65, 80] },
  6: { types: ['fire', 'flying'], base: [78, 84, 78, 109, 85, 100] },
  7: { types: ['water'], base: [44, 48, 65, 50, 64, 43] },
  8: { types: ['water'], base: [59, 63, 80, 65, 80, 58] },
  9: { types: ['water'], base: [79, 83, 100, 85, 105, 78] },
  10: { types: ['bug'], base: [45, 30, 35, 20, 20, 45] },
  11: { types: ['bug'], base: [50, 20, 55, 25, 25, 30] },
  12: { types: ['bug', 'flying'], base: [60, 45, 50, 90, 80, 70] },
  13: { types: ['bug', 'poison'], base: [40, 35, 30, 20, 20, 50] },
  14: { types: ['bug', 'poison'], base: [45, 25, 50, 25, 25, 35] },
  15: { types: ['bug', 'poison'], base: [65, 90, 40, 45, 80, 75] },
  16: { types: ['normal', 'flying'], base: [40, 45, 40, 35, 35, 56] },
  17: { types: ['normal', 'flying'], base: [63, 60, 55, 50, 50, 71] },
  18: { types: ['normal', 'flying'], base: [83, 80, 75, 70, 70, 101] },
  19: { types: ['normal'], base: [30, 56, 35, 25, 25, 72] },
  20: { types: ['normal'], base: [55, 81, 60, 50, 70, 97] },
};

function toPokemon(id: number): Pokemon {
  const entry = pokemonNames.find(n => n.id === id)!;
  const detail = DETAILS[id]!;
  const [hp, attack, defense, spAttack, spDefense, speed] = detail.base;
  return {
    id,
    name: entry.ja,
    types: detail.types,
    stats: { hp, attack, defense, spAttack, spDefense, speed },
  };
}

/** 一覧用: 最初の20匹 */
export const POKEMONS: Pokemon[] = Array.from({ length: 20 }, (_, i) => toPokemon(i + 1));
```

✅ 確認: 保存してもターミナルにコンパイルエラーが出ない(画面はまだ雛形のまま)。

### Step 1-7: カード部品を生成する

やること:

```bash
npx ng generate component pokemon-card
```

✅ 確認: `src/app/pokemon-card/` の下に `pokemon-card.ts` / `pokemon-card.html` / `pokemon-card.css`(と `.spec.ts`)が生成され、ターミナルに `CREATE src/app/pokemon-card/...` が4行出る。

### Step 1-8: カードの中身を書く(Day 1 版)

やること: 生成された2ファイルを以下の内容にする。`pokemon-card.css` は生成されたまま(空)でよい。

> これも中間版。**Day 2 でお気に入り(Output)、Day 3 でタイプバッジとステータスバーを追加して完成形になる。**

`src/app/pokemon-card/pokemon-card.ts`(Day 1 版)

```ts
import { Component, computed, input } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-pokemon-card',
  imports: [],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCard {
  // ─── 契約(外に見えるのはここだけ)───
  pokemon = input.required<Pokemon>();

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(3, '0'));
}
```

`src/app/pokemon-card/pokemon-card.html`(Day 1 版)

```html
<div class="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md">
  <div class="flex items-start justify-between">
    <span class="font-mono text-sm text-gray-400">No.{{ paddedId() }}</span>
  </div>

  <img [src]="imageUrl()" [alt]="pokemon().name" class="mx-auto h-28 w-28 object-contain" loading="lazy" />

  <h2 class="text-center text-lg font-bold">{{ pokemon().name }}</h2>
</div>
```

✅ 確認: コンパイルエラーが出ない(カードはまだ画面に出ていない。次の Step で並べる)。

### Step 1-9: App から20枚並べる(Day 1 版)

やること: `src/app/app.ts` と `src/app/app.html` を以下の内容に**丸ごと置き換える**。`app.css` は生成されたまま(空)でよい。

> これも中間版。Day 2・3・5 で段階的に育てて完成形にする。

`src/app/app.ts`(Day 1 版)

```ts
import { Component } from '@angular/core';
import { POKEMONS } from './pokemon';
import { PokemonCard } from './pokemon-card/pokemon-card';

@Component({
  selector: 'app-root',
  imports: [PokemonCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly pokemons = POKEMONS;
}
```

`src/app/app.html`(Day 1 版)

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 1: 静的データ版)</h1>

  <!-- カードを1つ作って、20枚並べる -->
  <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    @for (p of pokemons; track p.id) {
      <app-pokemon-card [pokemon]="p" />
    }
  </div>
</main>
```

✅ 確認: ブラウザに白いカードが**20枚**、グリッド状に並ぶ(広い画面なら4列)。1枚目が「No.001 フシギダネ」、20枚目が「No.020 ラッタ」。各カードに公式アートワークの画像が出ている。

**Day 1 はここまで。**「部品を1つ定義したら、データの数だけ画面が生えた」— これが今後1ヶ月やることのすべての縮図である。

---

## Day 2 — 契約の規則(実質的な肝)

部品が合成できるのは、**契約だけで外とつながっている**からである:

- 外に見えるのは **Input**(受け取るもの)と **Output**(通知するもの)だけ
- 親は子の中身を知らない
- 子は親の存在を知らない

### Step 2-1: わざと破ってみる(思考演習・コードは残さない)

やること: `PokemonCard` の中に「一覧の何番目に表示されているか(index)」を持たせる設計を**頭の中で**(または捨てコードで)試す。カードが index を知るには、親が並び順を渡す必要がある → カードが**一覧画面専用の部品**になり、検索結果画面で使い回せなくなる。試した捨てコードは元に戻すこと。

✅ 確認: 「親を知る部品は合成できない」を、規則ではなく**帰結**として自分の言葉で説明できる。

### Step 2-2: カードに Output を追加する(Day 2 版)

やること: お気に入りトグルを作る。状態(お気に入り一覧)は**親が持ち**、子はクリックを通知するだけ。2ファイルを以下に置き換える。

`src/app/pokemon-card/pokemon-card.ts`(Day 2 版 — Day 1 版に `favorite` / `favoriteToggle` の2行を追加)

```ts
import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-pokemon-card',
  imports: [],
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

`src/app/pokemon-card/pokemon-card.html`(Day 2 版 — ヘッダ行に ⭐ ボタンを追加)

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
</div>
```

✅ 確認: 各カードの右上にグレーの ⭐ が出る(まだクリックしても何も起きない — 親がまだ聞いていないため)。

### Step 2-3: 親が状態を持つ(Day 2 版)

やること: `App` にお気に入りの状態と、通知を受けるメソッドを追加する。2ファイルを以下に置き換える。

`src/app/app.ts`(Day 2 版 — `favoriteIds` と `toggleFavorite` を追加)

```ts
import { Component, signal } from '@angular/core';
import { POKEMONS } from './pokemon';
import { PokemonCard } from './pokemon-card/pokemon-card';

@Component({
  selector: 'app-root',
  imports: [PokemonCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly pokemons = POKEMONS;

  // ─── 状態は親が持つ。子(カード)は通知してくるだけ ───
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}
```

`src/app/app.html`(Day 2 版 — カードに `[favorite]` と `(favoriteToggle)` を配線)

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 1: 静的データ版)</h1>

  <!-- カードを1つ作って、20枚並べる -->
  <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    @for (p of pokemons; track p.id) {
      <app-pokemon-card
        [pokemon]="p"
        [favorite]="favoriteIds().has(p.id)"
        (favoriteToggle)="toggleFavorite($event)"
      />
    }
  </div>
</main>
```

✅ 確認: ⭐ をクリックすると黄色に点灯し、もう一度クリックするとグレーに戻る。複数のカードを独立に点灯できる。カード(子)はお気に入りの一覧を一切持っていないことをコードで確かめる。

---

## Day 3 — TypeBadge と StatBar: 使い回しの御利益

- `TypeBadge`: タイプ名を受け取り、色付きバッジを出す。**カードの中でも、フィルタボタンでも、(後で作る)詳細画面でも同じ部品が動く。**
- `StatBar`: ラベルと数値(0〜255)を受け取り、バーを出す。HP・こうげき・ぼうぎょ…で**6回繰り返す** — 部品化の必然性を数で体感する。

### Step 3-1: 2つの部品を生成する

やること:

```bash
npx ng generate component type-badge
npx ng generate component stat-bar
```

✅ 確認: `src/app/type-badge/` と `src/app/stat-bar/` にそれぞれファイル一式が生成される。

### Step 3-2: TypeBadge を書く(これで完成形)

やること: 2ファイルを以下の内容にする。`type-badge.css` は空のままでよい。タイプ別の色は Tailwind のクラス名の対応表で与える(CSS で沼らないための教材方針)。

`src/app/type-badge/type-badge.ts`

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

`src/app/type-badge/type-badge.html`

```html
<span class="inline-block rounded-full px-2 py-0.5 text-xs font-bold text-white {{ color() }}">
  {{ label() }}
</span>
```

✅ 確認: コンパイルエラーが出ない(まだ画面には出ない)。

### Step 3-3: StatBar を書く(これで完成形)

やること: 2ファイルを以下の内容にする。`stat-bar.css` は空のままでよい。

`src/app/stat-bar/stat-bar.ts`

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

`src/app/stat-bar/stat-bar.html`

```html
<div class="flex items-center gap-2 text-xs">
  <span class="w-16 shrink-0 text-gray-500">{{ label() }}</span>
  <span class="w-8 shrink-0 text-right font-mono">{{ value() }}</span>
  <div class="h-2 grow rounded bg-gray-200">
    <div class="h-2 rounded bg-emerald-500" [style.width.%]="percent()"></div>
  </div>
</div>
```

✅ 確認: コンパイルエラーが出ない。

### Step 3-4: カードに組み込む(カードはこれで完成形)

やること: `pokemon-card` の2ファイルを以下に置き換える。**これはリファレンス実装(solution)と同一の完成形。** Day 2 版との差分は、`.ts` は `imports: [TypeBadge, StatBar]` と import 文2行、`.html` はタイプバッジの行とステータス6行の追加。

`src/app/pokemon-card/pokemon-card.ts`(完成形)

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

`src/app/pokemon-card/pokemon-card.html`(完成形)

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

✅ 確認: 各カードに、名前の下に色付きのタイプバッジ(フシギダネなら「くさ」「どく」の2つ)、その下に緑のバーが6本(HP〜すばやさ)出る。バーの長さが数値に比例している。

### Step 3-5: TypeBadge を別の文脈で使い回す — タイプフィルタ(App は Day 3 版)

やること: 同じ `TypeBadge` を「カードの中」とは別の文脈(絞り込みボタン)で使い回す。`App` の2ファイルを以下に置き換える。

> これも中間版。**Day 5 で進化ツリーの節を追加して完成形になる。**

`src/app/app.ts`(Day 3 版 — `allTypes` / `selectedType` / `filtered` / `selectType` を追加)

```ts
import { Component, computed, signal } from '@angular/core';
import { POKEMONS } from './pokemon';
import { PokemonCard } from './pokemon-card/pokemon-card';
import { TypeBadge } from './type-badge/type-badge';

@Component({
  selector: 'app-root',
  imports: [PokemonCard, TypeBadge],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly pokemons = POKEMONS;

  // データ中に登場する全タイプ(フィルタボタン用)
  readonly allTypes = [...new Set(POKEMONS.flatMap(p => p.types))];

  // ─── 状態は親が持つ。子(カード)は通知してくるだけ ───
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());
  readonly selectedType = signal<string | null>(null);

  // 状態から導出される状態(getter / computed も「組み合わせ」)
  readonly filtered = computed(() => {
    const type = this.selectedType();
    return type === null ? this.pokemons : this.pokemons.filter(p => p.types.includes(type));
  });

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }

  selectType(type: string): void {
    this.selectedType.set(this.selectedType() === type ? null : type);
  }
}
```

`src/app/app.html`(Day 3 版 — フィルタボタン列を追加し、`@for` の対象を `filtered()` に変更)

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 1: 静的データ版)</h1>

  <!-- タイプフィルタ: TypeBadge を「一覧カード」とは別の文脈で使い回す -->
  <div class="mt-4 flex flex-wrap gap-2">
    @for (t of allTypes; track t) {
      <button
        type="button"
        class="rounded-full transition"
        [class.ring-2]="selectedType() === t"
        [class.ring-offset-1]="selectedType() === t"
        [class.opacity-40]="selectedType() !== null && selectedType() !== t"
        (click)="selectType(t)"
      >
        <app-type-badge [type]="t" />
      </button>
    }
  </div>

  <!-- カードを1つ作って、20枚並べる -->
  <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    @for (p of filtered(); track p.id) {
      <app-pokemon-card
        [pokemon]="p"
        [favorite]="favoriteIds().has(p.id)"
        (favoriteToggle)="toggleFavorite($event)"
      />
    }
  </div>
</main>
```

✅ 確認: 見出しの下にバッジのボタンが7個並ぶ(くさ・どく・ほのお・ひこう・みず・むし・ノーマル)。「くさ」をクリックするとカードが3枚(フシギダネ系)に絞られ、他のボタンが薄くなる。同じボタンをもう一度クリックすると20枚に戻る。**カードの中のバッジとボタンの中のバッジが同じ部品**であることをコードで確かめる。

---

## Day 4 — 切る/切らないの判断基準

今日は新しいコードを書かない。部品化には**やりすぎ**がある。判断基準は3つ:

1. 2箇所以上で使われている、または使われる見込みがある
2. 単体で名前が付けられる(`PokemonCardTopSection` のような名前しか出ないなら切らない)
3. **Input だけで完結し、親の事情を知らずに動く**(親を知らないと動かない部品は、そもそも部品になっていない)

### Step 4-1: 自分の画面で境界を3つ挙げる(演習)

やること: いま作った画面を眺めて「切るべきだった/切るべきでなかった」境界を**3つ**挙げ、理由を判断基準の番号で言う。例: カードのヘッダ部分を `CardHeader` に切るべきか?(→ 基準2で×)

✅ 確認: 3つの境界それぞれについて「基準◯で○/×」と口頭(またはメモ)で言える。`TypeBadge`(基準1・3で○)と `StatBar`(基準1で○: 1画面で6回×20枚)が基準を満たしていることも確認する。

---

## Day 5 — 再帰コンポーネント: 進化ツリー(総仕上げ)

「部品が自分自身を含む」合成の最終形。進化データは静的に用意する(`pokemon.ts` に追記)。

### Step 5-1: `pokemon.ts` を完成形にする

やること: `src/app/pokemon.ts` を以下の**完成形に丸ごと置き換える**。Day 1 版との差分は3箇所: ① `EvolutionNode` インターフェースの追加、② `DETAILS` へのイーブイ系4匹(133〜136)の追加、③ 末尾の `CHARMANDER_LINE` / `EEVEE_LINE` の追加。

`src/app/pokemon.ts`(完成形)

```ts
import pokemonNames from '../assets/pokemon-gen1-ja.json';

// ─── 部品の契約に使う型 ───────────────────────────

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

/** 進化ツリーの1ノード。evolvesTo が自分と同じ型 = 再帰構造 */
export interface EvolutionNode {
  pokemon: Pokemon;
  evolvesTo: EvolutionNode[];
}

/** 画像は ID から URL を組み立てられる(追加リクエスト不要) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// ─── 静的データ(Week 1 は HTTP を使わない)──────────
// タイプとステータスは最初の20匹+イーブイ系のみ同梱。

type Detail = { types: string[]; base: [number, number, number, number, number, number] };

const DETAILS: Record<number, Detail> = {
  1: { types: ['grass', 'poison'], base: [45, 49, 49, 65, 65, 45] },
  2: { types: ['grass', 'poison'], base: [60, 62, 63, 80, 80, 60] },
  3: { types: ['grass', 'poison'], base: [80, 82, 83, 100, 100, 80] },
  4: { types: ['fire'], base: [39, 52, 43, 60, 50, 65] },
  5: { types: ['fire'], base: [58, 64, 58, 80, 65, 80] },
  6: { types: ['fire', 'flying'], base: [78, 84, 78, 109, 85, 100] },
  7: { types: ['water'], base: [44, 48, 65, 50, 64, 43] },
  8: { types: ['water'], base: [59, 63, 80, 65, 80, 58] },
  9: { types: ['water'], base: [79, 83, 100, 85, 105, 78] },
  10: { types: ['bug'], base: [45, 30, 35, 20, 20, 45] },
  11: { types: ['bug'], base: [50, 20, 55, 25, 25, 30] },
  12: { types: ['bug', 'flying'], base: [60, 45, 50, 90, 80, 70] },
  13: { types: ['bug', 'poison'], base: [40, 35, 30, 20, 20, 50] },
  14: { types: ['bug', 'poison'], base: [45, 25, 50, 25, 25, 35] },
  15: { types: ['bug', 'poison'], base: [65, 90, 40, 45, 80, 75] },
  16: { types: ['normal', 'flying'], base: [40, 45, 40, 35, 35, 56] },
  17: { types: ['normal', 'flying'], base: [63, 60, 55, 50, 50, 71] },
  18: { types: ['normal', 'flying'], base: [83, 80, 75, 70, 70, 101] },
  19: { types: ['normal'], base: [30, 56, 35, 25, 25, 72] },
  20: { types: ['normal'], base: [55, 81, 60, 50, 70, 97] },
  133: { types: ['normal'], base: [55, 55, 50, 45, 65, 55] },
  134: { types: ['water'], base: [130, 65, 60, 110, 95, 65] },
  135: { types: ['electric'], base: [65, 65, 60, 110, 95, 130] },
  136: { types: ['fire'], base: [65, 130, 60, 95, 110, 65] },
};

function toPokemon(id: number): Pokemon {
  const entry = pokemonNames.find(n => n.id === id)!;
  const detail = DETAILS[id]!;
  const [hp, attack, defense, spAttack, spDefense, speed] = detail.base;
  return {
    id,
    name: entry.ja,
    types: detail.types,
    stats: { hp, attack, defense, spAttack, spDefense, speed },
  };
}

/** 一覧用: 最初の20匹 */
export const POKEMONS: Pokemon[] = Array.from({ length: 20 }, (_, i) => toPokemon(i + 1));

/** 進化ツリー用: 一直線(ヒトカゲ系) */
export const CHARMANDER_LINE: EvolutionNode = {
  pokemon: toPokemon(4),
  evolvesTo: [{ pokemon: toPokemon(5), evolvesTo: [{ pokemon: toPokemon(6), evolvesTo: [] }] }],
};

/** 進化ツリー用: 分岐(イーブイ系) */
export const EEVEE_LINE: EvolutionNode = {
  pokemon: toPokemon(133),
  evolvesTo: [
    { pokemon: toPokemon(134), evolvesTo: [] },
    { pokemon: toPokemon(135), evolvesTo: [] },
    { pokemon: toPokemon(136), evolvesTo: [] },
  ],
};
```

✅ 確認: コンパイルエラーが出ず、画面は Day 3 の状態のまま(進化ツリーはまだ出ない)。

### Step 5-2: EvolutionTree を生成する

やること:

```bash
npx ng generate component evolution-tree
```

✅ 確認: `src/app/evolution-tree/` にファイル一式が生成される。

### Step 5-3: EvolutionTree を書く(これで完成形)

やること: 2ファイルを以下の内容にする。`evolution-tree.css` は空のままでよい。テンプレートの中で**自分自身(`<app-evolution-tree>`)を使う**のがポイント。

`src/app/evolution-tree/evolution-tree.ts`

```ts
import { Component, computed, input } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-evolution-tree',
  imports: [], // 自分自身は import 不要(同じクラス内なので参照できる)
  templateUrl: './evolution-tree.html',
  styleUrl: './evolution-tree.css',
})
export class EvolutionTree {
  // 契約: ノードを1つ受け取る。ツリー全体の形は知らない(再帰が勝手に処理する)
  node = input.required<EvolutionNode>();

  imageUrl = computed(() => artworkUrl(this.node().pokemon.id));
}
```

`src/app/evolution-tree/evolution-tree.html`

```html
<div class="flex items-center gap-2">
  <!-- このノード自身 -->
  <div class="flex w-24 shrink-0 flex-col items-center rounded-lg border border-gray-200 bg-white p-2">
    <img [src]="imageUrl()" [alt]="node().pokemon.name" class="h-16 w-16 object-contain" loading="lazy" />
    <span class="text-xs font-bold">{{ node().pokemon.name }}</span>
  </div>

  <!-- 進化先: 部品が自分自身を含む(合成の最終形) -->
  @if (node().evolvesTo.length > 0) {
    <span class="text-gray-400">→</span>
    <div class="flex flex-col gap-2">
      @for (child of node().evolvesTo; track child.pokemon.id) {
        <app-evolution-tree [node]="child" />
      }
    </div>
  }
</div>
```

✅ 確認: コンパイルエラーが出ない。

### Step 5-4: App を完成形にする

やること: `App` の2ファイルを以下の**完成形に丸ごと置き換える**。Day 3 版との差分は、`.ts` は `EvolutionTree` の import と `charmanderLine` / `eeveeLine` の追加、`.html` は末尾の進化ツリー節の追加。**これでリファレンス実装(solution)と完全に一致する。**

`src/app/app.ts`(完成形)

```ts
import { Component, computed, signal } from '@angular/core';
import { CHARMANDER_LINE, EEVEE_LINE, POKEMONS } from './pokemon';
import { PokemonCard } from './pokemon-card/pokemon-card';
import { TypeBadge } from './type-badge/type-badge';
import { EvolutionTree } from './evolution-tree/evolution-tree';

@Component({
  selector: 'app-root',
  imports: [PokemonCard, TypeBadge, EvolutionTree],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly pokemons = POKEMONS;
  readonly charmanderLine = CHARMANDER_LINE;
  readonly eeveeLine = EEVEE_LINE;

  // データ中に登場する全タイプ(フィルタボタン用)
  readonly allTypes = [...new Set(POKEMONS.flatMap(p => p.types))];

  // ─── 状態は親が持つ。子(カード)は通知してくるだけ ───
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());
  readonly selectedType = signal<string | null>(null);

  // 状態から導出される状態(getter / computed も「組み合わせ」)
  readonly filtered = computed(() => {
    const type = this.selectedType();
    return type === null ? this.pokemons : this.pokemons.filter(p => p.types.includes(type));
  });

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }

  selectType(type: string): void {
    this.selectedType.set(this.selectedType() === type ? null : type);
  }
}
```

`src/app/app.html`(完成形)

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 1: 静的データ版)</h1>

  <!-- タイプフィルタ: TypeBadge を「一覧カード」とは別の文脈で使い回す -->
  <div class="mt-4 flex flex-wrap gap-2">
    @for (t of allTypes; track t) {
      <button
        type="button"
        class="rounded-full transition"
        [class.ring-2]="selectedType() === t"
        [class.ring-offset-1]="selectedType() === t"
        [class.opacity-40]="selectedType() !== null && selectedType() !== t"
        (click)="selectType(t)"
      >
        <app-type-badge [type]="t" />
      </button>
    }
  </div>

  <!-- カードを1つ作って、20枚並べる -->
  <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
    @for (p of filtered(); track p.id) {
      <app-pokemon-card
        [pokemon]="p"
        [favorite]="favoriteIds().has(p.id)"
        (favoriteToggle)="toggleFavorite($event)"
      />
    }
  </div>

  <!-- 再帰コンポーネント: 一直線と分岐 -->
  <h2 class="mt-10 text-xl font-bold">進化ツリー(再帰コンポーネント)</h2>
  <div class="mt-4 space-y-6 overflow-x-auto">
    <app-evolution-tree [node]="charmanderLine" />
    <app-evolution-tree [node]="eeveeLine" />
  </div>
</main>
```

✅ 確認: カード一覧の下に「進化ツリー(再帰コンポーネント)」の見出しが出て、①ヒトカゲ → リザード → リザードンが**横一直線**に、②イーブイ → シャワーズ/サンダース/ブースターが**1対3の分岐**で表示される。**DOM がツリーで、部品もツリーだから、これが自然にできる**(Week 0 Day 1 の話とつながる)。

### Step 5-5: 全ファイルの照合

やること: 自分のプロジェクトの以下のファイルが、この手順書の「完成形」(= `solution/zukan-static/` と同一)になっているか見比べる。

- `src/app/pokemon.ts` / `app.ts` / `app.html`
- `src/app/pokemon-card/`・`type-badge/`・`stat-bar/`・`evolution-tree/` の `.ts` と `.html`(各 `.css` は空)
- `src/styles.css` — スキャフォールドで自動生成された以下のままでよい:

```css
/* You can add global styles to this file, and also import other style files */

@import 'tailwindcss';
```

✅ 確認: 差分がない(あれば solution 側に合わせる)。

### Step 5-6: ビルドして dist/ を見る(チェックポイント4)

やること:

```bash
npx ng build
```

✅ 確認: `dist/zukan-static/browser/` に `index.html`・`main-XXXX.js`・`styles-XXXX.css` ができている。Week 0 Day 1 Step 2 でやった「サイトの解剖」を自分のビルド成果物で再現できる — 書いたコンポーネントはすべて JS に畳まれ、最後は HTML・CSS・JS だけが残る。

---

## 週末課題(答えは教材にない — 自力で挑戦)

タイプで絞り込むボタン列はこの手順書の中で作った。残りはここから先、**答えを見ずに**やる:

- カードに**「身長・体重」を追加**する(データの用意から表示まで自分で設計する)

条件: 部品を改造したくなったら、それは契約設計を見直すサイン。README の週末課題の指定(「`TypeBadge` をそのまま使い回すこと(改造禁止)」)を守れているかも合わせて振り返ること。この手順書にもリファレンス実装にも身長・体重の答えはない。

## チェックポイント

1. 親は子の何を知っていてよく、何を知ってはいけないか。
2. 「切らない」と判断する基準を2つ言えるか。
3. `@for` の `track` は何のためにあるか(ヒント: DOM を作り直すコスト)。
4. `npx ng build` して `dist/` を開き、Week 0 Day 1 Step 2 を自分のコードで再現できたか。

---

## うまくいかないとき

### 1. `ng serve` が「Port 4200 is already in use」で起動しない

前回のサーバが生きている。そのターミナルを探して Ctrl+C で止めるか、別ポートで起動する:

```bash
npx ng serve --port 4300
```

### 2. `<app-pokemon-card>` を書いたのに画面に何も出ない/「'app-pokemon-card' is not a known element」(NG8001)

親コンポーネントの `@Component` の **`imports` 配列に子を追加し忘れている**。standalone では「テンプレートで使う部品は、使う側の `imports` に書く」が鉄則。`App` なら `imports: [PokemonCard, TypeBadge, EvolutionTree]` になっているか確認する。

### 3. 「@for loop must have a "track" expression」(NG5002)

`@for` に `track` がない。`@for (p of filtered(); track p.id)` のように必ず書く。track は「どの DOM がどのデータに対応するか」を Angular に教え、リスト変更時に DOM を作り直さず使い回すためにある(チェックポイント3)。

### 4. 「Cannot find module '../assets/pokemon-gen1-ja.json'」

原因は3つのどれか: ① Step 1-4 のコピーをしていない(`src/assets/` にファイルがあるか見る)、② `tsconfig.json` に `"resolveJsonModule": true` がない(Step 1-5)、③ import のパスが違う(`pokemon.ts` からは `'../assets/pokemon-gen1-ja.json'`)。tsconfig を直した後は `ng serve` を Ctrl+C して起動し直す。

### 5. カードは出るが画像だけ表示されない

画像は `raw.githubusercontent.com` から取っている。DevTools の Network タブで該当リクエストの状態を見る。社内プロキシ等でブロックされている場合はネットワーク環境を確認する。URL の組み立てミス(`artworkUrl` の ID)の場合は 404 になるので、失敗した URL をそのままブラウザで開いて切り分ける。

### 6. Tailwind のクラスが効かない(カードが素の HTML のまま)

`src/styles.css` に `@import 'tailwindcss';` があるか、プロジェクト直下に `.postcssrc.json`(`@tailwindcss/postcss` プラグイン設定)があるかを確認する。どちらも `--style=tailwind` で自動生成されるので、消してしまった場合は solution からコピーする。直した後は `ng serve` を起動し直す。
