import { Component, computed, signal } from '@angular/core';
import { CHARMANDER_LINE, EEVEE_LINE, POKEMONS } from './pokemon';
import { PokemonCard } from './pokemon-card/pokemon-card';
import { TypeBadge } from './type-badge/type-badge';
import { EvolutionTree } from './evolution-tree/evolution-tree';

@Component({
  selector: 'app-root',
  imports: [PokemonCard, TypeBadge, EvolutionTree],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly pokemons = POKEMONS;
  readonly charmanderLine = CHARMANDER_LINE;
  readonly eeveeLine = EEVEE_LINE;

  // データ中に登場する全タイプ(フィルタボタン用)
  readonly allTypes = [...new Set(POKEMONS.flatMap(p => p.types))];

  // ─── 状態は親が持つ。子(カード)は通知してくるだけ ───
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());
  readonly selectedType = signal<string | null>(null);

  // 状態から導出される状態(getter / computed も「組み合わせ」)
  readonly filtered = computed(() => {
    const type = this.selectedType();
    return type === null ? this.pokemons : this.pokemons.filter(p => p.types.includes(type));
  });

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }

  selectType(type: string): void {
    this.selectedType.set(this.selectedType() === type ? null : type);
  }
}
