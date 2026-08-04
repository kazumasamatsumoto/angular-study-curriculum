import { InjectionToken, Type } from '@angular/core';

// ─── CMS レスポンスの型(本物の OCC CMS レスポンスの構造を単純化したもの)───

export interface CmsComponentData {
  typeCode: string;             // 「どの部品を出すか」を文字列で指す
  data: Record<string, unknown>; // その部品への入力
}

export interface CmsSlotData {
  position: string;
  components: CmsComponentData[];
}

export interface CmsPageData {
  pageId: string;
  slots: CmsSlotData[];
}

/**
 * typeCode(文字列)→ Angular コンポーネントの対応表。
 * 本物の storefront ではこれが CmsConfig の cmsComponents 設定であり、
 * ConfigModule.withConfig({ cmsComponents: {...} }) で登録・上書きする。
 * 名前が違うだけで構造はこれと同じ。
 */
export const CMS_COMPONENT_MAP = new InjectionToken<Record<string, Type<unknown>>>('CMS_COMPONENT_MAP');
