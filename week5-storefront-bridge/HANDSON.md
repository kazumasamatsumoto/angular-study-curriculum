# Week 5 作業手順書 — Storefront への橋

## この手順書の使い方

- **上から順に、書いてあるとおりに手を動かす。** 各 Step は「やること」と「✅ 確認」のセット。確認が通らないまま次へ進まない。
- 「なぜそう書くのか」は同じフォルダの [README.md](./README.md)(教材ガイド)にある。手が止まったら読みに戻る。
- 詰まったら末尾の「[うまくいかないとき](#うまくいかないとき)」を見る。
- コードは自分の手で打つのが推奨(全週共通ルール。ルートの [HANDSON.md](../HANDSON.md) 参照)。
- 完成形のリファレンス実装は [solution/mini-storefront/](./solution/mini-storefront/) にある。**自力で作ってから**見ること。完成形デモ: https://zukan-week5-mini-storefront.vercel.app

**前提: Week 4 完了(NgModule 様式に慣れていること)。** 今週作る `mini-storefront` は Week 4 の `zukan-ngmodule` と同じ「現場様式」(NgModule + zone.js)で作る。`declarations` / `imports` / `providers` の意味があやふやなら Week 4 に戻ってから始める。

今週のゴールは1つ: **「ページに何を表示するか」をコードではなく CMS データ(JSON)が決める仕組み**を、自分の手で作って動かすこと。これが SAP composable storefront の心臓部の模倣になる。

---

## Day 1 — composable storefront とは何か(座学、ただし短く)

### Step 5-1: 教材ガイドの Day 1 を読む

[README.md](./README.md) の「Day 1」を読む。所要 15〜30 分。読みながら次の3点だけメモする:

1. composable storefront は何のフロントエンドで、バックエンドと何という API で通信するか(→ OCC)
2. コードベースの様式は何か(→ NgModule + RxJS + NgRx = Week 4 の現場様式)
3. 「storefront を特徴づける3つの発明」と、それぞれに対応する既習概念

✅ 確認: 次の質問に自分の言葉で答えられる。「普通の Angular アプリではルート定義がページを決める。では storefront では何がページを決めるか?」(答え: CMS が返すデータ)

### Step 5-2: 完成形デモを DevTools で観察する

今週これから作るものの完成形を先に見る。ブラウザで https://zukan-week5-mini-storefront.vercel.app を開き、DevTools(F12)の **Network タブ**を開いてリロードする。

1. リクエスト一覧から `homepage.json` を探してクリックし、Response を見る。`slots` の中に `typeCode` の並びがあることを確認する
2. アドレスバーに直接 https://zukan-week5-mini-storefront.vercel.app/cms/homepage.json を打ち、同じ JSON が生で見えることを確認する
3. Network タブを開いたまま画面上部の「カート(遅延読み込み)」をクリックし、**遷移した瞬間に新しい JS ファイル(chunk)がダウンロードされる**のを見る

✅ 確認: 「画面の構成(バナー→カルーセル→段落→グリッド)の並びが、`/cms/homepage.json` の `components` の並びと一致している」ことを自分の目で突き合わせた。これを今週、ゼロから作る。

---

## Day 2 — mini-storefront: CMS レスポンスを設計する

### Step 5-3: プロジェクトをスキャフォールドする(4回目の `ng new`)

`week5-storefront-bridge` フォルダで実行する:

```bash
cd week5-storefront-bridge
npx @angular/cli@21 new mini-storefront --no-standalone --zoneless=false --style=tailwind --ssr=false --ai-config=none
```

- `--no-standalone`: 現場様式(NgModule)で生成する(Week 4 Day 4 と同じ)
- `--zoneless=false`: zone.js を使う(storefront と同じ)
- 質問が出たら Enter(既定値)でよい

完了したらプロジェクトに入って起動する:

```bash
cd mini-storefront
npx ng serve
```

✅ 確認: http://localhost:4200 に Angular の初期ページ(Hello, mini-storefront)が表示される。`src/app/` に `app-module.ts` と `app-routing-module.ts` がある(standalone 構成にはないファイル。これが現場様式の証拠)。

> 以降、`npx ng serve` は起動しっぱなしにして、別のターミナルで作業する。

### Step 5-4: 生成された設定を確認する

3つのファイルを開いて中身を確認する(**書き換えない**。生成済みのはず):

`tsconfig.json` — `compilerOptions` に次の行があること。**なければ追記する**(Day 3 で TypeScript から JSON を import するのに必要):

```json
    "resolveJsonModule": true,
```

`src/styles.css` — Tailwind が読み込まれていること:

```css
/* You can add global styles to this file, and also import other style files */

@import 'tailwindcss';
```

`angular.json` — `architect > build > options > assets` が次の形であること。**`public` フォルダの中身がそのままビルド成果物にコピーされる**、という設定である(この後 CMS JSON をここに置く):

```json
            "assets": [
              {
                "glob": "**/*",
                "input": "public"
              }
            ],
```

✅ 確認: 3ファイルとも上記の内容が確認できた。

> 注: 教材ガイド(README)には CMS JSON を `src/assets/cms/` に置くと書いてあるが、Angular v21 の生成プロジェクトでは静的ファイル置き場は **`public/`** が標準である(上の assets 設定のとおり)。この手順書では solution と同じ `public/cms/` に置く。

### Step 5-5: CMS のふりをする JSON を置く

`public/cms/` フォルダを作り、`public/cms/homepage.json` を新規作成して次を**全文**書く(本物の OCC CMS レスポンスの構造を単純化したもの):

```json
{
  "pageId": "homepage",
  "slots": [
    {
      "position": "TopBanner",
      "components": [
        {
          "typeCode": "BannerComponent",
          "data": { "text": "ポケモン図鑑ストア", "subText": "第1世代151匹そろってます" }
        }
      ]
    },
    {
      "position": "BodyContent",
      "components": [
        {
          "typeCode": "ProductCarouselComponent",
          "data": { "title": "おすすめ", "productIds": [1, 4, 7, 25, 133, 143] }
        },
        {
          "typeCode": "ParagraphComponent",
          "data": { "text": "この並び順やコンポーネント構成は cms/homepage.json が決めています。JSON を書き換えて保存すると、コードを1行も触らずに画面の構成が変わります。" }
        },
        {
          "typeCode": "ProductGridComponent",
          "data": { "title": "でんせつのポケモン", "productIds": [144, 145, 146, 150, 151] }
        },
        {
          "typeCode": "UnknownFutureComponent",
          "data": { "note": "対応表に登録がない typeCode は黙って無視される(本物の storefront と同じ挙動)" }
        }
      ]
    }
  ]
}
```

読んで構造を掴む: **ページ = スロット(場所)の集まり、スロット = コンポーネント(部品)の並び。** 各部品は `typeCode`(どの部品か、を指す文字列)と `data`(その部品への入力)を持つ。`ProductGridComponent` と `UnknownFutureComponent` はまだ作らない部品だが、JSON には先に入れておく(後で「未登録の typeCode は無視される」ことを観察するため)。

✅ 確認: ブラウザで http://localhost:4200/cms/homepage.json を開くと、この JSON がそのまま表示される(`public/` の中身が dev サーバーからそのまま配信されている)。

### Step 5-6: 商品データ(ポケモン名 JSON)をコピーする

図鑑データがそのまま**商品カタログ**になる。リポジトリ同梱の JSON を `src/assets/` にコピーする(`mini-storefront` フォルダで実行):

```bash
mkdir src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

Windows PowerShell の場合:

```powershell
mkdir src\assets
Copy-Item ..\..\assets\pokemon-gen1-ja.json src\assets\
```

✅ 確認: `src/assets/pokemon-gen1-ja.json` が存在し、開くと `{ "id": 1, "en": "bulbasaur", "ja": "フシギダネ" }` のような要素が 151 匹分並んでいる。

> `public/` と `src/assets/` の違いに注意。`public/cms/homepage.json` は**実行時に HTTP で取りに行く**静的ファイル(だから書き換えれば再ビルドなしで画面が変わる)。`src/assets/pokemon-gen1-ja.json` は Day 3 で **TypeScript から import してバンドルに埋め込む**データ。役割が違う。

### Step 5-7: CMS レスポンスの型を書く

`src/app/cms.ts` を新規作成し、次を書く(このファイルには Day 3 で対応表の InjectionToken を追記する。今日は型だけ):

```ts
// ─── CMS レスポンスの型(本物の OCC CMS レスポンスの構造を単純化したもの)───

export interface CmsComponentData {
  typeCode: string;             // 「どの部品を出すか」を文字列で指す
  data: Record<string, unknown>; // その部品への入力
}

export interface CmsSlotData {
  position: string;
  components: CmsComponentData[];
}

export interface CmsPageData {
  pageId: string;
  slots: CmsSlotData[];
}
```

Step 5-5 の JSON と1行ずつ突き合わせる。JSON の形と型が 1:1 に対応していることを確認する。

✅ 確認: `npx ng serve` のターミナルにコンパイルエラーが出ていない。

### Step 5-8: CmsService を書く(HttpClient + shareReplay = Week 2 の復習)

`src/app/cms-service.ts` を新規作成:

```ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { CmsPageData } from './cms';

/**
 * CMS のふりをするサービス。
 * 本物はバックエンド(SAP Commerce)の OCC CMS API を叩くが、
 * ここでは静的 JSON(public/cms/*.json)を返す。差し替えても呼ぶ側は変わらない。
 */
@Injectable({
  providedIn: 'root',
})
export class CmsService {
  private http = inject(HttpClient);
  private cache = new Map<string, Observable<CmsPageData>>();

  getPage(pageId: string): Observable<CmsPageData> {
    let cached = this.cache.get(pageId);
    if (!cached) {
      cached = this.http.get<CmsPageData>(`cms/${pageId}.json`).pipe(
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.cache.set(pageId, cached);
    }
    return cached;
  }
}
```

ポイント: `shareReplay` で同じページを何度要求しても HTTP は1回で済む(Week 2 Day 4 でやったこと)。URL が `cms/${pageId}.json` = `public/cms/homepage.json` を指す。

✅ 確認: コンパイルエラーが出ていない。

### Step 5-9: HttpClient を有効にする

`src/app/app-module.ts` を開き、`provideHttpClient` を追加する。ファイル全体を次の状態にする:

```ts
import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';

@NgModule({
  declarations: [
    App,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),
  ],
  bootstrap: [App],
})
export class AppModule { }
```

✅ 確認: コンパイルエラーが出ていない。Day 2 はここまで。画面はまだ初期ページのままでよい(JSON・型・サービスという「データの入口」が揃った状態)。

---

## Day 3 — コンポーネントマッピング: 文字列 → 部品を DI で解決する

**核心の日。** CMS が返す `typeCode`(ただの文字列)を Angular コンポーネントに変換する対応表を DI で作り、画面を「データ駆動」で組み立てる。

> Day 3 の途中はコンパイルエラーや空画面のままで構わない。Step 5-19 まで進めてから✅確認する。

### Step 5-10: 対応表の InjectionToken を追記する

`src/app/cms.ts` を開き、**ファイル全体を次に置き換える**(型の下に import と token が増えた形。これが solution と同一の最終形):

```ts
import { InjectionToken, Type } from '@angular/core';

// ─── CMS レスポンスの型(本物の OCC CMS レスポンスの構造を単純化したもの)───

export interface CmsComponentData {
  typeCode: string;             // 「どの部品を出すか」を文字列で指す
  data: Record<string, unknown>; // その部品への入力
}

export interface CmsSlotData {
  position: string;
  components: CmsComponentData[];
}

export interface CmsPageData {
  pageId: string;
  slots: CmsSlotData[];
}

/**
 * typeCode(文字列)→ Angular コンポーネントの対応表。
 * 本物の storefront ではこれが CmsConfig の cmsComponents 設定であり、
 * ConfigModule.withConfig({ cmsComponents: {...} }) で登録・上書きする。
 * 名前が違うだけで構造はこれと同じ。
 */
export const CMS_COMPONENT_MAP = new InjectionToken<Record<string, Type<unknown>>>('CMS_COMPONENT_MAP');
```

### Step 5-11: Banner コンポーネントを作る

```bash
npx ng generate component cms-components/banner --skip-tests
```

> 生成されるファイル名は `banner.ts` / `banner.html` / `banner.css`(v21 の命名。`.component.ts` という接尾辞は付かない)。また CLI が `app-module.ts` の `declarations` に `Banner` を自動追加する。以降のコンポーネント生成もすべて同様。

`src/app/cms-components/banner/banner.ts` を次の内容にする:

```ts
import { Component, input } from '@angular/core';

interface BannerData {
  text?: string;
  subText?: string;
}

@Component({
  selector: 'app-banner',
  standalone: false,
  templateUrl: './banner.html',
  styleUrl: './banner.css',
})
export class Banner {
  // CMS コンポーネントの契約: CMS の data をそのまま受け取る
  data = input<BannerData>({});
}
```

`src/app/cms-components/banner/banner.html`:

```html
<div class="rounded-2xl bg-gradient-to-r from-red-500 to-amber-400 p-10 text-white">
  <h1 class="text-3xl font-bold">{{ data().text }}</h1>
  @if (data().subText) {
    <p class="mt-2 text-lg opacity-90">{{ data().subText }}</p>
  }
</div>
```

`banner.css` は空のまま触らない(以降のコンポーネントの `.css` もすべて同様)。

ポイント: **CMS コンポーネントの契約は「`data` という input を1個持つ」だけ。** CMS JSON の `data` がそのまま流れ込む。

### Step 5-12: Paragraph コンポーネントを作る(これが Day 4 の「標準品」になる)

```bash
npx ng generate component cms-components/paragraph --skip-tests
```

`src/app/cms-components/paragraph/paragraph.ts`:

```ts
import { Component, input } from '@angular/core';

interface ParagraphData {
  text?: string;
}

/** 「標準コンポーネント」のつもり。Day 4 の演習でこれを一切修正せずに差し替える */
@Component({
  selector: 'app-paragraph',
  standalone: false,
  templateUrl: './paragraph.html',
  styleUrl: './paragraph.css',
})
export class Paragraph {
  data = input<ParagraphData>({});
}
```

`src/app/cms-components/paragraph/paragraph.html`:

```html
<p class="text-gray-600">{{ data().text }}</p>
```

### Step 5-13: 商品カタログ関数を書く

`src/app/products.ts` を新規作成:

```ts
import pokemonNames from '../assets/pokemon-gen1-ja.json';

// 図鑑がそのまま「商品カタログ」になる。価格は ID から適当に導出する

export interface Product {
  id: number;
  name: string;
  imageUrl: string;
  price: number;
}

export function getProduct(id: number): Product {
  return {
    id,
    name: pokemonNames.find(n => n.id === id)?.ja ?? `No.${id}`,
    imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    price: id * 100,
  };
}
```

1行目の JSON import が通るのは Step 5-4 の `resolveJsonModule` のおかげ。エラーになる場合は「[うまくいかないとき](#うまくいかないとき)」参照。

### Step 5-14: 「標準サービス」PriceFormatService を書く

`src/app/price-format.ts` を新規作成(Day 4 でこのファイルにカスタマイズ版を追記する。今日は標準版だけ):

```ts
import { Injectable } from '@angular/core';

/**
 * 「標準サービス」のつもりのクラス。
 * storefront 開発の日常は、こういう標準サービスを DI の provider 差し替えで
 * カスタマイズすること(ライブラリのソースはフォークしない)。
 */
@Injectable({
  providedIn: 'root',
})
export class PriceFormatService {
  format(price: number): string {
    return `${price} 円`;
  }
}
```

### Step 5-15: ProductTile コンポーネントを作る

```bash
npx ng generate component product-tile --skip-tests
```

`src/app/product-tile/product-tile.ts`:

```ts
import { Component, computed, inject, input } from '@angular/core';
import { Product, getProduct } from '../products';
import { PriceFormatService } from '../price-format';

@Component({
  selector: 'app-product-tile',
  standalone: false,
  templateUrl: './product-tile.html',
  styleUrl: './product-tile.css',
})
export class ProductTile {
  productId = input.required<number>();

  // 価格の書式はサービス任せ。JPY 版に差し替わっていることをこの部品は知らない
  private priceFormat = inject(PriceFormatService);

  product = computed<Product>(() => getProduct(this.productId()));
  price = computed(() => this.priceFormat.format(this.product().price));
}
```

`src/app/product-tile/product-tile.html`:

```html
<div class="w-36 shrink-0 rounded-xl border border-gray-200 bg-white p-3 text-center shadow-sm">
  <img [src]="product().imageUrl" [alt]="product().name" class="mx-auto h-20 w-20 object-contain" loading="lazy" />
  <p class="mt-1 truncate text-sm font-bold">{{ product().name }}</p>
  <p class="text-sm text-gray-500">{{ price() }}</p>
</div>
```

### Step 5-16: ProductCarousel コンポーネントを作る

```bash
npx ng generate component cms-components/product-carousel --skip-tests
```

`src/app/cms-components/product-carousel/product-carousel.ts`:

```ts
import { Component, computed, input } from '@angular/core';

interface ProductCarouselData {
  title?: string;
  productIds?: number[];
}

@Component({
  selector: 'app-product-carousel',
  standalone: false,
  templateUrl: './product-carousel.html',
  styleUrl: './product-carousel.css',
})
export class ProductCarousel {
  data = input<ProductCarouselData>({});

  productIds = computed(() => this.data().productIds ?? []);
}
```

`src/app/cms-components/product-carousel/product-carousel.html`:

```html
<div>
  @if (data().title) {
    <h2 class="mb-3 text-lg font-bold">{{ data().title }}</h2>
  }
  <div class="flex gap-3 overflow-x-auto pb-2">
    @for (id of productIds(); track id) {
      <app-product-tile [productId]="id" />
    }
  </div>
</div>
```

### Step 5-17: CmsSlot コンポーネントを作る(今週いちばん大事なファイル)

```bash
npx ng generate component cms-slot --skip-tests
```

`src/app/cms-slot/cms-slot.ts`:

```ts
import { Component, Type, inject, input } from '@angular/core';
import { CMS_COMPONENT_MAP, CmsSlotData } from '../cms';

/**
 * スロット描画の核心。
 * CMS が返した typeCode(文字列)を、DI された対応表で Angular コンポーネントに解決し、
 * NgComponentOutlet で動的に生成する。
 */
@Component({
  selector: 'app-cms-slot',
  standalone: false,
  templateUrl: './cms-slot.html',
  styleUrl: './cms-slot.css',
})
export class CmsSlot {
  slot = input.required<CmsSlotData>();

  private map = inject(CMS_COMPONENT_MAP);

  resolve(typeCode: string): Type<unknown> | null {
    return this.map[typeCode] ?? null; // 未知の typeCode は黙って無視(本物と同じ挙動)
  }
}
```

`src/app/cms-slot/cms-slot.html`:

```html
<section [attr.data-slot-position]="slot().position" class="space-y-6">
  @for (c of slot().components; track $index) {
    <ng-container *ngComponentOutlet="resolve(c.typeCode); inputs: { data: c.data }" />
  }
</section>
```

読み解く(ここが今週の心臓部):

- `inject(CMS_COMPONENT_MAP)` — 対応表は**ハードコードせず DI で受け取る**。だから後から(AppModule 側で)差し替えられる
- `resolve('BannerComponent')` → `Banner` クラスが返る。文字列がコンポーネントに変わる瞬間
- `*ngComponentOutlet` — `<app-banner>` のようにタグを**書かずに**、渡されたコンポーネント型をその場に生成するディレクティブ。`inputs:` で CMS の `data` を流し込む
- `resolve` が `null` を返すと `*ngComponentOutlet` は何も描画しない = 未知の typeCode は黙って無視

### Step 5-18: HomePage コンポーネントを作る

```bash
npx ng generate component pages/home-page --skip-tests
```

`src/app/pages/home-page/home-page.ts`:

```ts
import { Component, inject } from '@angular/core';
import { catchError, of } from 'rxjs';
import { CmsService } from '../../cms-service';

/**
 * ページコンポーネントは「CMS にページ構成を聞いて、スロットを並べる」だけ。
 * 何がどこに表示されるかは、コードではなく CMS データ(cms/homepage.json)が決める。
 */
@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private cms = inject(CmsService);

  page$ = this.cms.getPage('homepage').pipe(catchError(() => of(null)));
}
```

`src/app/pages/home-page/home-page.html`:

```html
@if (page$ | async; as page) {
  <div class="space-y-8">
    @for (slot of page.slots; track slot.position) {
      <app-cms-slot [slot]="slot" />
    }
  </div>
} @else {
  <p class="text-gray-500">ページ構成を読み込み中…</p>
}
```

ページコンポーネントが**約10行**しかないことに注目する。バナーもカルーセルも一切書いていない。全部 CMS データ任せ。

### Step 5-19: ルートとヘッダーと対応表を配線する

3ファイルを編集する。まず `src/app/app-routing-module.ts` を次の内容にする:

```ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';

const routes: Routes = [
  { path: '', component: HomePage },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
```

次に `src/app/app.html` を**全文**次に置き換える:

```html
<header class="border-b border-gray-200 bg-white">
  <nav class="mx-auto flex max-w-4xl items-center gap-6 p-4">
    <a routerLink="/" class="text-xl font-bold">ポケモン図鑑ストア</a>
    <a routerLink="/cart" class="text-sm text-blue-500 hover:underline">カート(遅延読み込み)</a>
    <span class="ml-auto text-xs text-gray-400">Week 5: mini-storefront</span>
  </nav>
</header>

<main class="mx-auto max-w-4xl p-6">
  <router-outlet />
</main>
```

(`app.css` は空のまま。「カート」リンクの先は Day 5 で作る。今クリックすると Console にルートなしのエラーが出るが、それで正しい)

最後に `src/app/app-module.ts` を**全文**次に置き換える(CLI が自動追加した declarations を整理し、**対応表を providers で提供する**):

```ts
import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { CmsSlot } from './cms-slot/cms-slot';
import { Banner } from './cms-components/banner/banner';
import { Paragraph } from './cms-components/paragraph/paragraph';
import { ProductCarousel } from './cms-components/product-carousel/product-carousel';
import { ProductTile } from './product-tile/product-tile';
import { HomePage } from './pages/home-page/home-page';
import { CMS_COMPONENT_MAP } from './cms';

@NgModule({
  declarations: [
    App,
    CmsSlot,
    Banner,
    Paragraph,
    ProductCarousel,
    ProductTile,
    HomePage,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),

    // ─── コンポーネントマッピング(本物では CmsConfig の cmsComponents に相当)───
    {
      provide: CMS_COMPONENT_MAP,
      useValue: {
        BannerComponent: Banner,
        ProductCarouselComponent: ProductCarousel,
        ParagraphComponent: Paragraph,
      },
    },
  ],
  bootstrap: [App],
})
export class AppModule { }
```

✅ 確認: http://localhost:4200 に次が表示される:

- ヘッダー「ポケモン図鑑ストア / カート(遅延読み込み)」
- 赤〜琥珀のグラデーションバナー「ポケモン図鑑ストア」
- 「おすすめ」カルーセル(フシギダネ・ヒトカゲ・ゼニガメ・ピカチュウ・イーブイ・カビゴンの6匹。横スクロール可)
- 灰色の段落(homepage.json の説明文)
- **`ProductGridComponent` と `UnknownFutureComponent` は何も表示されず、エラーも出ない**(対応表に未登録 → 黙って無視。本物と同じ挙動)

Network タブで `homepage.json` が **1回だけ**取得されていることも見る(`shareReplay` の効果)。

### Step 5-20: 「CMS 駆動」を体感する — コードを触らず画面を変える

`public/cms/homepage.json` を編集して遊ぶ。**コードは1行も触らない**:

1. `BodyContent` の `components` 配列の中で、`ParagraphComponent` のブロックを `ProductCarouselComponent` のブロックより**上**に移動して保存 → ブラウザをリロード
2. `おすすめ` の `productIds` に好きな番号(1〜151)を足して保存 → リロード
3. 遊び終わったら Step 5-5 の内容に戻しておく

✅ 確認: コードを1行も触らずに、画面の並び順・商品が変わった。**ページの主導権がコードではなくデータにある** — これが「CMS 駆動レンダリング」であり、storefront の本質。Day 3 はここまで。

---

## Day 4 — カスタマイズ演習: 標準部品を「差し替える」

storefront 開発の日常業務は「標準コンポーネント・標準サービスを、**ライブラリのソースを修正せずに**要件に合わせて差し替える」こと。それを模倣する。

### Step 5-21: FancyParagraph を新規作成する(Paragraph は一切触らない)

```bash
npx ng generate component cms-components/fancy-paragraph --skip-tests
```

`src/app/cms-components/fancy-paragraph/fancy-paragraph.ts`:

```ts
import { Component, input } from '@angular/core';

interface ParagraphData {
  text?: string;
}

/**
 * カスタマイズ版 Paragraph(Day 4 の演習)。
 * Paragraph 本体には一切手を触れず、AppModule の CMS_COMPONENT_MAP の
 * 'ParagraphComponent' の右辺をこれに差し替えるだけで画面が変わる。
 * data の契約(ParagraphData)は標準版と同じに保つこと。
 */
@Component({
  selector: 'app-fancy-paragraph',
  standalone: false,
  templateUrl: './fancy-paragraph.html',
  styleUrl: './fancy-paragraph.css',
})
export class FancyParagraph {
  data = input<ParagraphData>({});
}
```

`src/app/cms-components/fancy-paragraph/fancy-paragraph.html`:

```html
<p class="rounded-xl border-l-4 border-amber-400 bg-amber-50 p-4 italic text-amber-900">
  ✨ {{ data().text }}
</p>
```

### Step 5-22: 対応表の1行だけを差し替える

`src/app/app-module.ts` を編集する。import に `FancyParagraph` を足し(CLI が declarations には自動追加済みのはず。なければ手で足す)、`CMS_COMPONENT_MAP` の該当行を差し替える:

```ts
import { FancyParagraph } from './cms-components/fancy-paragraph/fancy-paragraph';
```

```ts
      useValue: {
        BannerComponent: Banner,
        ProductCarouselComponent: ProductCarousel,
        // Day 4 の演習: 標準の Paragraph を一切修正せずに Fancy 版へ差し替え。
        // 標準に戻すには右辺を Paragraph にするだけ
        ParagraphComponent: FancyParagraph,
      },
```

✅ 確認: 灰色だった段落が、**✨付き・琥珀色の枠付き・斜体**に変わった。`git diff` (または見直し)で `paragraph/` 配下のファイルに**一切変更がない**ことを確認する。CMS JSON も無変更。変えたのは対応表の右辺1つだけ。試しに右辺を `Paragraph` に戻す → 灰色に戻る → もう一度 `FancyParagraph` にする。

### Step 5-23: サービス層でも同じことをやる — JpyPriceFormatService

`src/app/price-format.ts` に追記し、**ファイル全体を次の最終形にする**:

```ts
import { Injectable } from '@angular/core';

/**
 * 「標準サービス」のつもりのクラス。
 * storefront 開発の日常は、こういう標準サービスを DI の provider 差し替えで
 * カスタマイズすること(ライブラリのソースはフォークしない)。
 */
@Injectable({
  providedIn: 'root',
})
export class PriceFormatService {
  format(price: number): string {
    return `${price} 円`;
  }
}

/**
 * カスタマイズ版。AppModule の
 *   { provide: PriceFormatService, useClass: JpyPriceFormatService }
 * で標準版と差し替えている。呼ぶ側(ProductTile)は差し替えを知らない。
 */
@Injectable()
export class JpyPriceFormatService extends PriceFormatService {
  private formatter = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });

  override format(price: number): string {
    return this.formatter.format(price);
  }
}
```

### Step 5-24: provider を差し替える

`src/app/app-module.ts` の import に追加:

```ts
import { JpyPriceFormatService, PriceFormatService } from './price-format';
```

`providers` 配列の末尾(`CMS_COMPONENT_MAP` の provider の後)に追加:

```ts
    // ─── サービスの差し替え(storefront カスタマイズの基本動作)───
    { provide: PriceFormatService, useClass: JpyPriceFormatService },
```

✅ 確認: 商品タイルの価格表示が「`2500 円`」形式から「**`¥2,500`**」形式(通貨記号+3桁区切り)に変わった(ピカチュウで確認しやすい)。`ProductTile` のコードは無修正 — `inject(PriceFormatService)` と書いたまま、実体だけが JPY 版に入れ替わった。**これが DI を Week 2 で厚くやった理由。storefront のカスタマイズとは、ほぼすべて「provider の差し替え」である。**

### Step 5-25(答え合わせ用 — まず自力でやるなら飛ばす): ProductGrid

> **注意: この Step は週末課題の解答そのものである。** 自力で挑戦する人はこの Step を飛ばして Day 5 へ進み、週末課題を終えてから答え合わせに戻ること。

```bash
npx ng generate component cms-components/product-grid --skip-tests
```

`src/app/cms-components/product-grid/product-grid.ts`:

```ts
import { Component, computed, input } from '@angular/core';

interface ProductGridData {
  title?: string;
  productIds?: number[];
}

/**
 * 週末課題の解答例。
 * 追加時に触ったのは (1) このコンポーネントの新規作成
 * (2) AppModule の declarations と CMS_COMPONENT_MAP への登録
 * (3) CMS JSON への追記 — の3点だけ。既存コンポーネントは無修正。
 */
@Component({
  selector: 'app-product-grid',
  standalone: false,
  templateUrl: './product-grid.html',
  styleUrl: './product-grid.css',
})
export class ProductGrid {
  data = input<ProductGridData>({});

  productIds = computed(() => this.data().productIds ?? []);
}
```

`src/app/cms-components/product-grid/product-grid.html`:

```html
<div>
  @if (data().title) {
    <h2 class="mb-3 text-lg font-bold">{{ data().title }}</h2>
  }
  <div class="flex flex-wrap gap-3">
    @for (id of productIds(); track id) {
      <app-product-tile [productId]="id" />
    }
  </div>
</div>
```

`src/app/app-module.ts` を**全文**次に置き換える(これが solution と同一の最終形):

```ts
import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { CmsSlot } from './cms-slot/cms-slot';
import { Banner } from './cms-components/banner/banner';
import { Paragraph } from './cms-components/paragraph/paragraph';
import { FancyParagraph } from './cms-components/fancy-paragraph/fancy-paragraph';
import { ProductCarousel } from './cms-components/product-carousel/product-carousel';
import { ProductGrid } from './cms-components/product-grid/product-grid';
import { ProductTile } from './product-tile/product-tile';
import { HomePage } from './pages/home-page/home-page';
import { CMS_COMPONENT_MAP } from './cms';
import { JpyPriceFormatService, PriceFormatService } from './price-format';

@NgModule({
  declarations: [
    App,
    CmsSlot,
    Banner,
    Paragraph,
    FancyParagraph,
    ProductCarousel,
    ProductGrid,
    ProductTile,
    HomePage,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(),

    // ─── コンポーネントマッピング(本物では CmsConfig の cmsComponents に相当)───
    {
      provide: CMS_COMPONENT_MAP,
      useValue: {
        BannerComponent: Banner,
        ProductCarouselComponent: ProductCarousel,
        // Day 4 の演習: 標準の Paragraph を一切修正せずに Fancy 版へ差し替え。
        // 標準に戻すには右辺を Paragraph にするだけ
        ParagraphComponent: FancyParagraph,
        // 週末課題: 追加登録はこの1行(+ declarations)だけ
        ProductGridComponent: ProductGrid,
      },
    },

    // ─── サービスの差し替え(storefront カスタマイズの基本動作)───
    { provide: PriceFormatService, useClass: JpyPriceFormatService },
  ],
  bootstrap: [App],
})
export class AppModule { }
```

✅ 確認: Day 3 から JSON に入っていた `ProductGridComponent` が初めて描画され、「でんせつのポケモン」のグリッド(フリーザー・サンダー・ファイヤー・ミュウツー・ミュウ)が段落の下に現れる。CMS JSON は Day 3 のまま**無変更**で表示が増えた — 部品を登録した瞬間、データが生きるようになった。

---

## Day 5 — feature module の遅延読み込みと、本物への接続

storefront は機能(cart / checkout / user / product …)ごとに **NgModule 単位で遅延読み込み**される。初期表示に不要なコードは、使う瞬間までダウンロードすらされない。カート機能で模倣する。

### Step 5-26: カート機能を feature module としてスキャフォールドする

```bash
npx ng generate module features/cart --route cart --module app-module
```

> 教材ガイド(README)には `--module app.module` とあるが、v21 の生成ファイル名は `app-module.ts` なので **`--module app-module`** と指定する。`Specified module ... does not exist` と出たらこの指定を確認する。

この1コマンドで次が起きる:

- `src/app/features/cart/` に `cart-module.ts` / `cart-routing-module.ts` / `cart` コンポーネント一式が生成される
- ルート定義に **`loadChildren`(遅延読み込み)のルート**が自動追加される

生成された `cart.spec.ts` があれば削除してよい(solution には含まれていない)。

### Step 5-27: 生成物を確認し、最終形に揃える

4ファイルを開き、次の内容と一致させる(自動生成の整形差があれば掲載どおりに揃える)。

`src/app/app-routing-module.ts` — **全文**(CLI が追加したルートにコメントを添えた最終形):

```ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomePage } from './pages/home-page/home-page';

const routes: Routes = [
  { path: '', component: HomePage },
  // feature module の遅延読み込み(storefront は cart / checkout / user / product … が全部この形)
  {
    path: 'cart',
    loadChildren: () => import('./features/cart/cart-module').then(m => m.CartModule),
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
```

`loadChildren` を読む: 普通の `import` 文(ファイル先頭)ではなく、**関数の中の動的 `import()`** になっている。だからバンドラはここを別ファイル(chunk)に切り出し、この関数が呼ばれる(= /cart に遷移する)まで読み込まない。

`src/app/features/cart/cart-module.ts`:

```ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CartRoutingModule } from './cart-routing-module';
import { Cart } from './cart';

@NgModule({
  declarations: [Cart],
  imports: [CommonModule, CartRoutingModule],
})
export class CartModule {}
```

`src/app/features/cart/cart-routing-module.ts`:

```ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Cart } from './cart';

const routes: Routes = [{ path: '', component: Cart }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CartRoutingModule {}
```

(`forRoot` ではなく **`forChild`** であることに注目。ルーターの本体はアプリに1つで、feature module は子ルートを差し込むだけ)

`src/app/features/cart/cart.ts`:

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {}
```

`src/app/features/cart/cart.html` — 生成された「cart works!」を次に置き換える:

```html
<h1 class="text-2xl font-bold">カート</h1>
<p class="mt-4 text-gray-500">カートは空です。</p>
<p class="mt-2 text-sm text-gray-400">
  このページのコードは初期表示ではダウンロードされていない。
  DevTools の Network タブを開いたままトップページから遷移して、chunk が今来たことを確認すること。
</p>
```

✅ 確認: ヘッダーの「カート(遅延読み込み)」をクリックすると `/cart` に遷移し、カートページが表示される。

### Step 5-28: 遅延読み込みを Network タブで目撃する

1. DevTools の **Network タブ**を開き、フィルタを **JS** にする
2. トップページ(http://localhost:4200)を**リロード**する。読み込まれた JS 一覧を眺める — カート関連の chunk は**ない**
3. Network タブを開いたまま「カート(遅延読み込み)」をクリックする

✅ 確認: **クリックした瞬間**に新しい JS chunk が1つダウンロードされる(dev サーバーでは `src_app_features_cart_cart-module_ts.js` のような名前)。戻ってもう一度カートへ行くと、2回目は**ダウンロードされない**(取得済みのため)。storefront が巨大な機能群を抱えながら初期表示をそこそこの速度に保てているのは、この仕組みが cart / checkout / user / product すべてに効いているからである。

### Step 5-29: ビルドして chunk の分割を確認する(Week 4 Day 2 の復習)

```bash
npx ng build
```

✅ 確認: 出力の末尾に **「Lazy chunk files」** という区分が現れ、`cart-module` 由来の chunk が initial とは別ファイルとして listed される。`dist/mini-storefront/browser/` を `ls` すると、メインの JS とは別に chunk ファイルと `cms/homepage.json`(Step 5-4 の assets 設定でコピーされたもの)があることも確認する。

これで mini-storefront は完成。**CMS 駆動レンダリング・コンポーネントマッピング・provider 差し替え・feature module の遅延読み込み** — storefront を特徴づける機構をすべて自分の手で作った。

---

## 週末課題(答えは教材にない)

CMS JSON に **`ProductGridComponent`**(typeCode)を追加し、`productIds` を受け取って商品タイルをグリッド表示する CMS コンポーネントを作って登録する。条件: **既存ファイルの修正は `CMS_COMPONENT_MAP` への1行追加(+ declarations)と CMS JSON のみ。**

- この手順書どおりに進めた場合、`homepage.json` にはすでに `ProductGridComponent` のエントリが入っている(Day 3 から「無視され続けて」きたアレ)。つまりやることは**部品を作って登録するだけ**
- ヒントは Day 3 の ProductCarousel(構造がほぼ同じ)と Day 4 の「追加登録の作法」
- 自力でやり切ってから、Step 5-25(答え合わせ用)と `solution/mini-storefront/` で答え合わせする

## チェックポイント(= 配属前の最終確認)

教材ガイドより再掲。全部に即答できたら Week 5 修了:

1. storefront で「ページに何が表示されるか」を決めているのは、ルート定義か、CMS データか。
2. 標準コンポーネントをカスタマイズするとき、ライブラリのソースを修正するか。しないなら何をするか。
3. `typeCode` に対応する部品が登録されていないとき、画面はどうなるか(自分の実装で確認したか)。
4. Week 1〜4 の概念のうち、storefront の3つの機構(CMS 駆動・マッピング・差し替え)に対応するものをそれぞれ言えるか。

---

## 付録 — 本物の composable storefront に接続するには(S-user / RBSC)

今週の演習はすべて **S-user なし**で完結する設計だが、実案件では本物のライブラリを使う。教材ガイド Day 5 の要約:

- composable storefront のライブラリ(`@spartacus/*` の 2211 系)は**公開 npm では配布されていない**(公開 npm にあるのは旧 4.x まで)。SAP の **RBSC(Repository Based Shipment Channel)** 経由で配布され、**S-user アカウントが必要**
- セットアップの流れ: (1) RBSC で npm 認証トークンを発行し `.npmrc` に `@spartacus` スコープのレジストリとして登録 → (2) **Angular のバージョン適合表を必ず確認**(合わないときは `npx @angular/cli@<version> new` でプロジェクト側を合わせる)→ (3) `npx ng add @spartacus/schematics`(バックエンド base URL などを聞かれる)→ (4) 接続先はデモ環境の可否が案件・時期によるため、実案件の Commerce Cloud 環境が確実
- 詳細は必ず [SAP Help Portal の composable storefront ドキュメント](https://help.sap.com/docs/SAP_COMMERCE_COMPOSABLE_STOREFRONT)の該当バージョンに従う

配属後、最初にコードを読むときの当たりの付け方:

| 困りごと | 当たりの付け方 | 今週やったこと |
|---|---|---|
| 画面の部品がどのコンポーネントか分からない | DevTools の Elements でセレクタ(`cx-` プレフィックス)を見る | セレクタから部品を特定する目 |
| その部品を差し替えたい | `cmsComponents` 設定を探す | `CMS_COMPONENT_MAP` の差し替え(Day 3〜4) |
| データの流れが追えない | だいたい NgRx(Store)にいる。Store とは巨大な `BehaviorSubject` | Week 3 Day 4 の復習 |

---

## うまくいかないとき

### 1. CMS の部品が何も表示されない(エラーも出ない)

- **原因の筆頭: マッピング漏れ。** `resolve()` は未登録の typeCode に `null` を返し、`*ngComponentOutlet` は null なら黙って何も描画しない(仕様)。`app-module.ts` の `CMS_COMPONENT_MAP` のキーと、`homepage.json` の `typeCode` の文字列を**1文字ずつ**突き合わせる(例: `BannerComponent` と `Banner` は別物)
- Console に `NullInjectorError: No provider for InjectionToken CMS_COMPONENT_MAP` と出る場合は、providers への対応表の登録(Step 5-19)を忘れている

### 2. `homepage.json` が 404 になる(画面が「読み込み中…」のまま)

- Network タブで `cms/homepage.json` のステータスを見る。404 なら**置き場所**を疑う: 正しくは **`public/cms/homepage.json`**。`src/assets/` に置いても配信されない(この プロジェクトの `angular.json` の `assets` 設定は `public` を指している — Step 5-4)
- URL の綴りも確認: `cms/homepage.json` であって `assets/cms/...` ではない
- `HomePage` は `catchError` でエラーを握りつぶすので、404 でも Console は静かなことがある。**Network タブを先に見る**こと

### 3. カートの chunk が初期表示で読み込まれてしまう(遅延にならない)

- `app-routing-module.ts` のファイル先頭に `import { CartModule } from './features/cart/cart-module';` のような**静的 import を書いてしまう**と、バンドラが同じファイルに束ねて遅延が無効になる。遅延させたいモジュールはルート定義の中の **`loadChildren: () => import(...)`** だけで参照し、ファイル先頭では import しない
- `AppModule` の `imports` 配列に `CartModule` を足してしまった場合も同じ。消すこと

### 4. `'app-product-tile' is not a known element`(NG8001)が出る

- **declarations 忘れ。** NgModule 様式では、テンプレートで使うコンポーネントが**同じモジュールの `declarations`** にいる必要がある(Week 4 の復習)。`ng generate component` は自動追加するが、手でファイルを作った場合や、Step 5-19 / 5-25 の全文置き換えで消してしまった場合に起きる。`app-module.ts` の `declarations` に該当クラスがあるか確認する

### 5. `Cannot find module '../assets/pokemon-gen1-ja.json'` が出る

- `src/assets/pokemon-gen1-ja.json` のコピー忘れ(Step 5-6)か、`tsconfig.json` の `"resolveJsonModule": true` がない(Step 5-4)。両方確認して、直したら `npx ng serve` を一度 Ctrl+C で止めて再起動する

### 6. `ng generate module` が `Specified module ... does not exist` で失敗する

- `--module app.module` と打っていないか。v21 の生成ファイル名は `app-module.ts` なので **`--module app-module`** が正しい(Step 5-26)。教材ガイドの表記は旧命名なので読み替える
