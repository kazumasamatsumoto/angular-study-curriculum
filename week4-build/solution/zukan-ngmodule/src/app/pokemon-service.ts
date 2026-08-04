import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import {
  EvolutionNode, Pokemon, PokemonListItem,
  artworkUrl, japaneseName, searchIds,
} from './pokemon';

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

interface ApiSpecies {
  evolution_chain: { url: string };
}

interface ApiChainLink {
  species: { name: string; url: string };
  evolves_to: ApiChainLink[];
}

interface ApiEvolutionChain {
  chain: ApiChainLink;
}

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private http = inject(HttpClient);

  // メモ化: 同じ ID の詳細は2度取得しない(shareReplay した Observable を Map で使い回す)
  private detailCache = new Map<number, Observable<Pokemon>>();
  private evolutionCache = new Map<number, Observable<EvolutionNode>>();

  // 一覧のキャッシュ: PokeAPI の Fair Use ポリシーはキャッシュを推奨している
  private list$ = this.http.get<ListResponse>(`${BASE_URL}/pokemon?limit=20`).pipe(
    map(res => res.results.map(toListItem)),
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

  /** 名前検索: 同梱 JSON で ID を確定 → 各詳細を並列取得(メモ化済みなら 0 リクエスト) */
  searchByName(query: string): Observable<Pokemon[]> {
    const ids = searchIds(query);
    // forkJoin([]) は何も流さないので、空のときは明示的に [] を流す
    return ids.length === 0 ? of([]) : forkJoin(ids.map(id => this.getDetail(id)));
  }

  /** 進化チェーン: species → 進化チェーン URL → 再帰構造をそのまま EvolutionNode に写す */
  getEvolutionTree(id: number): Observable<EvolutionNode> {
    let cached = this.evolutionCache.get(id);
    if (!cached) {
      cached = this.http.get<ApiSpecies>(`${BASE_URL}/pokemon-species/${id}`).pipe(
        switchMap(species => this.http.get<ApiEvolutionChain>(species.evolution_chain.url)),
        map(chain => toEvolutionNode(chain.chain)),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.evolutionCache.set(id, cached);
    }
    return cached;
  }
}

// ─── レスポンス → 表示用の型への整形(純粋関数にしておくとテストしやすい)───

function idFromUrl(url: string): number {
  // 例: https://pokeapi.co/api/v2/pokemon-species/25/ → 25
  return Number(url.split('/').filter(Boolean).pop());
}

function toListItem(r: { name: string; url: string }): PokemonListItem {
  const id = idFromUrl(r.url);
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

/** API の evolves_to が再帰配列なので、変換関数も再帰になる(再帰コンポーネントと同じ形) */
function toEvolutionNode(link: ApiChainLink): EvolutionNode {
  const id = idFromUrl(link.species.url);
  return {
    id,
    name: japaneseName(id, link.species.name),
    evolvesTo: link.evolves_to.map(toEvolutionNode),
  };
}
