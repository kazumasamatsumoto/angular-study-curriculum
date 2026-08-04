import { Component, computed, input, output } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-evolution-tree',
  imports: [],
  templateUrl: './evolution-tree.html',
  styleUrl: './evolution-tree.css',
})
export class EvolutionTree {
  // 契約: ノードを1つ受け取り、クリックされた id を通知する。遷移の方法は知らない(親の仕事)
  node = input.required<EvolutionNode>();
  select = output<number>();

  imageUrl = computed(() => artworkUrl(this.node().id));
}
