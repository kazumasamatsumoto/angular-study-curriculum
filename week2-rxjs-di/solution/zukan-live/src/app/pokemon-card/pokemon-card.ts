import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';
import { TypeBadge } from '../type-badge/type-badge';
import { StatBar } from '../stat-bar/stat-bar';

@Component({
  selector: 'app-pokemon-card',
  imports: [TypeBadge, StatBar],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCard {
  // ─── 契約(外に見えるのはここだけ)───
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>(); // id を通知するだけ。お気に入り一覧は持たない(親の仕事)

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(3, '0'));
}
