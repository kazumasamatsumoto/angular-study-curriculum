import { Component, computed, input, output } from '@angular/core';
import { Pokemon, artworkUrl } from '../pokemon';

// standalone 版との差分: imports: [TypeBadge, StatBar] が消えた。
// 誰が肩代わりしているかは AppModule の declarations を見ること
@Component({
  selector: 'app-pokemon-card',
  standalone: false,
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCard {
  pokemon = input.required<Pokemon>();
  favorite = input(false);
  favoriteToggle = output<number>();

  imageUrl = computed(() => artworkUrl(this.pokemon().id));
  paddedId = computed(() => String(this.pokemon().id).padStart(3, '0'));
}
