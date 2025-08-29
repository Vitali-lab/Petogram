# 🔥 Настройка Firebase для Petogram

## 📋 Требования

1. **Firebase проект** - создан в [Firebase Console](https://console.firebase.google.com/)
2. **Включенные сервисы:**
   - Authentication (Email/Password)
   - Firestore Database
   - Storage

## 🚀 Пошаговая настройка

### 1. Создание проекта Firebase

1. Перейдите в [Firebase Console](https://console.firebase.google.com/)
2. Нажмите "Создать проект"
3. Введите название: `petogram-fc579`
4. Следуйте инструкциям мастера

### 2. Настройка Authentication

1. В боковом меню выберите "Authentication"
2. Перейдите на вкладку "Sign-in method"
3. Включите "Email/Password"
4. Настройте дополнительные методы при необходимости

### 3. Настройка Firestore Database

1. В боковом меню выберите "Firestore Database"
2. Нажмите "Создать базу данных"
3. Выберите "Начать в тестовом режиме"
4. Выберите ближайший регион (например, europe-west3)

### 4. Настройка Storage

1. В боковом меню выберите "Storage"
2. Нажмите "Начать"
3. Выберите "Начать в тестовом режиме"
4. Выберите тот же регион, что и для Firestore

### 5. Публикация правил безопасности

#### Firestore Rules (firestore.rules)
```bash
firebase deploy --only firestore:rules
```

#### Storage Rules (storage.rules)
```bash
firebase deploy --only storage
```

### 6. Настройка CORS для Storage

Для решения CORS ошибок добавьте в Firebase Console:

1. Перейдите в Storage → Rules
2. Убедитесь, что правила опубликованы
3. В разделе "CORS" добавьте:
   ```
   [
     {
       "origin": ["http://localhost:5173", "http://localhost:5177"],
       "method": ["GET", "POST", "PUT", "DELETE"],
       "maxAgeSeconds": 3600
     }
   ]
   ```

### 7. Проверка конфигурации

Убедитесь, что в `src/config/firebase.js` указаны правильные данные:

```javascript
const firebaseConfig = {
    apiKey: "ваш-api-key",
    authDomain: "petogram-fc579.firebaseapp.com",
    projectId: "petogram-fc579",
    storageBucket: "petogram-fc579.firebasestorage.app",
    messagingSenderId: "ваш-sender-id",
    appId: "ваш-app-id",
    measurementId: "ваш-measurement-id"
};
```

## 🔧 Устранение проблем

### CORS ошибки
1. Убедитесь, что правила Storage опубликованы
2. Проверьте настройки CORS в Firebase Console
3. Очистите кэш браузера

### Ошибки доступа
1. Проверьте, что пользователь авторизован
2. Убедитесь, что правила Firestore опубликованы
3. Проверьте логи в Firebase Console

### Проблемы с загрузкой файлов
1. Проверьте размер файла (максимум 10MB)
2. Убедитесь, что файл имеет правильный MIME-тип
3. Проверьте права доступа в правилах Storage

## 📱 Тестирование

1. Запустите приложение: `npm run dev`
2. Зарегистрируйтесь с новым аккаунтом
3. Создайте пост с изображением
4. Проверьте, что файл загрузился в Storage
5. Убедитесь, что пост сохранился в Firestore

## 🔒 Безопасность

⚠️ **Важно:** Правила в тестовом режиме разрешают всем доступ к данным. Для продакшена настройте более строгие правила безопасности.

## 📞 Поддержка

Если проблемы остаются:
1. Проверьте логи в Firebase Console
2. Убедитесь, что все сервисы включены
3. Проверьте конфигурацию проекта
