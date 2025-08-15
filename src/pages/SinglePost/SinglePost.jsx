import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { getAllPosts } from "../../storage/posts"
import { PostCard } from "../../components/PostCard/PostCard"


export const SinglePost = ( ) => {

    const {id} = useParams()
    const [post, setPost] = useState(null)

    useEffect(()=>{
    (async ( ) => {
        const posts = await getAllPosts()
        const found = posts.find(p => p.id === id)
        setPost(found)
    })()
    },[id])
 
    if(!post) return (<p>Загрузка...</p>)

        return(
            <div>
                <Link to={'/'}>Назад</Link>
                <PostCard post = {post} />
            </div>
        )
}