import { Component } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';

@Component({
  selector: 'app-search-box',
  imports: [ReactiveFormsModule],
  templateUrl: './search-box.html',
  styleUrl: './search-box.css',
})
export class SearchBox {
  // 入力もストリームである。打鍵 → debounce → 重複除去 → 整形、まで部品の中で完結させる
  search = new FormControl('', { nonNullable: true });

  // 契約: 確定した検索語を通知するだけ。検索の実行方法(API か JSON か)は知らない
  queryChange = outputFromObservable(
    this.search.valueChanges.pipe(
      debounceTime(300),          // 打鍵が止まるまで待つ
      distinctUntilChanged(),     // 同じ値なら流さない
      map(q => q.trim()),
    ),
  );
}
