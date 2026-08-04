import pokemonNames from '../assets/pokemon-gen1-ja.json';

// ─── 部品の契約に使う型 ───────────────────────────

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

/** 進化ツリーの1ノード。evolvesTo が自分と同じ型 = 再帰構造 */
export interface EvolutionNode {
  pokemon: Pokemon;
  evolvesTo: EvolutionNode[];
}

/** 画像は ID から URL を組み立てられる(追加リクエスト不要) */
export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

// ─── 静的データ(Week 1 は HTTP を使わない)──────────
// タイプとステータスは最初の20匹+イーブイ系のみ同梱。

type Detail = { types: string[]; base: [number, number, number, number, number, number] };

const DETAILS: Record<number, Detail> = {
  1: { types: ['grass', 'poison'], base: [45, 49, 49, 65, 65, 45] },
  2: { types: ['grass', 'poison'], base: [60, 62, 63, 80, 80, 60] },
  3: { types: ['grass', 'poison'], base: [80, 82, 83, 100, 100, 80] },
  4: { types: ['fire'], base: [39, 52, 43, 60, 50, 65] },
  5: { types: ['fire'], base: [58, 64, 58, 80, 65, 80] },
  6: { types: ['fire', 'flying'], base: [78, 84, 78, 109, 85, 100] },
  7: { types: ['water'], base: [44, 48, 65, 50, 64, 43] },
  8: { types: ['water'], base: [59, 63, 80, 65, 80, 58] },
  9: { types: ['water'], base: [79, 83, 100, 85, 105, 78] },
  10: { types: ['bug'], base: [45, 30, 35, 20, 20, 45] },
  11: { types: ['bug'], base: [50, 20, 55, 25, 25, 30] },
  12: { types: ['bug', 'flying'], base: [60, 45, 50, 90, 80, 70] },
  13: { types: ['bug', 'poison'], base: [40, 35, 30, 20, 20, 50] },
  14: { types: ['bug', 'poison'], base: [45, 25, 50, 25, 25, 35] },
  15: { types: ['bug', 'poison'], base: [65, 90, 40, 45, 80, 75] },
  16: { types: ['normal', 'flying'], base: [40, 45, 40, 35, 35, 56] },
  17: { types: ['normal', 'flying'], base: [63, 60, 55, 50, 50, 71] },
  18: { types: ['normal', 'flying'], base: [83, 80, 75, 70, 70, 101] },
  19: { types: ['normal'], base: [30, 56, 35, 25, 25, 72] },
  20: { types: ['normal'], base: [55, 81, 60, 50, 70, 97] },
  133: { types: ['normal'], base: [55, 55, 50, 45, 65, 55] },
  134: { types: ['water'], base: [130, 65, 60, 110, 95, 65] },
  135: { types: ['electric'], base: [65, 65, 60, 110, 95, 130] },
  136: { types: ['fire'], base: [65, 130, 60, 95, 110, 65] },
};

function toPokemon(id: number): Pokemon {
  const entry = pokemonNames.find(n => n.id === id)!;
  const detail = DETAILS[id]!;
  const [hp, attack, defense, spAttack, spDefense, speed] = detail.base;
  return {
    id,
    name: entry.ja,
    types: detail.types,
    stats: { hp, attack, defense, spAttack, spDefense, speed },
  };
}

/** 一覧用: 最初の20匹 */
export const POKEMONS: Pokemon[] = Array.from({ length: 20 }, (_, i) => toPokemon(i + 1));

/** 進化ツリー用: 一直線(ヒトカゲ系) */
export const CHARMANDER_LINE: EvolutionNode = {
  pokemon: toPokemon(4),
  evolvesTo: [{ pokemon: toPokemon(5), evolvesTo: [{ pokemon: toPokemon(6), evolvesTo: [] }] }],
};

/** 進化ツリー用: 分岐(イーブイ系) */
export const EEVEE_LINE: EvolutionNode = {
  pokemon: toPokemon(133),
  evolvesTo: [
    { pokemon: toPokemon(134), evolvesTo: [] },
    { pokemon: toPokemon(135), evolvesTo: [] },
    { pokemon: toPokemon(136), evolvesTo: [] },
  ],
};
