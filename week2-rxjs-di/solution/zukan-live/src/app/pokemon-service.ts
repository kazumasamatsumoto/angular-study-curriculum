import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, shareReplay, switchMap } from 'rxjs';
import { Pokemon, PokemonListItem, artworkUrl, japaneseName } from './pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

// ─── API レスポンスの型(必要なフィールドだけ書けばよい)───

interface ListResponse {
  results: { name: string; url: string }[];
}

interface ApiPokemon {
  id: number;
  name: string;
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  // DI: 「部品が必要とするものを外から差し込む」。コンポーネント合成と同じ原理の値バージョン
  private http = inject(HttpClient);

  // getDetail のメモ化(週末課題): 同じ ID の詳細は2度取得しない。
  // shareReplay した Observable は Map に入れて使い回せる
  private detailCache = new Map<number, Observable<Pokemon>>();

  // 一覧のキャッシュ: PokeAPI の Fair Use ポリシーはキャッシュを推奨している
  private list$ = this.http.get<ListResponse>(`${BASE_URL}/pokemon?limit=20`).pipe(
    map(res => res.results.map(toListItem)), // 整形は map(変換の合成)
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  getList(): Observable<PokemonListItem[]> {
    return this.list$;
  }

  getDetail(id: number): Observable<Pokemon> {
    let cached = this.detailCache.get(id);
    if (!cached) {
      cached = this.http.get<ApiPokemon>(`${BASE_URL}/pokemon/${id}`).pipe(
        map(toPokemon),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.detailCache.set(id, cached);
    }
    return cached;
  }

  /** N+1 に正面から当たる: 一覧 → 各詳細を forkJoin で並列合成 */
  getListWithDetail(): Observable<Pokemon[]> {
    return this.getList().pipe(
      switchMap(items => forkJoin(items.map(i => this.getDetail(i.id)))),
    );
  }
}

// ─── レスポンス → 表示用の型への整形(純粋関数にしておくとテストしやすい)───

function toListItem(r: { name: string; url: string }): PokemonListItem {
  // url 例: https://pokeapi.co/api/v2/pokemon/25/ → 末尾から id を取り出す
  const id = Number(r.url.split('/').filter(Boolean).pop());
  return { id, name: japaneseName(id, r.name), imageUrl: artworkUrl(id) };
}

function toPokemon(api: ApiPokemon): Pokemon {
  const stat = (name: string) => api.stats.find(s => s.stat.name === name)?.base_stat ?? 0;
  return {
    id: api.id,
    name: japaneseName(api.id, api.name),
    types: api.types.map(t => t.type.name),
    stats: {
      hp: stat('hp'),
      attack: stat('attack'),
      defense: stat('defense'),
      spAttack: stat('special-attack'),
      spDefense: stat('special-defense'),
      speed: stat('speed'),
    },
  };
}
