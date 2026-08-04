import { Injectable } from '@angular/core';

/**
 * 「標準サービス」のつもりのクラス。
 * storefront 開発の日常は、こういう標準サービスを DI の provider 差し替えで
 * カスタマイズすること(ライブラリのソースはフォークしない)。
 */
@Injectable({
  providedIn: 'root',
})
export class PriceFormatService {
  format(price: number): string {
    return `${price} 円`;
  }
}

/**
 * カスタマイズ版。AppModule の
 *   { provide: PriceFormatService, useClass: JpyPriceFormatService }
 * で標準版と差し替えている。呼ぶ側(ProductTile)は差し替えを知らない。
 */
@Injectable()
export class JpyPriceFormatService extends PriceFormatService {
  private formatter = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });

  override format(price: number): string {
    return this.formatter.format(price);
  }
}
