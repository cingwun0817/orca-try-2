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
} from './logic.js';
import { chapters } from './content.js';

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
