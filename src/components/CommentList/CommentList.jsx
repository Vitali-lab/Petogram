import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../../services/firebaseService';
import styles from './CommentList.module.css';

export const CommentList = ({ comments, onReply }) => {
  const [profiles, setProfiles] = useState({});

  useEffect(() => {
    const loadProfiles = async () => {
      const map = {};
      for (const comment of comments) {
        if (comment.authorId && !map[comment.authorId]) {
          try {
            const profile = await authService.getUserProfile(comment.authorId);
            map[comment.authorId] = profile;
          } catch (error) {
            console.error('Ошибка при загрузке профиля:', error);
          }
        }
      }
      setProfiles(map);
    };

    if (comments && comments.length > 0) {
      loadProfiles();
    }
  }, [comments]);

  if (!comments || comments.length === 0) {
    return (
      <div className={styles.emptyComments}>
        <p>Комментариев пока нет</p>
        <small>Будьте первым, кто оставит комментарий!</small>
      </div>
    );
  }

  const renderCommentText = (text) => {
    return text.split(/(\s+)/).map((part, i) => {
      if (part.startsWith("@")) {
        const username = part.slice(1);
        return (
          <Link to={`/user/${username}`} key={i} className={styles.mentionLink}>
            {part}
          </Link>
        );
      }
      return part;
    });
  };

  const formatDate = (date) => {
    if (!date) return '';
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={styles.commentList}>
      {comments.map(comment => {
        const profile = profiles[comment.authorId];
        const authorName = profile?.displayName || comment.authorName || 'Пользователь';
        const authorAvatar = profile?.avatarUrl || comment.authorAvatar || '/default-avatar.png';

        return (
          <div className={styles.comment} key={comment.id}>
            <div className={styles.commentHeader}>
              <img 
                src={authorAvatar} 
                alt={authorName} 
                className={styles.commentAvatar}
                onError={(e) => {
                  e.target.src = '/default-avatar.png';
                }}
              />
              <div className={styles.commentInfo}>
                <Link to={`/user/${comment.authorId}`} className={styles.commentAuthor}>
                  {authorName}
                </Link>
                <span className={styles.commentDate}>
                  {formatDate(comment.createdAt)}
                </span>
              </div>
            </div>
            
            <div className={styles.commentContent}>
              {renderCommentText(comment.text)}
            </div>
            
            <div className={styles.commentActions}>
              <button 
                onClick={() => onReply(authorName)}
                className={styles.replyButton}
              >
                Ответить
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};