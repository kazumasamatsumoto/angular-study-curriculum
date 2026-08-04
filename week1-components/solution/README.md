# Week 1 講師用リファレンス実装

```bash
cd zukan-static
npm install   # 初回のみ
npx ng serve
```

## 教材との対応

| 教材 | 実装 |
|---|---|
| Day 1: カード1枚→20枚 | `pokemon-card/` + `app.html` の `@for` |
| Day 2: 契約(Input / Output) | `pokemon-card.ts` の `input()` / `output()`。お気に入り状態は `app.ts`(親)が持つ |
| Day 3: TypeBadge / StatBar | `type-badge/`(色とラベルの対応表入り)、`stat-bar/`(6回使用) |
| Day 4: 切る/切らない | カードのヘッダは切っていない(基準2)。TypeBadge はフィルタボタンでも使用(基準1・3) |
| Day 5: 再帰コンポーネント | `evolution-tree/`。ヒトカゲ系(一直線)とイーブイ系(分岐)。standalone は自己 import 不要 |
| 週末課題の一部 | タイプフィルタは実装済み(TypeBadge の使い回し)。身長・体重は未実装(受講者課題) |

## 講師メモ

- HTTP なし。データは `src/app/pokemon.ts` の静的定義 + `src/assets/pokemon-gen1-ja.json`
- ステータス実数値を持つのは最初の20匹+イーブイ系のみ
- `tsconfig.json` に `resolveJsonModule: true` を追加してある(JSON を import するため)
