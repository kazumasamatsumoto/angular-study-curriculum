import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // トップはビルド時に静的化(初期表示が最速になる)
  { path: '', renderMode: RenderMode.Prerender },
  // 詳細は動的パラメータを持つのでリクエスト時に SSR
  { path: 'pokemon/:id', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Server },
];
