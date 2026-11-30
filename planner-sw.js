/* Daily Planner service worker: only shows reminder alerts and opens the planner when one is tapped.
   It does not cache anything, so the planner is always the latest version. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => /\/planner/.test(new URL(c.url).pathname));
    if (w) { w.postMessage({ type: 'rem', id }); return w.focus(); }
    return self.clients.openWindow('planner#notes');
  }));
});
