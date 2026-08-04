import { Component, computed, input, output } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-evolution-tree',
  standalone: false,
  templateUrl: './evolution-tree.html',
  styleUrl: './evolution-tree.css',
})
export class EvolutionTree {
  node = input.required<EvolutionNode>();
  select = output<number>();

  imageUrl = computed(() => artworkUrl(this.node().id));
}
