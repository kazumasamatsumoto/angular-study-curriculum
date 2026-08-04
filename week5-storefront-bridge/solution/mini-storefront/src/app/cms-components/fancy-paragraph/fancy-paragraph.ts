import { Component, input } from '@angular/core';

interface ParagraphData {
  text?: string;
}

/**
 * カスタマイズ版 Paragraph(Day 4 の演習)。
 * Paragraph 本体には一切手を触れず、AppModule の CMS_COMPONENT_MAP の
 * 'ParagraphComponent' の右辺をこれに差し替えるだけで画面が変わる。
 * data の契約(ParagraphData)は標準版と同じに保つこと。
 */
@Component({
  selector: 'app-fancy-paragraph',
  standalone: false,
  templateUrl: './fancy-paragraph.html',
  styleUrl: './fancy-paragraph.css',
})
export class FancyParagraph {
  data = input<ParagraphData>({});
}
