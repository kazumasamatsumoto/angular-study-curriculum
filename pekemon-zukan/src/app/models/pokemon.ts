import namesJson from '../../data/pokemon-gen1-ja.json';

export const GEN1_COUNT = 151;
export const ALL_IDS: readonly number[] = Array.from({ length: GEN1_COUNT }, (_, i) => i + 1);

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
  nameJa: string;
  nameEn: string;
  types: string[];
  stats: PokemonStats;
  heightM: number;
  weightKg: number;
}

export interface SpeciesInfo {
  genus: string;  // 例: たねポケモン
  flavor: string; // 図鑑説明文
}

export interface EvolutionNode {
  id: number;
  name: string;
  evolvesTo: EvolutionNode[];
}

// ─── タイプ定義(公式配色ベース)───

export interface TypeMeta {
  ja: string;
  color: string;
}

export const TYPE_META: Record<string, TypeMeta> = {
  normal:   { ja: 'ノーマル',   color: '#9fa19f' },
  fire:     { ja: 'ほのお',     color: '#e62829' },
  water:    { ja: 'みず',       color: '#2980ef' },
  electric: { ja: 'でんき',     color: '#f0b800' },
  grass:    { ja: 'くさ',       color: '#3fa129' },
  ice:      { ja: 'こおり',     color: '#21b5c9' },
  fighting: { ja: 'かくとう',   color: '#e56f00' },
  poison:   { ja: 'どく',       color: '#9141cb' },
  ground:   { ja: 'じめん',     color: '#915121' },
  flying:   { ja: 'ひこう',     color: '#5f8fdd' },
  psychic:  { ja: 'エスパー',   color: '#ef4179' },
  bug:      { ja: 'むし',       color: '#91a119' },
  rock:     { ja: 'いわ',       color: '#8a8156' },
  ghost:    { ja: 'ゴースト',   color: '#704170' },
  dragon:   { ja: 'ドラゴン',   color: '#5060e1' },
  dark:     { ja: 'あく',       color: '#624d4e' },
  steel:    { ja: 'はがね',     color: '#5f869c' },
  fairy:    { ja: 'フェアリー', color: '#e26fe2' },
};

/** 第1世代(現行データ)に1匹以上いるタイプ。あく のみ0匹なので除外 */
export const GEN1_TYPES: readonly string[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
  'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'steel', 'fairy',
];

export function typeJa(type: string): string {
  return TYPE_META[type]?.ja ?? type;
}

export function typeColor(type: string): string {
  return TYPE_META[type]?.color ?? '#9fa19f';
}

// ─── 名前・画像(同梱データ。追加リクエスト不要)───

export function artworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function nameJa(id: number): string {
  return namesJson.find(n => n.id === id)?.ja ?? `No.${id}`;
}

export function nameEn(id: number): string {
  return namesJson.find(n => n.id === id)?.en ?? '';
}

/** 日本語・英語・図鑑番号のどれでも検索できる */
export function searchIds(query: string): number[] {
  const raw = query.trim();
  if (!raw) return [...ALL_IDS];
  const lower = raw.toLowerCase();
  const asNumber = Number(raw);
  return namesJson
    .filter(n =>
      n.ja.includes(raw) ||
      n.en.includes(lower) ||
      (Number.isInteger(asNumber) && n.id === asNumber),
    )
    .map(n => n.id);
}
