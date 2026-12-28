// KidGames Service Worker：缓存 app shell，支持离线打开。
const CACHE = 'kidgames-v10';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/questions.js',
  './js/pinyin.js',
  './js/visuals.js',
  './js/store.js',
  './icons/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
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
  if (event.request.method !== 'GET') return;
  // 跨域请求（如 Google Fonts 字体）不拦截：离线时字体加载失败自动回退系统字体，不影响页面
  if (new URL(event.request.url).origin !== self.location.origin) return;
  // 网络优先：有网时永远拿最新版，避免旧缓存让修复迟迟不生效；离线才用缓存
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return res;
    }).catch(() => caches.match(event.request))
  );
});
