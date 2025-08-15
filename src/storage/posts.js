import { openDB } from "idb";

const DB_NAME = "petogram-db";
const STORE_NAME = "posts";

export async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("profiles")) {
        db.createObjectStore("profiles", { keyPath: "name" });
      }
    },
  });
}

export async function savePost(post) {
  const db = await initDB();
  await db.put(STORE_NAME, post);
}

export async function getAllPosts() {
  const db = await initDB();
  return db.getAll(STORE_NAME);
}

export async function savePosts(posts) {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  posts.forEach((post) => tx.store.put(post));
  await tx.done;
}

const QUEUE_STORE = "pending-posts";

export async function savePendingPost(post) {
  const db = await initDB();
  await db.put(QUEUE_STORE, post);
}

export async function getPendingPosts() {
  const db = await initDB();
  return db.getAll(QUEUE_STORE);
}

export async function deletePendingPost(id) {
  const db = await initDB();
  await db.delete(QUEUE_STORE, id);
}
