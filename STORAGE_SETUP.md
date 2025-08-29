# 🔥 Настройка Firebase Storage для Petogram

## 📋 Проблема

Ошибка при загрузке файлов в Firebase Storage:
```
Firebase Storage: User does not have permission to access 'avatars/...'. (storage/unauthorized)
```

## 🚀 Решение

### 1. Публикация правил Storage

#### Через Firebase Console:
1. Перейдите в [Firebase Console](https://console.firebase.google.com/)
2. Выберите проект `petogram-fc579`
3. Перейдите в **Storage** → **Rules**
4. Замените правила на:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Разрешаем доступ ко всем файлам для авторизованных пользователей
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

5. Нажмите **"Опубликовать"**

#### Через Firebase CLI:
```bash
firebase deploy --only storage
```

### 2. Проверка настройки Storage

1. **Убедитесь, что Storage включен:**
   - Storage → Обзор
   - Должен быть статус "Активен"

2. **Проверьте правила:**
   - Storage → Rules
   - Правила должны быть опубликованы

3. **Проверьте CORS настройки:**
   - Storage → Rules → CORS
   - Добавьте если нужно:
   ```json
   [
     {
       "origin": ["http://localhost:5173", "http://localhost:5177"],
       "method": ["GET", "POST", "PUT", "DELETE"],
       "maxAgeSeconds": 3600
     }
   ]
   ```

### 3. Структура файлов

Приложение использует следующую структуру Storage:

```
petogram-fc579.appspot.com/
├── avatars/           # Аватары пользователей
│   └── {timestamp}_{filename}
├── posts/            # Изображения постов
│   └── {timestamp}_{filename}
└── images/           # Общие изображения
    └── {timestamp}_{filename}
```

### 4. Тестирование загрузки

1. **Зарегистрируйтесь** с аватаром
2. **Создайте пост** с изображением
3. **Проверьте** что файлы появились в Storage

## 🔧 Устранение проблем

### Ошибка "storage/unauthorized"
- ✅ Убедитесь, что пользователь авторизован
- ✅ Проверьте, что правила Storage опубликованы
- ✅ Очистите кэш браузера

### Ошибка "storage/object-not-found"
- ✅ Проверьте правильность пути к файлу
- ✅ Убедитесь, что файл существует в Storage

### Ошибка CORS
- ✅ Добавьте CORS правила в Storage
- ✅ Проверьте домены в настройках

## 📊 Текущие правила

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Разрешаем доступ ко всем файлам для авторизованных пользователей
    match /{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

**Эти правила:**
- ✅ Разрешают чтение всем пользователям
- ✅ Разрешают запись только авторизованным пользователям
- ✅ Простые и понятные
- ✅ Подходят для разработки

## 🔒 Безопасность для продакшена

Для продакшена рекомендуется более строгие правила:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Аватары пользователей
    match /avatars/{userId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && 
                   request.auth.uid == userId &&
                   request.resource.size < 5 * 1024 * 1024 &&
                   request.resource.contentType.matches('image/.*');
    }
    
    // Изображения постов
    match /posts/{postId}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null && 
                   request.resource.size < 10 * 1024 * 1024 &&
                   request.resource.contentType.matches('image/.*');
    }
  }
}
```

## 📞 Поддержка

Если проблемы остаются:
1. Проверьте логи в Firebase Console
2. Убедитесь, что все сервисы включены
3. Проверьте конфигурацию проекта
4. Очистите кэш браузера
