import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { postsService } from '../../services/firebaseService';
import styles from './MapYandex.module.css';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Исправляем проблему с иконками Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export const Map = ({ currentUser }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [mapError, setMapError] = useState(null);
  const [radiusKm, setRadiusKm] = useState(5);

  // Вычисляем посты с геолокацией
  const geoPosts = posts.filter(p => p.location && typeof p.location.lat === 'number' && typeof p.location.lng === 'number');
  const hasGeoPosts = geoPosts.length > 0;

  // Функция для расчета расстояния
  const distanceKm = (a, b) => {
    const R = 6371;
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLon = (b.lng - a.lng) * Math.PI / 180;
    const lat1 = a.lat * Math.PI / 180;
    const lat2 = b.lat * Math.PI / 180;
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
    return 2 * R * Math.asin(Math.sqrt(h));
  };

  // Функция для создания маркеров
  const createMarkers = () => {
    if (!mapInstanceRef.current || !L) return;

    // Очищаем старые маркеры
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    // Создаем новые маркеры
    geoPosts.forEach(post => {
      const marker = L.marker([post.location.lat, post.location.lng])
        .bindPopup(`
          <div style="padding: 10px; max-width: 250px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <img src="${post.authorAvatar || '/default-avatar.png'}" 
                   style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover;" />
              <div>
                <div style="font-weight: 600; font-size: 14px;">${post.authorName || 'Автор'}</div>
                <div style="font-size: 12px; color: #666;">
                  ${new Date(post.createdAt?.toDate?.() || post.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
            ${post.imageUrl ? `<img src="${post.imageUrl}" style="width: 100%; max-height: 150px; object-fit: cover; border-radius: 4px; margin-bottom: 8px;" />` : ''}
            <div style="font-size: 13px; line-height: 1.4;">${post.description || 'Без описания'}</div>
          </div>
        `)
        .addTo(mapInstanceRef.current);

      marker.on('click', () => {
        console.log('Выбран пост:', post);
        console.log('ID автора:', post.authorId, post.userId, post.author?.uid);
        setSelectedPost(post);
      });
    });
  };

  // Функция для инициализации карты
  const initMap = () => {
    try {
      console.log('Начинаем инициализацию карты');
      
      if (!mapRef.current) {
        console.error('DOM элемент карты не найден');
        setMapError('DOM элемент карты не найден');
        setLoading(false);
        return;
      }

      // Очищаем контейнер
      mapRef.current.innerHTML = '';

      // Создаем карту
      const initialCenter = geoPosts[0]?.location || { lat: 55.751244, lng: 37.618423 };
      mapInstanceRef.current = L.map(mapRef.current).setView([initialCenter.lat, initialCenter.lng], 12);

      // Добавляем тайлы
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);

      // Создаем маркеры
      createMarkers();

      console.log('Карта успешно инициализирована');
      setMapError(null);
    } catch (error) {
      console.error('Ошибка при инициализации карты:', error);
      setMapError('Ошибка при создании карты: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Функция для геолокации
  const locateMe = () => {
    if (!navigator.geolocation || !mapInstanceRef.current) {
      console.log('Геолокация недоступна');
      return;
    }

    navigator.geolocation.getCurrentPosition((pos) => {
      const center = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([center.lat, center.lng], 13);
        
        // Добавляем маркер пользователя
        L.marker([center.lat, center.lng])
          .bindPopup('Вы здесь')
          .addTo(mapInstanceRef.current);
      }
    }, (error) => {
      console.error('Ошибка получения геолокации:', error);
    });
  };

  // Загружаем посты при монтировании
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const allPosts = await postsService.getAllPosts();
        setPosts(allPosts);
      } catch (error) {
        console.error('Ошибка загрузки постов:', error);
        setMapError('Ошибка загрузки данных');
      }
    };

    loadPosts();
  }, []);

  // Инициализируем карту после загрузки постов
  useEffect(() => {
    if (posts.length > 0) {
      // Небольшая задержка для гарантии рендеринга DOM
      const timer = setTimeout(() => {
        initMap();
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [posts]);

  // Очищаем карту при размонтировании
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  if (loading) {
    return (
      <div className={styles.mapPage}>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <p>Загрузка карты...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.mapPage}>
      <div className={styles.mapHeader}>
        <h1>🗺️ Карта питомцев</h1>
        <p>Найдите питомцев поблизости</p>
      </div>
      
      <div className={styles.mapContainer}>
        <div className={styles.mapControls}>
          <div className={styles.controlGroup}>
            <label>Радиус поиска: {radiusKm} км</label>
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={radiusKm} 
              onChange={(e) => setRadiusKm(parseInt(e.target.value))}
              className={styles.radiusSlider}
            />
          </div>
          
          <button 
            onClick={locateMe}
            className={styles.locationButton}
            title="Моё местоположение"
          >
            📍
          </button>

          <button 
            onClick={() => {
              setMapError(null);
              setLoading(true);
              setTimeout(initMap, 100);
            }}
            className={styles.mapTypeButton}
            title="Перезагрузить карту"
          >
            🔄
          </button>
        </div>
        
        <div className={styles.mapContent}>
          <div 
            ref={mapRef} 
            className={styles.mapWrapper}
            style={{ 
              width: '100%', 
              height: '100%', 
              minHeight: '400px',
              backgroundColor: '#f0f0f0'
            }}
          />
          
          {mapError && (
            <div className={styles.mapError}>
              <div className={styles.errorIcon}>⚠️</div>
              <h3>Ошибка загрузки карты</h3>
              <p>{mapError}</p>
              <button 
                onClick={() => {
                  setMapError(null);
                  setLoading(true);
                  setTimeout(initMap, 100);
                }}
                className={styles.retryButton}
              >
                Попробовать снова
              </button>
            </div>
          )}
          
          <div className={styles.mapSidebar}>
            <div className={styles.mapStats}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📊</div>
                <div className={styles.statNumber}>{posts.length}</div>
                <div className={styles.statLabel}>Всего постов</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📍</div>
                <div className={styles.statNumber}>{geoPosts.length}</div>
                <div className={styles.statLabel}>С геометками</div>
              </div>
            </div>
            
            {selectedPost && (
              <div className={styles.selectedPost}>
                <div className={styles.postHeader}>
                  <Link 
                    to={selectedPost.authorId ? `/user/${selectedPost.authorId}` : '#'} 
                    className={styles.authorLink}
                    onClick={(e) => {
                      if (!selectedPost.authorId) {
                        e.preventDefault();
                        console.log('ID автора отсутствует в посте:', selectedPost);
                      }
                    }}
                  >
                    <img 
                      src={selectedPost.authorAvatar || '/default-avatar.png'} 
                      alt={selectedPost.authorName}
                      className={styles.authorAvatar}
                    />
                    <span className={styles.authorName}>{selectedPost.authorName}</span>
                  </Link>
                  <button 
                    onClick={() => setSelectedPost(null)}
                    className={styles.closeButton}
                  >
                    ✕
                  </button>
                </div>
                
                {selectedPost.imageUrl && (
                  <img 
                    src={selectedPost.imageUrl} 
                    alt="Post" 
                    className={styles.postImage}
                  />
                )}
                
                <p className={styles.postDescription}>
                  {selectedPost.description || 'Без описания'}
                </p>
                
                <div className={styles.postMeta}>
                  <span className={styles.postDate}>
                    {new Date(selectedPost.createdAt?.toDate?.() || selectedPost.createdAt).toLocaleDateString()}
                  </span>
                  <span className={styles.postLocation}>
                    📍 {selectedPost.location?.lat?.toFixed(4)}, {selectedPost.location?.lng?.toFixed(4)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {!hasGeoPosts && !loading && (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🗺️</div>
          <h3>Постов с геометками пока нет</h3>
          <p>Создайте пост с геолокацией, чтобы он появился на карте</p>
        </div>
      )}
    </div>
  );
};


