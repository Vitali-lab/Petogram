import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { postsService, storageService } from '../../services/firebaseService';
import { auth } from '../../config/firebase';
import { compressImage } from '../../utils/compressImage';
import { validateImageFile } from '../../utils/validateFile';
import styles from './Compose.module.css';

export const Compose = () => {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [cropMode, setCropMode] = useState('square'); // square, portrait, landscape
  const [previewMode, setPreviewMode] = useState('preview'); // preview, crop
  const [isDragOver, setIsDragOver] = useState(false);
  const [privacy, setPrivacy] = useState('public'); // public, followers, private
  const [commentsEnabled, setCommentsEnabled] = useState(true);
  const [shareToOtherApps, setShareToOtherApps] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // Функция для обрезки изображения
  const cropImage = useCallback(async (imageUrl, cropMode) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        let cropWidth, cropHeight, cropX, cropY;
        
        // Определяем размеры обрезки в зависимости от режима
        switch (cropMode) {
          case 'square':
            const size = Math.min(img.width, img.height);
            cropWidth = cropHeight = size;
            cropX = (img.width - size) / 2;
            cropY = (img.height - size) / 2;
            canvas.width = canvas.height = size;
            break;
          case 'portrait':
            cropWidth = img.width;
            cropHeight = img.width * 1.25; // 4:5 ratio
            if (cropHeight > img.height) {
              cropHeight = img.height;
              cropWidth = img.height / 1.25;
            }
            cropX = (img.width - cropWidth) / 2;
            cropY = (img.height - cropHeight) / 2;
            canvas.width = cropWidth;
            canvas.height = cropHeight;
            break;
          case 'landscape':
            cropWidth = img.width;
            cropHeight = img.width * 0.5625; // 16:9 ratio
            if (cropHeight > img.height) {
              cropHeight = img.height;
              cropWidth = img.height / 0.5625;
            }
            cropX = (img.width - cropWidth) / 2;
            cropY = (img.height - cropHeight) / 2;
            canvas.width = cropWidth;
            canvas.height = cropHeight;
            break;
          default:
            cropWidth = img.width;
            cropHeight = img.height;
            cropX = cropY = 0;
            canvas.width = img.width;
            canvas.height = img.height;
        }
        
        // Рисуем обрезанное изображение
        ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
        
        // Конвертируем в blob
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.9);
      };
      
      img.src = imageUrl;
    });
  });

  const handleImageChange = async (file) => {
    if (!file) return;
    
    try {
      // Валидируем файл
      validateImageFile(file);
      
      const compressed = await compressImage(file);
      setImage(compressed);
      setImageFile(file);
      setError('');
      setPreviewMode('crop');
    } catch (error) {
      console.error('Ошибка при обработке изображения:', error);
      setError(error.message || 'Ошибка при обработке изображения');
    }
  };

  const handleFileInputChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      await handleImageChange(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImageFile(null);
    setPreviewMode('preview');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag & Drop функции
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(async (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      await handleImageChange(file);
    }
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy
          });
        },
        (error) => {
          console.error('Ошибка получения геолокации:', error);
          setError('Не удалось получить местоположение');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setError('Геолокация не поддерживается');
    }
  };

  const handleSubmit = async () => {
    if (!auth.currentUser) {
      setError('Необходимо войти в аккаунт');
      return;
    }

    if (!imageFile) {
      setError('Выберите изображение');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Обрезаем изображение перед загрузкой
      let processedImageFile = imageFile;
      if (cropMode !== 'original') {
        const croppedBlob = await cropImage(image, cropMode);
        processedImageFile = new File([croppedBlob], imageFile.name, {
          type: 'image/jpeg',
          lastModified: Date.now()
        });
      }

      // Загружаем изображение в Firebase Storage
      let imageUrl = null;
      if (processedImageFile) {
        imageUrl = await storageService.uploadImage(processedImageFile, 'posts');
      }

      // Получаем профиль пользователя
      const userProfile = await postsService.getUserProfile(auth.currentUser.uid);
      
      // Создаем пост
      const postData = {
        authorId: auth.currentUser.uid,
        authorName: userProfile?.displayName || auth.currentUser.displayName || 'Пользователь',
        authorAvatar: userProfile?.avatarUrl || auth.currentUser.photoURL,
        description: description.trim(),
        imageUrl: imageUrl,
        location: location,
        tags: description.match(/#\w+/g) || [],
        privacy: privacy,
        commentsEnabled: commentsEnabled,
        shareToOtherApps: shareToOtherApps,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await postsService.createPost(postData);
      
      // Перенаправляем на главную страницу
      navigate('/');
    } catch (error) {
      console.error('Ошибка при создании поста:', error);
      setError('Ошибка при создании поста. Попробуйте еще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  const getCropClass = () => {
    switch (cropMode) {
      case 'square':
        return styles.cropSquare;
      case 'portrait':
        return styles.cropPortrait;
      case 'landscape':
        return styles.cropLandscape;
      default:
        return styles.cropSquare;
    }
  };

  const getPrivacyLabel = () => {
    switch (privacy) {
      case 'public':
        return 'Все';
      case 'followers':
        return 'Подписчики';
      case 'private':
        return 'Только я';
      default:
        return 'Все';
    }
  };

  return (
    <div className={styles.composePage}>
      <div className={styles.composeContainer}>
        {/* Заголовок */}
        <div className={styles.header}>
          <button 
            onClick={() => navigate('/')} 
            className={styles.backButton}
            disabled={isLoading}
          >
            ✕
          </button>
          <h1>Создать пост</h1>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !imageFile}
            className={styles.shareButton}
          >
            {isLoading ? 'Публикация...' : 'Поделиться'}
          </button>
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.content}>
          {/* Левая панель - изображение */}
          <div className={styles.imageSection}>
            {image ? (
              <div className={styles.imageContainer}>
                <div className={`${styles.cropArea} ${getCropClass()}`}>
                  <img 
                    src={image} 
                    alt="Preview" 
                    className={styles.previewImage}
                  />
                </div>
                
                {/* Кнопки обрезки */}
                <div className={styles.cropControls}>
                  <button
                    className={`${styles.cropButton} ${cropMode === 'square' ? styles.active : ''}`}
                    onClick={() => setCropMode('square')}
                  >
                    Квадрат
                  </button>
                  <button
                    className={`${styles.cropButton} ${cropMode === 'portrait' ? styles.active : ''}`}
                    onClick={() => setCropMode('portrait')}
                  >
                    Портрет
                  </button>
                  <button
                    className={`${styles.cropButton} ${cropMode === 'landscape' ? styles.active : ''}`}
                    onClick={() => setCropMode('landscape')}
                  >
                    Пейзаж
                  </button>
                </div>
              </div>
            ) : (
              <div 
                className={`${styles.uploadArea} ${isDragOver ? styles.dragOver : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className={styles.uploadContent}>
                  <span className={styles.uploadIcon}>📷</span>
                  <p>Выберите фото</p>
                  <p className={styles.dragText}>или перетащите сюда</p>
                  <button 
                    className={styles.selectButton}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Выбрать с устройства
                  </button>
                </div>
              </div>
            )}
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* Правая панель - настройки */}
          <div className={styles.settingsSection}>
            {/* Информация о пользователе */}
            <div className={styles.userInfo}>
              <img 
                src={auth.currentUser?.photoURL || '/default-avatar.png'} 
                alt="Avatar" 
                className={styles.userAvatar}
              />
              <span className={styles.userName}>
                {auth.currentUser?.displayName || 'Пользователь'}
              </span>
            </div>

            {/* Описание поста */}
            <div className={styles.descriptionSection}>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Напишите подпись..."
                className={styles.descriptionInput}
                maxLength="500"
              />
              <div className={styles.charCount}>
                {description.length}/500
              </div>
            </div>

            {/* Геолокация */}
            <div className={styles.locationSection}>
              <div className={styles.locationToggle}>
                <label className={styles.toggleSwitch}>
                  <input
                    type="checkbox"
                    checked={!!location}
                    onChange={(e) => {
                      if (e.target.checked) {
                        getCurrentLocation();
                      } else {
                        setLocation(null);
                      }
                    }}
                  />
                  <span className={styles.slider}></span>
                </label>
                <span>Добавить местоположение</span>
              </div>
              
              {location && (
                <div className={styles.locationInfo}>
                  <span>📍 Координаты получены</span>
                  <small>Точность: {Math.round(location.accuracy)}м</small>
                </div>
              )}
            </div>

            {/* Дополнительные настройки */}
            <div className={styles.additionalSettings}>
              <button 
                className={styles.settingButton}
                onClick={() => {
                  const newPrivacy = privacy === 'public' ? 'followers' : 
                                   privacy === 'followers' ? 'private' : 'public';
                  setPrivacy(newPrivacy);
                }}
              >
                <span>👥</span>
                Кто может видеть: {getPrivacyLabel()}
              </button>
              <button 
                className={styles.settingButton}
                onClick={() => setCommentsEnabled(!commentsEnabled)}
              >
                <span>💬</span>
                {commentsEnabled ? 'Отключить комментарии' : 'Включить комментарии'}
              </button>
              <button 
                className={styles.settingButton}
                onClick={() => setShareToOtherApps(!shareToOtherApps)}
              >
                <span>🔗</span>
                {shareToOtherApps ? 'Не делиться в других приложениях' : 'Поделиться в других приложениях'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};