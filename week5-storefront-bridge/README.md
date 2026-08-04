# Week 5 — SAP Composable Storefront への橋

**今週作るもの:** プロジェクト⑦ `mini-storefront` — CMS 駆動レンダリングを素の Angular で模倣する
**今週のゴール:** これまでの Angular 一般知識と、SAP Commerce Cloud, composable storefront(旧称 Spartacus)固有の世界を接続する。**storefront の「難しさ」の正体が、Week 1〜4 で学んだ概念の組み合わせにすぎない**と分かる状態にする。

---

## Day 1 — composable storefront とは何か(座学、ただし短く)

- SAP Commerce Cloud の**フロントエンドを Angular で置き換えた製品**。バックエンド(商品・在庫・注文・CMS)は SAP Commerce が持ち、フロントは **OCC** という REST API 経由で通信する
- コードベースは **NgModule + RxJS + NgRx** で書かれている(Week 4 の「現場様式」がそのまま来る)
- ライブラリ(`@spartacus/*` の 2211 系)は公開 npm にはない。SAP の RBSC 経由で配布され、**S-user アカウントが必要**(公開 npm にあるのは旧 4.x まで)。→ 今週の演習はライブラリなしで進められる設計にしてある

### storefront を特徴づける3つの発明

これから模倣するのはこの3つ。**すべて既習概念の応用**である:

| storefront の機構 | 何をするか | 既習概念 |
|---|---|---|
| **CMS 駆動レンダリング** | ページの構成(どこに何を出すか)を**バックエンドの CMS データ**が決める | ルーティング + 動的コンポーネント |
| **コンポーネントマッピング** | CMS が返す部品名(文字列)→ Angular コンポーネントの対応表 | DI(設定の注入) |
| **設定とサービスの差し替え** | 標準の挙動を、DI の provider を差し替えてカスタマイズする | DI(`providers` の上書き) |

普通の Angular アプリはルート定義がページを決めるが、storefront では **「/homepage を表示して」→ CMS に問い合わせ → 『スロットAにバナー、スロットBに商品カルーセル』という JSON が返る → それを見て画面を組み立てる**。ページの主導権がコードではなくデータにある。

## Day 2 — mini-storefront: CMS レスポンスを設計する

**4回目のスキャフォールド。現場様式で作る:**

```bash
cd week5-storefront-bridge
npx @angular/cli@21 new mini-storefront --no-standalone --zoneless=false --style=tailwind --ssr=false --ai-config=none
```

CMS のふりをする静的 JSON を `src/assets/cms/homepage.json` に置く(本物の OCC CMS レスポンスの構造を単純化したもの):

```json
{
  "pageId": "homepage",
  "slots": [
    { "position": "TopBanner", "components": [
      { "typeCode": "BannerComponent", "data": { "text": "ポケモン図鑑ストア", "image": "..." } }
    ]},
    { "position": "BodyContent", "components": [
      { "typeCode": "ProductCarouselComponent", "data": { "productIds": [1, 4, 7, 25] } },
      { "typeCode": "ParagraphComponent", "data": { "text": "第1世代151匹そろってます" } }
    ]}
  ]
}
```

`CmsService` を作り、`HttpClient` でこの JSON を取得して `shareReplay(1)` する(Week 2 の復習)。「商品」データは PokeAPI と同梱 JSON を使い回してよい — 図鑑がそのまま**商品カタログ**になる。

## Day 3 — コンポーネントマッピング: 文字列 → 部品を DI で解決する

核心の日。`typeCode`(文字列)から Angular コンポーネントを引く対応表を **InjectionToken** で作る:

```ts
export const CMS_COMPONENT_MAP = new InjectionToken<Record<string, Type<unknown>>>('CMS_COMPONENT_MAP');

// AppModule
providers: [
  { provide: CMS_COMPONENT_MAP, useValue: {
      BannerComponent: BannerComponent,
      ProductCarouselComponent: ProductCarouselComponent,
      ParagraphComponent: ParagraphComponent,
  }},
]
```

スロットを描画する部品は、対応表を注入して `NgComponentOutlet` で動的に生成する:

```html
@for (c of slot().components; track $index) {
  <ng-container *ngComponentOutlet="resolve(c.typeCode); inputs: { data: c.data }" />
}
```

```ts
export class CmsSlot {
  private map = inject(CMS_COMPONENT_MAP);
  resolve(typeCode: string): Type<unknown> | null {
    return this.map[typeCode] ?? null;   // 未知の typeCode は黙って無視(本物と同じ挙動)
  }
}
```

動いたら、**CMS JSON の components の並び順を入れ替えて保存**する。コードを1行も触らず画面の構成が変わる — これが「CMS 駆動」の意味。

> 本物の storefront ではこの対応表が `CmsConfig` の `cmsComponents` 設定であり、`ConfigModule.withConfig({ cmsComponents: {...} })` で登録・上書きする。名前が違うだけで構造は今日書いたものと同じ。

## Day 4 — カスタマイズ演習: 標準部品を「差し替える」

storefront 開発の日常業務は「標準コンポーネントの見た目や挙動を要件に合わせて差し替える」こと。それを模倣する:

1. `ParagraphComponent` を標準品と見なし、**一切修正せずに** `FancyParagraphComponent` を新規作成する
2. `AppModule` の `CMS_COMPONENT_MAP` の `ParagraphComponent:` の右辺だけを差し替える
3. 画面が変わる。**元のコードに手を触れていない**ことを確認する

サービス層でも同じことをやる:

```ts
{ provide: PriceFormatService, useClass: JpyPriceFormatService }
```

**これが DI を Week 2 で厚くやった理由。** storefront のカスタマイズとは、ほぼすべて「provider の差し替え」である。ライブラリのソースをフォークせずに挙動を変えられるのは、すべての部品・サービスが DI 経由で解決されているから。

## Day 5 — feature module の遅延読み込みと、本物への接続

storefront は機能(cart / checkout / user / product …)ごとに **NgModule 単位で遅延読み込み**される。mini-storefront でも「カート機能」を feature module として切り、遅延読み込みする:

```bash
npx ng generate module features/cart --route cart --module app.module
```

`npx ng build` して chunk が分かれることを確認(Week 4 Day 2 の復習。storefront が初期表示をそこそこの速度に保てているのはこの仕組みによる)。

### 本物のセットアップ(S-user が用意できたら)

概要だけ示す。詳細は必ず [SAP Help Portal の composable storefront ドキュメント](https://help.sap.com/docs/SAP_COMMERCE_COMPOSABLE_STOREFRONT) の該当バージョンに従うこと:

1. RBSC で npm 認証トークンを発行し、`.npmrc` に `@spartacus` スコープのレジストリとして登録する
2. **Angular のバージョン適合表を必ず確認する**(storefront の各リリースが対応する Angular メジャーは固定されている。手元の CLI と合わないときは `npx @angular/cli@<version> new` でプロジェクト側を合わせる)
3. `npx ng add @spartacus/schematics` でセットアップ(バックエンドの base URL、base site などを聞かれる)
4. デモ用バックエンドがない場合、SAP の公開デモ環境の可否は案件・時期によるため、**実案件の Commerce Cloud 環境に接続するのが確実**

配属後に最初に読むことになるコードの当たりの付け方:

- 画面に出ている部品がどの Angular コンポーネントか分からない → DevTools の Elements でセレクタ(`cx-` プレフィックス)を見る
- その部品を差し替えたい → `cmsComponents` 設定を探す(= Day 3〜4 でやったこと)
- データの流れが追えない → だいたい NgRx(Store)にいる。Store とは巨大な `BehaviorSubject`(Week 3 Day 4)

---

## 週末課題(答えは教材にない)

CMS JSON に **`ProductGridComponent`**(typeCode)を追加し、`productIds` を受け取って Week 1 の `PokemonCard` をグリッド表示する CMS コンポーネントを作って登録する。条件: 既存ファイルの修正は `CMS_COMPONENT_MAP` への1行追加と CMS JSON のみ。

## チェックポイント(= 配属前の最終確認)

1. storefront で「ページに何が表示されるか」を決めているのは、ルート定義か、CMS データか。
2. 標準コンポーネントをカスタマイズするとき、ライブラリのソースを修正するか。しないなら何をするか。
3. `typeCode` に対応する部品が登録されていないとき、画面はどうなるか(自分の実装で確認したか)。
4. Week 1〜4 の概念のうち、storefront の3つの機構(CMS 駆動・マッピング・差し替え)に対応するものをそれぞれ言えるか。
