# Week 0 作業手順書 — 地図を渡す

[README.md](./README.md)(教材ガイド)の Day 1〜5 を、実際に手を動かす手順に落としたもの。**なぜこれをやるのか**は README に書いてある。この手順書は**何をどう打つか**だけに集中する。

## この手順書の使い方

- **上から順に進める。** Step を飛ばすと後の Step が動かない。
- **各 Step の「✅ 確認」を飛ばさない。** 確認が通らないまま進むと、どこで壊れたか分からなくなる。
- コードは自分の手で打つのが推奨。ただし、まず動くところを見たいときはコピペでもよい(その場合も、貼った後に一度声に出して読むこと)。
- 詰まったら末尾の「[うまくいかないとき](#うまくいかないとき)」を見る。
- 画像はインターネットから取得するため、**ネット接続がある環境で進めること**。

---

## Day 1 — ゴールを先に見せる(見るだけの日)

今日はコードを1行も書かない。ただし全部**自分の目で**見る。

### Step 0-1: 前提環境を確認する

やること: ターミナルで次を打つ。

```bash
node -v
npm -v
```

✅ 確認: `node -v` が **v20.19 以上**(v24 推奨)、`npm -v` が **v10 以上**を表示する。満たさない場合は先に Node.js を入れ直す(ルートの [README](../README.md) 参照)。

### Step 0-2: 好きなサイトを解剖する

やること:

1. 普段使うサイトを Chrome で開く(X や Airbnb など React 製だとなお良い)
2. **F12** で DevTools を開く → **Network タブ**を選ぶ
3. そのままページをリロード(F5)
4. Network タブ上部のフィルタで **`Doc` → `CSS` → `JS`** を順にクリックして切り替える

✅ 確認: どれだけ立派なサイトでも、届いているのは **HTML(Doc)・CSS・JS**(と画像・フォント)**だけ**であることを自分の目で見た。それ以外の何かは存在しない。

### Step 0-3: Angular アプリのビルド成果物を見る

やること: このリポジトリに入っている完成版アプリ `pekemon-zukan` をビルドして、出力を覗く(`npm install` に数分かかる。環境の都合で難しければ講師のデモを見るだけでもよい)。

```bash
cd angular-study-curriculum/pekemon-zukan
npm install
npx ng build
ls dist/pekemon-zukan/browser/
```

✅ 確認: 書いたはずの `.ts` ファイルも `.html` テンプレートも**1つもない**。あるのは `main-XXXXXXXX.js` のような**ハッシュ付きの JS / CSS が数個**と、HTML が1枚だけ(この完成版は SSR 構成のため `index.csr.html` という名前になっているが、役割は `index.html` と同じ)。このハッシュの正体は Day 5 で自分で発明する。

> まだ自分のプロジェクトがないので、この Step は Week 1 の終わりにもう一度自分のコードでやる。

### Step 0-4: 「受信した HTML」と「画面にある DOM」を見比べる

やること:

1. Chrome で https://zukan-week1-static.vercel.app を開く(講師用リファレンス実装のデプロイ)
2. DevTools → **Network タブ** → リロード → 一番上の Doc(HTML)を選び **Response** を見る
3. 次に **Elements タブ**を見る

✅ 確認: Response(サーバーから届いた HTML ファイル)では `<app-root></app-root>` が**ほぼ空**。なのに Elements(いま画面にある DOM)には**カードがずらっと並んでいる**。HTML ファイルは書き換わっていない。**JS が DOM を組み立てている。** Angular が「画面を更新する」とは DOM を触ることであって、HTML ファイルを編集することではない。

---

## Day 2 — 1枚のページから始める

今日から `zukan-vanilla` を作る。まずは全部入りの 1 ファイル。

### Step 0-5: 作業フォルダを作る

やること: `week0-map/` の中にプロジェクトフォルダを作る。

```bash
cd angular-study-curriculum/week0-map
mkdir zukan-vanilla && cd zukan-vanilla
```

✅ 確認: `pwd` の末尾が `week0-map/zukan-vanilla` になっている。

### Step 0-6: index.html を1枚だけ書く

やること: `week0-map/zukan-vanilla/index.html` を作り、以下を全文書き込む。`<style>` も `<script>` も全部この1枚の中。データは `../../assets/pokemon-gen1-ja.json` の**先頭3匹**の `id` と日本語名 `ja` だ(実ファイルを開いて見比べるとよい。実ファイルには英語名 `en` もあるが、使わないので省いている)。

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <title>ポケモン図鑑もどき</title>
  <style>
    body {
      font-family: sans-serif;
      background: #f5f5f5;
      margin: 0;
      padding: 24px;
    }
    h1 {
      text-align: center;
    }
    #app {
      display: flex;
      gap: 16px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .card {
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
      padding: 16px;
      width: 180px;
      text-align: center;
    }
    .card img {
      width: 120px;
      height: 120px;
    }
    .card .no {
      color: #888;
      font-size: 12px;
    }
    .card .name {
      font-size: 18px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h1>ポケモン図鑑もどき</h1>
  <div id="app"></div>

  <script>
    // データ: assets/pokemon-gen1-ja.json の先頭3匹をコピーしたもの
    const pokemons = [
      { id: 1, ja: "フシギダネ" },
      { id: 2, ja: "フシギソウ" },
      { id: 3, ja: "フシギバナ" }
    ];

    // id から公式アートワークの画像 URL を組み立てる
    function imageUrl(id) {
      return "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/" + id + ".png";
    }

    // ポケモン1匹分のカード(DOM 要素)を組み立てて返す
    function createCard(pokemon) {
      const card = document.createElement("div");
      card.className = "card";

      const img = document.createElement("img");
      img.src = imageUrl(pokemon.id);
      img.alt = pokemon.ja;
      card.appendChild(img);

      const no = document.createElement("div");
      no.className = "no";
      no.textContent = "No." + String(pokemon.id).padStart(3, "0");
      card.appendChild(no);

      const name = document.createElement("div");
      name.className = "name";
      name.textContent = pokemon.ja;
      card.appendChild(name);

      return card;
    }

    // #app にカードを3枚追加する
    const app = document.getElementById("app");
    for (const pokemon of pokemons) {
      app.appendChild(createCard(pokemon));
    }
  </script>
</body>
</html>
```

やること(続き): 保存したら、`index.html` をエクスプローラ/Finder からダブルクリックしてブラウザで**直接開く**(今日はサーバー不要)。

✅ 確認: 「ポケモン図鑑もどき」の見出しの下に、**フシギダネ(No.001)・フシギソウ(No.002)・フシギバナ(No.003)のカードが3枚**、画像付きで横に並ぶ。

### Step 0-7: この面倒さを目に焼き付ける

やること:

1. DevTools → **Elements タブ**で `<div id="app">` を展開する
2. `index.html` のソース(自分が書いたファイル)と見比べる
3. `createCard` の中を眺めて、「div を1個作って、class を付けて、子を追加して……」という**命令の行数**を数える

✅ 確認: 自分が書いた HTML ファイルの `#app` は空なのに、DOM にはカード3枚分の要素が入っている(Day 1 Step 0-4 と同じ構図を、今度は自分のコードで再現した)。そして、カード1枚のために `createElement` / `appendChild` を**十数行**書いた。**この面倒さを覚えておく**(Week 1 でテンプレートのありがたみに変わる)。

---

## Day 3 — ファイルを分けたら壊れる → モジュール

### Step 0-8: JS を3ファイルに分ける

やること①: `week0-map/zukan-vanilla/data.js` を作る。

```js
// データ: assets/pokemon-gen1-ja.json の先頭3匹をコピーしたもの
const pokemons = [
  { id: 1, ja: "フシギダネ" },
  { id: 2, ja: "フシギソウ" },
  { id: 3, ja: "フシギバナ" }
];
```

やること②: `week0-map/zukan-vanilla/card.js` を作る。

```js
// id から公式アートワークの画像 URL を組み立てる
function imageUrl(id) {
  return "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/" + id + ".png";
}

// ポケモン1匹分のカード(DOM 要素)を組み立てて返す
function createCard(pokemon) {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  img.src = imageUrl(pokemon.id);
  img.alt = pokemon.ja;
  card.appendChild(img);

  const no = document.createElement("div");
  no.className = "no";
  no.textContent = "No." + String(pokemon.id).padStart(3, "0");
  card.appendChild(no);

  const name = document.createElement("div");
  name.className = "name";
  name.textContent = pokemon.ja;
  card.appendChild(name);

  return card;
}
```

やること③: `week0-map/zukan-vanilla/main.js` を作る。

```js
// #app にカードを3枚追加する
const app = document.getElementById("app");
for (const pokemon of pokemons) {
  app.appendChild(createCard(pokemon));
}
```

やること④: `index.html` を編集する。`<script>` から `</script>` までを**まるごと削除**し、その場所に次の3行を書く(`<style>` や `<body>` の他の部分はそのまま)。

編集前(この部分を消す):

```html
  <script>
    // データ: assets/pokemon-gen1-ja.json の先頭3匹をコピーしたもの
    ...(中略)...
  </script>
```

編集後(3行に置き換え):

```html
  <script src="./data.js"></script>
  <script src="./card.js"></script>
  <script src="./main.js"></script>
```

やること⑤: ブラウザで `index.html` を開き直す(まだ直接開くだけでよい)。

✅ 確認: Day 2 と**まったく同じ**カード3枚が表示される。見た目が同じでも、中身は3ファイルに分かれた。

### Step 0-9: 読み込み順を入れ替えて壊す

やること: `index.html` の3行の順番を入れ替え、`main.js` を先頭にする。

```html
  <script src="./main.js"></script>
  <script src="./data.js"></script>
  <script src="./card.js"></script>
```

保存してブラウザをリロードし、DevTools の **Console タブ**を見る。

✅ 確認: **カードが1枚も出ない。** Console に赤字で

```
Uncaught ReferenceError: pokemons is not defined
```

のようなエラーが出る。`main.js` が動いた時点では `data.js` も `card.js` もまだ読まれていないからだ。**ファイルを分けた瞬間、「正しい順番」という暗黙の知識を人間が管理させられている。** ファイルが100個になったら破綻する。

やること(続き): 確認できたら3行を `data.js` → `card.js` → `main.js` の順に**戻す**。

### Step 0-10: import / export に書き換える

順番管理をファイル自身にやらせる。3ファイルを次のように書き換える。

やること①: `data.js` を全文置き換え(`export` が付いた)。

```js
// データ: assets/pokemon-gen1-ja.json の先頭3匹をコピーしたもの
// export を付けると、他のファイルから import できるようになる
export const pokemons = [
  { id: 1, ja: "フシギダネ" },
  { id: 2, ja: "フシギソウ" },
  { id: 3, ja: "フシギバナ" }
];
```

やること②: `card.js` を全文置き換え(`createCard` にだけ `export` が付いた)。

```js
// id から公式アートワークの画像 URL を組み立てる
// (export していないので、このファイルの中だけで使える「私物」)
function imageUrl(id) {
  return "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/" + id + ".png";
}

// ポケモン1匹分のカード(DOM 要素)を組み立てて返す
export function createCard(pokemon) {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  img.src = imageUrl(pokemon.id);
  img.alt = pokemon.ja;
  card.appendChild(img);

  const no = document.createElement("div");
  no.className = "no";
  no.textContent = "No." + String(pokemon.id).padStart(3, "0");
  card.appendChild(no);

  const name = document.createElement("div");
  name.className = "name";
  name.textContent = pokemon.ja;
  card.appendChild(name);

  return card;
}
```

やること③: `main.js` を全文置き換え(冒頭に `import` が付いた)。

```js
// このファイルが必要とするものを、ファイル自身が宣言する
import { pokemons } from "./data.js";
import { createCard } from "./card.js";

// #app にカードを3枚追加する
const app = document.getElementById("app");
for (const pokemon of pokemons) {
  app.appendChild(createCard(pokemon));
}
```

やること④: `index.html` の `<script>` 3行を、**`type="module"` 付きの1本**に置き換える。

編集前:

```html
  <script src="./data.js"></script>
  <script src="./card.js"></script>
  <script src="./main.js"></script>
```

編集後:

```html
  <script type="module" src="./main.js"></script>
```

✅ 確認: 3ファイルとも保存されていて、`index.html` の script タグは1本だけになっている(動作確認は次の Step で)。

### Step 0-11: 簡易サーバーで動かす

やること①: まずわざと、これまで通りファイルを**直接開いた状態で**リロードして Console を見る。

✅ 確認: **真っ白になり**、Console に `Access to script at 'file:///...' has been blocked by CORS policy` のようなエラーが出る。`type="module"` の JS は、セキュリティ上の理由で `file://`(ファイル直開き)では動かない。**モジュールを使うなら HTTP サーバーが要る**——これも `ng serve` が存在する理由の1つだ。

やること②: `zukan-vanilla` フォルダで簡易サーバーを起動する(`-c-1` は「キャッシュ無効」。意味は Day 5 で分かる)。

```bash
npx http-server -c-1
```

初回は `Ok to proceed? (y)` と聞かれるので `y` + Enter(npm がサーバーの道具をダウンロードしている——これも Day 4 の伏線)。

やること③: 表示された URL(通常 http://127.0.0.1:8080 )を Chrome で開く。

✅ 確認:

1. カード3枚が表示される。読み込むのは `main.js` 1本だけなのに、**順番管理なしで**全部動く。`import` を辿ってブラウザが依存関係を解決している。
2. DevTools → **Network タブ** → リロード → フィルタ `JS`。**`main.js` / `data.js` / `card.js` の3本**のリクエストが飛んでいる。

**生まれた道具: ES モジュール。** 依存関係をファイル自身が宣言するので、順番管理が消えた。
**新しい不便:** ファイル3個で JS リクエスト3本。ファイルが100個になったら100本飛ぶ。→ Day 4 へ。

> サーバーは次の Day でも使うので、止めるときは Ctrl+C。以降の Step でリロード確認をするときは起動しておくこと。

---

## Day 4 — バンドラと npm

### Step 0-12: npm プロジェクトにする

やること: `zukan-vanilla` フォルダで(サーバーとは**別の**ターミナルを開いて):

```bash
npm init -y
```

✅ 確認: `package.json` が生成される。開いて読む。`name` や `version` が入っているだけの、ただの JSON——**プロジェクトの身分証明書**だ。

### Step 0-13: esbuild をインストールする

やること:

```bash
npm install esbuild --save-dev
```

✅ 確認:

1. `node_modules/` フォルダと `package-lock.json` が生成された。
2. `package.json` を開くと `devDependencies` に `"esbuild": "^..."` が追加されている。

> `node_modules/` は巨大な使い捨てフォルダで、Git にコミットしない(リポジトリで管理する場合は `.gitignore` に `node_modules/` を書く)。

### Step 0-14: バンドルする

やること:

```bash
npx esbuild main.js --bundle --outfile=bundle.js
```

✅ 確認: ターミナルに `bundle.js  1.1kb` のような出力が出て、`bundle.js` が生成される。**開いて読む**こと。`data.js` / `card.js` / `main.js` の中身が1つに畳み込まれ、`import` / `export` 文が消えているのが分かる(日本語が `フ...` のようなエスケープになっているが同じ文字列だ)。

### Step 0-15: index.html を bundle.js に差し替える

やること: `index.html` の script タグを差し替える。

編集前:

```html
  <script type="module" src="./main.js"></script>
```

編集後:

```html
  <script src="./bundle.js"></script>
```

サーバー(`npx http-server -c-1`)を起動した状態で http://127.0.0.1:8080 をリロードする。

✅ 確認: カード3枚は変わらず表示され、Network タブのフィルタ `JS` で、リクエストが **`bundle.js` の1本だけ**になっている(Day 3 は3本だった)。

**生まれた道具: バンドラ**(複数モジュールを1ファイルに畳む)と **npm**(道具やライブラリの入手経路)。

### Step 0-16: package.json を読んで合言葉で判定する

やること: `package.json` を開き、`devDependencies` の `esbuild` を見ながら自問する。

> **esbuild はブラウザに届くか?**

✅ 確認: 届かない、と即答できる。ブラウザに届いたのは `bundle.js`(esbuild の**出力**)であって esbuild 本体ではない。だから `devDependencies`(開発時だけの道具)。ブラウザに届くコードの一部になるライブラリなら `dependencies`。この合言葉は今後全プロジェクトで使う。

---

## Day 5 — TypeScript とキャッシュ

### Step 0-17: data.js を TypeScript にする

やること①:

```bash
npm install typescript --save-dev
mv data.js data.ts
```

(Windows のコマンドプロンプトなら `ren data.js data.ts`。エクスプローラでのリネームでもよい)

やること②: `data.ts` を全文置き換え、**型**を付ける。

```ts
// interface = 「Pokemon はこの形のオブジェクトだ」という型の宣言。
// JS に変換されると消える(ブラウザには届かない)
export interface Pokemon {
  id: number;
  ja: string;
}

// データ: assets/pokemon-gen1-ja.json の先頭3匹をコピーしたもの
export const pokemons: Pokemon[] = [
  { id: 1, ja: "フシギダネ" },
  { id: 2, ja: "フシギソウ" },
  { id: 3, ja: "フシギバナ" }
];
```

やること③: もう一度バンドルする(`main.js` の `import { pokemons } from "./data.js"` は**書き換えなくてよい**。esbuild は `./data.js` が見つからないと `./data.ts` を探して読む。TypeScript の流儀に合わせた挙動だ)。

```bash
npx esbuild main.js --bundle --outfile=bundle.js
```

✅ 確認: エラーなく `bundle.js` が再生成され、ブラウザをリロードしてもカード3枚が変わらず表示される。**esbuild は `.ts` もそのまま食える。** 生成された `bundle.js` を開くと、`interface` や `: Pokemon[]` が**跡形もなく消えている**ことも見ておく。

### Step 0-18: わざと typo して、誰が怒るかを確かめる

やること①: `data.ts` の**末尾に**次の3行を追加する。

```ts

// ---- 実験: わざと typo する(確認したら消す) ----
const first: Pokemon = pokemons[0];
console.log(first.jaa);
```

✅ 確認①: VS Code 上で `jaa` に**赤い波線**が出る(保存する前から)。

やること②: コンパイラにもチェックさせる。

```bash
npx tsc --noEmit data.ts
```

✅ 確認②: 次のエラーが出る。

```
data.ts(17,19): error TS2339: Property 'jaa' does not exist on type 'Pokemon'.
```

やること③: 同じ状態のまま esbuild も実行してみる。

```bash
npx esbuild main.js --bundle --outfile=bundle.js
```

✅ 確認③: **esbuild は文句を言わず成功する。** esbuild は型を「消す」だけで「検査」はしない。怒ってくれたのは**エディタと tsc(コンパイラ)**であって、ブラウザではない。ブラウザに届く前に間違いを潰せる——これが TS が「JS になる前の、人間のための言語」である理由だ。

やること④: 実験用の3行を**削除**し、バンドルし直しておく。

```bash
npx esbuild main.js --bundle --outfile=bundle.js
```

**生まれた道具: コンパイラ(TypeScript)。**

### Step 0-19: キャッシュの罠を踏む

やること①: 動いているサーバーを Ctrl+C で止め、今度は**キャッシュ1時間有効**で起動し直す(Day 3 から付けてきた `-c-1` を外し、`-c 3600` にする)。

```bash
npx http-server -c 3600
```

やること②: http://127.0.0.1:8080 を開き、カード3枚を確認する。**このとき DevTools の Network タブの「Disable cache」にチェックが入っていないこと**(入っていると罠が再現しない。DevTools を閉じた状態で試すのが確実)。

やること③: `data.ts` の配列に4匹目を追加する。

```ts
export const pokemons: Pokemon[] = [
  { id: 1, ja: "フシギダネ" },
  { id: 2, ja: "フシギソウ" },
  { id: 3, ja: "フシギバナ" },
  { id: 4, ja: "ヒトカゲ" }
];
```

バンドルし直してから、ブラウザを**普通に**リロード(F5)する。

```bash
npx esbuild main.js --bundle --outfile=bundle.js
```

✅ 確認: `bundle.js` は確かに新しくなったのに、**画面はカード3枚のまま変わらない。** Network タブを開くと `bundle.js` の Size 列が `(disk cache)` / `(memory cache)` になっている——ブラウザは「1時間キャッシュしてよい」と言われたので、サーバーに取りに行っていない。**ユーザーに「スーパーリロードしてください」とは言えない。** これが実務で必ず踏む罠だ。

### Step 0-20: ファイル名を変えれば必ず反映される

やること①: 出力ファイル名を変えてバンドルする。

```bash
npx esbuild main.js --bundle --outfile=bundle-v2.js
```

やること②: `index.html` の script タグを差し替える。

編集前:

```html
  <script src="./bundle.js"></script>
```

編集後:

```html
  <script src="./bundle-v2.js"></script>
```

やること③: ブラウザを普通にリロード(F5)する。

✅ 確認: 今度は**ヒトカゲが増えてカード4枚**になる。`bundle-v2.js` という名前はブラウザにとって初見なので、キャッシュのしようがなく必ず取りに行く。

**生まれた道具: ファイル名ハッシュ。** Day 1 で見た `main-XXXXXXXX.js` の正体はこれ——「内容が変わったらファイル名も変える」を、人間が `-v2` と打つ代わりにビルドツールが内容のハッシュ値で自動化したものだ。キャッシュは効かせ放題、更新は必ず届く。

---

## 週末のまとめ — `ng new` の中身を予言する

### Step 0-21: 発明した道具と `ng new` を突き合わせる

やること: [README.md](./README.md) の「週末のまとめ」の対応表を開き、今週自分の手で発明した5つ(ES モジュール / esbuild / package.json / TypeScript / ファイル名ハッシュ)を1つずつ指で辿る。そのあと「チェックポイント」の4問に、**教材を見ずに**声に出して答える。

✅ 確認: 4問すべて即答できる。答えられない問いがあれば、該当する Day の Step に戻ってやり直してから Week 1 へ進む。

---

## うまくいかないとき

**1. `type="module"` にしたら画面が真っ白 / Console に CORS エラー**
`file://`(ファイル直開き)ではモジュールは動かない。`zukan-vanilla` フォルダで `npx http-server -c-1` を起動し、http://127.0.0.1:8080 で開く(Step 0-11)。Day 2 の1枚 HTML だけは直開きで動く。

**2. `npx: command not found` / `npm: command not found`**
Node.js が入っていないか、PATH が通っていない。ターミナルを開き直して `node -v` を確認。出なければ Node.js(v20.19 以上)をインストールする(Step 0-1)。`Ok to proceed? (y)` と聞かれるのはエラーではなく初回ダウンロードの確認なので `y` + Enter。

**3. カードは並ぶが画像だけ出ない**
画像はネット上(raw.githubusercontent.com)から取得している。ネット接続を確認し、URL の typo を疑う。`official-artwork` のスペル、`{id}.png` の `.png`、`/other/` の位置を Day 2 のコードと突き合わせる。Network タブで画像リクエストが 404 なら URL が間違っている。

**4. コードを直したのに画面が変わらない**
まず**バンドルし直したか**(`npx esbuild main.js --bundle --outfile=bundle.js`——`bundle.js` は手で直すファイルではなく生成物)。それでも変わらなければキャッシュだ。Ctrl+Shift+R(スーパーリロード)か、Network タブの「Disable cache」にチェック。……そう、これが Day 5 の罠そのもの(Step 0-19)。逆に Step 0-19 の実験中は「Disable cache」を**外して**おかないと罠が再現しない。

**5. `http-server` が `EADDRINUSE` で起動しない**
前のサーバーが 8080 番ポートを掴んだまま。そのターミナルで Ctrl+C で止めるか、`npx http-server -c-1 -p 8081` のように別ポートで起動して http://127.0.0.1:8081 を開く。

**6. `npx tsc --noEmit data.ts` でエラーが出ない(Step 0-18)**
typo の3行を追加して**保存**したか、対象ファイル名が `data.ts` になっているか(`data.js` が残っていないか `ls` で確認)を見る。逆に「esbuild がエラーを出さないのはおかしい」は勘違い——esbuild は型チェックをしないのが正常で、それがこの Step の学びだ。
