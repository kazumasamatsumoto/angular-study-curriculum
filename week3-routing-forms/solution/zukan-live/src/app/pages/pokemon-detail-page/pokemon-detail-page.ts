import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { PokemonService } from '../../pokemon-service';
import { FavoritesService } from '../../favorites-service';
import { PokemonCard } from '../../pokemon-card/pokemon-card';
import { EvolutionTree } from '../../evolution-tree/evolution-tree';

@Component({
  selector: 'app-pokemon-detail-page',
  imports: [AsyncPipe, RouterLink, PokemonCard, EvolutionTree],
  templateUrl: './pokemon-detail-page.html',
  styleUrl: './pokemon-detail-page.css',
})
export class PokemonDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(PokemonService);
  private favoritesService = inject(FavoritesService);

  // ルートパラメータもストリーム。/pokemon/25 → /pokemon/26 の遷移で流れてくる
  private id$ = this.route.paramMap.pipe(map(params => Number(params.get('id'))));

  // switchMap: 新しい id が来たら前のリクエストは自動キャンセル(「次へ」連打しても最後の1匹だけ届く)
  readonly pokemon$ = this.id$.pipe(
    switchMap(id => this.service.getDetail(id).pipe(catchError(() => of(null)))),
  );

  readonly evolution$ = this.id$.pipe(
    switchMap(id => this.service.getEvolutionTree(id).pipe(catchError(() => of(null)))),
  );

  readonly favorites$ = this.favoritesService.favorites$;

  constructor() {
    // 手動 subscribe の後始末は takeUntilDestroyed(async パイプは自動なので不要)
    this.id$.pipe(takeUntilDestroyed()).subscribe(() => window.scrollTo({ top: 0 }));
  }

  toggleFavorite(id: number): void {
    this.favoritesService.toggle(id);
  }

  goTo(id: number): void {
    this.router.navigate(['/pokemon', id]);
  }
}
