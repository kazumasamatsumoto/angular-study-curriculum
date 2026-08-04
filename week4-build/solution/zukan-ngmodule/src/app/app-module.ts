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
