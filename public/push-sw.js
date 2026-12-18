/* Notifications Web Push de Coco (importé par le service worker généré). */
self.addEventListener('push', (event) => {
  let data = { title: 'Quiz du jour prêt 🪙', body: '5 questions t’attendent.' };
  try {
    if (event.data) data = { ...data, ...event.data.json() };
  } catch {
    /* texte par défaut */
  }
  const scope = self.registration.scope;
  // Pastille « 1 » sur l'icône (si l'appareil la gère).
  self.navigator.setAppBadge?.(1).catch(() => undefined);
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: `${scope}icons/pwa-192x192.png`,
      badge: `${scope}icons/pwa-64x64.png`,
      tag: 'coco-daily',
      data: { url: scope },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? self.registration.scope;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => c.url.startsWith(url));
      return open ? open.focus() : self.clients.openWindow(url);
    }),
  );
});
