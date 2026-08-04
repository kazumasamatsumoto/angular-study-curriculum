import { Component, input } from '@angular/core';

interface ParagraphData {
  text?: string;
}

/** 「標準コンポーネント」のつもり。Day 4 の演習でこれを一切修正せずに差し替える */
@Component({
  selector: 'app-paragraph',
  standalone: false,
  templateUrl: './paragraph.html',
  styleUrl: './paragraph.css',
})
export class Paragraph {
  data = input<ParagraphData>({});
}
