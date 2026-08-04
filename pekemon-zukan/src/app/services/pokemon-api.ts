import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay, switchMap } from 'rxjs';
import { EvolutionNode, MAX_ID, Pokemon, SpeciesInfo, nameJa } from '../models/pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

// ─── API レスポンス型(必要なフィールドのみ)───

interface ApiPokemon {
  id: number;
  name: string;
  height: number; // デシメートル
  weight: number; // ヘクトグラム
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

interface ApiSpecies {
  genera: { genus: string; language: { name: string } }[];
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
  evolution_chain: { url: string };
}

interface ApiChainLink {
  species: { name: string; url: string };
  evolves_to: ApiChainLink[];
}

interface ApiEvolutionChain {
  chain: ApiChainLink;
}

interface ApiType {
  pokemon: { pokemon: { name: string; url: string } }[];
}

/**
 * PokeAPI クライアント。
 * すべての GET を Observable ごとメモ化(shareReplay)して、同じリソースへの
 * リクエストを1回に抑える(PokeAPI の Fair Use ポリシー準拠)。
 */
@Injectable({
  providedIn: 'root',
})
export class PokemonApi {
  private http = inject(HttpClient);

  private detailCache = new Map<number, Observable<Pokemon>>();
  private speciesCache = new Map<number, Observable<ApiSpecies>>();
  private chainCache = new Map<string, Observable<EvolutionNode>>();
  private typeCache = new Map<string, Observable<number[]>>();

  getDetail(id: number): Observable<Pokemon> {
    return this.cached(this.detailCache, id, () =>
      this.http.get<ApiPokemon>(`${BASE_URL}/pokemon/${id}`).pipe(map(toPokemon)),
    );
  }

  getSpecies(id: number): Observable<SpeciesInfo> {
    return this.rawSpecies(id).pipe(map(toSpeciesInfo));
  }

  getEvolutionTree(id: number): Observable<EvolutionNode> {
    return this.rawSpecies(id).pipe(
      switchMap(species => {
        const url = species.evolution_chain.url;
        return this.cached(this.chainCache, url, () =>
          this.http.get<ApiEvolutionChain>(url).pipe(map(c => toEvolutionNode(c.chain))),
        );
      }),
    );
  }

  /** タイプ別の図鑑番号一覧(リージョンフォーム等の 10000 番台は除外) */
  getIdsByType(type: string): Observable<number[]> {
    return this.cached(this.typeCache, type, () =>
      this.http.get<ApiType>(`${BASE_URL}/type/${type}`).pipe(
        map(res => res.pokemon
          .map(p => idFromUrl(p.pokemon.url))
          .filter(id => id >= 1 && id <= MAX_ID)
          .sort((a, b) => a - b),
        ),
      ),
    );
  }

  private rawSpecies(id: number): Observable<ApiSpecies> {
    return this.cached(this.speciesCache, id, () =>
      this.http.get<ApiSpecies>(`${BASE_URL}/pokemon-species/${id}`),
    );
  }

  private cached<K, T>(cache: Map<K, Observable<T>>, key: K, factory: () => Observable<T>): Observable<T> {
    let entry = cache.get(key);
    if (!entry) {
      entry = factory().pipe(shareReplay({ bufferSize: 1, refCount: false }));
      cache.set(key, entry);
    }
    return entry;
  }
}

// ─── 整形(純粋関数)───

function idFromUrl(url: string): number {
  return Number(url.split('/').filter(Boolean).pop());
}

function toPokemon(api: ApiPokemon): Pokemon {
  const stat = (name: string) => api.stats.find(s => s.stat.name === name)?.base_stat ?? 0;
  return {
    id: api.id,
    nameJa: nameJa(api.id),
    nameEn: api.name,
    types: api.types.map(t => t.type.name),
    stats: {
      hp: stat('hp'),
      attack: stat('attack'),
      defense: stat('defense'),
      spAttack: stat('special-attack'),
      spDefense: stat('special-defense'),
      speed: stat('speed'),
    },
    heightM: api.height / 10,
    weightKg: api.weight / 10,
  };
}

function toSpeciesInfo(api: ApiSpecies): SpeciesInfo {
  const genus =
    api.genera.find(g => g.language.name === 'ja')?.genus ??
    api.genera.find(g => g.language.name === 'ja-Hrkt')?.genus ?? '';
  const flavors = api.flavor_text_entries.filter(
    f => f.language.name === 'ja' || f.language.name === 'ja-Hrkt',
  );
  const flavor = (flavors.at(-1)?.flavor_text ?? '').replace(/[\n\f\r]/g, '');
  return { genus, flavor };
}

function toEvolutionNode(link: ApiChainLink): EvolutionNode {
  const id = idFromUrl(link.species.url);
  return {
    id,
    name: nameJa(id),
    evolvesTo: link.evolves_to.map(toEvolutionNode),
  };
}
