import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stat-bar',
  imports: [],
  templateUrl: './stat-bar.html',
  styleUrl: './stat-bar.css',
})
export class StatBar {
  // 契約: ラベルと数値(0〜255)だけ。「何のステータスか」は知らない
  label = input.required<string>();
  value = input.required<number>();

  percent = computed(() => Math.min(100, (this.value() / 255) * 100));
}
