import { Component, computed, input } from '@angular/core';
import { EvolutionNode, artworkUrl } from '../pokemon';

@Component({
  selector: 'app-evolution-tree',
  imports: [], // 自分自身は import 不要(同じクラス内なので参照できる)
  templateUrl: './evolution-tree.html',
  styleUrl: './evolution-tree.css',
})
export class EvolutionTree {
  // 契約: ノードを1つ受け取る。ツリー全体の形は知らない(再帰が勝手に処理する)
  node = input.required<EvolutionNode>();

  imageUrl = computed(() => artworkUrl(this.node().pokemon.id));
}
