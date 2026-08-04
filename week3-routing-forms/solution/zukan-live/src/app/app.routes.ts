import { Routes } from '@angular/router';
import { PokemonListPage } from './pages/pokemon-list-page/pokemon-list-page';
import { PokemonDetailPage } from './pages/pokemon-detail-page/pokemon-detail-page';

// URL と画面の対応表。「ルーティング定義は、URL に応じて DOM を差し替える JS になる」
export const routes: Routes = [
  { path: '', component: PokemonListPage },
  { path: 'pokemon/:id', component: PokemonDetailPage },
];
