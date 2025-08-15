import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { mockPosts } from "../../data/mockPosts"
import { compressImage } from "../../utils/compressImage"
import { savePendingPost, savePost } from "../../storage/posts"

export const Compose = ( ) => {

     const [image, setImgage] = useState(null)
     const [caption, setCaption] = useState('')
     const navigate = useNavigate()

     const handleImageChange = async(e) => {
        const file = e.target.files[0]
        if(file) {
            const compressed = await compressImage(file)
            setImgage(compressed)
            
        }
     }

     const heandleSubmit = async( ) => {
        const newPost = {
            id: Date.now().toString(),
            user: 'current user',
            image,
            caption,
            likes:0,
            pending: !navigator.onLine
        }
        if(navigator.onLine) {
            await savePost(newPost)
        } else {
            await savePendingPost(newPost)
        }
        mockPosts.unshift(newPost)
        navigate('/')
     }


    return (

        <div>
            <h2>Создать пост</h2>
            <input type="file" accept="image/*" on onChange={handleImageChange}/>
            {image && <img src={image} alt="preview"/>}
            <textarea placeholder="Подпись к фото" value={caption} onChange={({target}) => setCaption(target.value)} />
            <button onClick={heandleSubmit}>Опубликовать</button>    
        </div>
       
    )
}