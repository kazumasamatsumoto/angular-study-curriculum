import { Component, computed, input } from '@angular/core';

interface ProductGridData {
  title?: string;
  productIds?: number[];
}

/**
 * 週末課題の解答例。
 * 追加時に触ったのは (1) このコンポーネントの新規作成
 * (2) AppModule の declarations と CMS_COMPONENT_MAP への登録
 * (3) CMS JSON への追記 — の3点だけ。既存コンポーネントは無修正。
 */
@Component({
  selector: 'app-product-grid',
  standalone: false,
  templateUrl: './product-grid.html',
  styleUrl: './product-grid.css',
})
export class ProductGrid {
  data = input<ProductGridData>({});

  productIds = computed(() => this.data().productIds ?? []);
}
