import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject, map } from 'rxjs';

const STORAGE_KEY = 'pekemon-zukan:favorites';

/**
 * お気に入りの共有状態。localStorage に永続化する。
 * SSR ではストレージが存在しないため、ブラウザ判定で保護する
 * (サーバでは空集合で描画され、ハイドレーション後に読み込まれる)。
 */
@Injectable({
  providedIn: 'root',
})
export class FavoritesStore {
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private ids$ = new BehaviorSubject<ReadonlySet<number>>(this.load());

  readonly favorites$ = this.ids$.asObservable();
  readonly count$ = this.favorites$.pipe(map(s => s.size));

  toggle(id: number): void {
    const next = new Set(this.ids$.value);
    next.has(id) ? next.delete(id) : next.add(id);
    this.ids$.next(next);
    this.save(next);
  }

  private load(): ReadonlySet<number> {
    if (!this.isBrowser) return new Set();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
    } catch {
      return new Set();
    }
  }

  private save(ids: ReadonlySet<number>): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
    } catch {
      // ストレージ不可(プライベートモード等)でもアプリは動かし続ける
    }
  }
}
