import { useEffect, useState } from "react"
import { CommentList } from "../CommentList/CommentList"
import { showLocalNotification } from "../../utils/notifications"
import '../../assets/icon.jpg'
import styles from './PostCard.module.css'

export const PostCard = ( {post} ) => {

const storedLikes = localStorage.getItem(`likes-${post.id}`)
const storedLiked = localStorage.getItem(`liked-${post.id}`) === 'true'
const storedComments = JSON.parse(localStorage.getItem(`comment-${post.id}`)|| '[]')

const [ comments, setComments ] = useState(storedComments)
const [commentText,setCommentText] = useState('')

const [likes, setLikes] = useState(storedLikes ? parseInt(storedLikes) : post.likes)
const [liked, setLiked] = useState(storedLiked)

useEffect(()=>{
localStorage.setItem(`comment-${post.id}`,JSON.stringify(comments))
},[comments, post.id])

const addComment = ( ) => {
    if(!commentText.trim()) return
    const newComment = {
        id: Date.now().toString(),
        author: 'current user',
        text: commentText.trim(),
        createdAt: Date.now()
    }
    setComments([...comments,newComment])
    setCommentText('')

    localStorage.setItem(`comment-${post.id}`,JSON.stringify([...comments,newComment]))
    if(post.user !== 'current user') {
        showLocalNotification('Petogram',{
        body: `У вас новый комментарий`,
        icon: 'icon.jpg',
        data: {url:`/post/${post.id}`}   
        })
    }
}

const toggleLike = () => {
  const newLikes = liked ? likes - 1 : likes + 1
  setLikes(newLikes)
  setLiked(!liked)
  localStorage.setItem(`likes-${post.id}`, newLikes)
  localStorage.setItem(`liked-${post.id}`, !liked)
}

    const handleReply = (author) => {
    setCommentText(prev => prev.includes(`@${author}`)? prev: `@${author} ${prev}`)
   }

    return (
       <>
       {post.pending && (<span>Отправка при восстановлении сети</span>)}
         
    <div className={styles.postCard}>
      <div className={styles.postHeader}>
        {/* Если будет аватар — сюда <img src="..." className="post-avatar" /> */}
        <span className={styles.postUser}>{post.user}</span>
      </div>

      <p className={styles.postCaption}>{post.caption}</p>

      {post.image && (
        <img src={post.image} alt="pet" className={styles.postImage} />
      )}

      <div className={styles.comments}>
        <CommentList comments={comments} onReply={handleReply}/>
        <div className={styles.commentInput}>
          <input
            type="text"
            placeholder="Оставьте комментарий..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
           <button onClick={toggleLike}>{liked? '❤️': '🤍'}{likes}</button>
          <button onClick={addComment}>💬</button>
        </div>
      </div>
    </div>
       </>
)}