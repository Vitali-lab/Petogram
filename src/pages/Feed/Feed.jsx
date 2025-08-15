import { mockPosts } from "../../data/mockPosts"
import { PostCard } from "../../components/PostCard/PostCard"
import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { deletePendingPost, getAllPosts, getPendingPosts, savePost } from "../../storage/posts"
import { showLocalNotification } from "../../utils/notifications"
import '../../assets/icon.jpg'

export const Feed = ( ) => {

    const [posts,setPosts] = useState([])

    useEffect(()=>{
        (async () => {
            const local = await getAllPosts()
            if(local.length) {
                setPosts( local )
            } else {
                setPosts(mockPosts)
                await savePost(mockPosts)
            }
        })()
    },[])

    useEffect(()=>{
        const syncPosts = async () => {
            const queued = await getPendingPosts()
          for(let post of queued) {
            await savePost({...post, pending:false})
            await deletePendingPost(post.id)
            showLocalNotification('Petogram',{
                body: 'Ваш пост успешно опубликован',
                icon: 'icon.jpg',
                data: {url:'/'}
            })
          }  
          const updated = await getAllPosts()
          setPosts(updated)
        }
        window.addEventListener('outline', syncPosts)
        return () => window.removeEventListener('outline', syncPosts)
    },[])


    return( 
      <div>
        <Link to='/compose'>
        <button>Создать пост</button>
        </Link>
        <h2>Лента Petogram</h2>
        {posts.map(post => {
            return (
            <div key={post.id}>
            <Link  to={`/post/${post.id}`}> открыть пост </Link>
            <PostCard post = {post} />
            </div>
            
            )
        })}
      </div>
    )
}