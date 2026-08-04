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
