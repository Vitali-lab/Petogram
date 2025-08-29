import React, { useState, useEffect } from 'react';
import styles from './NotificationPermission.module.css';

export const NotificationPermission = ({ onPermissionGranted }) => {
  const [permission, setPermission] = useState('default');
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
      
      // Показываем баннер, если разрешение не предоставлено
      if (Notification.permission === 'default') {
        setShowBanner(true);
      }
    }
  }, []);

  const requestPermission = async () => {
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        setShowBanner(false);
        if (onPermissionGranted) {
          onPermissionGranted();
        }
      }
    } catch (error) {
      console.error('Ошибка при запросе разрешения на уведомления:', error);
    }
  };

  const dismissBanner = () => {
    setShowBanner(false);
  };

  if (!showBanner || permission === 'granted') {
    return null;
  }

  return (
    <div className={styles.banner}>
      <div className={styles.bannerContent}>
        <div className={styles.bannerIcon}>🔔</div>
        <div className={styles.bannerText}>
          <h3>Включите уведомления</h3>
          <p>Получайте напоминания о важных событиях для ваших питомцев</p>
        </div>
        <div className={styles.bannerActions}>
          <button 
            onClick={requestPermission}
            className={styles.allowButton}
          >
            Разрешить
          </button>
          <button 
            onClick={dismissBanner}
            className={styles.dismissButton}
          >
            Позже
          </button>
        </div>
      </div>
    </div>
  );
};
