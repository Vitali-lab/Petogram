import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/firebaseService';
import { auth } from '../../config/firebase';
import styles from './Auth.module.css';

export const TwoFactorSetup = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Проверяем, авторизован ли пользователь
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (!user) {
        navigate('/login');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleEnable2FA = async () => {
    setIsLoading(true);
    setError('');

    try {
      // В реальном приложении здесь была бы настройка 2FA
      // Для демо просто показываем успех
      setSuccess(true);
    } catch (error) {
      console.error('Ошибка настройки 2FA:', error);
      setError('Произошла ошибка при настройке двухфакторной аутентификации');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          <div className={styles.successMessage}>
            <h2>✅ 2FA настроена!</h2>
            <p>
              Двухфакторная аутентификация успешно настроена для вашего аккаунта.
            </p>
            <p>
              Теперь при входе в аккаунт вам потребуется дополнительный код из приложения.
            </p>
            <div className={styles.authActions}>
              <button 
                onClick={() => navigate('/')}
                className={styles.authButton}
              >
                Вернуться на главную
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <h2>🔐 Двухфакторная аутентификация</h2>
          <p>
            Повысьте безопасность вашего аккаунта, настроив двухфакторную аутентификацию
          </p>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.twoFactorInfo}>
          <div className={styles.infoSection}>
            <h3>Что такое 2FA?</h3>
            <p>
              Двухфакторная аутентификация добавляет дополнительный уровень защиты к вашему аккаунту. 
              Помимо пароля, вам потребуется код из специального приложения.
            </p>
          </div>

          <div className={styles.infoSection}>
            <h3>Как это работает?</h3>
            <ul>
              <li>Установите приложение Google Authenticator или аналогичное</li>
              <li>Отсканируйте QR-код или введите секретный ключ</li>
              <li>При входе вводите код из приложения</li>
            </ul>
          </div>

          <div className={styles.demoSection}>
            <h3>Демо-режим</h3>
            <p>
              В демо-версии приложения двухфакторная аутентификация симулируется. 
              В реальном приложении здесь была бы полная настройка с QR-кодом.
            </p>
          </div>
        </div>

        <div className={styles.authActions}>
          <button 
            onClick={handleEnable2FA}
            className={styles.submitButton}
            disabled={isLoading}
          >
            {isLoading ? 'Настройка...' : 'Настроить 2FA'}
          </button>
          
          <button 
            onClick={() => navigate('/')}
            className={styles.secondaryButton}
            disabled={isLoading}
          >
            Пропустить
          </button>
        </div>

        <div className={styles.authLinks}>
          <a href="/help/2fa" className={styles.authLink}>
            Подробнее о 2FA
          </a>
        </div>
      </div>
    </div>
  );
};
