import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl, typeColor } from '../../models/pokemon';
import { TypeBadge } from '../type-badge/type-badge';

@Component({
  selector: 'app-pokemon-card',
  imports: [TypeBadge],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.scss',
})
export class PokemonCard {
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>();

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(4, '0'));

  /** 第1タイプの色を薄く敷いたカード背景 */
  bg = computed(() => {
    const c = typeColor(this.pokemon().types[0] ?? 'normal');
    return `linear-gradient(155deg, ${c}2e 0%, ${c}0a 45%, #ffffff 100%)`;
  });

  onToggle(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.favoriteToggle.emit(this.pokemon().id);
  }
}
