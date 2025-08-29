import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PostCard } from '../../components/PostCard/PostCard';
import { postsService, followsService } from '../../services/firebaseService';
import { auth } from '../../config/firebase';
import styles from './Feed.module.css';

export const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all | following | mine
  const [currentUser, setCurrentUser] = useState(null);
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        loadData();
      } else {
        setPosts([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Загружаем посты
      const allPosts = await postsService.getAllPosts();
      setPosts(allPosts);
      
      // Загружаем подписки если пользователь авторизован
      if (auth.currentUser) {
        const followingList = await followsService.getFollowing(auth.currentUser.uid);
        setFollowing(followingList.map(f => f.followingId));
      }
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
      setError('Ошибка при загрузке постов');
    } finally {
      setLoading(false);
    }
  };

  const getFilteredPosts = () => {
    if (!posts.length) return [];

    return posts.filter(post => {
      switch (filter) {
        case 'mine':
          return post.authorId === auth.currentUser?.uid;
        case 'following':
          return following.includes(post.authorId);
        default:
          return true;
      }
    });
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  const getFilterIcon = (filterType) => {
    switch (filterType) {
      case 'all':
        return '🌍';
      case 'following':
        return '👥';
      case 'mine':
        return '👤';
      default:
        return '📱';
    }
  };

  const getFilterLabel = (filterType) => {
    switch (filterType) {
      case 'all':
        return 'Все посты';
      case 'following':
        return 'Подписки';
      case 'mine':
        return 'Мои посты';
      default:
        return 'Посты';
    }
  };

  if (loading) {
    return (
      <div className={styles.feed}>
        <div className={styles.loading}>
          Загрузка постов...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.feed}>
        <div className={styles.error}>
          {error}
          <button onClick={loadData} className={styles.retryButton}>
            🔄 Попробовать снова
          </button>
        </div>
      </div>
    );
  }

  const filteredPosts = getFilteredPosts();

  return (
    <div className={styles.feed}>
      {/* Заголовок и кнопка создания */}
      <div className={styles.feedHeader}>
        <h1>🐾 Petogram</h1>
        {currentUser && (
          <Link to="/compose" className={styles.createButton}>
            ➕ Создать пост
          </Link>
        )}
      </div>

      {/* Современные фильтры */}
      <div className={styles.filters}>
        <button
          className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
          onClick={() => handleFilterChange('all')}
        >
          <span>{getFilterIcon('all')} {getFilterLabel('all')}</span>
        </button>
        
        {currentUser && (
          <>
            <button
              className={`${styles.filterButton} ${filter === 'following' ? styles.active : ''}`}
              onClick={() => handleFilterChange('following')}
            >
              <span>{getFilterIcon('following')} {getFilterLabel('following')}</span>
            </button>
            
            <button
              className={`${styles.filterButton} ${filter === 'mine' ? styles.active : ''}`}
              onClick={() => handleFilterChange('mine')}
            >
              <span>{getFilterIcon('mine')} {getFilterLabel('mine')}</span>
            </button>
          </>
        )}
      </div>

      {/* Список постов */}
      <div className={styles.postsList}>
        {filteredPosts.length > 0 ? (
          filteredPosts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              currentUser={currentUser}
            />
          ))
        ) : (
          <div className={styles.emptyState}>
            {filter === 'all' ? (
              <>
                <div className={styles.emptyIcon}>📸</div>
                <h3>Пока нет постов</h3>
                <p>Будьте первым, кто поделится фото своего питомца!</p>
                {currentUser && (
                  <Link to="/compose" className={styles.createFirstButton}>
                    ➕ Создать первый пост
                  </Link>
                )}
              </>
            ) : filter === 'following' ? (
              <>
                <div className={styles.emptyIcon}>👥</div>
                <h3>Нет постов от подписок</h3>
                <p>Подпишитесь на других пользователей, чтобы видеть их посты здесь</p>
                <Link to="/following" className={styles.discoverButton}>
                  🔍 Найти пользователей
                </Link>
              </>
            ) : (
              <>
                <div className={styles.emptyIcon}>👤</div>
                <h3>У вас пока нет постов</h3>
                <p>Создайте свой первый пост и поделитесь моментом с питомцем!</p>
                <Link to="/compose" className={styles.createFirstButton}>
                  ➕ Создать пост
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};