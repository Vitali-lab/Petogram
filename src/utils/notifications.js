export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    alert("Браузер не поддерживает уведомления");
    return false;
  }
  const permission = await Notification.requestPermission();
  return permission === "granted";
}

export function showLocalNotification(title, options) {
  if (Notification.permission === "granted") {
    navigator.serviceWorker.ready.then((reg) => {
      reg.showNotification(title, options);
    });
  }
}
