import {
  CACHE_VERSION,
  SHELL_ASSETS,
  getCacheNames,
  getObsoleteCacheNames,
  isDrivePhotoUrl,
  isCacheableResponse,
} from './logic.js';

const CACHE_NAMES = getCacheNames(CACHE_VERSION);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAMES.shell)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        getObsoleteCacheNames(keys, CACHE_NAMES).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

async function handlePhotoRequest(request) {
  const cache = await caches.open(CACHE_NAMES.photos);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (isCacheableResponse(response)) {
    await cache.put(request, response.clone());
  }
  return response;
}

async function handleShellRequest(request) {
  const cache = await caches.open(CACHE_NAMES.shell);
  try {
    const response = await fetch(request);
    if (isCacheableResponse(response)) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const isNavigate = request.mode === 'navigate';
    const cached = await cache.match(request, { ignoreSearch: isNavigate });
    if (cached) return cached;
    if (isNavigate) {
      return (await cache.match('./index.html')) || (await cache.match('./'));
    }
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  if (isDrivePhotoUrl(request.url)) {
    event.respondWith(handlePhotoRequest(request));
    return;
  }

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    event.respondWith(handleShellRequest(request));
  }
});
