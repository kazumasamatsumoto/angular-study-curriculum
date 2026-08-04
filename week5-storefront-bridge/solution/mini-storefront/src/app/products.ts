import pokemonNames from '../assets/pokemon-gen1-ja.json';

// 図鑑がそのまま「商品カタログ」になる。価格は ID から適当に導出する

export interface Product {
  id: number;
  name: string;
  imageUrl: string;
  price: number;
}

export function getProduct(id: number): Product {
  return {
    id,
    name: pokemonNames.find(n => n.id === id)?.ja ?? `No.${id}`,
    imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
    price: id * 100,
  };
}
