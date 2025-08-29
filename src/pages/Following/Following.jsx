import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { followsService, authService } from '../../services/firebaseService';
import styles from './Following.module.css';

export const Following = ({ currentUser }) => {
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [activeTab, setActiveTab] = useState('following');
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState({});

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Загружаем подписки и подписчиков
      const followingData = await followsService.getFollowing(currentUser.uid);
      const followersData = await followsService.getFollowers(currentUser.uid);
      
      setFollowing(followingData);
      setFollowers(followersData);

      // Загружаем профили пользователей
      const profilesMap = {};
      
      // Профили подписок
      for (const follow of followingData) {
        const profile = await authService.getUserProfile(follow.followingId);
        if (profile) {
          profilesMap[follow.followingId] = profile;
        }
      }
      
      // Профили подписчиков
      for (const follower of followersData) {
        const profile = await authService.getUserProfile(follower.followerId);
        if (profile) {
          profilesMap[follower.followerId] = profile;
        }
      }
      
      setProfiles(profilesMap);
    } catch (error) {
      console.error('Ошибка при загрузке данных:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnfollow = async (userId) => {
    try {
      await followsService.unfollowUser(currentUser.uid, userId);
      setFollowing(prev => prev.filter(f => f.followingId !== userId));
    } catch (error) {
      console.error('Ошибка при отписке:', error);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await followsService.followUser(currentUser.uid, userId);
      // Обновляем данные
      await loadData();
    } catch (error) {
      console.error('Ошибка при подписке:', error);
    }
  };

  const getFollowersCount = () => followers.length;
  const getFollowingCount = () => following.length;

  if (loading) {
    return (
      <div className={styles.followingPage}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  return (
    <div className={styles.followingPage}>
      <h1>Подписки</h1>

      {/* Статистика */}
      <div className={styles.followingStats}>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{getFollowingCount()}</div>
          <div className={styles.statLabel}>Подписки</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{getFollowersCount()}</div>
          <div className={styles.statLabel}>Подписчики</div>
        </div>
      </div>

      {/* Табы */}
      <div className={styles.followingTabs}>
        <div className={styles.tabHeader}>
          <button 
            className={`${styles.tabButton} ${activeTab === 'following' ? styles.active : ''}`}
            onClick={() => setActiveTab('following')}
          >
            Подписки ({getFollowingCount()})
          </button>
          <button 
            className={`${styles.tabButton} ${activeTab === 'followers' ? styles.active : ''}`}
            onClick={() => setActiveTab('followers')}
          >
            Подписчики ({getFollowersCount()})
          </button>
        </div>

        <div className={styles.tabContent}>
          {activeTab === 'following' ? (
            <div className={styles.followingList}>
              {following.length > 0 ? (
                following.map((follow) => {
                  const profile = profiles[follow.followingId];
                  if (!profile) return null;

                  return (
                    <div key={follow.id} className={styles.followingItem}>
                      <img 
                        src={profile.avatarUrl || '/default-avatar.png'} 
                        alt={profile.displayName}
                        className={styles.userAvatar}
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div className={styles.userInfo}>
                        <Link to={`/user/${profile.username}`} className={styles.userName}>
                          {profile.displayName}
                        </Link>
                        <p className={styles.userBio}>
                          {profile.bio || 'Нет описания'}
                        </p>
                        <div className={styles.userStats}>
                          <span className={styles.userStat}>
                            🐾 {profile.petType || 'Не указан'}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleUnfollow(follow.followingId)}
                        className={styles.unfollowButton}
                      >
                        Отписаться
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className={styles.emptyState}>
                  <div className={styles.emptyStateIcon}>👥</div>
                  <h3>Нет подписок</h3>
                  <p>Вы еще не подписались ни на одного пользователя</p>
                  <Link to="/" className={styles.discoverButton}>
                    🏠 На главную
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.followingList}>
              {followers.length > 0 ? (
                followers.map((follower) => {
                  const profile = profiles[follower.followerId];
                  if (!profile) return null;

                  return (
                    <div key={follower.id} className={styles.followingItem}>
                      <img 
                        src={profile.avatarUrl || '/default-avatar.png'} 
                        alt={profile.displayName}
                        className={styles.userAvatar}
                        onError={(e) => {
                          e.target.src = '/default-avatar.png';
                        }}
                      />
                      <div className={styles.userInfo}>
                        <Link to={`/user/${profile.username}`} className={styles.userName}>
                          {profile.displayName}
                        </Link>
                        <p className={styles.userBio}>
                          {profile.bio || 'Нет описания'}
                        </p>
                        <div className={styles.userStats}>
                          <span className={styles.userStat}>
                            🐾 {profile.petType || 'Не указан'}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleFollow(follower.followerId)}
                        className={styles.followButton}
                      >
                        Подписаться
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className={styles.emptyState}>
                  <div className={styles.emptyStateIcon}>👤</div>
                  <h3>Нет подписчиков</h3>
                  <p>Пока никто не подписался на ваш профиль</p>
                  <Link to="/compose" className={styles.discoverButton}>
                    ➕ Создать пост
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


