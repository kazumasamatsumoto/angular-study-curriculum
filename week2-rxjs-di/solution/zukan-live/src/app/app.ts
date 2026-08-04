import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { catchError, of } from 'rxjs';
import { PokemonService } from './pokemon-service';
import { PokemonCard } from './pokemon-card/pokemon-card';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, PokemonCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private service = inject(PokemonService);

  // 一覧20件+各詳細(forkJoin 並列取得)。失敗したら null を流して画面を壊さない
  pokemons$ = this.service.getListWithDetail().pipe(
    catchError(() => of(null)),
  );

  // catchError のデモ: 存在しない ID へのアクセス
  broken$ = this.service.getDetail(99999).pipe(
    catchError(() => of(null)),
  );

  // お気に入り(Week 1 と同じく、状態は親が持つ)
  readonly favoriteIds = signal<ReadonlySet<number>>(new Set());

  toggleFavorite(id: number): void {
    const next = new Set(this.favoriteIds());
    next.has(id) ? next.delete(id) : next.add(id);
    this.favoriteIds.set(next);
  }
}
