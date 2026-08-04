import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  BehaviorSubject, Observable, catchError, combineLatest, debounceTime,
  distinctUntilChanged, forkJoin, map, of, shareReplay, startWith, switchMap, tap,
} from 'rxjs';
import { ALL_IDS, ALL_TYPES, GENERATIONS, Generation, Pokemon, searchIds } from '../../models/pokemon';
import { PokemonApi } from '../../services/pokemon-api';
import { FavoritesStore } from '../../services/favorites-store';
import { PokemonCard } from '../../components/pokemon-card/pokemon-card';
import { TypeBadge } from '../../components/type-badge/type-badge';

@Component({
  selector: 'app-list-page',
  imports: [AsyncPipe, RouterLink, ReactiveFormsModule, PokemonCard, TypeBadge],
  templateUrl: './list-page.html',
  styleUrl: './list-page.scss',
})
export class ListPage {
  private api = inject(PokemonApi);
  private favStore = inject(FavoritesStore);

  readonly PAGE_SIZE = 24;
  readonly types = ALL_TYPES;
  readonly generations = GENERATIONS;
  readonly skeletons = Array.from({ length: 12 });

  // ─── 入力状態 ───
  readonly searchControl = new FormControl('', { nonNullable: true });
  private query$ = this.searchControl.valueChanges.pipe(
    debounceTime(250),
    map(q => q.trim()),
    distinctUntilChanged(),
    startWith(''),
  );

  readonly selectedType$ = new BehaviorSubject<string | null>(null);
  readonly selectedGen$ = new BehaviorSubject<Generation | null>(null);
  readonly favOnly$ = new BehaviorSubject<boolean>(false);
  readonly page$ = new BehaviorSubject<number>(0);
  readonly favorites$ = this.favStore.favorites$;

  // フィルタが変わったらページを先頭に戻す
  private filters$ = combineLatest([this.query$, this.selectedType$, this.selectedGen$, this.favOnly$]).pipe(
    tap(() => this.page$.next(0)),
  );

  // ─── 状態から導出される一覧 ───
  private ids$ = combineLatest([this.filters$, this.favorites$]).pipe(
    switchMap(([[query, type, gen, favOnly], favorites]) => {
      const base$: Observable<number[]> = type
        ? this.api.getIdsByType(type).pipe(catchError(() => of<number[]>([])))
        : of([...ALL_IDS]);
      return base$.pipe(
        map(ids => {
          const matched = new Set(searchIds(query));
          return ids
            .filter(id => matched.has(id))
            .filter(id => !gen || (id >= gen.from && id <= gen.to))
            .filter(id => !favOnly || favorites.has(id));
        }),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly total$ = this.ids$.pipe(map(ids => ids.length));
  readonly pageCount$ = this.ids$.pipe(map(ids => Math.max(1, Math.ceil(ids.length / this.PAGE_SIZE))));

  /** 表示中ページの詳細のみ並列取得(null = 読み込み中) */
  readonly pokemons$: Observable<Pokemon[] | null> = combineLatest([this.ids$, this.page$]).pipe(
    switchMap(([ids, page]) => {
      const slice = ids.slice(page * this.PAGE_SIZE, (page + 1) * this.PAGE_SIZE);
      if (slice.length === 0) return of<Pokemon[]>([]);
      return forkJoin(slice.map(id => this.api.getDetail(id))).pipe(
        startWith(null),
        catchError(() => of<Pokemon[]>([])),
      );
    }),
  );

  selectType(type: string): void {
    this.selectedType$.next(this.selectedType$.value === type ? null : type);
  }

  selectGen(gen: Generation): void {
    this.selectedGen$.next(this.selectedGen$.value?.gen === gen.gen ? null : gen);
  }

  toggleFavOnly(): void {
    this.favOnly$.next(!this.favOnly$.value);
  }

  toggleFavorite(id: number): void {
    this.favStore.toggle(id);
  }

  goPage(delta: number, pageCount: number): void {
    const next = this.page$.value + delta;
    if (next >= 0 && next < pageCount) this.page$.next(next);
  }
}
