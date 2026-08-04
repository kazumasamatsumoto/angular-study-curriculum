import { Component, computed, input } from '@angular/core';

interface ProductCarouselData {
  title?: string;
  productIds?: number[];
}

@Component({
  selector: 'app-product-carousel',
  standalone: false,
  templateUrl: './product-carousel.html',
  styleUrl: './product-carousel.css',
})
export class ProductCarousel {
  data = input<ProductCarouselData>({});

  productIds = computed(() => this.data().productIds ?? []);
}
