import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { postsService } from '../../services/firebaseService';
import { PostCard } from '../../components/PostCard/PostCard';
import { auth } from '../../config/firebase';
import styles from './SinglePost.module.css';

export const SinglePost = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loadPost = async () => {
      try {
        setLoading(true);
        const foundPost = await postsService.getPost(id);
        
        if (foundPost) {
          setPost(foundPost);
          // Отмечаем пост как прочитанный
          localStorage.setItem(`unread-${foundPost.id}`, '0');
        } else {
          setError('Пост не найден');
        }
      } catch (error) {
        console.error('Ошибка при загрузке поста:', error);
        setError('Ошибка при загрузке поста');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadPost();
    }
  }, [id]);

  if (loading) {
    return (
      <div className={styles.singlePost}>
        <div className={styles.loading}>
          Загрузка поста...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.singlePost}>
        <Link className={styles.backLink} to="/">
          ← Назад
        </Link>
        <div className={styles.error}>
          {error}
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className={styles.singlePost}>
        <Link className={styles.backLink} to="/">
          ← Назад
        </Link>
        <div className={styles.notFound}>
          <h2>Пост не найден</h2>
          <p>Возможно, пост был удален или ссылка неверная.</p>
          <Link to="/" className={styles.homeLink}>
            Вернуться на главную
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.singlePost}>
      <Link className={styles.backLink} to="/">
        ← Назад
      </Link>
      <PostCard 
        post={post} 
        currentUser={currentUser}
      />
    </div>
  );
};