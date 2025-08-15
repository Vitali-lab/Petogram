import { precacheAndRoute } from "workbox-precaching";

precacheAndRoute(self.__WB_MANIFEST);

self.addEventListener("push", (e) => {
  const data = event.data?.json() || {};
  e.waitUntil(
    self.ServiceWorkerRegistration.showNotification(data.title || "Petogram", {
      body: data.body,
      icon: "",
      data: data.data,
    })
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  if (e.notification.data?.url) {
    e.waitUntil(self.clients.openWindow(e.notification.data?.url || "/"));
  }
});
