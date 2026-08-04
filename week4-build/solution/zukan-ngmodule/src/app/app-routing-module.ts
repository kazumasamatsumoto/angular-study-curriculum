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
