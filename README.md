# 🐾 Petogram - Социальная сеть для любителей животных

Современное PWA-приложение для владельцев домашних животных, объединяющее социальные функции, геолокацию и систему напоминаний по уходу за питомцами.

## 🌟 Основные возможности

### 📱 PWA функциональность
- ✅ Установка на домашний экран
- ✅ Офлайн работа с Service Worker
- ✅ Push-уведомления
- ✅ Адаптивный дизайн для всех устройств
- ✅ Поддержка Safe Area для iPhone (notch)

### 👥 Социальные функции
- ✅ Регистрация и авторизация пользователей
- ✅ Создание постов с фото и описанием
- ✅ Система лайков с оптимистичными обновлениями
- ✅ Комментарии и ответы на комментарии
- ✅ Подписки на других пользователей
- ✅ Профили пользователей с аватарами
- ✅ Лента постов с сортировкой

### 🗺️ Геолокация и карта
- ✅ Интеграция с Leaflet.js для отображения карты
- ✅ Геометки постов на карте
- ✅ Фильтрация по местоположению
- ✅ Определение текущего местоположения
- ✅ Навигация к профилям авторов с карты

### 🔔 Система уведомлений
- ✅ Push-уведомления о новых комментариях
- ✅ Уведомления об ответах на комментарии
- ✅ Страница просмотра всех уведомлений
- ✅ Отметка уведомлений как прочитанных
- ✅ Фильтрация уведомлений

### ⏰ Напоминания по уходу
- ✅ Создание напоминаний с датой и временем
- ✅ Различные типы напоминаний (кормление, прогулка, ветеринар и др.)
- ✅ Повторяющиеся напоминания (ежедневно, еженедельно, ежемесячно)
- ✅ Приоритеты напоминаний
- ✅ Push-уведомления для напоминаний
- ✅ Привязка к конкретному питомцу

### 🎨 UI/UX
- ✅ Современный Instagram-подобный дизайн
- ✅ Светлая и темная темы
- ✅ Нежная цветовая палитра (белый/бежевый)
- ✅ Адаптивность для мобильных устройств
- ✅ Плавные анимации и переходы
- ✅ Sticky заголовки
- ✅ Оптимизация для iPhone (Safe Area)

### 🔐 Безопасность и аутентификация
- ✅ Firebase Authentication
- ✅ Восстановление пароля
- ✅ Запоминание сессии
- ✅ Защищенные маршруты
- ✅ Валидация форм

## 🏗️ Архитектура приложения

### 📁 Структура проекта

```
Petogram/
├── public/                          # Статические файлы
│   ├── manifest.webmanifest         # PWA манифест
│   ├── sw.js                        # Service Worker
│   └── icons/                       # Иконки PWA
│
├── src/
│   ├── components/                  # Переиспользуемые компоненты
│   │   ├── InstallPWA/             # Компонент установки PWA
│   │   ├── NotificationPermission/  # Запрос разрешений на уведомления
│   │   ├── PostCard/               # Карточка поста
│   │   └── ThemeToggle/            # Переключатель темы
│   │
│   ├── pages/                      # Страницы приложения
│   │   ├── Auth/                   # Аутентификация
│   │   │   ├── Login.jsx           # Страница входа
│   │   │   ├── Register.jsx        # Страница регистрации
│   │   │   ├── ForgotPassword.jsx  # Восстановление пароля
│   │   │   └── TwoFactorSetup.jsx  # 2FA (заготовка)
│   │   │
│   │   ├── Feed/                   # Главная лента
│   │   │   ├── Feed.jsx
│   │   │   └── Feed.module.css
│   │   │
│   │   ├── Compose/                # Создание постов
│   │   │   ├── Compose.jsx
│   │   │   └── Compose.module.css
│   │   │
│   │   ├── Map/                    # Карта
│   │   │   ├── MapYandex.jsx
│   │   │   └── MapYandex.module.css
│   │   │
│   │   ├── UserProfile/            # Профиль пользователя
│   │   │   ├── UserProfile.jsx
│   │   │   └── UserProfile.module.css
│   │   │
│   │   ├── Notifications/          # Уведомления
│   │   │   ├── Notifications.jsx
│   │   │   └── Notifications.module.css
│   │   │
│   │   ├── Reminders/              # Напоминания
│   │   │   ├── Reminders.jsx
│   │   │   └── Reminders.module.css
│   │   │
│   │   ├── Following/              # Подписки
│   │   │   ├── Following.jsx
│   │   │   └── Following.module.css
│   │   │
│   │   └── SinglePost/             # Отдельный пост
│   │       ├── SinglePost.jsx
│   │       └── SinglePost.module.css
│   │
│   ├── services/                   # Сервисы
│   │   └── firebaseService.js      # Единый сервис для Firebase
│   │
│   ├── config/                     # Конфигурация
│   │   └── firebase.js             # Настройки Firebase
│   │
│   ├── utils/                      # Утилиты
│   │   ├── imageCompression.js     # Сжатие изображений
│   │   └── validation.js           # Валидация файлов
│   │
│   ├── App.jsx                     # Основной компонент
│   ├── App.css                     # Дополнительные стили
│   ├── index.css                   # Глобальные стили
│   └── main.jsx                    # Точка входа
│
├── firebase.json                   # Конфигурация Firebase Hosting
├── .firebaserc                     # Firebase проект
├── firestore.rules                 # Правила Firestore
├── storage.rules                   # Правила Firebase Storage
├── firestore.indexes.json          # Индексы Firestore
├── vite.config.js                  # Конфигурация Vite
└── package.json                    # Зависимости проекта
```

## 🛠️ Технологический стек

### Frontend
- **React 18** - UI библиотека
- **React Router DOM** - Маршрутизация
- **CSS Modules** - Изолированные стили
- **Vite** - Сборщик и dev-сервер
- **Vite PWA Plugin** - PWA функциональность

### Backend & Database
- **Firebase Authentication** - Аутентификация пользователей
- **Firestore Database** - NoSQL база данных
- **Firebase Storage** - Хранение файлов
- **Firebase Hosting** - Хостинг приложения

### Карты и геолокация
- **Leaflet.js** - Интерактивные карты
- **Geolocation API** - Определение местоположения

### Дополнительные библиотеки
- **date-fns** - Работа с датами
- **Workbox** - Service Worker для PWA

## 🔥 Firebase интеграция

### Коллекции Firestore
```javascript
// Структура базы данных
profiles/          # Профили пользователей
├── {userId}
    ├── uid: string
    ├── email: string
    ├── displayName: string
    ├── username: string
    ├── avatarUrl: string
    ├── bio: string
    ├── petType: string
    ├── followersCount: number
    ├── followingCount: number
    ├── postsCount: number
    ├── createdAt: timestamp
    └── updatedAt: timestamp

posts/             # Посты пользователей
├── {postId}
    ├── authorId: string
    ├── authorName: string
    ├── authorAvatar: string
    ├── description: string
    ├── imageUrl: string
    ├── location: object
    ├── tags: array
    ├── likesCount: number
    ├── commentsCount: number
    ├── likes: array
    ├── createdAt: timestamp
    └── updatedAt: timestamp

comments/          # Комментарии к постам
├── {commentId}
    ├── postId: string
    ├── authorId: string
    ├── authorName: string
    ├── authorAvatar: string
    ├── text: string
    └── createdAt: timestamp

commentReplies/    # Ответы на комментарии
├── {replyId}
    ├── commentId: string
    ├── authorId: string
    ├── authorName: string
    ├── authorAvatar: string
    ├── text: string
    └── createdAt: timestamp

notifications/     # Уведомления
├── {notificationId}
    ├── recipientId: string
    ├── type: string ('comment' | 'reply' | 'like')
    ├── postId: string
    ├── commentId: string
    ├── authorId: string
    ├── authorName: string
    ├── message: string
    ├── read: boolean
    └── createdAt: timestamp

reminders/         # Напоминания по уходу
├── {reminderId}
    ├── userId: string
    ├── title: string
    ├── description: string
    ├── date: string
    ├── time: string
    ├── type: string
    ├── repeat: string ('none' | 'daily' | 'weekly' | 'monthly')
    ├── priority: string ('low' | 'medium' | 'high')
    ├── petName: string
    ├── enabled: boolean
    ├── completed: boolean
    ├── nextReminder: timestamp
    ├── createdAt: timestamp
    └── updatedAt: timestamp

follows/           # Система подписок
├── {followId}
    ├── followerId: string
    ├── followingId: string
    └── createdAt: timestamp
```

## 🎨 Дизайн система

### Цветовая палитра
```css
/* Светлая тема */
--primary-color: #667eea;      /* Основной цвет */
--white: #ffffff;              /* Белый */
--off-white: #fafafa;          /* Почти белый */
--light-beige: #f5f5f0;        /* Светло-бежевый */
--beige: #f0f0e6;              /* Бежевый */
--warm-gray: #f8f9fa;          /* Теплый серый */

/* Темная тема */
--white: #1a1a1a;              /* Темный фон */
--off-white: #262626;          /* Темно-серый */
--primary-color: #667eea;      /* Акцент остается */
```

### Адаптивность
- **Desktop**: Полная ширина с ограничениями
- **Tablet**: Адаптированные размеры
- **Mobile**: Оптимизировано для сенсорного управления
- **iPhone**: Поддержка Safe Area и notch

## 🚀 Развертывание

### Локальная разработка
```bash
# Установка зависимостей
npm install

# Запуск dev-сервера
npm run dev

# Сборка для продакшена
npm run build

# Предварительный просмотр сборки
npm run preview
```

### Развертывание на Firebase
```bash
# Сборка приложения
npm run build

# Развертывание
npm run deploy
# или
npx firebase deploy --only hosting
```

### Настройка Firebase
1. Создать проект в Firebase Console
2. Настроить Authentication (Email/Password)
3. Создать Firestore Database
4. Настроить Storage
5. Добавить конфигурацию в `src/config/firebase.js`

## 📊 Производительность

### Оптимизации
- ✅ Lazy loading изображений
- ✅ Оптимистичные обновления UI
- ✅ Сжатие изображений перед загрузкой
- ✅ Service Worker для кеширования
- ✅ CSS-in-JS с модулями для оптимизации
- ✅ Минификация и сжатие ресурсов

### PWA Score
- ✅ Installable
- ✅ Works offline
- ✅ Fast and reliable
- ✅ Engaging

## 🔮 Планы развития

### Ближайшие обновления
- [ ] Видео в постах
- [ ] Истории (Stories)
- [ ] Групповые чаты
- [ ] Расширенные фильтры карты
- [ ] ИИ-рекомендации по уходу

### Долгосрочные планы
- [ ] Мобильное приложение (React Native)
- [ ] Интеграция с ветеринарными клиниками
- [ ] Маркетплейс товаров для животных
- [ ] Система рейтингов и отзывов

## 🤝 Участие в разработке

### Структура коммитов
```
feat: добавить новую функцию
fix: исправить баг
docs: обновить документацию
style: изменения стилей
refactor: рефакторинг кода
test: добавить тесты
```

### Требования к коду
- ESLint для проверки кода
- CSS Modules для стилей
- Семантическая разметка
- Доступность (a11y)

## 📱 Поддерживаемые браузеры

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ iOS Safari 14+
- ✅ Chrome Mobile 90+

## 📄 Лицензия

MIT License - подробности в файле LICENSE

## 🙏 Благодарности

- Firebase за отличную платформу
- Leaflet.js за карты
- React команду за фреймворк
- Vite за быструю сборку
- Сообществу разработчиков за вдохновение

---

**Petogram** - создано с ❤️ для любителей животных

🌐 **Live Demo**: https://petogram-fc579.web.app
📧 **Поддержка**: petogram@example.com
🐾 **Присоединяйтесь к сообществу любителей животных!**