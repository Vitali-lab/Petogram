import { openDB } from "idb";

export async function initDB() {
  return openDB("petogram-db", 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("posts")) {
        db.createObjectStore("posts", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("pending-posts")) {
        db.createObjectStore("pending-posts", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("profiles")) {
        db.createObjectStore("profiles", { keyPath: "name" }); // ✅
      }
    },
  });
}
