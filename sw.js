// Keeps a full copy of the app on the phone, so it opens with no connection,
// even if the website it came from is ever taken down.
const CACHE = 'recall-v11';
const FILES = ['./', 'index.html', 'account.js', 'font.woff2', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('recall-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Answer from the saved copy at once, then refresh it in the background.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const saved = await c.match(key, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => {
      if (r.ok && !r.redirected) c.put(key, r.clone());
      return r;
    });
    if (saved) { e.waitUntil(fresh.catch(() => {})); return saved; }
    return fresh;
  }));
});

/* ---------- reminders ----------
   A knock carries no information. The words are chosen here, on your device, from the forecast the app saved. */
const NOTE = 'stardeck-note', ROLL = 4;
const dayNum = ts => { const d = new Date(ts); d.setHours(d.getHours() - ROLL); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const many = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;

function words(f, now) {
  if (!f || !f.days) return { title: 'Time for a study session', body: 'Open Stardeck to see what is ready.' };
  if (!f.cards) return { title: 'A quiet night to start', body: 'Add your first few cards and Stardeck takes it from there.' };
  const k = Math.max(0, dayNum(now) - f.day), d = f.days[Math.min(k, f.days.length - 1)], next = f.days[Math.min(k + 1, f.days.length - 1)];
  const c = new Date(now), late = !!f.late && ((c.getHours() + 24 - ROLL) % 24) * 60 + c.getMinutes() >= ((+f.late.slice(0, 2) + 24 - ROLL) % 24) * 60 + +f.late.slice(3) - 10;
  const done = k === 0 && f.done, n = d.n, s = d.s, min = f.sec ? Math.max(1, Math.round(n * f.sec / 60)) : 0, time = min ? `About ${many(min, 'minute')}. ` : '';
  if (done && !n) return { title: "You're done for tonight", body: `${s > 1 ? `${s} days in a row. ` : ''}${next.n ? `${many(next.n, 'card')} tomorrow. Sleep well.` : 'Nothing is due tomorrow either. Sleep well.'}`, quiet: true, n };
  if (done) return { title: `${many(n, 'card')} left tonight`, body: `${time}${s ? 'Your streak is already safe, so tomorrow is fine too.' : 'Tomorrow is fine too.'}`, quiet: late, n };
  if (!n) return { title: 'Nothing is due tonight', body: `${s > 1 ? `Your ${s}-day streak is safe. ` : ''}Enjoy the quiet.`, quiet: true, n };
  if (f.ago + k > 3) return { title: 'Your cards are still here', body: `${many(n, 'card')} ${n === 1 ? 'is' : 'are'} ready. Start with just five and stop whenever you like.`, n };
  if (late && s && d.risk) return { title: `Keep your ${s}-day streak`, body: 'One card before bed is enough.', n };
  if (late && s && d.rest) return { title: `${many(n, 'card')} ready, no pressure`, body: `One card keeps your ${s}-day streak going. If you're tired, a rest day covers tonight.`, n };
  return { title: `${many(n, 'card')} ${n === 1 ? 'is' : 'are'} ready`, body: `${time}${s ? `Tonight makes ${many(s + 1, 'day')} in a row.` : 'A few now keeps them from fading.'}${k === 1 && f.morn ? ` See which of last night's ${many(f.morn, 'place')} stayed with you.` : ''}`, n };
}

async function show(m = {}) {
  let w, again = false;
  try {
    const c = await caches.open(NOTE), r = await c.match('note'), f = r && await r.json(), now = Date.now();
    w = words(f, now);
    if (m.show === 'hello') w = { title: 'Reminders are on', body: 'This is how they will look. See you tonight.', n: w.n };
    if (m.show === 'back') w = { title: m.n === 1 ? 'A card is back' : `${m.n} cards are back`, body: 'The short break is over. Try them while they are fresh.', n: w.n };
    const p = await c.match('shown'), was = p && await p.json();
    again = !!was && !m.show && was.t === w.title && now - was.at < 54e5; // the page's clock already said this
    await c.put('shown', new Response(JSON.stringify({ t: w.title, at: now })));
    if (!m.show) await c.put('last', new Response(String(now)));
  } catch { w = w || words(null); }
  const quiet = !!w.quiet || again;
  await self.registration.showNotification(w.title, { body: w.body, icon: 'icon-192.png', tag: m.show === 'back' ? 'stardeck-back' : 'stardeck', renotify: !quiet, silent: quiet });
  try { if (w.n != null && self.navigator.setAppBadge) await (w.n ? self.navigator.setAppBadge(w.n) : self.navigator.clearAppBadge()); } catch {}
}

self.addEventListener('push', e => e.waitUntil(show()));
self.addEventListener('message', e => { if (e.data && e.data.show) e.waitUntil(show(e.data)); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
