import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPassword } from './logic.js';

test('入口密碼：三種格式都通過', () => {
  for (const s of ['20170502', '2017/05/02', '2017-05-02', ' 2017-05-02 ']) assert.equal(checkPassword(s), true, s);
});
test('入口密碼：錯誤輸入不通過', () => {
  for (const s of ['0502', '', '201705021', '2017-05-03']) assert.equal(checkPassword(s), false, s);
});
