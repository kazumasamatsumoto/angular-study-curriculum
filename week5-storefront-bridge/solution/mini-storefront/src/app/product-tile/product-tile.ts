import { Component, computed, inject, input } from '@angular/core';
import { Product, getProduct } from '../products';
import { PriceFormatService } from '../price-format';

@Component({
  selector: 'app-product-tile',
  standalone: false,
  templateUrl: './product-tile.html',
  styleUrl: './product-tile.css',
})
export class ProductTile {
  productId = input.required<number>();

  // 価格の書式はサービス任せ。JPY 版に差し替わっていることをこの部品は知らない
  private priceFormat = inject(PriceFormatService);

  product = computed<Product>(() => getProduct(this.productId()));
  price = computed(() => this.priceFormat.format(this.product().price));
}
