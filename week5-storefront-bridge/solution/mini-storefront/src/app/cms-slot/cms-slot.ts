import { Component, Type, inject, input } from '@angular/core';
import { CMS_COMPONENT_MAP, CmsSlotData } from '../cms';

/**
 * スロット描画の核心。
 * CMS が返した typeCode(文字列)を、DI された対応表で Angular コンポーネントに解決し、
 * NgComponentOutlet で動的に生成する。
 */
@Component({
  selector: 'app-cms-slot',
  standalone: false,
  templateUrl: './cms-slot.html',
  styleUrl: './cms-slot.css',
})
export class CmsSlot {
  slot = input.required<CmsSlotData>();

  private map = inject(CMS_COMPONENT_MAP);

  resolve(typeCode: string): Type<unknown> | null {
    return this.map[typeCode] ?? null; // 未知の typeCode は黙って無視(本物と同じ挙動)
  }
}
