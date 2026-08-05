# 作業手順書 — まずはここから

このリポジトリで研修を始める人のための入口。**上から順に、書いてあるとおりに進めれば研修が始められる**ことをゴールにしている。

各週の概念解説は各週の `README.md`(教材ガイド)に、**手を動かす手順そのもの**は各週の `HANDSON.md`(作業手順書)にある。初心者はまず HANDSON.md を開き、詰まったり「なぜ?」と思ったりしたら README.md に戻る、という使い方を推奨する。

---

## 0. この手順書の使い方(全週共通ルール)

1. **上から順に進める。** Step を飛ばさない。
2. **各 Step の「✅ 確認」を必ず実施する。** 確認が通らないまま次に進むと、後で原因が特定できなくなる。
3. **コードは自分の手で打つのが推奨。** コピペで動いたものは詰まったとき助けてくれない。ただし、まず全体を1周動かしたいときはコピペでもよい(2周目に写経する)。
4. **エラーは読む。** 最初の3行とファイルパスだけでだいたい足りる。
5. **詰まったら各週 HANDSON.md 末尾の「うまくいかないとき」を見る。** それでも解決しなければ合言葉に戻る: 「これは最終的に HTML・CSS・JS のどれになるか」。

---

## 1. 環境構築(初日の朝にやること)

### Step 1: Node.js を入れる

ターミナル(Windows は PowerShell、Mac はターミナル.app)を開いて確認:

```bash
node -v
npm -v
```

- `v20.19` 以上(v24 推奨)が表示されれば OK。次の Step へ。
- コマンドが見つからない/バージョンが古い場合は https://nodejs.org/ja から **LTS 版** をダウンロードしてインストールし、**ターミナルを開き直してから**もう一度確認する。

✅ 確認: `node -v` が `v20.19.0` 以上、`npm -v` が `10` 以上を表示する。

### Step 2: VS Code と拡張を入れる

1. https://code.visualstudio.com/ から VS Code をインストール
2. VS Code を起動 → 左端の拡張機能アイコン(四角が4つのマーク)→ 検索欄に `Angular Language Service` → **Install**
3. 同様に `Japanese Language Pack`(日本語化。任意)

✅ 確認: 拡張機能一覧に Angular Language Service が「インストール済み」で表示される。

### Step 3: Git を入れてリポジトリを取得する

```bash
git --version
```

コマンドが見つからない場合は https://git-scm.com/ からインストール(Mac は `xcode-select --install` でも可)。

作業用フォルダに移動して、このリポジトリをクローンする:

```bash
git clone https://github.com/kazumasamatsumoto/angular-study-curriculum.git
cd angular-study-curriculum
```

✅ 確認: `ls`(Windows PowerShell では `dir`)で `week0-map` 〜 `week5-storefront-bridge` のフォルダが見える。

### Step 4: Angular CLI は入れない(重要)

**Angular CLI のグローバルインストール(`npm install -g @angular/cli`)はしない。** この研修ではプロジェクト作成を常にバージョン固定の npx で行う:

```bash
npx @angular/cli@21 new <プロジェクト名> ...
```

理由: グローバルの `ng` はマシンごとにバージョンがずれ、「人によって生成物が違う」事故を起こすため。詳細はルート [README.md](./README.md) の「前提環境」を参照。

✅ 確認: `ng version` を打って「コマンドが見つからない」と出れば正しい状態(すでにグローバルに入っている人は研修中は使わないこと)。

---

## 2. 研修の進め方 — 週次カリキュラム(概念理解編)

1週=5日想定。**必ず Week 0 から順に進める**(各週が前の週の成果物を前提にしている)。

| 順番 | 作業手順書 | 教材ガイド | 作るもの |
|---|---|---|---|
| 1 | [Week 0 HANDSON](./week0-map/HANDSON.md) | [README](./week0-map/README.md) | `zukan-vanilla` — 素の HTML/CSS/JS |
| 2 | [Week 1 HANDSON](./week1-components/HANDSON.md) | [README](./week1-components/README.md) | `zukan-static` — 静的データの図鑑 |
| 3 | [Week 2 HANDSON](./week2-rxjs-di/HANDSON.md) | [README](./week2-rxjs-di/README.md) | `rxjs-dojo` と `zukan-live` — PokeAPI 接続版 |
| 4 | [Week 3 HANDSON](./week3-routing-forms/HANDSON.md) | [README](./week3-routing-forms/README.md) | `zukan-live` に画面遷移・検索・お気に入りを追加 |
| 5 | [Week 4 HANDSON](./week4-build/HANDSON.md) | [README](./week4-build/README.md) | `zukan-ngmodule` と `zukan-signal` — 現場様式と最新様式 |
| 6 | [Week 5 HANDSON](./week5-storefront-bridge/HANDSON.md) | [README](./week5-storefront-bridge/README.md) | `mini-storefront` — CMS 駆動レンダリングの模倣 |

### 1日の流れ(目安)

| 時間 | やること |
|---|---|
| 午前 | その日の HANDSON.md の Step を上から進める(写経+✅確認) |
| 午後前半 | 続き+その週 README.md の該当 Day を読んで「なぜそう書くのか」を確認 |
| 午後後半 | 演習・週末課題(答えは教材にない。まず自力で30分粘る) |

### 解答例(solution/)の使い方

`solution/` がある週は講師用リファレンス実装が入っている。**自力で作ってから**見ること。ただし前の週が未完成のまま次の週に進む場合は、前の週の solution を写して土台にしてよい(遅れて詰まり続けるより先に進むほうが学びが多い)。

---

## 3. さらに実務寄りの練習 — 課題別トレーニング(8リポジトリ)

週次カリキュラム(概念理解編)を終えたら、実務スキルを課題単位で身につける独立リポジトリ群に進む。1課題=1日想定。一覧とリンクはルート [README.md](./README.md) の「課題別トレーニング」を参照。

---

## 4. 全週共通の「うまくいかないとき」

| 症状 | まず確認すること |
|---|---|
| `npx` / `npm` が見つからない | Node.js が入っているか(`node -v`)。入れた直後ならターミナルを開き直す |
| `npx @angular/cli@21 new` が途中で止まる | ネットワーク(社内プロキシ)と Node バージョン。エラーの最初の3行を読む |
| `npx ng serve` して画面が真っ白 | ブラウザの DevTools(F12)→ Console タブの赤いエラーを読む。だいたい import 忘れかタイポ |
| ポート 4200 が使用中と言われる | 別のターミナルで serve が動いていないか確認して止める。または `npx ng serve --port 4201` |
| 昨日動いていたのに今日動かない | まず `npm install` をやり直す。次に `git status` で意図しない変更がないか見る |
| エラーが長すぎて読めない | 最初の3行とファイルパスだけ読む。それで足りなければエラーメッセージ先頭をそのまま検索 |
