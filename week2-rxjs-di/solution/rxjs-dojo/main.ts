// Week 2 Day 1 — RxJS 素振り場(講師用リファレンス)
// 実行: npx tsx watch main.ts
//
// テーマ: すべて「関数を合成している」だけ。

import {
  of, from, interval, firstValueFrom,
  map, filter, take, switchMap, mergeMap, forkJoin, timer,
} from 'rxjs';

// ─────────────────────────────────────────────
// 1. Observable = 「値が(時間をおいて)複数回届く」という約束
// ─────────────────────────────────────────────
console.log('--- 1. subscribe ---');
of(1, 2, 3).subscribe(v => console.log(v)); // 同期的に 1, 2, 3

// ─────────────────────────────────────────────
// 2. pipe = 合成。配列の map / filter と見た目まで同じ
// ─────────────────────────────────────────────
console.log('--- 2. pipe = 合成 ---');
of(1, 2, 3).pipe(
  map(v => v * 10),
  filter(v => v > 15),
).subscribe(console.log); // 20, 30

// 比較: 配列でも同じ形になることを見せる
console.log([1, 2, 3].map(v => v * 10).filter(v => v > 15)); // [20, 30]

// ─────────────────────────────────────────────
// 3. 時間が絡んでも書き方が変わらない(ここが配列との違い)
// ─────────────────────────────────────────────
console.log('--- 3. 時間 ---');
interval(500).pipe(
  take(5),
  map(i => `tick ${i}`),
).subscribe(console.log);

// ─────────────────────────────────────────────
// 4. Promise は「1回だけ届く Observable」
//    await の連鎖 ⇄ pipe の連鎖 が対応する
// ─────────────────────────────────────────────
console.log('--- 4. Promise との相互変換 ---');
from(Promise.resolve('promise から来た値')).subscribe(console.log);
firstValueFrom(of('observable から来た値')).then(console.log);

// ─────────────────────────────────────────────
// 5. switchMap の予習: 「Observable を返す関数」を合成する
//    新しい値が来ると、前の内側 Observable は捨てられる
// ─────────────────────────────────────────────
console.log('--- 5. switchMap vs mergeMap ---');
const fakeRequest = (id: number) => timer(300).pipe(map(() => `response for ${id}`));

// 100ms 間隔で id 0,1,2 のリクエストを発行(レスポンスは 300ms かかる)
interval(100).pipe(
  take(3),
  switchMap(id => fakeRequest(id)),
).subscribe(v => console.log('[switchMap]', v)); // 最後の1件しか届かない(前は自動キャンセル)

interval(100).pipe(
  take(3),
  mergeMap(id => fakeRequest(id)),
).subscribe(v => console.log('[mergeMap] ', v)); // 3件全部届く(キャンセルされない)

// ─────────────────────────────────────────────
// 6. forkJoin = 並列合成(Promise.all に相当)
// ─────────────────────────────────────────────
console.log('--- 6. forkJoin ---');
forkJoin([fakeRequest(1), fakeRequest(2), fakeRequest(3)])
  .subscribe(all => console.log('forkJoin:', all)); // 3件そろってから1回だけ届く
