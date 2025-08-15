import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAllPosts } from '../../storage/posts'
import { PostCard } from "../../components/PostCard/PostCard";
import styles from './UserProfile.module.css'
import { initDB } from "../../storage/db"

export const UserProfile = () => {
   const { username } = useParams();
  const [userPosts, setUserPosts] = useState([]);
  const [profile, setProfile] = useState({
    name: username,
    avatar: "/default-avatar.png",
    cover: "/default-cover.jpg",
    bio: "",
    followers: 0,
    following: 0
  });
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    (async () => {
      // Загружаем посты автора
      const allPosts = await getAllPosts();
      const filtered = allPosts.filter(
        (p) => p.user.toLowerCase() === username.toLowerCase()
      );
      setUserPosts(filtered);

      // Загружаем профиль из IndexedDB
      const db = await initDB()
      const tx = db.transaction('profiles','readwrite')
      const savedProfile = await db.get("profiles", username);
      if (savedProfile) setProfile(savedProfile);
    })();
  }, [username]);

  const handleFileChange = (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfile(prev => ({ ...prev, [field]: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    const db = await initDB("petogram-db", 1);
    await db.put("profiles", profile);
    setEditing(false);
  };

  const isOwner = username.toLowerCase() === "current"; // меняешь под своё имя в постах

  return (
    <div className={styles.userProfile}>
      <div
        className={styles.cover}></div>

      <div className={styles.profileHeader}>
        <img src={profile.avatar} alt={profile.name} className="avatar" />
        <h1>@{profile.name}</h1>
        <p className="bio">{profile.bio || "Пока без описания"}</p>
        <div className={styles.stats}>
          <span><strong>{profile.followers}</strong> подписчиков</span>
          <span><strong>{profile.following}</strong> подписки</span>
        </div>

        {isOwner && (
          <button
            className={styles.followBtn}
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Отменить" : "Редактировать"}
          </button>
        )}

        {editing && (
          <div className={styles.editForm}>
            <label>
              Аватар:
              <input type="file" accept="image/*"
                onChange={(e) => handleFileChange(e, "avatar")}
              />
            </label>
            <label>
              Обложка:
              <input type="file" accept="image/*"
                onChange={(e) => handleFileChange(e, "cover")}
              />
            </label>
            <label>
              Био:
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
              />
            </label>
            <button onClick={saveProfile}>Сохранить</button>
          </div>
        )}
      </div>

      <section className={styles.postsSection}>
        <h2>Посты</h2>
        {userPosts.length ? (
          userPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <p>Постов пока нет 🐾</p>
        )}
      </section>

      <Link to="/" className={styles.backLink}>← Назад</Link>
    </div>
  );
}


