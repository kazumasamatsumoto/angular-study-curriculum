# Week 1 — 組み合わせる①: 部品

**今週作るもの:** プロジェクト② `zukan-static`(HTTP なし、静的データだけの図鑑)
**今週のゴール:** 「1つ作って、並べる」という合成の原体験。部品が**契約(Input / Output)だけ**で外とつながる感覚を体に入れる。

今週は意図的に **HTTP 通信をしない**。データは同梱 JSON、画像は ID から組み立てる URL。非同期を混ぜないことで、部品の話だけに集中する。

---

## Day 1 — プロジェクトを作って、カード1枚を作って、20枚並べる

### プロジェクト作成(はじめてのスキャフォールド)

CLI はグローバルインストールせず、**バージョンを固定した npx** で実行する(全員が確実に v21 系になる):

```bash
cd week1-components
npx @angular/cli@21 new zukan-static --style=tailwind --ssr=false --zoneless --ai-config=none
cd zukan-static
npx ng serve
```

> 以降、プロジェクト内での `ng` コマンドは `npx ng ...` と表記する。`node_modules` にインストールされたローカル CLI(= プロジェクトと同じバージョン)が実行される。

スキャフォールドが終わったら、**コードを書く前に** Week 0 の答え合わせをする:

- `package.json` を開く — dependencies / devDependencies を読む
- `angular.json` を開く — `ng build` の設定がここにある
- `src/main.ts` → `src/app/app.ts` → `app.html` の順に追う — アプリの入口はどこか

### データを置く

```bash
mkdir src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

`angular.json` の `assets` 配列に `src/assets` を追加(なければ)。まずは JSON を `import` で直接読み込んでよい(`tsconfig.json` に `"resolveJsonModule": true`)。**HttpClient はまだ使わない。**

### カード1枚

```bash
npx ng generate component pokemon-card
```

`PokemonCard` は Input を1つだけ持つ:

```ts
import { Component, input } from '@angular/core';
import { Pokemon } from '../pokemon';

@Component({ selector: 'app-pokemon-card', templateUrl: './pokemon-card.html' })
export class PokemonCard {
  pokemon = input.required<Pokemon>();
}
```

テンプレートで名前・番号・画像を出す。画像 URL は `Pokemon` 型の getter か、カード内で組み立てる。

### 20枚並べる

`App` のテンプレートで:

```html
@for (p of pokemons; track p.id) {
  <app-pokemon-card [pokemon]="p" />
}
```

**Day 1 はここまでで終わってよい。** 「部品を1つ定義したら、データの数だけ画面が生えた」— これが今後1ヶ月やることのすべての縮図。

---

## Day 2 — 契約の規則(実質的な肝)

部品が合成できるのは、**契約だけで外とつながっている**からである:

- 外に見えるのは **Input**(受け取るもの)と **Output**(通知するもの)だけ
- 親は子の中身を知らない
- 子は親の存在を知らない

### わざと破ってみる演習

`PokemonCard` の中に「一覧の何番目に表示されているか」を持たせようとしてみる。親の事情(並び順)を子が知る必要が生じ、途端にカードが**一覧画面専用の部品**になる。→ 検索結果画面で使い回せなくなる。

**規則ではなく帰結として覚える:** 親を知る部品は合成できない。

### Output を体験する

カードクリックで「お気に入り」をトグルする。状態(お気に入り一覧)は**親が持ち**、子はクリックを通知するだけ:

```ts
export class PokemonCard {
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>();  // id を通知するだけ。リストは持たない
}
```

## Day 3 — TypeBadge と StatBar: 使い回しの御利益

```bash
npx ng generate component type-badge
npx ng generate component stat-bar
```

- `TypeBadge`: タイプ名を受け取り、色付きバッジを出す。**カードの中でも、(後で作る)詳細画面でも、検索フィルタでも同じ部品が動く。**
- `StatBar`: ラベルと数値(0〜255)を受け取り、バーを出す。HP・こうげき・ぼうぎょ…で**6回繰り返す** — 部品化の必然性を数で体感する。

タイプ別の色は Tailwind のクラス名を教材側で用意する(CSS で沼らないため):

```ts
const TYPE_COLORS: Record<string, string> = {
  grass: 'bg-green-500', fire: 'bg-red-500', water: 'bg-blue-500',
  electric: 'bg-yellow-400', poison: 'bg-purple-500', flying: 'bg-sky-300',
  bug: 'bg-lime-500', normal: 'bg-gray-400', ground: 'bg-amber-600',
  fairy: 'bg-pink-300', fighting: 'bg-orange-700', psychic: 'bg-pink-500',
  rock: 'bg-stone-500', ghost: 'bg-indigo-600', ice: 'bg-cyan-300',
  dragon: 'bg-violet-600', steel: 'bg-slate-400', dark: 'bg-neutral-700',
};
```

## Day 4 — 切る/切らないの判断基準

部品化には**やりすぎ**がある。判断基準は3つ:

1. 2箇所以上で使われている、または使われる見込みがある
2. 単体で名前が付けられる(`PokemonCardTopSection` のような名前しか出ないなら切らない)
3. **Input だけで完結し、親の事情を知らずに動く**(親を知らないと動かない部品は、そもそも部品になっていない)

### 演習

いま作った画面を眺めて「切るべきだった/切るべきでなかった」境界を3つ挙げ、理由を判断基準の番号で言う。例: カードのヘッダ部分を `CardHeader` に切るべきか?(→ 基準2で×)

## Day 5 — 再帰コンポーネント: 進化ツリー(総仕上げ)

「部品が自分自身を含む」合成の最終形。進化データを静的に用意する(教材同梱 JSON に数系統分を追加するか、手書き):

```ts
interface EvolutionNode {
  id: number;
  ja: string;
  evolvesTo: EvolutionNode[];  // 自分と同じ型の子
}
```

`EvolutionTree` コンポーネントは自分のテンプレートの中で自分を使う:

```html
<app-pokemon-card [pokemon]="node().pokemon" />
@for (child of node().evolvesTo; track child.id) {
  <app-evolution-tree [node]="child" />
}
```

- ヒトカゲ系(一直線)とイーブイ系(3分岐)の両方で確認する
- **DOM がツリーで、部品もツリーだから、これが自然にできる**(Week 0 Day 1 の話とつながる)

---

## 週末課題(答えは教材にない)

**「HP をバーで表示」はもうやったので:** カードに「身長・体重」を追加し、さらに**タイプで一覧を絞り込むボタン列**を作る。条件: 絞り込みボタンには `TypeBadge` をそのまま使い回すこと(改造禁止)。改造したくなったら、それは `TypeBadge` の契約設計を見直すサイン。

## チェックポイント

1. 親は子の何を知っていてよく、何を知ってはいけないか。
2. 「切らない」と判断する基準を2つ言えるか。
3. `@for` の `track` は何のためにあるか(ヒント: DOM を作り直すコスト)。
4. `npx ng build` して `dist/` を開き、Week 0 Day 1 Step 2 を自分のコードで再現できたか。
