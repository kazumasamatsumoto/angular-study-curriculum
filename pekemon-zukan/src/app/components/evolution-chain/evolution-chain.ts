import { Component, computed, input, output } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../../models/pokemon';

/** 進化ツリー。分岐進化(イーブイ等)に対応するため再帰コンポーネントになっている */
@Component({
  selector: 'app-evolution-chain',
  imports: [],
  templateUrl: './evolution-chain.html',
  styleUrl: './evolution-chain.scss',
})
export class EvolutionChain {
  node = input.required<EvolutionNode>();
  /** いま表示中のポケモン(強調表示用) */
  currentId = input<number | null>(null);
  select = output<number>();

  imageUrl = computed(() => artworkUrl(this.node().id));
}
