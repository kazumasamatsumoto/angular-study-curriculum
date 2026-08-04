import { Component, inject } from '@angular/core';
import { catchError, of } from 'rxjs';
import { CmsService } from '../../cms-service';

/**
 * ページコンポーネントは「CMS にページ構成を聞いて、スロットを並べる」だけ。
 * 何がどこに表示されるかは、コードではなく CMS データ(cms/homepage.json)が決める。
 */
@Component({
  selector: 'app-home-page',
  standalone: false,
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private cms = inject(CmsService);

  page$ = this.cms.getPage('homepage').pipe(catchError(() => of(null)));
}
