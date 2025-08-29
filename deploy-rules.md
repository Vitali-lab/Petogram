# Инструкция по публикации правил Firestore

## Проблема
Ошибка 400 (Bad Request) при сохранении ответов на комментарии из-за отсутствия правил безопасности для коллекции `commentReplies`.

## Решение

### 1. Установите Firebase CLI (если не установлен)
```bash
npm install -g firebase-tools
```

### 2. Войдите в Firebase
```bash
firebase login
```

### 3. Опубликуйте правила Firestore
```bash
firebase deploy --only firestore:rules
```

### 4. Альтернативное решение через консоль Firebase

1. Откройте [Firebase Console](https://console.firebase.google.com/)
2. Выберите проект `petogram-fc579`
3. Перейдите в Firestore Database
4. Нажмите на вкладку "Rules"
5. Скопируйте содержимое файла `firestore.rules`
6. Вставьте в редактор правил
7. Нажмите "Publish"

### Текущие правила (временные для разработки)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Временные правила для разработки - разрешаем все операции аутентифицированным пользователям
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

После публикации правил ответы на комментарии должны работать корректно.
