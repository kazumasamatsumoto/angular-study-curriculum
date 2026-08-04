import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { FavoritesStore } from './services/favorites-store';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private favStore = inject(FavoritesStore);
  readonly favCount$ = this.favStore.count$;
}
