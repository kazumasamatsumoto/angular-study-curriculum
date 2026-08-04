import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/**
 * 画面をまたぐ状態の共有。
 * 画面 A と画面 B は互いを知らない(部品の契約と同じ)。
 * 共有は DI されたサービスに置いた BehaviorSubject 経由で行う。
 * これが NgRx(storefront の状態管理)の原型 — Store とは巨大な BehaviorSubject である。
 */
@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private ids$ = new BehaviorSubject<ReadonlySet<number>>(new Set());

  /** 読み取り専用で公開する(next できるのはこのサービスだけ) */
  readonly favorites$ = this.ids$.asObservable();

  toggle(id: number): void {
    const next = new Set(this.ids$.value);
    next.has(id) ? next.delete(id) : next.add(id);
    this.ids$.next(next);
  }
}
