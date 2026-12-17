// 純邏輯模組：不碰 DOM，是唯一的測試接縫。

const TAIPEI_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Taipei',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const MS_PER_DAY = 86_400_000;
const WEDDING_YEAR = 2017;
const WEDDING_MONTH = 5;
const WEDDING_DAY = 2;
const WEDDING_UTC_MS = Date.UTC(WEDDING_YEAR, WEDDING_MONTH - 1, WEDDING_DAY);

function getTaipeiDateParts(date = new Date()) {
  const parts = TAIPEI_FORMATTER.formatToParts(date);
  const map = Object.fromEntries(parts.map((p) => [p.type, Number(p.value)]));
  return { year: map.year, month: map.month, day: map.day };
}

// 入口密碼：去掉非數字字元後等於結婚日
export const checkPassword = (input) => String(input).replace(/\D/g, '') === '20170502';

// 結婚第 N 天：以 Asia/Taipei 換日，2017-05-02 為第 1 天
export function getMarriedDays(now = new Date()) {
  const { year, month, day } = getTaipeiDateParts(now);
  const todayUtcMs = Date.UTC(year, month - 1, day);
  return Math.floor((todayUtcMs - WEDDING_UTC_MS) / MS_PER_DAY) + 1;
}

// 週年判斷：Asia/Taipei 的 5/2 整天都算，2017-05-02 當天第 0 週年不算週年
export function getAnniversary(now = new Date()) {
  const { year, month, day } = getTaipeiDateParts(now);
  const isMaySecond = month === WEDDING_MONTH && day === WEDDING_DAY;
  const years = isMaySecond ? Math.max(0, year - WEDDING_YEAR) : 0;
  return {
    isAnniversary: isMaySecond && years > 0,
    years,
  };
}

// 從網址參數解析注入的測試日期（例如 ?date=2026-05-02），無效或未提供時回傳 fallback
export function resolveDate(search, fallback = new Date()) {
  if (!search) return fallback;
  const raw = new URLSearchParams(search).get('date');
  if (!raw) return fallback;
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00+08:00` : raw;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

// 燈箱索引輪替：依 delta（如 +1 / -1）在 [0, total - 1] 間循環
export function stepIndex(index, delta, total) {
  if (total <= 0) return -1;
  return (((index + delta) % total) + total) % total;
}

// 燈箱計數顯示：將 0-based 索引轉成「目前 / 總數」（例如 3 / 38）
export function formatCounter(index, total, template = '{current} / {total}') {
  if (total <= 0 || index < 0 || index >= total) return '';
  return template
    .replace('{current}', String(index + 1))
    .replace('{total}', String(total));
}

// 依章節順序攤平相簿照片清單（不含隱藏照片）
export function getAlbumPhotos(chapters) {
  return chapters.flatMap((ch) => ch.photos);
}

function pickRandomItem(pool, random = Math.random) {
  if (!pool.length) return null;
  const r = Number(random());
  const clamped = Number.isFinite(r) ? Math.min(Math.max(r, 0), 1 - Number.EPSILON) : 0;
  return pool[Math.floor(clamped * pool.length)];
}

// 隨機封面：只從封面候選裡抽，且永遠不會抽到隱藏照片
export function pickCover(candidates, hiddenPhoto = '', random = Math.random) {
  const pool = candidates.filter((name) => name && name !== hiddenPhoto);
  return pickRandomItem(pool, random);
}

// 再看一張：從全部照片裡抽，不會跟目前這張相同，且永遠不會抽到隱藏照片
export function pickAnotherPhoto(allPhotos, currentPhoto, hiddenPhoto = '', random = Math.random) {
  const visible = allPhotos.filter((name) => name && name !== hiddenPhoto);
  const pool = visible.filter((name) => name !== currentPhoto);
  return pickRandomItem(pool.length > 0 ? pool : visible, random);
}

// ♡ 彩蛋連點解鎖：只保留 windowMs 內的點擊，累計達 requiredTaps 下即解鎖
export function recordHeartTap(timestamps, now, windowMs = 3000, requiredTaps = 5) {
  const cutoff = now - windowMs;
  const recent = timestamps.filter((t) => t >= cutoff && t <= now);
  recent.push(now);
  return {
    timestamps: recent,
    unlocked: recent.length >= requiredTaps,
  };
}

// PWA Service Worker 快取版本與邏輯
export const CACHE_VERSION = 'v1';
export const SHELL_CACHE_PREFIX = 'album-shell-';
export const PHOTO_CACHE_PREFIX = 'album-photos-';

export const SHELL_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './logic.js',
  './content.js',
  './photos.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

export function getCacheNames(version = CACHE_VERSION) {
  return {
    shell: `${SHELL_CACHE_PREFIX}${version}`,
    photos: `${PHOTO_CACHE_PREFIX}${version}`,
  };
}

export function getObsoleteCacheNames(existingNames, currentNames = getCacheNames()) {
  const active = new Set([currentNames.shell, currentNames.photos]);
  return existingNames.filter((name) => (
    (name.startsWith(SHELL_CACHE_PREFIX) || name.startsWith(PHOTO_CACHE_PREFIX))
    && !active.has(name)
  ));
}

export function isDrivePhotoUrl(urlString) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'https:'
      && url.hostname === 'lh3.googleusercontent.com'
      && url.pathname.startsWith('/d/');
  } catch {
    return false;
  }
}

export function isCacheableResponse(response) {
  if (!response) return false;
  if (response.type === 'opaque') return true;
  return Boolean(response.ok && (response.type === 'basic' || response.type === 'cors'));
}
