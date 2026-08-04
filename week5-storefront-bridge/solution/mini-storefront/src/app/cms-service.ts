import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { CmsPageData } from './cms';

/**
 * CMS のふりをするサービス。
 * 本物はバックエンド(SAP Commerce)の OCC CMS API を叩くが、
 * ここでは静的 JSON(public/cms/*.json)を返す。差し替えても呼ぶ側は変わらない。
 */
@Injectable({
  providedIn: 'root',
})
export class CmsService {
  private http = inject(HttpClient);
  private cache = new Map<string, Observable<CmsPageData>>();

  getPage(pageId: string): Observable<CmsPageData> {
    let cached = this.cache.get(pageId);
    if (!cached) {
      cached = this.http.get<CmsPageData>(`cms/${pageId}.json`).pipe(
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.cache.set(pageId, cached);
    }
    return cached;
  }
}
