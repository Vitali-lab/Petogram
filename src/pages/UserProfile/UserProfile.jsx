import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { authService, postsService, followsService } from '../../services/firebaseService'
import { auth } from '../../config/firebase'
import styles from './UserProfile.module.css'

export const UserProfile = () => {
  const { userId } = useParams()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      if (user) {
        loadProfile(user);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (currentUser && userId) {
      loadProfile(currentUser);
    }
  }, [currentUser, userId])

  const loadProfile = async (user) => {
    try {
      setLoading(true)
      
      // Получаем профиль по userId из URL
      const userProfile = await authService.getUserProfile(userId)
      if (userProfile) {
        setProfile(userProfile)
        setFollowersCount(userProfile.followersCount || 0)
        
        // Получаем посты пользователя
        const userPosts = await postsService.getUserPosts(userId)
        setPosts(userPosts)
        
        // Проверяем, подписан ли текущий пользователь на этого пользователя
        if (user && user.uid !== userId) {
          const isFollowingUser = await followsService.isFollowing(user.uid, userId)
          setIsFollowing(isFollowingUser)
        }
      } else {
        // Если профиль не найден, показываем ошибку
        setProfile(null)
        setPosts([])
      }
    } catch (error) {
      console.error('Ошибка загрузки профиля:', error)
      setProfile(null)
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  const handleFollow = async () => {
    if (!currentUser) {
      alert('Войдите в аккаунт для подписки')
      return
    }

    try {
      if (isFollowing) {
        await followsService.unfollowUser(currentUser.uid, profile.uid)
        setIsFollowing(false)
        setFollowersCount(prev => prev - 1)
      } else {
        await followsService.followUser(currentUser.uid, profile.uid)
        setIsFollowing(true)
        setFollowersCount(prev => prev + 1)
      }
    } catch (error) {
      console.error('Ошибка подписки:', error)
      alert('Ошибка при подписке')
    }
  }

  if (loading) {
    return (
      <div className={styles.profilePage}>
        <div className={styles.loading}>Загрузка профиля...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className={styles.profilePage}>
        <div className={styles.error}>Пользователь не найден</div>
      </div>
    )
  }

  return (
    <div className={styles.profilePage}>
      {/* Заголовок профиля */}
      <div className={styles.profileHeader}>
        <div className={styles.coverImage}>
          <img src={profile.cover || '/default-cover.jpg'} alt="Cover" />
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.avatar}>
            <img src={profile.avatarUrl || '/default-avatar.png'} alt={profile.displayName} />
          </div>
          <div className={styles.userInfo}>
            <h1 className={styles.displayName}>{profile.displayName}</h1>
            <p className={styles.bio}>{profile.bio || 'Добро пожаловать в Petogram!'}</p>
            
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{posts.length}</span>
                <span className={styles.statLabel}>постов</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{followersCount}</span>
                <span className={styles.statLabel}>подписчиков</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>{profile.followingCount || 0}</span>
                <span className={styles.statLabel}>подписок</span>
              </div>
            </div>

            <div className={styles.actions}>
              <Link to="/compose" className={styles.editButton}>
                ✏️ Создать пост
              </Link>
              <Link to="/following" className={styles.followingButton}>
                👥 Подписки
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Секция постов */}
      <div className={styles.postsSection}>
        <div className={styles.sectionHeader}>
          <h2>Мои посты</h2>
          <span className={styles.postsCount}>{posts.length} постов</span>
        </div>
        
        {posts.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📸</div>
            <h3>Пока нет постов</h3>
            <p>Создайте свой первый пост и поделитесь фото своего питомца!</p>
            <Link to="/compose" className={styles.createFirstButton}>
              Создать первый пост
            </Link>
          </div>
        ) : (
          <div className={styles.postsGrid}>
            {posts.map(post => (
              <Link key={post.id} to={`/post/${post.id}`} className={styles.postCard}>
                <div className={styles.postImage}>
                  <img src={post.imageUrl} alt={post.description || 'Post'} />
                  <div className={styles.postOverlay}>
                    <div className={styles.postStats}>
                      <span>❤️ {post.likesCount || 0}</span>
                      <span>💬 {post.commentsCount || 0}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}


