import { Component, computed, input } from '@angular/core';

const MAX_STAT = 200; // 第1世代の実質上限に合わせてバーの見栄えを調整

@Component({
  selector: 'app-stat-bar',
  imports: [],
  templateUrl: './stat-bar.html',
  styleUrl: './stat-bar.scss',
})
export class StatBar {
  label = input.required<string>();
  value = input.required<number>();

  percent = computed(() => Math.min(100, (this.value() / MAX_STAT) * 100));

  /** 低い=赤 → 高い=緑 のグラデーション */
  color = computed(() => {
    const hue = (Math.min(this.value(), 150) / 150) * 120;
    return `hsl(${hue}, 72%, 45%)`;
  });
}
