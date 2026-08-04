# Week 0 — 地図を渡す

**今週作るもの:** プロジェクト① `zukan-vanilla`(素の HTML / CSS / JS の図鑑もどき)
**今週のゴール:** `ng new` が生む大量のファイルを「読める設定ファイル」に変える。フロントエンドに魔法がないことを自分の目で確認する。

---

## Day 1 — ゴールを先に見せる(手を動かす3ステップ)

まだ何も書かない。見るだけの日。ただし全部**自分の目で**見る。

### Step 1: 好きなサイトを解剖する

1. どこでもいいので普段使うサイトを Chrome で開く(React 製のサイト、例えば X や Airbnb だとなお良い)
2. DevTools(F12)→ **Network タブ** → リロード
3. フィルタで `Doc` / `CSS` / `JS` を順に切り替える

**確認すること:** どれだけ立派なサイトでも、届いているのは HTML・CSS・JS(と画像・フォント)**だけ**。それ以外の何かは存在しない。

### Step 2: Angular アプリのビルド成果物を見る

講師(または完成版リポジトリ)の Angular プロジェクトで:

```bash
npx ng build
ls dist/*/browser/
```

**確認すること:** 書いたはずの `.ts` ファイルも `.html` テンプレートも1つもない。あるのは `index.html` と、`main-XXXXXXXX.js` のようなハッシュ付きの JS / CSS が数個だけ。

> まだ自分のプロジェクトがないので、この Step は Week 1 の終わりにもう一度自分のコードでやる。

### Step 3: 「受信した HTML」と「画面にある DOM」を見比べる

1. ビルドした図鑑アプリ(講師のデモ)を開く
2. Network タブで `index.html` の Response を見る → `<app-root></app-root>` がほぼ空
3. **Elements タブ**を見る → カードが20枚並んでいる

**結論:** HTML ファイルは書き換わっていない。JS が **DOM(HTML から作られたメモリ上のツリー)** を組み立てている。Angular が「画面を更新する」とは DOM を触ることであって、HTML ファイルを編集することではない。

---

## Day 2〜5 — 不便から道具が生まれる過程を辿る

`ng new` に入っている道具(モジュール・バンドラ・npm・コンパイラ・ハッシュ)を、**必要になった順**に自分で発明する。

### Day 2: 1枚のページから始める

```bash
mkdir zukan-vanilla && cd zukan-vanilla
```

`index.html` を手書きする。ポケモン3匹(データは JS 内の配列でよい。`../../assets/pokemon-gen1-ja.json` から3匹分コピー)をカード表示する。画像 URL は ID から組み立てられる:

```
https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/{id}.png
```

まずは `<script>` タグ1本、`<style>` タグ1本、全部 `index.html` の中。`document.createElement` と `appendChild` で命令的にカードを組み立てる。**この面倒さを覚えておく**(Week 1 でテンプレートのありがたみに変わる)。

動作確認はファイルをブラウザで直接開くだけ。

### Day 3: ファイルを分けたら壊れる → モジュール

1. JS を `data.js` / `card.js` / `main.js` の3ファイルに分ける
2. `<script src>` を3本並べる → **読み込み順を入れ替えると壊れる**ことを確認する
3. `import` / `export` に書き換え、`<script type="module" src="main.js">` 1本にする

**生まれた道具: ES モジュール。** 依存関係をファイル自身が宣言するので、順番管理が消える。
**新しい不便:** Network タブを見るとリクエストが3本飛んでいる。ファイルが100個になったら?

### Day 4: バンドラと npm

```bash
npm init -y
npm install esbuild --save-dev
npx esbuild main.js --bundle --outfile=bundle.js
```

`index.html` の読み込みを `bundle.js` 1本に差し替える。Network タブでリクエストが1本になったことを確認。

**生まれた道具: バンドラ**(複数モジュールを1ファイルに畳む)と **npm**(道具やライブラリの入手経路)。

ここで `package.json` を開いて読む。`dependencies` と `devDependencies` の違いを合言葉で判定する: **esbuild はブラウザに届くか?** 届かない。だから dev。

### Day 5: TypeScript とキャッシュ

```bash
npm install typescript --save-dev
mv data.js data.ts   # 型を付けてみる
npx esbuild main.js --bundle --outfile=bundle.js   # esbuild は .ts もそのまま食える
```

`interface Pokemon { id: number; ja: string; }` を書き、わざと `pokemon.jaa` と typo して**ブラウザではなくエディタ/コンパイラが怒る**ことを確認する。

**生まれた道具: コンパイラ。** ブラウザは TS を知らない。TS は「JS になる前の、人間のための言語」。

最後にキャッシュの罠を踏む:

1. `bundle.js` を修正 → リロードしても反映されない状況を作る(`Cache-Control` を付けて配信するか、講師がデモ)
2. 出力名を `bundle-v2.js` に変えると必ず反映される

**生まれた道具: ファイル名ハッシュ。** `dist/` の `main-XXXXXXXX.js` の正体はこれ。

---

## 週末のまとめ — `ng new` の中身を予言する

来週 `ng new` すると大量のファイルが生まれる。**その前に**、今週発明した道具と突き合わせる:

| 今週発明したもの | `ng new` での姿 |
|---|---|
| ES モジュール | `.ts` ファイル冒頭の `import` 文 |
| esbuild + 設定 | `angular.json`(Angular CLI の中身は実際に esbuild) |
| `package.json` | そのまま `package.json` |
| TypeScript | `tsconfig.json` |
| ファイル名ハッシュ | `ng build` の出力名 |

## チェックポイント(答えられなければ先へ進まない)

1. ブラウザに届くファイルは何種類か。
2. 「Angular が画面を更新する」とき、書き換わるのは HTML ファイルか、DOM か。
3. `devDependencies` に入れるべきものの判定基準を合言葉で言えるか。
4. `main-XXXXXXXX.js` のハッシュは何の問題を解決しているか。
