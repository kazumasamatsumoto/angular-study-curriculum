import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-stat-bar',
  standalone: false,
  templateUrl: './stat-bar.html',
  styleUrl: './stat-bar.css',
})
export class StatBar {
  label = input.required<string>();
  value = input.required<number>();

  percent = computed(() => Math.min(100, (this.value() / 255) * 100));
}
