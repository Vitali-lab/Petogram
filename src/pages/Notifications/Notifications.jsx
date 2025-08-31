import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, writeBatch } from 'firebase/firestore';
import { db } from '../../config/firebase';
import styles from './Notifications.module.css';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export const Notifications = ({ currentUser }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    setLoading(true);
    console.log('Загружаем уведомления для пользователя:', currentUser.uid);
    
    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedNotifications = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(), // Convert Firestore Timestamp to Date
      }));
      console.log('Получены уведомления:', fetchedNotifications);
      setNotifications(fetchedNotifications);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching notifications:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const markAsRead = async (notificationId) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        read: true,
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!currentUser || notifications.filter(n => !n.read).length === 0) return;

    try {
      const batch = writeBatch(db);
      notifications.filter(n => !n.read).forEach(notification => {
        const notificationRef = doc(db, 'notifications', notification.id);
        batch.update(notificationRef, { read: true });
      });
      await batch.commit();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread' && notification.read) return false;
    if (filter === 'read' && !notification.read) return false;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка уведомлений...</div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>Необходимо войти в систему</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>🔔 Уведомления</h1>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className={styles.markAllButton}>
            Отметить все как прочитанные
          </button>
        )}
      </div>

      <div className={styles.filters}>
        <button
          className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
          onClick={() => setFilter('all')}
        >
          Все ({notifications.length})
        </button>
        <button
          className={`${styles.filterButton} ${filter === 'unread' ? styles.active : ''}`}
          onClick={() => setFilter('unread')}
        >
          Непрочитанные ({unreadCount})
        </button>
        <button
          className={`${styles.filterButton} ${filter === 'read' ? styles.active : ''}`}
          onClick={() => setFilter('read')}
        >
          Прочитанные ({notifications.length - unreadCount})
        </button>
      </div>

      <div className={styles.notificationsList}>
        {filteredNotifications.length === 0 ? (
          <div className={styles.empty}>
            <p>📭 {filter === 'all' ? 'Уведомлений пока нет' : 
                    filter === 'unread' ? 'Нет непрочитанных уведомлений' : 
                    'Нет прочитанных уведомлений'}</p>
          </div>
        ) : (
          filteredNotifications.map(notification => (
            <div
              key={notification.id}
              className={`${styles.notificationCard} ${!notification.read ? styles.unread : ''}`}
              onClick={() => !notification.read && markAsRead(notification.id)}
            >
              <div className={styles.notificationHeader}>
                <div className={styles.notificationIcon}>
                  {notification.type === 'comment' ? '💬' : 
                   notification.type === 'reply' ? '↩️' : '🔔'}
                </div>
                <div className={styles.notificationContent}>
                  <div className={styles.notificationMessage}>
                    {notification.message}
                  </div>
                  <div className={styles.notificationMeta}>
                    <span className={styles.notificationTime}>
                      {notification.createdAt ? 
                        formatDistanceToNow(notification.createdAt, { 
                          addSuffix: true, 
                          locale: ru 
                        }) : 'Только что'}
                    </span>
                    {!notification.read && (
                      <span className={styles.unreadIndicator}>•</span>
                    )}
                  </div>
                </div>
                {notification.postId && (
                  <Link
                    to={`/post/${notification.postId}`}
                    className={styles.viewPostButton}
                    onClick={(e) => e.stopPropagation()}
                  >
                    Перейти к посту
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
