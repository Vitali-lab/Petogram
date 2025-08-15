import { Link } from 'react-router-dom';
import styles from './CommentList.module.css'


export const CommentList = ({comments , onReply}) => {

    if(!comments?.length === 0){ return (<p>Комментариев пока нет</p>) }
    
    const renderCommentText = (text) => {
  return text.split(/(\s+)/).map((part, i) => {
    if (part.startsWith("@")) {
      const username = part.slice(1);
      return (
        <Link to={`/user/${username}`} key={i} className={styles.mentionLink}>{part}</Link>
      );
    }
    return part;
  });
};

    return(
        <div>
            {comments.map(c => {
            return(
                <div className={styles.comment} key={c.id}>
                    <span className={styles.commentAuthor}>{c.author}:</span> 
                    {renderCommentText(c.text)}
                    <button onClick={()=> onReply(c.author)}> Ответить</button>
                </div>
            )
            })}
        </div>
    )
}