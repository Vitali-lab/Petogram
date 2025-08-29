import { useState, useEffect } from 'react';
import styles from './InstallPWA.module.css';

export const InstallPWA = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      // Предотвращаем автоматическое показ баннера установки
      e.preventDefault();
      // Сохраняем событие для использования позже
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    const handleAppInstalled = () => {
      console.log('PWA was installed');
      setShowInstallPrompt(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    // Показываем баннер установки
    deferredPrompt.prompt();

    // Ждем ответа пользователя
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    } else {
      console.log('User dismissed the install prompt');
    }

    // Очищаем сохраненное событие
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  const handleDismiss = () => {
    setShowInstallPrompt(false);
    setDeferredPrompt(null);
  };

  if (!showInstallPrompt) return null;

  return (
    <div className={styles.installPrompt}>
      <div className={styles.installContent}>
        <div className={styles.installIcon}>📱</div>
        <div className={styles.installText}>
          <h3>Установить Petogram</h3>
          <p>Добавьте приложение на главный экран для быстрого доступа</p>
        </div>
        <div className={styles.installActions}>
          <button 
            onClick={handleInstallClick}
            className={`btn btnPrimary ${styles.installButton}`}
          >
            Установить
          </button>
          <button 
            onClick={handleDismiss}
            className={`btn ${styles.dismissButton}`}
          >
            Позже
          </button>
        </div>
      </div>
    </div>
  );
};
