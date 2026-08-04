import { Component, computed, input } from '@angular/core';

// CSS で沼らないよう、タイプ→色はクラス名の対応表で与える(教材方針)
const TYPE_COLORS: Record<string, string> = {
  grass: 'bg-green-500', fire: 'bg-red-500', water: 'bg-blue-500',
  electric: 'bg-yellow-400', poison: 'bg-purple-500', flying: 'bg-sky-400',
  bug: 'bg-lime-500', normal: 'bg-gray-400', ground: 'bg-amber-600',
  fairy: 'bg-pink-300', fighting: 'bg-orange-700', psychic: 'bg-pink-500',
  rock: 'bg-stone-500', ghost: 'bg-indigo-600', ice: 'bg-cyan-300',
  dragon: 'bg-violet-600', steel: 'bg-slate-400', dark: 'bg-neutral-700',
};

const TYPE_LABELS: Record<string, string> = {
  grass: 'くさ', fire: 'ほのお', water: 'みず', electric: 'でんき',
  poison: 'どく', flying: 'ひこう', bug: 'むし', normal: 'ノーマル',
  ground: 'じめん', fairy: 'フェアリー', fighting: 'かくとう', psychic: 'エスパー',
  rock: 'いわ', ghost: 'ゴースト', ice: 'こおり', dragon: 'ドラゴン',
  steel: 'はがね', dark: 'あく',
};

// 現場様式: standalone: false。imports は書かない(AppModule が肩代わりする)
@Component({
  selector: 'app-type-badge',
  standalone: false,
  templateUrl: './type-badge.html',
  styleUrl: './type-badge.css',
})
export class TypeBadge {
  type = input.required<string>();

  color = computed(() => TYPE_COLORS[this.type()] ?? 'bg-gray-300');
  label = computed(() => TYPE_LABELS[this.type()] ?? this.type());
}
