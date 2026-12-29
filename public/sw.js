// KJapan Service Worker - Offline-First + Realtime Disaster Push Engine
const CACHE_NAME = 'kjapan-v5';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames.map((name) => (name !== CACHE_NAME ? caches.delete(name) : undefined))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  // Never intercept SSE long-lived streams
  if (event.request.url.includes('/api/jma/stream')) return;

  // Navigation fallback for SPA
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match('/index.html').then((res) => res || caches.match('/'))
      )
    );
    return;
  }

  // Network First for APIs with explicit 503 offline fallback
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request).catch(() =>
        new Response(
          JSON.stringify({
            offline: true,
            message: '현재 오프라인 상태입니다. 로컬 저장된 데이터로 동작 중입니다.',
            timestamp: new Date().toISOString()
          }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        )
      )
    );
    return;
  }

  // Cache First for static resources, updating cache in background
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html').then((r) => r || new Response('', { status: 503 })));
    })
  );
});

// Web Push Event Listener
self.addEventListener('push', (event) => {
  let data = {
    title: '🚨 KJapan 긴급 재난 알림',
    body: '일본 기상청 실시간 재난 속보가 수신되었습니다. 탭하여 대피소를 확인하세요.',
    url: '/?alert=live',
    alertLevel: 'WARNING'
  };
  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const safeUrl =
    typeof data.url === 'string' && data.url.startsWith('/') && !data.url.startsWith('//')
      ? data.url
      : '/?alert=live';

  const options = {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    vibrate: [300, 100, 300, 100, 500],
    tag: data.alertId || 'jma-disaster-alert',
    renotify: true,
    requireInteraction: true,
    data: {
      url: safeUrl,
      alertId: data.alertId || null,
      alertLevel: data.alertLevel || 'WARNING'
    },
    actions: [
      { action: 'open', title: '대피소·속보 바로 보기' }
    ]
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// Tap notification -> focus existing KJapan window or launch app immediately
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = event.notification.data?.url;
  const targetUrl =
    typeof rawUrl === 'string' && rawUrl.startsWith('/') && !rawUrl.startsWith('//')
      ? rawUrl
      : '/?alert=live';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.postMessage({
            type: 'OPEN_LIVE_ALERT',
            alertId: event.notification.data?.alertId || null
          });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
