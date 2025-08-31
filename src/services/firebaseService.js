import { 
  collection, 
  doc, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  increment,
  onSnapshot
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, auth, storage } from '../config/firebase';

// Auth Service
export const authService = {
  async register(email, password, displayName, avatarFile = null) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Загружаем аватар если есть
      let avatarUrl = null;
      if (avatarFile) {
        avatarUrl = await storageService.uploadImage(avatarFile, 'avatars');
      }

      // Обновляем профиль пользователя
      await updateProfile(user, {
        displayName: displayName,
        photoURL: avatarUrl
      });

      // Создаем профиль в Firestore с ID пользователя
      await setDoc(doc(db, 'profiles', user.uid), {
        uid: user.uid,
        email: email,
        displayName: displayName,
        username: displayName.toLowerCase().replace(/\s+/g, ''),
        avatarUrl: avatarUrl,
        bio: '',
        petType: '',
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return user;
    } catch (error) {
      console.error('Ошибка при регистрации:', error);
      throw error;
    }
  },

  async login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return userCredential.user;
    } catch (error) {
      console.error('Ошибка при входе:', error);
      throw error;
    }
  },

  async logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Ошибка при выходе:', error);
      throw error;
    }
  },

  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Ошибка при сбросе пароля:', error);
      throw error;
    }
  },

  async getUserProfile(uid) {
    try {
      const docRef = doc(db, 'profiles', uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        return null;
      }
    } catch (error) {
      console.error('Ошибка при получении профиля:', error);
      throw error;
    }
  },

  async updateProfile(uid, profileData) {
    try {
      const docRef = doc(db, 'profiles', uid);
      await updateDoc(docRef, {
        ...profileData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Ошибка при обновлении профиля:', error);
      throw error;
    }
  }
};

// Posts Service
export const postsService = {
  async createPost(postData) {
    try {
      const docRef = await addDoc(collection(db, 'posts'), {
        ...postData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likesCount: 0,
        commentsCount: 0,
        likes: []
      });
      
      console.log('Пост создан с ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Ошибка при создании поста:', error);
      throw error;
    }
  },

  async getAllPosts() {
    try {
      const q = query(collection(db, 'posts'));
      const querySnapshot = await getDocs(q);
      
      // Сортируем посты на клиенте
      const posts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Сортируем по дате создания (новые сначала)
      return posts.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });
    } catch (error) {
      console.error('Ошибка при получении постов:', error);
      throw error;
    }
  },

  async getUserPosts(userId) {
    try {
      const q = query(
        collection(db, 'posts'),
        where('authorId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      
      // Сортируем посты на клиенте
      const posts = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Сортируем по дате создания (новые сначала)
      return posts.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });
    } catch (error) {
      console.error('Ошибка при получении постов пользователя:', error);
      throw error;
    }
  },

  async getPost(postId) {
    try {
      const docRef = doc(db, 'posts', postId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      }
      return null;
    } catch (error) {
      console.error('Ошибка при получении поста:', error);
      throw error;
    }
  },

  async updatePost(postId, updates) {
    try {
      const docRef = doc(db, 'posts', postId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Ошибка при обновлении поста:', error);
      throw error;
    }
  },

  async deletePost(postId) {
    try {
      await deleteDoc(doc(db, 'posts', postId));
    } catch (error) {
      console.error('Ошибка при удалении поста:', error);
      throw error;
    }
  },

  async likePost(postId, userId) {
    try {
      const docRef = doc(db, 'posts', postId);
      await updateDoc(docRef, {
        likes: arrayUnion(userId),
        likesCount: increment(1)
      });
    } catch (error) {
      console.error('Ошибка при лайке поста:', error);
      throw error;
    }
  },

  async unlikePost(postId, userId) {
    try {
      const docRef = doc(db, 'posts', postId);
      await updateDoc(docRef, {
        likes: arrayRemove(userId),
        likesCount: increment(-1)
      });
    } catch (error) {
      console.error('Ошибка при отмене лайка поста:', error);
      throw error;
    }
  },

  async isPostLiked(postId, userId) {
    try {
      const docRef = doc(db, 'posts', postId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const post = docSnap.data();
        return post.likes && post.likes.includes(userId);
      }
      return false;
    } catch (error) {
      console.error('Ошибка при проверке лайка поста:', error);
      return false;
    }
  },

  async getUserProfile(uid) {
    return authService.getUserProfile(uid);
  }
};

// Comments Service
export const commentsService = {
  async addComment(postId, commentData) {
    try {
      const docRef = await addDoc(collection(db, 'comments'), {
        postId: postId,
        ...commentData,
        createdAt: serverTimestamp()
      });
      
      // Обновляем счетчик комментариев в посте
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, {
        commentsCount: increment(1)
      });

      // Отправляем уведомление автору поста (асинхронно, не блокируем)
      const postDoc = await getDoc(postRef);
      if (postDoc.exists()) {
        const postData = postDoc.data();
        if (postData.authorId !== commentData.authorId) {
          sendCommentNotification(postData.authorId, 'comment', docRef.id).catch(error => {
            console.error('Ошибка при отправке уведомления о комментарии:', error);
          });
        }
      }
      
      return docRef.id;
    } catch (error) {
      console.error('Ошибка при добавлении комментария:', error);
      throw error;
    }
  },

  async getPostComments(postId) {
    try {
      const q = query(
        collection(db, 'comments'),
        where('postId', '==', postId)
      );
      const querySnapshot = await getDocs(q);
      
      // Сортируем комментарии на клиенте
      const comments = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Сортируем по дате создания (новые сначала)
      return comments.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });
    } catch (error) {
      console.error('Ошибка при получении комментариев:', error);
      throw error;
    }
  },

  async deleteComment(commentId) {
    try {
      const commentDoc = await getDoc(doc(db, 'comments', commentId));
      if (commentDoc.exists()) {
        const commentData = commentDoc.data();
        
        // Удаляем комментарий
        await deleteDoc(doc(db, 'comments', commentId));
        
        // Обновляем счетчик комментариев в посте
        const postRef = doc(db, 'posts', commentData.postId);
        await updateDoc(postRef, {
          commentsCount: increment(-1)
        });
      }
    } catch (error) {
      console.error('Ошибка при удалении комментария:', error);
      throw error;
    }
  },

  async addReplyToComment(commentId, replyData) {
    try {
      console.log('Добавляем ответ в Firebase:', { commentId, replyData });
      
      const docRef = await addDoc(collection(db, 'commentReplies'), {
        commentId: commentId,
        text: replyData.text,
        authorId: replyData.authorId,
        authorName: replyData.authorName,
        authorAvatar: replyData.authorAvatar,
        createdAt: serverTimestamp()
      });

      console.log('Ответ успешно добавлен в Firebase, ID:', docRef.id);

      // Отправляем уведомление автору комментария (асинхронно, не блокируем)
      // Сначала получаем информацию о комментарии
      const commentDoc = await getDoc(doc(db, 'comments', commentId));
      if (commentDoc.exists()) {
        const commentData = commentDoc.data();
        // Отправляем уведомление автору комментария, но только если это не он сам отвечает
        if (commentData.authorId !== replyData.authorId) {
          sendCommentNotification(commentData.authorId, 'reply', commentId).catch(error => {
            console.error('Ошибка при отправке уведомления:', error);
          });
        }
      }
      
      return docRef.id;
    } catch (error) {
      console.error('Ошибка при добавлении ответа:', error);
      throw error;
    }
  },

  async getCommentReplies(commentId) {
    try {
      console.log('Запрашиваем ответы для комментария:', commentId);
      
      const q = query(
        collection(db, 'commentReplies'),
        where('commentId', '==', commentId)
      );
      
      console.log('Выполняем запрос к Firebase...');
      const querySnapshot = await getDocs(q);
      
      console.log('Получены документы из Firebase:', querySnapshot.docs.length);
      
      const replies = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Документ ответа:', { id: doc.id, ...data });
        return {
          id: doc.id,
          ...data
        };
      });
      
      console.log('Все ответы для комментария', commentId, ':', replies);
      
      const sortedReplies = replies.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateA - dateB; // Ответы в хронологическом порядке
      });
      
      console.log('Отсортированные ответы:', sortedReplies);
      return sortedReplies;
    } catch (error) {
      console.error('Ошибка при получении ответов:', error);
      throw error;
    }
  }
};

// Функция для отправки уведомлений о комментариях
async function sendCommentNotification(recipientId, type, commentId) {
  try {
    let commentData, authorId, authorName, postId, message;
    
    if (type === 'reply') {
      // Для ответов получаем данные из коллекции commentReplies
      const replyQuery = query(
        collection(db, 'commentReplies'),
        where('commentId', '==', commentId)
      );
      const replySnapshot = await getDocs(replyQuery);
      
      if (replySnapshot.empty) return;
      
      // Берем последний ответ (самый новый)
      const replies = replySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const latestReply = replies.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      })[0];
      
      authorId = latestReply.authorId;
      authorName = latestReply.authorName;
      
      // Получаем оригинальный комментарий для получения postId
      const originalCommentDoc = await getDoc(doc(db, 'comments', commentId));
      if (!originalCommentDoc.exists()) return;
      postId = originalCommentDoc.data().postId;
      
      message = `${authorName} ответил на ваш комментарий`;
    } else {
      // Для комментариев получаем данные из коллекции comments
      const commentDoc = await getDoc(doc(db, 'comments', commentId));
      if (!commentDoc.exists()) return;

      commentData = commentDoc.data();
      authorId = commentData.authorId;
      authorName = commentData.authorName;
      postId = commentData.postId;
      
      message = `${authorName} прокомментировал ваш пост`;
    }

    // Создаем уведомление
    await addDoc(collection(db, 'notifications'), {
      recipientId: recipientId,
      type: type, // 'comment' или 'reply'
      postId: postId,
      commentId: commentId,
      authorId: authorId,
      authorName: authorName,
      message: message,
      createdAt: serverTimestamp(),
      read: false
    });

    // Отправляем push-уведомление
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(
          type === 'reply' ? 'Новый ответ на комментарий' : 'Новый комментарий',
          {
            body: message,
            icon: '/petclub-logo.svg',
            badge: '/petclub-logo.svg',
            tag: `comment-${commentId}`,
            requireInteraction: true,
            silent: false,
            vibrate: [200, 100, 200],
            data: {
              url: `/post/${postId}`,
              type: type,
              postId: postId,
              commentId: commentId
            },
            actions: [
              {
                action: 'open',
                title: 'Открыть',
                icon: '/petclub-logo.svg'
              },
              {
                action: 'close',
                title: 'Закрыть'
              }
            ]
          }
        );
        console.log('Push-уведомление отправлено:', message);
      } catch (error) {
        console.error('Ошибка при отправке push-уведомления:', error);
      }
    }
  } catch (error) {
    console.error('Ошибка при отправке уведомления:', error);
  }
}

// Follows Service
export const followsService = {
  async followUser(followerId, followingId) {
    try {
      await addDoc(collection(db, 'follows'), {
        followerId: followerId,
        followingId: followingId,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Ошибка при подписке:', error);
      throw error;
    }
  },

  async unfollowUser(followerId, followingId) {
    try {
      const q = query(
        collection(db, 'follows'),
        where('followerId', '==', followerId),
        where('followingId', '==', followingId)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        await deleteDoc(doc(db, 'follows', querySnapshot.docs[0].id));
      }
    } catch (error) {
      console.error('Ошибка при отписке:', error);
      throw error;
    }
  },

  async isFollowing(followerId, followingId) {
    try {
      const q = query(
        collection(db, 'follows'),
        where('followerId', '==', followerId),
        where('followingId', '==', followingId)
      );
      const querySnapshot = await getDocs(q);
      
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Ошибка при проверке подписки:', error);
      return false;
    }
  },

  async getFollowers(userId) {
    try {
      const q = query(
        collection(db, 'follows'),
        where('followingId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Ошибка при получении подписчиков:', error);
      throw error;
    }
  },

  async getFollowing(userId) {
    try {
      const q = query(
        collection(db, 'follows'),
        where('followerId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Ошибка при получении подписок:', error);
      throw error;
    }
  },

  async getFollowersCount(userId) {
    try {
      const followers = await this.getFollowers(userId);
      return followers.length;
    } catch (error) {
      console.error('Ошибка при получении количества подписчиков:', error);
      return 0;
    }
  },

  async getFollowingCount(userId) {
    try {
      const following = await this.getFollowing(userId);
      return following.length;
    } catch (error) {
      console.error('Ошибка при получении количества подписок:', error);
      return 0;
    }
  }
};

// Reminders Service
export const remindersService = {
  async createReminder(reminderData) {
    try {
      const docRef = await addDoc(collection(db, 'reminders'), {
        ...reminderData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        enabled: reminderData.enabled !== undefined ? reminderData.enabled : true,
        priority: reminderData.priority || 'medium',
        repeat: reminderData.repeat || 'none',
        petName: reminderData.petName || '',
        nextReminder: reminderData.nextReminder || null
      });
      
      console.log('Напоминание создано с ID:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('Ошибка при создании напоминания:', error);
      throw error;
    }
  },

  async getUserReminders(userId) {
    try {
      console.log('Загружаем напоминания для пользователя:', userId);
      
      const q = query(
        collection(db, 'reminders'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      console.log('Найдено документов напоминаний:', querySnapshot.docs.length);
      
      const reminders = querySnapshot.docs.map(doc => {
        const data = doc.data();
        console.log('Документ напоминания:', { id: doc.id, ...data });
        return {
          id: doc.id,
          ...data
        };
      });
      
      console.log('Все напоминания пользователя:', reminders);
      return reminders;
    } catch (error) {
      console.error('Ошибка при получении напоминаний:', error);
      
      // Попробуем запрос без orderBy в случае отсутствия индекса
      try {
        console.log('Пробуем запрос без orderBy...');
        const simpleQuery = query(
          collection(db, 'reminders'),
          where('userId', '==', userId)
        );
        const querySnapshot = await getDocs(simpleQuery);
        
        console.log('Простой запрос: найдено документов:', querySnapshot.docs.length);
        
        const reminders = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Сортируем на клиенте
        return reminders.sort((a, b) => {
          const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
          const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
          return dateB - dateA;
        });
      } catch (fallbackError) {
        console.error('Ошибка и в простом запросе:', fallbackError);
        throw error;
      }
    }
  },

  async updateReminder(reminderId, updates) {
    try {
      const docRef = doc(db, 'reminders', reminderId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Ошибка при обновлении напоминания:', error);
      throw error;
    }
  },

  async deleteReminder(reminderId) {
    try {
      await deleteDoc(doc(db, 'reminders', reminderId));
    } catch (error) {
      console.error('Ошибка при удалении напоминания:', error);
      throw error;
    }
  },

  async scheduleNotification(reminder) {
    try {
      if (!('Notification' in window)) {
        console.log('Уведомления не поддерживаются в этом браузере');
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.log('Разрешение на уведомления не получено');
        return;
      }

      const reminderDate = new Date(`${reminder.date}T${reminder.time || '09:00'}`);
      const now = new Date();
      
      if (reminderDate > now) {
        const timeUntilNotification = reminderDate.getTime() - now.getTime();
        
        setTimeout(() => {
          new Notification('🐾 PetClub - Напоминание', {
            body: `${reminder.title}\n${reminder.description || ''}\n${reminder.petName ? `Питомец: ${reminder.petName}` : ''}`,
            icon: '/petclub-logo.svg',
            tag: reminder.id,
            requireInteraction: true,
            badge: '/petclub-logo.svg',
            silent: false,
            vibrate: [200, 100, 200]
          });
        }, timeUntilNotification);
        
        console.log(`Уведомление запланировано на ${reminderDate.toLocaleString()}`);
      }
    } catch (error) {
      console.error('Ошибка при планировании уведомления:', error);
    }
  },

  async getTodayReminders(userId) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const q = query(
        collection(db, 'reminders'),
        where('userId', '==', userId),
        where('date', '==', today),
        where('completed', '==', false)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Ошибка при получении напоминаний на сегодня:', error);
      throw error;
    }
  }
};

// Storage Service
export const storageService = {
  async uploadImage(file, folder = 'posts') {
    try {
      const timestamp = Date.now();
      const fileName = `${timestamp}_${file.name}`;
      const storageRef = ref(storage, `${folder}/${fileName}`);
      
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      
      return downloadURL;
    } catch (error) {
      console.error('Ошибка при загрузке изображения:', error);
      throw error;
    }
  },

  async deleteImage(imageUrl) {
    try {
      if (!imageUrl) return;
      
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    } catch (error) {
      console.error('Ошибка при удалении изображения:', error);
      throw error;
    }
  }
};
