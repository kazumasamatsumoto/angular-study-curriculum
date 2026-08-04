# Week 5 講師用リファレンス実装

```bash
cd mini-storefront
npm install   # 初回のみ
npx ng serve
```

CMS 駆動レンダリングを素の Angular(NgModule + zone.js、S-user 不要)で模倣したもの。

## 教材との対応

| 教材 | 実装 |
|---|---|
| Day 2: CMS レスポンス | `public/cms/homepage.json`(ビルド成果物にそのままコピーされる)+ `cms-service.ts`(HttpClient + shareReplay) |
| Day 3: コンポーネントマッピング | `cms.ts` の `CMS_COMPONENT_MAP`(InjectionToken)+ `cms-slot/`(`*ngComponentOutlet` で動的生成)。対応表の提供は `app-module.ts` の providers |
| Day 4: 差し替え演習 | `ParagraphComponent:` の右辺が `FancyParagraph` に差し替え済み(標準の `Paragraph` は無修正で残してある)。サービス版は `PriceFormatService` → `JpyPriceFormatService` |
| Day 5: feature module 遅延読み込み | `features/cart/`(CLI の `--route cart` で生成)。ビルド出力に `cart-module` の lazy chunk が分かれて出る |
| 週末課題 | `ProductGridComponent` 実装済み(既存ファイルの修正は AppModule への登録1行+CMS JSON のみ、を実証) |

## 授業でやると効くデモ

1. **JSON の並び替え:** `homepage.json` の components の順番を入れ替えて保存 → コード無修正で画面構成が変わる
2. **未知の typeCode:** JSON に `UnknownFutureComponent` を仕込んである → 黙って無視される(本物と同じ挙動)ことを確認
3. **標準に戻す:** `app-module.ts` の `ParagraphComponent: FancyParagraph` を `Paragraph` に戻す → 1行で見た目が戻る
4. **カートの chunk:** Network タブを開いたまま「カート」へ遷移 → その瞬間に chunk がダウンロードされる

## 本物との対応表

| mini-storefront | SAP composable storefront |
|---|---|
| `public/cms/*.json` | OCC CMS API(`/cms/pages?...`) |
| `CMS_COMPONENT_MAP` | `CmsConfig` の `cmsComponents` |
| `{ provide: X, useClass: Y }` | 同じ(標準サービスの差し替え) |
| `features/cart` の loadChildren | cart / checkout / user / product の各 feature module |
