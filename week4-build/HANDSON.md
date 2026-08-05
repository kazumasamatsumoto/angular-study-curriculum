# Week 4 作業手順書 — 畳まれる

## この手順書の使い方

- 上から順に、Step ごとに「やること」を実行し、「✅ 確認」を満たしてから次へ進む。考え込む必要はない。手を動かせば進むように書いてある。
- コマンドは、断りがない限り**その Step の冒頭に示したディレクトリ**で実行する。
- コードは必ず自分の手で打つ(コピー指示のあるファイルだけ `cp` してよい)。
- 詰まったら末尾の「[うまくいかないとき](#うまくいかないとき)」を見る。
- 背景説明は [week4-build/README.md](./README.md) にある。手順の合間に読み返すと定着する。

**前提: Week 3 完了。** `week3-routing-forms/zukan-live` が動く状態で始める。未完成なら `week3-routing-forms/solution/zukan-live` を参照してよい(その場合はプロジェクト内で `npm install` を先に実行しておく)。

**今週のゴール:** 「組み合わせて作ったものが、1組の HTML / JS / CSS に畳まれる」を自分のコードで確認し、3つの様式(現場様式 NgModule / 標準様式 standalone / 最新様式 signal)を並べて「Angular の本質はどれにも共通している部分だ」と見抜く。

---

## Day 1 — ビルド成果物の解剖

今日は新しいコードを書かない。Week 3 までに書いたコードが「何に畳まれるか」を実物で確認する。

### Step 4-1: zukan-live をビルドする

作業場所: `week3-routing-forms/zukan-live`(solution を使う場合は `week3-routing-forms/solution/zukan-live`)

```bash
npx ng build
```

✅ 確認: ビルドが成功し、次のような出力が出る(ハッシュ・サイズは環境により異なる)。

```
Initial chunk files  | Names   | Raw size | Estimated transfer size
main-XXXXXXXX.js     | main    |  ...
styles-XXXXXXXX.css  | styles  |  ...

Application bundle generation complete.
Output location: .../zukan-live/dist/zukan-live
```

### Step 4-2: dist/ の中身を一覧する

```bash
ls -la dist/zukan-live/browser/
```

✅ 確認: おおよそ次のファイルが並ぶ。

- `index.html` — サーバに置かれる HTML は**これ1枚だけ**
- `main-<ハッシュ>.js` — 書いた全コンポーネント・サービス・テンプレートが畳まれた JS
- `styles-<ハッシュ>.css` — グローバル CSS(Tailwind)
- `favicon.ico`(`public/` からのコピー)
- **`polyfills-〜.js` が無い**ことも見ておく(zoneless だから。Day 4 の NgModule 版と比較する伏線)
- **`.ts` ファイルは1つも無い**。`*.spec.ts` も無い(テストは出荷されない)

### Step 4-3: main-*.js の中を検索する

```bash
grep -c "app-pokemon-card" dist/zukan-live/browser/main-*.js
grep -c "ピカチュウ" dist/zukan-live/browser/main-*.js
grep -c "should create" dist/zukan-live/browser/main-*.js
```

✅ 確認:

- `app-pokemon-card` が **1以上** — コンポーネントのセレクタが JS の中に文字列で埋まっている(クラス名 `PokemonCard` 自体はミニファイで短縮されていることが多い)
- `ピカチュウ` が **1以上** — 同梱した日本語名 JSON までバンドルに畳み込まれている
- `should create` が **0** — spec ファイルはどこにもない

エディタで `main-*.js` を開いてもよい。`.html` テンプレートは HTML 文字列ではなく、DOM を生成する関数呼び出しに変換されているのが見える。

### Step 4-4: CSS スコープを実験で確認する

Week 3 のコンポーネント CSS は空(Tailwind をテンプレート側に書いたため)なので、実験用に1行足して「書き換え」を観察する。

**ファイル: `src/app/pokemon-card/pokemon-card.css`**(実験用。確認後に消す)

```css
img { outline: 4px solid tomato; }
```

```bash
npx ng serve
```

ブラウザで http://localhost:4200 を開く。

✅ 確認:

- **カードの中の画像だけ**に赤い枠が付く。詳細ページの進化ツリーの画像(EvolutionTree の中)には付かない。`img` という乱暴なセレクタを書いたのに、部品の外へ漏れない
- DevTools の Elements タブでカードの `<img>` を選ぶと、`_ngcontent-ng-cXXXXXXX` という属性が付与されており、適用中のルールが `img[_ngcontent-ng-cXXXXXXX]` に書き換わっている

続けてビルド後の姿も見る。

```bash
npx ng build
grep -o "img\[_ngcontent[^}]*}" dist/zukan-live/browser/main-*.js | head -3
```

✅ 確認: `img[_ngcontent-%COMP%]{outline:4px solid tomato}` のような文字列がヒットする。コンポーネント CSS は `styles-*.css` ではなく **JS バンドルの中に、属性セレクタ付きの文字列として**畳まれている。**「部品が互いに干渉しない」という合成の前提は、ビルド時のこの書き換えで実現されている。**

確認が済んだら `pokemon-card.css` に足した1行を削除する。

---

## Day 2 — 遅延読み込み: 設計判断がバイト数になる

### Step 4-5: 詳細ページを遅延読み込みに変える

作業場所: `week3-routing-forms/zukan-live`

**ファイル: `src/app/app.routes.ts`**(全文を以下に置き換える。`PokemonDetailPage` の**先頭 import を消す**のを忘れない — 残すと chunk が分かれない)

```ts
import { Routes } from '@angular/router';
import { PokemonListPage } from './pages/pokemon-list-page/pokemon-list-page';

export const routes: Routes = [
  { path: '', component: PokemonListPage },
  { path: 'pokemon/:id', loadComponent: () =>
      import('./pages/pokemon-detail-page/pokemon-detail-page').then(m => m.PokemonDetailPage) },
];
```

✅ 確認: ファイル内に `import { PokemonDetailPage }` の行が**無い**こと。`loadComponent` の中の `import(...)` は関数呼び出し(動的 import)であり、先頭の import 文とは別物である。

### Step 4-6: ビルドして chunk が増えたことを確認する

```bash
npx ng build
ls dist/zukan-live/browser/
```

✅ 確認:

- ビルド出力に **`Lazy chunk files`** というセクションが増え、詳細ページ分の `chunk-XXXXXXXX.js` が載っている
- `dist/zukan-live/browser/` に **JS ファイルが1つ増えている**

### Step 4-7: 開発サーバの Network タブで確認する

```bash
npx ng serve
```

ブラウザで http://localhost:4200 → DevTools の Network タブを開く(JS でフィルタ)。

✅ 確認:

1. 一覧を見ている間、詳細ページの chunk は**ダウンロードされていない**
2. カードをクリックした**瞬間**に、Network タブへ chunk のリクエストが現れる

> 2本の軸がここで合流する。組み合わせ方の設計(遅延境界をどこに引くか)が、そのままユーザーがダウンロードするファイルの分かれ方になる。

---

## Day 3 — デプロイと 404 の罠(わざと踏む)

### Step 4-8: dist/ を静的サーバで配信する

作業場所: `week3-routing-forms/zukan-live`

```bash
npx ng build
npx http-server dist/zukan-live/browser -p 8080
```

(`http-server` のインストールを聞かれたら `y`)

ブラウザで http://localhost:8080 を開く。

✅ 確認: 図鑑が表示される。一覧 → カードクリック → 詳細への**画面内遷移は動く**。

### Step 4-9: 直リロードで 404 を踏む

詳細ページ(例: `http://localhost:8080/pokemon/25`)を開いた状態で、**ブラウザをリロードする**。または URL バーに直接打ち込む。

✅ 確認: **404 Not Found** になる。理由: サーバには `index.html` しか実体がなく、`/pokemon/25` というファイルは存在しない。SPA のルーティングは**ブラウザ内の**対応表にすぎない。

### Step 4-10: フォールバックを設定して直す

`Ctrl+C` でサーバを止め、`--proxy` 付きで再起動する(末尾の `?` まで含めて打つ)。

```bash
npx http-server dist/zukan-live/browser -p 8080 --proxy http://localhost:8080?
```

再び `http://localhost:8080/pokemon/25` を直接開く。

✅ 確認: 今度は**詳細ページが表示される**。見つからないパスへのリクエストがすべて `index.html` に付け替えられ、その後はブラウザ内のルータが `/pokemon/25` を解釈している。

### Step 4-11: 実ホスティングでの設定を知る

実際のホスティングでは「全パスを `index.html` に書き換える」設定を入れる。例(Vercel の場合、プロジェクト直下に `vercel.json`):

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

Netlify なら `_redirects` に `/* /index.html 200`、nginx なら `try_files $uri /index.html;`。書き方は違うが**意味は全部同じ**である。

✅ 確認: 次の一文を自分の言葉で言えること —「**SPA はサーバから見れば index.html 1枚**。だから全パスを index.html に向ける」。Week 3 のデモ(https://zukan-week3-live.vercel.app)で詳細 URL を直リロードしても 404 にならないのは、この設定が入っているためである。

---

## Day 4 — 現場様式への移植: `zukan-ngmodule`

SAP composable storefront をはじめ、現場で読むコードは NgModule 様式で書かれている。Week 3 の standalone 版を自分の手で移植する。

### Step 4-12: プロジェクトを作る(3回目のスキャフォールド。今回はフラグが違う)

作業場所: `week4-build`

```bash
npx @angular/cli@21 new zukan-ngmodule --no-standalone --zoneless=false --style=tailwind --ssr=false --ai-config=none
cd zukan-ngmodule
```

✅ 確認: `zukan-ngmodule/` が生成され、`npm install` が完了する。`src/app/` に **`app-module.ts` と `app-routing-module.ts` が存在する**(standalone 版には無かったファイル)。

### Step 4-13: 生成物を zukan-live と並べて diff 的に読む

3ファイルを開いて、standalone 版(`zukan-live`)との違いを確認する。**まだ何も書き換えない。**

1. `src/main.ts` — `bootstrapApplication(App, appConfig)` ではなく、モジュールを起動している:

```ts
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';

platformBrowser().bootstrapModule(AppModule, {

})
  .catch(err => console.error(err));
```

2. `src/app/app-module.ts` — `declarations` / `imports` / `bootstrap` を持つ `@NgModule` がある(standalone 版の `app.config.ts` に相当する役割)
3. `package.json` — `dependencies` に **`zone.js`** がいる(zukan-live には無い)

✅ 確認: 上の3点を実物で見つけた。`angular.json` の `"polyfills": ["zone.js"]` も見ておくとよい(Day 5 のビルド比較で効く)。

### Step 4-14: 日本語名 JSON をコピーする

作業場所: `week4-build/zukan-ngmodule`

```bash
mkdir -p src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

✅ 確認: `src/assets/pokemon-gen1-ja.json` が存在する。

### Step 4-15: 型とサービス層を Week 3 から**そのまま**コピーする

コピー元は自分の `week3-routing-forms/zukan-live`(未完成なら `week3-routing-forms/solution/zukan-live` に読み替える。以降の Step も同様)。

```bash
cp ../../week3-routing-forms/zukan-live/src/app/pokemon.ts src/app/
cp ../../week3-routing-forms/zukan-live/src/app/pokemon-service.ts src/app/
cp ../../week3-routing-forms/zukan-live/src/app/favorites-service.ts src/app/
```

**この3ファイルは1文字も変えない。** 登録の作法(NgModule か standalone か)が変わっても、型・サービス・DI は同じ — これが今週の結論の実証第1号である。

✅ 確認: 3ファイルが `src/app/` にあり、中身が Week 3 と同一である(`diff` で比較してもよい)。

### Step 4-16: コンポーネント一式をコピーする

```bash
cp -r ../../week3-routing-forms/zukan-live/src/app/type-badge src/app/
cp -r ../../week3-routing-forms/zukan-live/src/app/stat-bar src/app/
cp -r ../../week3-routing-forms/zukan-live/src/app/pokemon-card src/app/
cp -r ../../week3-routing-forms/zukan-live/src/app/search-box src/app/
cp -r ../../week3-routing-forms/zukan-live/src/app/evolution-tree src/app/
mkdir -p src/app/pages
cp -r ../../week3-routing-forms/zukan-live/src/app/pages/pokemon-list-page src/app/pages/
cp -r ../../week3-routing-forms/zukan-live/src/app/pages/pokemon-detail-page src/app/pages/
```

✅ 確認: `src/app/` に 5 部品 + `pages/` 配下に 2 ページのフォルダが揃っている。**`.html` と `.css` はこのまま一切変更しない**(テンプレートも様式をまたいで同じ、の実証第2号)。これから `.ts` だけを NgModule 様式に書き換える。

> 書き換えのパターンは全コンポーネント共通で2つだけ:
> 1. `@Component` に **`standalone: false` を付け、`imports: [...]` 行を消す**
> 2. 消した imports の分の **import 文(ファイル先頭)も消す**
>
> 消した imports は Step 4-19 で `AppModule` に束ね直す。それまでは `ng serve` がエラーになるが正常。エディタの赤線に慌てず進める。

### Step 4-17: 5つの部品の .ts を書き換える

以下、各ファイルの**書き換え後の全文**。Week 3 との差分は各ファイル冒頭のコメントの通り。

**ファイル: `src/app/type-badge/type-badge.ts`**(`TYPE_COLORS` / `TYPE_LABELS` の対応表は Week 3 と同じなので省略表記。実ファイルでは Week 3 のまま残す)

```ts
import { Component, computed, input } from '@angular/core';

const TYPE_COLORS: Record<string, string> = {
  /* Week 3 と同一。コピーしたまま変更しない */
};

const TYPE_LABELS: Record<string, string> = {
  /* Week 3 と同一。コピーしたまま変更しない */
};

// 現場様式: standalone: false。imports は書かない(AppModule が肩代わりする)
@Component({
  selector: 'app-type-badge',
  standalone: false,
  templateUrl: './type-badge.html',
  styleUrl: './type-badge.css',
})
export class TypeBadge {
  type = input.required<string>();

  color = computed(() => TYPE_COLORS[this.type()] ?? 'bg-gray-300');
  label = computed(() => TYPE_LABELS[this.type()] ?? this.type());
}
```

**ファイル: `src/app/stat-bar/stat-bar.ts`**

```ts
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stat-bar',
  standalone: false,
  templateUrl: './stat-bar.html',
  styleUrl: './stat-bar.css',
})
export class StatBar {
  label = input.required<string>();
  value = input.required<number>();

  percent = computed(() => Math.min(100, (this.value() / 255) * 100));
}
```

**ファイル: `src/app/pokemon-card/pokemon-card.ts`**

```ts
import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';

// standalone 版との差分: imports: [TypeBadge, StatBar] が消えた。
// 誰が肩代わりしているかは AppModule の declarations を見ること
@Component({
  selector: 'app-pokemon-card',
  standalone: false,
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCard {
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>();

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(3, '0'));
}
```

**ファイル: `src/app/search-box/search-box.ts`**(standalone 版との差分: `ReactiveFormsModule` の import が消えた。`FormControl` は型なので残る)

```ts
import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

// ReactiveFormsModule のインポートは AppModule に移った
@Component({
  selector: 'app-search-box',
  standalone: false,
  templateUrl: './search-box.html',
  styleUrl: './search-box.css',
})
export class SearchBox {
  search = new FormControl('', { nonNullable: true });

  queryChange = outputFromObservable(
    this.search.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      map(q => q.trim()),
    ),
  );
}
```

**ファイル: `src/app/evolution-tree/evolution-tree.ts`**

```ts
import { Component, computed, input, output } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-evolution-tree',
  standalone: false,
  templateUrl: './evolution-tree.html',
  styleUrl: './evolution-tree.css',
})
export class EvolutionTree {
  node = input.required<EvolutionNode>();
  select = output<number>();

  imageUrl = computed(() => artworkUrl(this.node().id));
}
```

✅ 確認: 5ファイルすべてで (1) `standalone: false` がある、(2) `imports:` 行が無い、(3) 消したモジュール・部品の import 文がファイル先頭から消えている。ロジック(クラス本体)は Week 3 から1文字も変わっていない。

### Step 4-18: 2つのページの .ts を書き換える

**ファイル: `src/app/pages/pokemon-list-page/pokemon-list-page.ts`**(standalone 版との差分: `AsyncPipe` / `RouterLink` / 部品3つの imports が消えた。ストリームのロジックは同一)

```ts
import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';

// standalone 版で imports に並んでいた AsyncPipe / RouterLink / 各部品は
// すべて AppModule(と BrowserModule / AppRoutingModule)が肩代わりしている
@Component({
  selector: 'app-pokemon-list-page',
  standalone: false,
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  private query$ = new BehaviorSubject<string>('');
  readonly selectedType$ = new BehaviorSubject<string | null>(null);
  readonly favOnly$ = new BehaviorSubject<boolean>(false);
  readonly favorites$ = this.favoritesService.favorites$;

  private base$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  readonly types$ = this.service.getListWithDetail().pipe(
    map(list => [...new Set(list.flatMap(p => p.types))]),
    catchError(() => of<string[]>([])),
  );

  readonly filtered$ = combineLatest([this.base$, this.selectedType$, this.favOnly$, this.favorites$]).pipe(
    map(([list, type, favOnly, favorites]) =>
      list
        .filter(p => type === null || p.types.includes(type))
        .filter(p => !favOnly || favorites.has(p.id)),
    ),
  );

  onQuery(q: string): void {
    this.query$.next(q);
  }

  selectType(type: string): void {
    this.selectedType$.next(this.selectedType$.value === type ? null : type);
  }

  toggleFavOnly(): void {
    this.favOnly$.next(!this.favOnly$.value);
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }
}
```

**ファイル: `src/app/pages/pokemon-detail-page/pokemon-detail-page.ts`**(standalone 版との差分: `AsyncPipe` / `RouterLink` / `PokemonCard` / `EvolutionTree` の imports が消えた。`ActivatedRoute` / `Router` は DI で使う実体なので残る)

```ts
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';

@Component({
  selector: 'app-pokemon-detail-page',
  standalone: false,
  templateUrl: './pokemon-detail-page.html',
  styleUrl: './pokemon-detail-page.css',
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  private id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

  readonly pokemon$ = this.id$.pipe(
    switchMap(id => this.service.getDetail(id).pipe(catchError(() => of(null)))),
  );

  readonly evolution$ = this.id$.pipe(
    switchMap(id => this.service.getEvolutionTree(id).pipe(catchError(() => of(null)))),
  );

  readonly favorites$ = this.favoritesService.favorites$;

  constructor() {
    this.id$.pipe(takeUntilDestroyed()).subscribe(() => window.scrollTo({ top: 0 }));
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }

  goTo(id: number): void {
    this.router.navigate(['/pokemon', id]);
  }
}
```

✅ 確認: 2ファイルとも `standalone: false` あり・`imports:` 行なし。ストリーム定義(`filtered$` / `pokemon$` など)は Week 3 と同一である。

### Step 4-19: 消した imports を AppModule に束ね直す

ここが今日の心臓部。各コンポーネントから消した imports を、**モジュール単位にまとめて肩代わりする箱**に集める。

**ファイル: `src/app/app-module.ts`**(全文を以下に置き換える)

```ts
import { NgModule, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { PokemonCard } from './pokemon-card/pokemon-card';
import { TypeBadge } from './type-badge/type-badge';
import { StatBar } from './stat-bar/stat-bar';
import { SearchBox } from './search-box/search-box';
import { EvolutionTree } from './evolution-tree/evolution-tree';
import { PokemonListPage } from './pages/pokemon-list-page/pokemon-list-page';
import { PokemonDetailPage } from './pages/pokemon-detail-page/pokemon-detail-page';

/**
 * NgModule とは: 各コンポーネントに書いていた imports を、モジュール単位にまとめて肩代わりする箱。
 *
 * 使い分けの機械的な判定:
 *   - declarations = このモジュールで作った部品(自作コンポーネント・ディレクティブ・パイプ)
 *   - imports      = よそのモジュール(BrowserModule、ReactiveFormsModule など)
 * 自作部品を imports に書く/よそのモジュールを declarations に書くと、
 * 意味の分からないコンパイルエラーが出る(最頻出ミス)。
 */
@NgModule({
  declarations: [
    App,
    PokemonCard,
    TypeBadge,
    StatBar,
    SearchBox,
    EvolutionTree,
    PokemonListPage,
    PokemonDetailPage,
  ],
  imports: [
    BrowserModule,        // async パイプなどは BrowserModule 経由(CommonModule を再エクスポートしている)
    AppRoutingModule,     // routerLink / router-outlet
    ReactiveFormsModule,  // [formControl](standalone 版では SearchBox 自身が import していた)
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }), // zone.js による変更検知(現場の既定)
    provideHttpClient(),
  ],
  bootstrap: [App],
})
export class AppModule { }
```

standalone 版との対応を頭の中で貼り合わせる:

- 各コンポーネントの `imports: [TypeBadge, StatBar, ...]` → ここの **`declarations`**(自作部品)
- 各コンポーネントの `imports: [AsyncPipe, RouterLink, ReactiveFormsModule]` → ここの **`imports`**(よそのモジュール)
- `app.config.ts` の `providers` → ここの **`providers`**(`provideHttpClient()` はそのまま引っ越し)
- `bootstrapApplication(App, ...)` → **`bootstrap: [App]`**

✅ 確認: `declarations` に自作 8 部品(App 含む)が全部並び、`imports` は3つのモジュールだけ、`providers` に `provideHttpClient()` があること。

### Step 4-20: ルーティングをモジュール様式で書く

**ファイル: `src/app/app-routing-module.ts`**(全文を以下に置き換える)

```ts
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PokemonListPage } from './pages/pokemon-list-page/pokemon-list-page';
import { PokemonDetailPage } from './pages/pokemon-detail-page/pokemon-detail-page';

const routes: Routes = [
  { path: '', component: PokemonListPage },
  { path: 'pokemon/:id', component: PokemonDetailPage },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule { }
```

✅ 確認: `routes` の中身(URL と画面の対応表)は Week 3 の `app.routes.ts` と**同一**。変わったのは包み方だけ — standalone 版の `provideRouter(routes)` が `RouterModule.forRoot(routes)` になり、`exports: [RouterModule]` によって `routerLink` / `router-outlet` が AppModule 側へ供給される。

### Step 4-21: App シェルを移植する

**ファイル: `src/app/app.ts`**(全文)

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
```

(standalone 版にあった `imports: [RouterOutlet, RouterLink]` が消えている。`AppRoutingModule` が肩代わりする)

**ファイル: `src/app/app.html`**(全文を以下に置き換える)

```html
<header class="border-b border-gray-200 bg-white">
  <div class="mx-auto flex max-w-5xl items-center gap-4 p-4">
    <a routerLink="/" class="text-xl font-bold">ポケモン図鑑</a>
    <span class="text-sm text-gray-400">Week 4: 現場様式(NgModule + RxJS + zone.js)版</span>
  </div>
</header>

<router-outlet />
```

✅ 確認: Week 3 の `app.html` との差はヘッダの表記だけ。テンプレートの書き方は様式をまたいで変わらない。

### Step 4-22: 動かす

```bash
npx ng serve
```

ブラウザで http://localhost:4200 を開く。

✅ 確認: Week 3 と**見た目も挙動も同じ**図鑑が動く。

- 一覧に 20 匹表示される(タイプバッジ付き)
- 検索ボックスに「ピカ」→ ピカチュウが出る
- タイプフィルタ・「⭐ お気に入りのみ」が効く
- カードクリックで詳細へ遷移し、種族値バーと進化ツリーが表示される
- 進化ツリーのノードクリックで別のポケモンへ遷移する

**同じ画面が、登録の作法だけ変えて動いた。** これが「NgModule とは imports の束ね直しにすぎない」の体感である。

### Step 4-23: ビルドして polyfills チャンクを見る

```bash
npx ng build
ls dist/zukan-ngmodule/browser/
```

✅ 確認: ビルド出力の `Initial chunk files` に **`polyfills-XXXXXXXX.js`** がいる。これが **zone.js** である。Day 1 で見た `zukan-live`(zoneless)の dist には無かったファイルが、様式の選択によって増えた — 設計判断がバイト数になる、のもう1つの実例。

---

## Day 5 — 最新様式への移植: `zukan-signal`

`httpResource` は v21 では experimental のため、**v22 でスキャフォールドする**。バージョンを固定して CLI を使い分ける練習でもある。

### Step 4-24: Node のバージョンを確認する

```bash
node -v
```

✅ 確認: **Angular v22 は Node `^22.22.3 || ^24.15.0 || >=26` を要求する**(検証済み 2026-08-04)。表示されたバージョンがこれを満たしているか確認する。

- 満たしていない場合、次 Step の `ng new` が「Please update your Node.js version」で止まる。Node を上げてから進む
- **Volta 利用時**は Node を上げずに、次 Step の Volta 版コマンドを使えばよい

> 「フレームワークのバージョンを上げると実行環境の要求も上がる」— 現場で必ず遭遇する事象である。ここで一度踏んでおく。

### Step 4-25: プロジェクトを作る(今度は @22)

作業場所: `week4-build`

```bash
npx @angular/cli@22 new zukan-signal --style=tailwind --ssr=false --zoneless --ai-config=none
```

Volta 環境の場合はこちら:

```bash
volta run --node 24.15.0 -- npx @angular/cli@22 new zukan-signal --style=tailwind --ssr=false --zoneless --ai-config=none
cd zukan-signal
volta pin node@24.15.0   # 以降このプロジェクト内では自動で Node 24.15 が使われる
```

✅ 確認: `zukan-signal/` が生成され、`package.json` の `@angular/core` が **`^22.x`** になっている。Volta 利用時は `package.json` に `"volta": { "node": "24.15.0" }` が入っている。今回は `--no-standalone` を付けていないので `app-module.ts` は**無く**、`app.config.ts` / `app.routes.ts` がある(標準様式と同じ骨格)。

### Step 4-26: 日本語名 JSON と型を用意する

作業場所: `week4-build/zukan-signal`

```bash
mkdir -p src/assets
cp ../../assets/pokemon-gen1-ja.json src/assets/
```

**ファイル: `src/app/pokemon.ts`**(新規作成・全文。一覧のみ移植するので型もこれだけでよい)

```ts
import pokemonNames from '../assets/pokemon-gen1-ja.json';

export interface PokemonListItem {
  id: number;
  name: string; // 日本語名
  imageUrl: string;
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function japaneseName(id: number, fallback: string): string {
  return pokemonNames.find(n => n.id === id)?.ja ?? fallback;
}
```

✅ 確認: `src/assets/pokemon-gen1-ja.json` と `src/app/pokemon.ts` が存在する。

### Step 4-27: HttpClient を provider に追加する

**ファイル: `src/app/app.config.ts`**(全文を以下に置き換える。生成済みの内容に `provideHttpClient` を足しただけ)

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(), // httpResource も内部では HttpClient を使う
  ]
};
```

✅ 確認: `provideHttpClient()` が providers に入っている(忘れると実行時に `No provider for HttpClient` で落ちる)。`app.routes.ts` は空(`export const routes: Routes = [];`)のままでよい。

### Step 4-28: App を signal / httpResource で書く

**ファイル: `src/app/app.ts`**(全文を以下に置き換える)

```ts
import { Component, computed, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { PokemonListItem, artworkUrl, japaneseName } from './pokemon';

interface ListResponse {
  results: { name: string; url: string }[];
}

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  // 表示件数(状態)
  readonly limit = signal(20);

  // RxJS 版との対比:
  //   pokemons$ = this.http.get<ListResponse>(URL).pipe(map(toItems), shareReplay(1));
  // signal 版: URL が limit() に依存しているので、limit が変わると自動で再リクエストされる。
  // ローディング・エラー状態も isLoading() / error() として最初から付いてくる。
  readonly listResource = httpResource<ListResponse>(
    () => `https://pokeapi.co/api/v2/pokemon?limit=${this.limit()}`,
  );

  // 状態から導出される状態(| async が消えて、ただの関数呼び出しになる)
  readonly pokemons = computed<PokemonListItem[]>(() => {
    const res = this.listResource.value();
    return res ? res.results.map(toListItem) : [];
  });

  // お気に入り(Week 1〜3 と同じ考え方: 状態は持ち主を1人に)
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}

function toListItem(r: { name: string; url: string }): PokemonListItem {
  const id = Number(r.url.split('/').filter(Boolean).pop());
  return { id, name: japaneseName(id, r.name), imageUrl: artworkUrl(id) };
}
```

✅ 確認: RxJS 版(Week 2 のサービス)との対応を1行ずつ言えること — `http.get + map + shareReplay` → `httpResource + computed`、`BehaviorSubject` → `signal`、購読(`| async`)→ ただの関数呼び出し。

### Step 4-29: テンプレートを書く

**ファイル: `src/app/app.html`**(全文を以下に置き換える)

```html
<main class="mx-auto max-w-5xl p-6">
  <h1 class="text-2xl font-bold">ポケモン図鑑(Week 4: signal / httpResource 版)</h1>

  <!-- limit signal を書き換えるだけで httpResource が自動で再リクエストする -->
  <div class="mt-4 flex gap-2">
    @for (n of [20, 50, 151]; track n) {
      <button
        type="button"
        class="rounded-full border px-3 py-0.5 text-sm transition"
        [class.bg-blue-100]="limit() === n"
        [class.border-blue-400]="limit() === n"
        (click)="limit.set(n)"
      >
        {{ n }}匹
      </button>
    }
  </div>

  @if (listResource.isLoading()) {
    <p class="mt-6 text-gray-500">読み込み中…</p>
  } @else if (listResource.error()) {
    <p class="mt-6 text-red-500">一覧を取得できませんでした</p>
  } @else {
    <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
      @for (p of pokemons(); track p.id) {
        <div class="rounded-xl border border-gray-200 bg-white p-3 text-center shadow-sm">
          <div class="flex items-start justify-between">
            <span class="font-mono text-xs text-gray-400">No.{{ p.id }}</span>
            <button
              type="button"
              class="leading-none"
              [class.grayscale]="!favoriteIds().has(p.id)"
              (click)="toggleFavorite(p.id)"
            >
              ⭐
            </button>
          </div>
          <img [src]="p.imageUrl" [alt]="p.name" class="mx-auto h-20 w-20 object-contain" loading="lazy" />
          <p class="text-sm font-bold">{{ p.name }}</p>
        </div>
      }
    </div>
  }
</main>
```

✅ 確認: テンプレートのどこにも `| async` が無い。ローディングとエラーの分岐は自分で作った状態ではなく、`listResource.isLoading()` / `listResource.error()` として**最初から付いてくる**。

### Step 4-30: 動かして「自動再リクエスト」を見る

```bash
npx ng serve
```

(Volta で pin 済みなら自動で Node 24.15 が使われる)

ブラウザで http://localhost:4200 → DevTools の Network タブを開く。

✅ 確認:

- 20 匹の一覧が日本語名で表示される。初回に一瞬「読み込み中…」が出る
- **「151匹」ボタンを押すと、Network タブに `pokemon?limit=151` の新しいリクエストが現れ、一覧が増える。** 再取得のコードはどこにも書いていない — `limit` signal を書き換えただけで `httpResource` が追従した
- ⭐ をクリックすると色が付き、もう一度で戻る

### Step 4-31: ビルドして3つの dist を並べる(今週の結論)

```bash
npx ng build
ls dist/zukan-signal/browser/
```

✅ 確認: `zukan-signal` の dist には **`polyfills-〜.js` が無い**(zoneless)。ここまでの3プロジェクトのビルド出力を並べる:

| dist を見る | ⑤ zukan-ngmodule | ④ zukan-live(Week 3) | ⑥ zukan-signal |
|---|---|---|---|
| polyfills チャンク(zone.js) | **あり** | なし | なし |
| 遅延 chunk | なし(Day 2 相当は未実施) | あり(Day 2 で追加) | なし |
| それ以外 | index.html + main + styles | 同左 | 同左 |

そして様式の比較(README の再掲):

| | ⑤ 現場様式 | ④ 標準様式 | ⑥ 最新様式 |
|---|---|---|---|
| 部品の登録 | NgModule | standalone imports | standalone imports |
| 非同期 | RxJS | RxJS | signal / httpResource(+境界で RxJS) |
| 変更検知 | zone.js | zoneless | zoneless |
| **コンポーネント・DI・テンプレート** | **同じ** | **同じ** | **同じ** |

**Angular の本質は最下行。** 登録の作法と非同期の道具は時代ごとの流儀にすぎない。現場(⑤)に配属されても、数年後に(⑥)へ移行しても、この1週間の理解は腐らない。

---

## 週末課題(答えは教材にない)

`zukan-live` のバンドルサイズを削る:

1. `npx ng build` の出力サイズを記録する
2. 遅延境界を1つ追加する(検索ページなど)
3. 何 KB 動いたかを報告する

`npx ng build --stats-json` と [esbuild bundle analyzer](https://esbuild.github.io/analyze/) を使ってよい。Day 2 でやったことの応用であり、手順はこの手順書には書かない。自力で 30 分粘ること。

## チェックポイント(再掲)

1. コンポーネント CSS が他の部品に漏れないのは、ビルド時に何が起きているからか。
2. 詳細 URL 直リロードで 404 になる理由を「サーバにあるファイル」の観点で説明できるか。
3. `declarations` と `imports` の使い分けを一言で言えるか。
4. 3様式で**変わらなかったもの**を3つ挙げられるか。

---

## うまくいかないとき

### 1. `ng new` が Node のバージョンで止まる

症状: `npx @angular/cli@22 new ...` が「Please update your Node.js version」や engine エラーで止まる。
対処: `node -v` を確認する。**v22 CLI は Node `^22.22.3 || ^24.15.0 || >=26` が必要。** Node を上げるか、Volta 利用時は `volta run --node 24.15.0 -- npx @angular/cli@22 new ...` で作成し、プロジェクト内で `volta pin node@24.15.0` する(Step 4-25)。

### 2. `'app-pokemon-card' is not a known element`(NG8001)

症状: テンプレートで自作タグが解決できない。
対処: そのコンポーネントを **AppModule の `declarations` に入れ忘れている**。NgModule 様式では「テンプレートに書くだけ」では部品は見えない。Step 4-19 の `declarations` に 8 部品すべてが並んでいるか確認する。

### 3. `Component XXX is standalone, and cannot be declared in an NgModule`

症状: `declarations` に入れたコンポーネントで上記エラー。
対処: その `.ts` に **`standalone: false` を付け忘れている**。v21 では standalone が既定なので、`@Component` に明示しない限り NgModule に declare できない。あわせて `imports: [...]` 行が残っていないかも確認する(standalone に戻す指定と共存できない)。

### 4. `Can't bind to 'formControl' since it isn't a known property of 'input'`(NG8002)

症状: 検索ボックスの `[formControl]` でテンプレートエラー。
対処: **`ReactiveFormsModule` を AppModule の `imports` に入れ忘れている**。standalone 版では SearchBox 自身が import していたものが、NgModule 様式ではモジュールに移る(Step 4-19)。同様に `The pipe 'async' could not be found` が出たら `BrowserModule`、`routerLink` が効かないときは `AppRoutingModule`(`exports: [RouterModule]` 付き)を疑う。

### 5. `NullInjectorError: No provider for HttpClient!`

症状: 画面は出るが一覧が空で、コンソールに上記エラー。
対処: `provideHttpClient()` の入れ忘れ。`zukan-ngmodule` なら AppModule の `providers`(Step 4-19)、`zukan-signal` なら `app.config.ts` の `providers`(Step 4-27)。`httpResource` も内部では HttpClient を使うため、signal 版でも必須である。

### 6. `Cannot find module '../assets/pokemon-gen1-ja.json'`

症状: `pokemon.ts` のコンパイルエラーで起動できない。
対処: 日本語名 JSON のコピー忘れ。`mkdir -p src/assets && cp ../../assets/pokemon-gen1-ja.json src/assets/` を実行する(Step 4-14 / 4-26)。この JSON は静的配信ではなく **import されて JS バンドルに畳み込まれる**(Day 1 で `grep ピカチュウ` がヒットした理由)。
