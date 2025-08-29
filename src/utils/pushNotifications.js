// Утилита для работы с push-уведомлениями

export class PushNotificationManager {
  constructor() {
    this.registration = null
    this.subscription = null
    this.initialized = false
  }

  // Инициализация push-уведомлений
  async initialize() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.log('Push notifications not supported')
        this.initialized = false
        return false
      }

      // Проверяем, есть ли уже зарегистрированный service worker
      if (navigator.serviceWorker.controller) {
        this.registration = await navigator.serviceWorker.ready
      } else {
        // Регистрируем service worker если его нет
        this.registration = await navigator.serviceWorker.register('/src/sw.js')
      }
      
      console.log('Service Worker ready:', this.registration)
      this.initialized = true
      return true
    } catch (error) {
      console.error('Error initializing push notifications:', error)
      this.initialized = false
      return false
    }
  }

  // Запрос разрешения на уведомления
  async requestPermission() {
    try {
      if (!('Notification' in window)) {
        console.log('Notifications not supported')
        return false
      }

      const permission = await Notification.requestPermission()
      console.log('Notification permission:', permission)
      return permission === 'granted'
    } catch (error) {
      console.error('Error requesting notification permission:', error)
      return false
    }
  }

  // Подписка на push-уведомления
  async subscribe() {
    try {
      if (!this.initialized) {
        const initialized = await this.initialize()
        if (!initialized) return null
      }

      const permission = await this.requestPermission()
      if (!permission) {
        console.log('Notification permission denied')
        return null
      }

      // В реальном приложении здесь был бы VAPID ключ
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array('YOUR_VAPID_PUBLIC_KEY')
      })

      this.subscription = subscription
      console.log('Push subscription:', subscription)
      
      return subscription
    } catch (error) {
      console.error('Error subscribing to push notifications:', error)
      return null
    }
  }

  // Отписка от push-уведомлений
  async unsubscribe() {
    try {
      if (this.subscription) {
        await this.subscription.unsubscribe()
        this.subscription = null
        console.log('Unsubscribed from push notifications')
      }
    } catch (error) {
      console.error('Error unsubscribing from push notifications:', error)
    }
  }

  // Отправка локального уведомления
  async showLocalNotification(title, options = {}) {
    try {
      if (!this.initialized) {
        const initialized = await this.initialize()
        if (!initialized) {
          console.log('Cannot show notification - push notifications not initialized')
          return false
        }
      }

      if (!this.registration) {
        console.log('No service worker registration')
        return false
      }

      const defaultOptions = {
        icon: '/vite.svg',
        badge: '/vite.svg',
        tag: 'petogram-notification',
        requireInteraction: false,
        data: {
          url: '/'
        },
        actions: [
          {
            action: 'open',
            title: 'Открыть',
            icon: '/vite.svg'
          },
          {
            action: 'close',
            title: 'Закрыть'
          }
        ]
      }

      await this.registration.showNotification(title, {
        ...defaultOptions,
        ...options
      })

      return true
    } catch (error) {
      console.error('Error showing local notification:', error)
      return false
    }
  }

  // Регистрация периодической синхронизации для напоминаний
  async registerPeriodicSync() {
    try {
      if (!this.initialized) {
        const initialized = await this.initialize()
        if (!initialized) {
          console.log('Cannot register periodic sync - push notifications not initialized')
          return false
        }
      }

      if (!('periodicSync' in this.registration)) {
        console.log('Periodic background sync not supported')
        return false
      }

      const status = await navigator.permissions.query({
        name: 'periodic-background-sync'
      })

      if (status.state === 'granted') {
        await this.registration.periodicSync.register('check-reminders', {
          minInterval: 60 * 1000 // Минимум 1 минута
        })
        console.log('Periodic background sync registered')
        return true
      } else {
        console.log('Periodic background sync permission denied')
        return false
      }
    } catch (error) {
      console.error('Error registering periodic sync:', error)
      return false
    }
  }

  // Регистрация фоновой синхронизации
  async registerBackgroundSync(tag = 'sync-posts') {
    try {
      if (!this.initialized) {
        const initialized = await this.initialize()
        if (!initialized) {
          console.log('Cannot register background sync - push notifications not initialized')
          return false
        }
      }

      if (!('sync' in this.registration)) {
        console.log('Background sync not supported')
        return false
      }

      await this.registration.sync.register(tag)
      console.log('Background sync registered:', tag)
      return true
    } catch (error) {
      console.error('Error registering background sync:', error)
      return false
    }
  }

  // Конвертация VAPID ключа
  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  // Получение текущей подписки
  async getSubscription() {
    try {
      if (!this.initialized) {
        const initialized = await this.initialize()
        if (!initialized) return null
      }

      const subscription = await this.registration.pushManager.getSubscription()
      this.subscription = subscription
      return subscription
    } catch (error) {
      console.error('Error getting subscription:', error)
      return null
    }
  }

  // Проверка поддержки функций
  checkSupport() {
    const support = {
      serviceWorker: 'serviceWorker' in navigator,
      pushManager: 'PushManager' in window,
      notifications: 'Notification' in window,
      periodicSync: 'periodicSync' in window,
      backgroundSync: 'sync' in window
    }

    console.log('Push notification support:', support)
    return support
  }
}

// Создаем глобальный экземпляр
export const pushManager = new PushNotificationManager()

// Утилиты для работы с уведомлениями
export const notificationUtils = {
  // Показать уведомление о напоминании
  async showReminderNotification(reminder) {
    return await pushManager.showLocalNotification(
      reminder.title,
      {
        body: reminder.notes || 'Время для напоминания!',
        icon: '/vite.svg',
        badge: '/vite.svg',
        tag: `reminder-${reminder.id}`,
        requireInteraction: true,
        data: {
          url: '/reminders',
          reminderId: reminder.id
        },
        actions: [
          {
            action: 'complete',
            title: 'Выполнено',
            icon: '/vite.svg'
          },
          {
            action: 'snooze',
            title: 'Отложить',
            icon: '/vite.svg'
          },
          {
            action: 'open',
            title: 'Открыть',
            icon: '/vite.svg'
          }
        ]
      }
    )
  },

  // Показать уведомление о новом посте
  async showNewPostNotification(post) {
    return await pushManager.showLocalNotification(
      `Новый пост от ${post.author}`,
      {
        body: post.content?.substring(0, 100) + '...' || 'Новый пост',
        icon: post.authorAvatar || '/vite.svg',
        badge: '/vite.svg',
        tag: `post-${post.id}`,
        data: {
          url: `/post/${post.id}`,
          postId: post.id
        }
      }
    )
  },

  // Показать уведомление о новом комментарии
  async showCommentNotification(comment, post) {
    return await pushManager.showLocalNotification(
      `Новый комментарий к посту`,
      {
        body: `${comment.author}: ${comment.content}`,
        icon: comment.authorAvatar || '/vite.svg',
        badge: '/vite.svg',
        tag: `comment-${comment.id}`,
        data: {
          url: `/post/${post.id}`,
          commentId: comment.id
        }
      }
    )
  }
}
