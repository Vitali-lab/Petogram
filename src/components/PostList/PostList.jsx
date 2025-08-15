

export const PostList = ( {posts} ) => {
if(!posts.length) return <p>Постов пока нету</p>

return(
    <ul>
        {posts.map(post => (
            <li key={post.id}>{post.text}</li>
        ))}
    </ul>
)

}