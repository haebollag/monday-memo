/* 먼데이 메모장(monday.haebollag.com) 서비스워커
 * 원칙: 네트워크 우선(network-first).
 *  - 온라인이면 항상 서버의 최신 index.html·에셋을 받아 온다(새 배포가 바로 반영됨).
 *  - 오프라인일 때만 캐시에 남은 마지막 판을 보여 준다.
 *  - api.monday.com 등 외부(다른 origin) 요청과 POST 등 비-GET 요청은 절대 건드리지도, 캐싱하지도 않는다.
 */
const CACHE = 'monday-memo-v1';
const PRECACHE = ['/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                      // API POST 등은 손대지 않음
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;       // api.monday.com 등 외부 요청은 절대 캐싱/가로채지 않음

  const isNavigation = req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html';

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(isNavigation ? '/index.html' : req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => {
        // 오프라인: 캐시 우선, 없으면 index.html(마지막 화면) fallback
        return caches.match(isNavigation ? '/index.html' : req, { ignoreSearch: false })
          .then((hit) => hit || (isNavigation ? caches.match('/') : null) || caches.match('/index.html'))
          .then((hit) => hit || new Response(
            '<!DOCTYPE html><meta charset="utf-8"><title>오프라인</title><p style="font-family:sans-serif;padding:24px">오프라인 상태예요. 인터넷에 연결되면 자동으로 다시 불러옵니다.</p>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          ));
      })
  );
});
