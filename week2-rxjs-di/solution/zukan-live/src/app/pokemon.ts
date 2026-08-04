import pokemonNames from '../assets/pokemon-gen1-ja.json';

// ─── 表示用の型(部品の契約)。API のレスポンス型とは分けて考える ───

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  spAttack: number;
  spDefense: number;
  speed: number;
}

export interface Pokemon {
  id: number;
  name: string; // 日本語名
  types: string[];
  stats: PokemonStats;
}

/** 一覧 API は name と url しか返さないので、一覧段階の型はこれだけ */
export interface PokemonListItem {
  id: number;
  name: string; // 日本語名
  imageUrl: string;
}

/** 画像は ID から URL を組み立てられる(一覧段階では追加リクエストゼロ) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/** 日本語名は同梱 JSON から引く(/pokemon-species を叩くとリクエストが倍増するため) */
export function japaneseName(id: number, fallback: string): string {
  return pokemonNames.find(n => n.id === id)?.ja ?? fallback;
}
