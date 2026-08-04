import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, combineLatest, map, of, switchMap } from 'rxjs';
import { Pokemon } from '../../pokemon';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';

// standalone 版で imports に並んでいた AsyncPipe / RouterLink / 各部品は
// すべて AppModule(と BrowserModule / AppRoutingModule)が肩代わりしている
@Component({
  selector: 'app-pokemon-list-page',
  standalone: false,
  templateUrl: './pokemon-list-page.html',
  styleUrl: './pokemon-list-page.css',
})
export class PokemonListPage {
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  private query$ = new BehaviorSubject<string>('');
  readonly selectedType$ = new BehaviorSubject<string | null>(null);
  readonly favOnly$ = new BehaviorSubject<boolean>(false);
  readonly favorites$ = this.favoritesService.favorites$;

  private base$ = this.query$.pipe(
    switchMap(q => (q ? this.service.searchByName(q) : this.service.getListWithDetail())),
    catchError(() => of<Pokemon[]>([])),
  );

  readonly types$ = this.service.getListWithDetail().pipe(
    map(list => [...new Set(list.flatMap(p => p.types))]),
    catchError(() => of<string[]>([])),
  );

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
