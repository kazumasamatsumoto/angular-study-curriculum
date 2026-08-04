import { Routes } from '@angular/router';
import { ListPage } from './pages/list-page/list-page';

export const routes: Routes = [
  { path: '', component: ListPage, title: 'ポケモン図鑑 | 全国図鑑1025匹' },
  {
    path: 'pokemon/:id',
    loadComponent: () => import('./pages/detail-page/detail-page').then(m => m.DetailPage),
    title: 'ポケモン図鑑',
  },
  { path: '**', redirectTo: '' },
];
