importScripts('notify-core.js');

const CACHE = 'hanyhub-v8';
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'notify-core.js',
  'notify.js',
  'manifest.webmanifest',
  'data/tasks.json',
  'notifications.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function networkFirst(req) {
  return fetch(req, { cache: 'no-cache' }).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
    }
    return res;
  }).catch(() => caches.match(req));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // كل ملفات التطبيق: الشبكة الأول عشان أي تحديث يبان، والكاش وقت الأوفلاين
  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req).then(r => r || caches.match('index.html')));
    return;
  }
  if (/\.(png|jpg|jpeg|svg|webp|ico)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || networkFirst(req)));
    return;
  }
  e.respondWith(networkFirst(req));
});

/* ---------- الإشعارات ---------- */
async function runNotify() {
  try {
    const r = await self.HubNotifyCore.runCheck({ show: true });
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    list.forEach(c => c.postMessage({ type: 'hub-badge', badge: r.badge }));
    return r;
  } catch (err) {
    return null;
  }
}

self.addEventListener('periodicsync', e => {
  if (e.tag === 'hub-check') e.waitUntil(runNotify());
});

self.addEventListener('sync', e => {
  if (e.tag === 'hub-check') e.waitUntil(runNotify());
});

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'hub-check') e.waitUntil(runNotify());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) {
        if ('focus' in c) {
          if ('navigate' in c) c.navigate(target).catch(() => {});
          return c.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(target);
    })
  );
});

/* لو حبينا نبعت push حقيقي بعدين */
self.addEventListener('push', e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = {}; }
  const title = data.title || 'هاني Hub';
  e.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      tag: data.tag || 'hub-push',
      dir: 'rtl',
      lang: 'ar',
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      data: { url: data.url || './' }
    })
  );
});
