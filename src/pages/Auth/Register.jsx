import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, storageService } from '../../services/firebaseService';
import styles from './Auth.module.css';

export const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    petType: 'dog',
    bio: ''
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('/default-avatar.png');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const petTypes = [
    { value: 'dog', label: 'Собака' },
    { value: 'cat', label: 'Кошка' },
    { value: 'bird', label: 'Птица' },
    { value: 'fish', label: 'Рыбка' },
    { value: 'hamster', label: 'Хомяк' },
    { value: 'other', label: 'Другое' }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверяем размер файла (максимум 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          avatar: 'Размер файла должен быть меньше 5MB'
        }));
        return;
      }

      // Проверяем тип файла
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({
          ...prev,
          avatar: 'Выберите изображение'
        }));
        return;
      }

      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
      setErrors(prev => ({
        ...prev,
        avatar: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Никнейм обязателен';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Никнейм должен содержать минимум 3 символа';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Никнейм может содержать только буквы, цифры и знак подчеркивания';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email обязателен';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!formData.password) {
      newErrors.password = 'Пароль обязателен';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Пароль должен содержать минимум 6 символов';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Пароли не совпадают';
    }

    if (formData.bio && formData.bio.length > 500) {
      newErrors.bio = 'Биография не должна превышать 500 символов';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      let avatarUrl = '/default-avatar.png';
      
      // Регистрируем пользователя
      const user = await authService.register(
        formData.email,
        formData.password,
        formData.username,
        avatar
      );

      console.log('User registered:', user);
      
      // Перенаправляем на профиль пользователя
      navigate(`/user/${formData.username}`);
    } catch (error) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Произошла ошибка при регистрации';
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = 'Пользователь с таким email уже существует';
          break;
        case 'auth/invalid-email':
          errorMessage = 'Неверный формат email';
          break;
        case 'auth/weak-password':
          errorMessage = 'Пароль слишком слабый';
          break;
        case 'auth/username-already-exists':
          errorMessage = 'Пользователь с таким никнеймом уже существует';
          break;
        default:
          errorMessage = error.message;
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <h2>Регистрация</h2>
        
        {errors.general && (
          <div className={styles.errorMessage}>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.authForm}>
          <div className={styles.formGroup}>
            <label htmlFor="username">Никнейм</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={errors.username ? styles.inputError : ''}
              placeholder="Введите никнейм"
              disabled={isLoading}
            />
            {errors.username && (
              <span className={styles.fieldError}>{errors.username}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? styles.inputError : ''}
              placeholder="Введите ваш email"
              disabled={isLoading}
            />
            {errors.email && (
              <span className={styles.fieldError}>{errors.email}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Пароль</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? styles.inputError : ''}
              placeholder="Введите пароль"
              disabled={isLoading}
            />
            {errors.password && (
              <span className={styles.fieldError}>{errors.password}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="confirmPassword">Подтверждение пароля</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={errors.confirmPassword ? styles.inputError : ''}
              placeholder="Повторите пароль"
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <span className={styles.fieldError}>{errors.confirmPassword}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="petType">Тип питомца</label>
            <select
              id="petType"
              name="petType"
              value={formData.petType}
              onChange={handleChange}
              disabled={isLoading}
            >
              {petTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="bio">О себе (необязательно)</label>
            <textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className={errors.bio ? styles.inputError : ''}
              placeholder="Расскажите о себе и своих питомцах..."
              rows={3}
              disabled={isLoading}
            />
            {errors.bio && (
              <span className={styles.fieldError}>{errors.bio}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="avatar">Аватар (необязательно)</label>
            <div className={styles.avatarSection}>
              <img 
                src={avatarPreview} 
                alt="Avatar preview" 
                className={styles.avatarPreview}
              />
              <input
                type="file"
                id="avatar"
                accept="image/*"
                onChange={handleAvatarChange}
                disabled={isLoading}
              />
            </div>
            {errors.avatar && (
              <span className={styles.fieldError}>{errors.avatar}</span>
            )}
          </div>

          <button 
            type="submit" 
            className={`${styles.submitButton} ${isLoading ? styles.loading : ''}`}
            disabled={isLoading}
          >
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>

        <div className={styles.authLinks}>
          <span>Уже есть аккаунт?</span>
          <a href="/login" className={styles.loginLink}>
            Войти
          </a>
        </div>
      </div>
    </div>
  );
};


