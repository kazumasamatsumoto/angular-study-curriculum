import pokemonNames from '../assets/pokemon-gen1-ja.json';

export interface PokemonListItem {
  id: number;
  name: string; // 日本語名
  imageUrl: string;
}

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function japaneseName(id: number, fallback: string): string {
  return pokemonNames.find(n => n.id === id)?.ja ?? fallback;
}
