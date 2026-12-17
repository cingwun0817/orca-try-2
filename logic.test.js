import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkPassword,
  getMarriedDays,
  getAnniversary,
  resolveDate,
  stepIndex,
  formatCounter,
  getAlbumPhotos,
  pickCover,
  pickAnotherPhoto,
  recordHeartTap,
  getCacheNames,
  getObsoleteCacheNames,
  isDrivePhotoUrl,
  isCacheableResponse,
} from './logic.js';
import { chapters, coverCandidates } from './content.js';

test('入口密碼：三種格式都通過', () => {
  for (const s of ['20170502', '2017/05/02', '2017-05-02', ' 2017-05-02 ']) assert.equal(checkPassword(s), true, s);
});
test('入口密碼：錯誤輸入不通過', () => {
  for (const s of ['0502', '', '201705021', '2017-05-03']) assert.equal(checkPassword(s), false, s);
});

test('結婚第 N 天：2017-05-02 台灣時間 00:00 是第 1 天；UTC 2017-05-01 16:00 已經算台灣的 5/2', () => {
  assert.equal(getMarriedDays(new Date('2017-05-02T00:00:00+08:00')), 1);
  assert.equal(getMarriedDays(new Date('2017-05-01T16:00:00Z')), 1);
  assert.equal(getMarriedDays(new Date('2017-05-01T15:59:59Z')), 0);
  assert.equal(getMarriedDays(new Date('2017-05-02T23:59:59+08:00')), 1);
  assert.equal(getMarriedDays(new Date('2017-05-03T00:00:00+08:00')), 2);
});

test('結婚第 N 天：閏年 2/29 前後的天數連續', () => {
  const d28 = getMarriedDays(new Date('2020-02-28T12:00:00+08:00'));
  const d29 = getMarriedDays(new Date('2020-02-29T12:00:00+08:00'));
  const d01 = getMarriedDays(new Date('2020-03-01T12:00:00+08:00'));
  assert.equal(d29, d28 + 1);
  assert.equal(d01, d29 + 1);
});

test('週年：台灣時間 5/2 23:59 算週年，5/3 00:00 不算；2017-05-02 當天不算週年（第 0 週年）', () => {
  assert.deepEqual(getAnniversary(new Date('2017-05-02T12:00:00+08:00')), { isAnniversary: false, years: 0 });
  assert.deepEqual(getAnniversary(new Date('2018-05-02T00:00:00+08:00')), { isAnniversary: true, years: 1 });
  assert.deepEqual(getAnniversary(new Date('2026-05-02T23:59:59+08:00')), { isAnniversary: true, years: 9 });
  assert.deepEqual(getAnniversary(new Date('2026-05-03T00:00:00+08:00')), { isAnniversary: false, years: 0 });
  assert.deepEqual(getAnniversary(new Date('2026-05-01T16:00:00Z')), { isAnniversary: true, years: 9 });
});

test('測試日期注入：支援 ?date=YYYY-MM-DD 與 ISO 格式，無效時回傳預設時刻', () => {
  const fallback = new Date('2026-06-01T12:00:00+08:00');
  assert.equal(resolveDate('', fallback), fallback);
  assert.equal(resolveDate('?date=invalid', fallback), fallback);
  const injected = resolveDate('?date=2026-05-02', fallback);
  assert.deepEqual(getAnniversary(injected), { isAnniversary: true, years: 9 });
});

test('燈箱索引輪替：第一張往上一張回到最後一張，最後一張往下一張回到第一張', () => {
  assert.equal(stepIndex(0, -1, 38), 37);
  assert.equal(stepIndex(37, 1, 38), 0);
  assert.equal(stepIndex(2, 1, 38), 3);
  assert.equal(stepIndex(2, -1, 38), 1);
  assert.equal(stepIndex(0, 1, 0), -1);
});

test('燈箱計數：顯示「目前 / 總數」且總數不含隱藏照片', () => {
  const album = getAlbumPhotos(chapters);
  assert.equal(album.length, 38);
  assert.equal(formatCounter(0, album.length), '1 / 38');
  assert.equal(formatCounter(2, album.length), '3 / 38');
  assert.equal(formatCounter(37, album.length), '38 / 38');
  assert.equal(formatCounter(-1, album.length), '');
  assert.equal(formatCounter(38, album.length), '');
  assert.equal(formatCounter(0, 0), '');
});

test('隨機封面：只會從封面候選裡抽，且可注入隨機來源', () => {
  const candidates = [...coverCandidates];
  const seen = new Set();
  for (let i = 0; i < candidates.length; i += 1) {
    const picked = pickCover(candidates, '', () => i / candidates.length);
    assert.ok(candidates.includes(picked));
    seen.add(picked);
  }
  assert.equal(seen.size, candidates.length);
  assert.equal(pickCover(candidates, '', () => 1), candidates[candidates.length - 1]);
  assert.equal(pickCover([], '', () => 0), null);
});

test('「再看一張」：從全部照片裡抽，不會連續抽到同一張', () => {
  const album = getAlbumPhotos(chapters);
  const current = album[0];
  for (const r of [0, 0.25, 0.5, 0.75, 0.9999, 1]) {
    const next = pickAnotherPhoto(album, current, '', () => r);
    assert.ok(album.includes(next));
    assert.notEqual(next, current);
  }
  assert.equal(pickAnotherPhoto(['ONLY_ONE'], 'ONLY_ONE', '', () => 0), 'ONLY_ONE');
});

test('隨機抽選：隱藏照片永遠不會被抽到', () => {
  const candidates = ['A', 'HIDDEN', 'B'];
  for (const r of [0, 0.34, 0.67, 0.99]) {
    assert.notEqual(pickCover(candidates, 'HIDDEN', () => r), 'HIDDEN');
  }
  assert.equal(pickCover(['HIDDEN'], 'HIDDEN', () => 0), null);

  const album = ['A', 'HIDDEN', 'B'];
  for (const r of [0, 0.49, 0.5, 0.99]) {
    const next = pickAnotherPhoto(album, 'A', 'HIDDEN', () => r);
    assert.equal(next, 'B');
  }
  assert.equal(pickAnotherPhoto(['HIDDEN'], 'A', 'HIDDEN', () => 0), null);
});

test('♡ 彩蛋連點：3 秒內連點五下才解鎖，剛好 3000ms 邊界算在內', () => {
  let state = { timestamps: [], unlocked: false };
  for (const t of [0, 500, 1000, 2000]) {
    state = recordHeartTap(state.timestamps, t);
    assert.equal(state.unlocked, false);
  }
  state = recordHeartTap(state.timestamps, 3000);
  assert.equal(state.unlocked, true);
  assert.equal(state.timestamps.length, 5);
});

test('♡ 彩蛋連點：超過 3 秒會把過期點擊清掉並重新計算', () => {
  let state = { timestamps: [], unlocked: false };
  for (const t of [0, 500, 1000, 2000]) {
    state = recordHeartTap(state.timestamps, t);
  }
  // 3001ms 時，t=0 已超過 3 秒被移除，只剩 4 下
  state = recordHeartTap(state.timestamps, 3001);
  assert.equal(state.unlocked, false);
  assert.deepEqual(state.timestamps, [500, 1000, 2000, 3001]);

  // 再點一下在 3400ms，[500, 1000, 2000, 3001, 3400] 全在 3 秒內，解鎖
  state = recordHeartTap(state.timestamps, 3400);
  assert.equal(state.unlocked, true);

  // 停頓超過 3 秒後重新計算
  state = recordHeartTap(state.timestamps, 10000);
  assert.equal(state.unlocked, false);
  assert.deepEqual(state.timestamps, [10000]);
});

test('SW 快取版本：更新版本後會找出舊的外殼與照片快取，不刪當前與其他來源快取', () => {
  const v1 = getCacheNames('v1');
  const v2 = getCacheNames('v2');
  assert.notEqual(v1.shell, v2.shell);
  assert.notEqual(v1.photos, v2.photos);

  const existing = [v1.shell, v1.photos, v2.shell, v2.photos, 'other-site-cache'];
  assert.deepEqual(getObsoleteCacheNames(existing, v2), [v1.shell, v1.photos]);
  assert.deepEqual(getObsoleteCacheNames([v2.shell, v2.photos], v2), []);
});

test('SW 照片網址判斷：只快取 Google Drive 縮圖服務的 HTTPS 網址', () => {
  assert.equal(isDrivePhotoUrl('https://lh3.googleusercontent.com/d/1IBAQMRETHBcjv5WW-jbCSulEEUh7ZZlb=w960-rw'), true);
  assert.equal(isDrivePhotoUrl('https://lh3.googleusercontent.com/d/abc=w1600-rw'), true);
  assert.equal(isDrivePhotoUrl('http://lh3.googleusercontent.com/d/abc=w960-rw'), false);
  assert.equal(isDrivePhotoUrl('https://example.com/d/abc=w960-rw'), false);
  assert.equal(isDrivePhotoUrl('not-a-url'), false);
});

test('SW 回應快取判斷：跨網域 opaque response 也要快取，失敗回應不快取', () => {
  assert.equal(isCacheableResponse({ type: 'opaque', ok: false, status: 0 }), true);
  assert.equal(isCacheableResponse({ type: 'basic', ok: true, status: 200 }), true);
  assert.equal(isCacheableResponse({ type: 'cors', ok: true, status: 200 }), true);
  assert.equal(isCacheableResponse({ type: 'basic', ok: false, status: 404 }), false);
  assert.equal(isCacheableResponse({ type: 'error', ok: false, status: 0 }), false);
  assert.equal(isCacheableResponse(null), false);
});
