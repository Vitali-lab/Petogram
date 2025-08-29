import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/firebaseService';
import styles from './Auth.module.css';

export const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Введите email');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Введите корректный email');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await authService.resetPassword(email);
      setSuccess(true);
    } catch (error) {
      console.error('Ошибка при сбросе пароля:', error);
      
      let errorMessage = 'Произошла ошибка при сбросе пароля';
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = 'Пользователь с таким email не найден';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Неверный формат email';
          break;
        case 'auth/too-many-requests':
          errorMessage = 'Слишком много попыток. Попробуйте позже';
          break;
        default:
          errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.authContainer}>
        <div className={styles.authCard}>
          <div className={styles.successMessage}>
            <h2>✅ Письмо отправлено!</h2>
            <p>
              Мы отправили инструкции по восстановлению пароля на ваш email:
              <br />
              <strong>{email}</strong>
            </p>
            <p>
              Проверьте папку "Входящие" и следуйте инструкциям в письме.
            </p>
            <div className={styles.authActions}>
              <button 
                onClick={() => navigate('/login')}
                className={styles.authButton}
              >
                Вернуться к входу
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
          <h2>🔐 Восстановление пароля</h2>
          <p>
            Введите ваш email, и мы отправим инструкции по восстановлению пароля
          </p>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.authForm}>
          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Введите ваш email"
              className={error ? styles.inputError : ''}
              disabled={isLoading}
              required
            />
          </div>

          <button 
            type="submit" 
            className={styles.submitButton}
            disabled={isLoading}
          >
            {isLoading ? 'Отправка...' : 'Отправить инструкции'}
          </button>
        </form>

        <div className={styles.authLinks}>
          <Link to="/login" className={styles.authLink}>
            ← Вернуться к входу
          </Link>
          <span className={styles.divider}>|</span>
          <Link to="/register" className={styles.authLink}>
            Создать аккаунт
          </Link>
        </div>
      </div>
    </div>
  );
};
