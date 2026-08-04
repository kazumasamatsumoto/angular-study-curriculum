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
