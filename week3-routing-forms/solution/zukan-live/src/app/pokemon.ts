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

/** 進化ツリーの1ノード。evolvesTo が自分と同じ型 = 再帰構造(API のレスポンスも同じ形) */
export interface EvolutionNode {
  id: number;
  name: string;
  evolvesTo: EvolutionNode[];
}

/** 画像は ID から URL を組み立てられる(一覧段階では追加リクエストゼロ) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

/** 日本語名は同梱 JSON から引く(/pokemon-species を叩くとリクエストが倍増するため) */
export function japaneseName(id: number, fallback: string): string {
  return pokemonNames.find(n => n.id === id)?.ja ?? fallback;
}

/** 名前検索は同梱 JSON(151匹・日本語/英語)に対して行う。API に名前検索はない */
export function searchIds(query: string, limit = 12): number[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return pokemonNames
    .filter(n => n.ja.includes(query.trim()) || n.en.includes(q))
    .slice(0, limit)
    .map(n => n.id);
}
