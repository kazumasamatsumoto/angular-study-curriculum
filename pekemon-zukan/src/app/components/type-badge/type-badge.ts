import { Component, computed, input } from '@angular/core';
import { typeColor, typeJa } from '../../models/pokemon';

@Component({
  selector: 'app-type-badge',
  imports: [],
  templateUrl: './type-badge.html',
  styleUrl: './type-badge.scss',
})
export class TypeBadge {
  type = input.required<string>();
  /** フィルタチップなどで大きめに出すとき */
  size = input<'sm' | 'md'>('sm');

  color = computed(() => typeColor(this.type()));
  label = computed(() => typeJa(this.type()));
}
