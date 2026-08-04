import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, filter, map, of, startWith, switchMap } from 'rxjs';
import { GEN1_COUNT, Pokemon, artworkUrl, typeColor } from '../../models/pokemon';
import { PokemonApi } from '../../services/pokemon-api';
import { FavoritesStore } from '../../services/favorites-store';
import { TypeBadge } from '../../components/type-badge/type-badge';
import { StatBar } from '../../components/stat-bar/stat-bar';
import { EvolutionChain } from '../../components/evolution-chain/evolution-chain';

type DetailState =
  | { status: 'loading'; pokemon: null }
  | { status: 'error'; pokemon: null }
  | { status: 'ready'; pokemon: Pokemon };

@Component({
  selector: 'app-detail-page',
  imports: [AsyncPipe, DecimalPipe, RouterLink, TypeBadge, StatBar, EvolutionChain],
  templateUrl: './detail-page.html',
  styleUrl: './detail-page.scss',
})
export class DetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(PokemonApi);
  private favStore = inject(FavoritesStore);

  readonly maxId = GEN1_COUNT;

  private id$ = this.route.paramMap.pipe(
    map(params => Number(params.get('id'))),
    filter(id => Number.isInteger(id) && id > 0),
  );

  readonly state$ = this.id$.pipe(
    switchMap(id =>
      this.api.getDetail(id).pipe(
        map((pokemon): DetailState => ({ status: 'ready', pokemon })),
        startWith({ status: 'loading', pokemon: null } as DetailState),
        catchError(() => of({ status: 'error', pokemon: null } as DetailState)),
      ),
    ),
  );

  readonly species$ = this.id$.pipe(
    switchMap(id => this.api.getSpecies(id).pipe(startWith(null), catchError(() => of(null)))),
  );

  readonly evolution$ = this.id$.pipe(
    switchMap(id => this.api.getEvolutionTree(id).pipe(startWith(null), catchError(() => of(null)))),
  );

  readonly favorites$ = this.favStore.favorites$;

  constructor() {
    this.id$.pipe(takeUntilDestroyed()).subscribe(() => {
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    });
  }

  imageUrl(id: number): string {
    return artworkUrl(id);
  }

  padded(id: number): string {
    return String(id).padStart(3, '0');
  }

  heroBg(types: string[]): string {
    const c1 = typeColor(types[0] ?? 'normal');
    const c2 = typeColor(types[1] ?? types[0] ?? 'normal');
    return `linear-gradient(140deg, ${c1}55 0%, ${c2}30 55%, transparent 100%)`;
  }

  totalStats(p: Pokemon): number {
    const s = p.stats;
    return s.hp + s.attack + s.defense + s.spAttack + s.spDefense + s.speed;
  }

  toggleFavorite(id: number): void {
    this.favStore.toggle(id);
  }

  goTo(id: number): void {
    this.router.navigate(['/pokemon', id]);
  }
}
