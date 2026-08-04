import { Component, input } from '@angular/core';

interface BannerData {
  text?: string;
  subText?: string;
}

@Component({
  selector: 'app-banner',
  standalone: false,
  templateUrl: './banner.html',
  styleUrl: './banner.css',
})
export class Banner {
  // CMS コンポーネントの契約: CMS の data をそのまま受け取る
  data = input<BannerData>({});
}
