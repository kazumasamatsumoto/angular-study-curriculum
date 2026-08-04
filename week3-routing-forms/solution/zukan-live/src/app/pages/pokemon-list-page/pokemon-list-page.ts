import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';
import { TypeBadge } from '../../type-badge/type-badge';
import { SearchBox } from '../../search-box/search-box';

@Component({
  selector: 'app-pokemon-list-page',
  imports: [AsyncPipe, RouterLink, PokemonCard, TypeBadge, SearchBox],
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  // ─── 状態(それぞれ独立したストリーム)───
  private query$ = new BehaviorSubject<string>('');
  readonly selectedType$ = new BehaviorSubject<string | null>(null);
  readonly favOnly$ = new BehaviorSubject<boolean>(false);
  readonly favorites$ = this.favoritesService.favorites$;

  // 検索語があれば全151匹から検索、なければ一覧20件(どちらもキャッシュ済み)
  private base$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  // フィルタボタン用: 読み込んだ一覧に登場する全タイプ
  readonly types$ = this.service.getListWithDetail().pipe(
    map(list => [...new Set(list.flatMap(p => p.types))]),
    catchError(() => of<string[]>([])),
  );

  // ─── 状態から画面を導出する(宣言的 UI の完成形)───
  readonly filtered$ = combineLatest([this.base$, this.selectedType$, this.favOnly$, this.favorites$]).pipe(
    map(([list, type, favOnly, favorites]) =>
      list
        .filter(p => type === null || p.types.includes(type))
        .filter(p => !favOnly || favorites.has(p.id)),
    ),
  );

  onQuery(q: string): void {
    this.query$.next(q);
  }

  selectType(type: string): void {
    this.selectedType$.next(this.selectedType$.value === type ? null : type);
  }

  toggleFavOnly(): void {
    this.favOnly$.next(!this.favOnly$.value);
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }
}
