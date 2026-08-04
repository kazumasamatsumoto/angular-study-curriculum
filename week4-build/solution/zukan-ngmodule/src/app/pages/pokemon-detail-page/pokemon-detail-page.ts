import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';

@Component({
  selector: 'app-pokemon-detail-page',
  standalone: false,
  templateUrl: './pokemon-detail-page.html',
  styleUrl: './pokemon-detail-page.css',
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  private id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

  readonly pokemon$ = this.id$.pipe(
    switchMap(id => this.service.getDetail(id).pipe(catchError(() => of(null)))),
  );

  readonly evolution$ = this.id$.pipe(
    switchMap(id => this.service.getEvolutionTree(id).pipe(catchError(() => of(null)))),
  );

  readonly favorites$ = this.favoritesService.favorites$;

  constructor() {
    this.id$.pipe(takeUntilDestroyed()).subscribe(() => window.scrollTo({ top: 0 }));
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }

  goTo(id: number): void {
    this.router.navigate(['/pokemon', id]);
  }
}
