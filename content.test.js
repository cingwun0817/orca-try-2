import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { photos } from './photos.js';
import { chapters, shareImage, coverCandidates, hiddenPhoto, pwaConfig } from './content.js';

test('38 張照片各出現在章節一次，且都有 Drive ID', () => {
  const all = chapters.flatMap((c) => c.photos);
  assert.equal(all.length, 38);
  assert.equal(new Set(all).size, 38);
  for (const n of all) assert.ok(photos[n]?.id, n);
  assert.ok(chapters.length >= 3 && chapters.length <= 5);
});

test('分享圖、封面候選、隱藏照片都指向存在的照片', () => {
  for (const n of [shareImage, ...coverCandidates, ...(hiddenPhoto ? [hiddenPhoto] : [])]) assert.ok(photos[n], n);
});

test('og:image 是分享圖 1200 寬的絕對網址', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const og = html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.equal(og, `https://lh3.googleusercontent.com/d/${photos[shareImage].id}=w1200-rw`);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
});

test('manifest.webmanifest 與 content.js 的 pwaConfig 一致，使用相對路徑且圖示檔存在', () => {
  const manifest = JSON.parse(readFileSync(new URL('./manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.name, pwaConfig.name);
  assert.equal(manifest.short_name, pwaConfig.shortName);
  assert.equal(manifest.description, pwaConfig.description);
  assert.equal(manifest.theme_color, pwaConfig.themeColor);
  assert.equal(manifest.background_color, pwaConfig.backgroundColor);
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(manifest.icons, pwaConfig.icons);
  for (const icon of manifest.icons) {
    assert.ok(!icon.src.startsWith('/'), `icon path must be relative: ${icon.src}`);
    assert.ok(existsSync(new URL(`./${icon.src}`, import.meta.url)), icon.src);
  }
});
