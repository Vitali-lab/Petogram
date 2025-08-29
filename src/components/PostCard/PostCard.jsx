import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { postsService, commentsService, followsService } from '../../services/firebaseService';
import styles from './PostCard.module.css';

export const PostCard = ({ post, currentUser }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount || 0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [authorProfile, setAuthorProfile] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [commentReplies, setCommentReplies] = useState({});
  const [showRepliesFor, setShowRepliesFor] = useState({});

  useEffect(() => {
    loadComments();
    loadAuthorProfile();
    checkIfLiked();
  }, [post.id]);

  const loadComments = async () => {
    try {
      const postComments = await commentsService.getPostComments(post.id);
      setComments(postComments);
      setCommentsCount(postComments.length);
      
      // Загружаем ответы для всех комментариев
      for (const comment of postComments) {
        await loadCommentReplies(comment.id);
      }
    } catch (error) {
      console.error('Ошибка при загрузке комментариев:', error);
    }
  };

  const loadAuthorProfile = async () => {
    try {
      const profile = await postsService.getUserProfile(post.authorId);
      setAuthorProfile(profile);
    } catch (error) {
      console.error('Ошибка при загрузке профиля автора:', error);
    }
  };

  const checkIfLiked = async () => {
    if (!currentUser) return;
    try {
      const liked = await postsService.isPostLiked(post.id, currentUser.uid);
      setIsLiked(liked);
    } catch (error) {
      console.error('Ошибка при проверке лайка:', error);
    }
  };

  const handleLike = async () => {
    if (!currentUser) return;
    
    // Оптимистичное обновление UI
    const wasLiked = isLiked;
    const oldLikesCount = likesCount;
    
    if (wasLiked) {
      setLikesCount(prev => prev - 1);
      setIsLiked(false);
    } else {
      setLikesCount(prev => prev + 1);
      setIsLiked(true);
    }
    
    try {
      if (wasLiked) {
        await postsService.unlikePost(post.id, currentUser.uid);
      } else {
        await postsService.likePost(post.id, currentUser.uid);
      }
    } catch (error) {
      console.error('Ошибка при обработке лайка:', error);
      // Откатываем изменения при ошибке
      setLikesCount(oldLikesCount);
      setIsLiked(wasLiked);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !currentUser) return;

    const commentText = newComment.trim();
    setIsSubmitting(true);
    
    // Оптимистичное добавление комментария
    const tempComment = {
      id: `temp-${Date.now()}`,
      text: commentText,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email,
      authorAvatar: currentUser.photoURL || null,
      createdAt: new Date()
    };
    
    setComments(prev => [tempComment, ...prev]);
    setCommentsCount(prev => prev + 1);
    setNewComment('');

    try {
      const commentId = await commentsService.addComment(post.id, {
        text: commentText,
        authorId: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email,
        authorAvatar: currentUser.photoURL || null,
        createdAt: new Date()
      });

      // Обновляем временный комментарий с правильным ID
      setComments(prev => prev.map(comment => 
        comment.id === tempComment.id ? { ...comment, id: commentId } : comment
      ));
    } catch (error) {
      console.error('Ошибка при добавлении комментария:', error);
      // Удаляем временный комментарий при ошибке
      setComments(prev => prev.filter(c => c.id !== tempComment.id));
      setCommentsCount(prev => prev - 1);
      setNewComment(commentText);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplySubmit = async (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim() || !currentUser) return;

    const replyTextValue = replyText.trim();
    console.log('Начинаем добавление ответа для комментария:', commentId, 'Текст:', replyTextValue);
    setIsSubmittingReply(true);
    
    // Оптимистичное добавление ответа
    const tempReply = {
      id: `temp-reply-${Date.now()}`,
      commentId: commentId,
      text: replyTextValue,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email,
      authorAvatar: currentUser.photoURL || null,
      createdAt: new Date()
    };
    
    console.log('Создаем временный ответ:', tempReply);
    
    setCommentReplies(prev => {
      const newReplies = [...(prev[commentId] || []), tempReply];
      console.log('Обновляем состояние ответов для комментария', commentId, ':', newReplies);
      return {
        ...prev,
        [commentId]: newReplies
      };
    });
    
    // Автоматически показываем ответы после добавления
    setShowRepliesFor(prev => ({
      ...prev,
      [commentId]: true
    }));
    
    setReplyText('');
    setReplyingTo(null);

    try {
      console.log('Отправляем ответ в Firebase...');
      const replyId = await commentsService.addReplyToComment(commentId, {
        text: replyTextValue,
        authorId: currentUser.uid,
        authorName: currentUser.displayName || currentUser.email,
        authorAvatar: currentUser.photoURL || null,
        createdAt: new Date()
      });

      console.log('Ответ успешно добавлен в Firebase, ID:', replyId);

      // Обновляем временный ответ с правильным ID
      setCommentReplies(prev => {
        const updatedReplies = (prev[commentId] || []).map(reply => 
          reply.id === tempReply.id ? { ...reply, id: replyId } : reply
        );
        console.log('Обновляем временный ответ с правильным ID:', updatedReplies);
        return {
          ...prev,
          [commentId]: updatedReplies
        };
      });
    } catch (error) {
      console.error('Ошибка при добавлении ответа:', error);
      // Удаляем временный ответ при ошибке
      setCommentReplies(prev => ({
        ...prev,
        [commentId]: (prev[commentId] || []).filter(r => r.id !== tempReply.id)
      }));
      setReplyText(replyTextValue);
      setReplyingTo(commentId);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const loadCommentReplies = async (commentId) => {
    try {
      console.log('Загружаем ответы для комментария:', commentId);
      const replies = await commentsService.getCommentReplies(commentId);
      console.log('Получены ответы из Firebase для комментария', commentId, ':', replies);
      
      setCommentReplies(prev => {
        const newState = {
          ...prev,
          [commentId]: replies
        };
        console.log('Обновляем состояние ответов. Новое состояние:', newState);
        return newState;
      });
    } catch (error) {
      console.error('Ошибка при загрузке ответов для комментария', commentId, ':', error);
    }
  };

  const toggleReplies = async (commentId) => {
    if (!commentReplies[commentId]) {
      await loadCommentReplies(commentId);
    }
  };

  const showReplies = async (commentId) => {
    console.log('Показать ответы для комментария:', commentId);
    console.log('Текущие ответы в состоянии:', commentReplies[commentId]);
    console.log('Текущее состояние показа:', showRepliesFor[commentId]);
    
    // Всегда загружаем ответы при нажатии на кнопку
    await loadCommentReplies(commentId);
    
    setShowRepliesFor(prev => {
      const newState = {
        ...prev,
        [commentId]: !prev[commentId]
      };
      console.log('Новое состояние показа ответов:', newState);
      return newState;
    });
  };

  const formatDate = (date) => {
    if (!date) return '';
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return formatDistanceToNow(dateObj, { addSuffix: true, locale: ru });
  };

  const getAuthorDisplayName = () => {
    return authorProfile?.displayName || post.authorName || 'Пользователь';
  };

  const getAuthorAvatar = () => {
    return authorProfile?.avatarUrl || post.authorAvatar || '/default-avatar.png';
  };

  return (
    <div className={styles.postCard}>
      {/* Заголовок поста */}
      <div className={styles.postHeader}>
        <div className={styles.authorInfo}>
          <img 
            src={getAuthorAvatar()} 
            alt={getAuthorDisplayName()}
            className={styles.authorAvatar}
          />
          <div className={styles.authorDetails}>
            <Link to={`/user/${post.authorId}`} className={styles.authorName}>
              {getAuthorDisplayName()}
            </Link>
            <span className={styles.postDate}>
              {formatDate(post.createdAt)}
            </span>
          </div>
        </div>
        
        {post.location && (
          <div className={styles.location}>
            📍 Местоположение
          </div>
        )}
      </div>

      {/* Изображение поста */}
      {post.imageUrl && (
        <div className={styles.postImageContainer}>
          <img 
            src={post.imageUrl} 
            alt="Post" 
            className={styles.postImage}
          />
        </div>
      )}

      {/* Содержимое поста */}
      <div className={styles.postContent}>
        {post.description && (
          <p className={styles.postDescription}>
            {post.description}
          </p>
        )}
        
        {post.tags && post.tags.length > 0 && (
          <div className={styles.postTags}>
            {post.tags.map((tag, index) => (
              <span key={index} className={styles.tag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Действия с постом */}
      <div className={styles.postActions}>
        <div className={styles.actionButtons}>
          <button 
            onClick={handleLike}
            className={`${styles.actionButton} ${isLiked ? styles.liked : ''}`}
            disabled={!currentUser}
          >
            <span className={styles.actionIcon}>
              {isLiked ? '❤️' : '🤍'}
            </span>
            <span className={styles.actionText}>{likesCount}</span>
          </button>
          
          <button 
            onClick={() => setShowComments(!showComments)}
            className={styles.actionButton}
          >
            <span className={styles.actionIcon}>💬</span>
            <span className={styles.actionText}>{commentsCount}</span>
          </button>
          
          <button className={styles.actionButton}>
            <span className={styles.actionIcon}>📤</span>
            <span className={styles.actionText}>Поделиться</span>
          </button>
        </div>
      </div>



      {/* Комментарии */}
      {showComments && (
        <div className={styles.commentsSection}>
          <form onSubmit={handleCommentSubmit} className={styles.commentForm}>
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Добавить комментарий..."
              className={styles.commentInput}
              disabled={!currentUser || isSubmitting}
            />
            <button 
              type="submit" 
              className={styles.commentButton}
              disabled={!newComment.trim() || !currentUser || isSubmitting}
            >
              {isSubmitting ? '...' : 'Отправить'}
            </button>
          </form>

          <div className={styles.commentsList}>
            {comments.map(comment => (
              <div key={comment.id} className={styles.comment}>
                <img 
                  src={comment.authorAvatar || '/default-avatar.png'} 
                  alt={comment.authorName}
                  className={styles.commentAvatar}
                />
                <div className={styles.commentContent}>
                  <div className={styles.commentHeader}>
                    <span className={styles.commentAuthor}>
                      {comment.authorName}
                    </span>
                    <span className={styles.commentDate}>
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className={styles.commentText}>
                    {comment.text}
                  </p>
                  
                  {/* Кнопка ответа */}
                  <div className={styles.commentActions}>
                    <button 
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      className={styles.replyButton}
                      disabled={!currentUser}
                    >
                      Ответить
                    </button>
                    
                    {/* Показать ответы */}
                    {(() => {
                      const replies = commentReplies[comment.id] || [];
                      const hasReplies = replies.length > 0;
                      const hasLoadedReplies = commentReplies.hasOwnProperty(comment.id);
                      
                      console.log('Кнопка показа ответов для комментария', comment.id, ':', { 
                        replies, 
                        hasReplies, 
                        hasLoadedReplies 
                      });
                      
                      if (hasReplies) {
                        return (
                          <button 
                            onClick={() => showReplies(comment.id)}
                            className={styles.showRepliesButton}
                          >
                            Показать ответы ({replies.length})
                          </button>
                        );
                      } else if (hasLoadedReplies) {
                        return (
                          <button 
                            onClick={() => showReplies(comment.id)}
                            className={styles.showRepliesButton}
                          >
                            Загрузить ответы
                          </button>
                        );
                      }
                      
                      return null;
                    })()}
                  </div>

                  {/* Форма ответа */}
                  {replyingTo === comment.id && (
                    <form onSubmit={(e) => handleReplySubmit(e, comment.id)} className={styles.replyForm}>
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Ответить ${comment.authorName}...`}
                        className={styles.replyInput}
                        disabled={!currentUser || isSubmittingReply}
                      />
                      <button 
                        type="submit" 
                        className={styles.replySubmitButton}
                        disabled={!replyText.trim() || !currentUser || isSubmittingReply}
                      >
                        {isSubmittingReply ? '...' : 'Отправить'}
                      </button>
                    </form>
                  )}

                  {/* Список ответов */}
                  {(() => {
                    const replies = commentReplies[comment.id] || [];
                    const shouldShow = replies.length > 0 && showRepliesFor[comment.id];
                    
                    console.log('Рендеринг ответов для комментария:', comment.id, {
                      replies,
                      shouldShow,
                      showRepliesFor: showRepliesFor[comment.id]
                    });
                    
                    return shouldShow ? (
                      <div className={styles.repliesList}>
                        {replies.map(reply => (
                          <div key={reply.id} className={styles.reply}>
                            <img 
                              src={reply.authorAvatar || '/default-avatar.png'} 
                              alt={reply.authorName}
                              className={styles.replyAvatar}
                            />
                            <div className={styles.replyContent}>
                              <div className={styles.replyHeader}>
                                <span className={styles.replyAuthor}>
                                  {reply.authorName}
                                </span>
                                <span className={styles.replyDate}>
                                  {formatDate(reply.createdAt)}
                                </span>
                              </div>
                              <p className={styles.replyText}>
                                {reply.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null;
                  })()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};