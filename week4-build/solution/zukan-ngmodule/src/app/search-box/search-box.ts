import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

// ReactiveFormsModule のインポートは AppModule に移った
@Component({
  selector: 'app-search-box',
  standalone: false,
  templateUrl: './search-box.html',
  styleUrl: './search-box.css',
})
export class SearchBox {
  search = new FormControl('', { nonNullable: true });

  queryChange = outputFromObservable(
    this.search.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      map(q => q.trim()),
    ),
  );
}
