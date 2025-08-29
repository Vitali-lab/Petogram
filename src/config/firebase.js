import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Конфигурация Firebase (замените на ваши данные)
const firebaseConfig = {
    apiKey: "AIzaSyAkaF-DKiHGdmaEdB8mJSn_Xte-HlbjxUk",
    authDomain: "petogram-fc579.firebaseapp.com",
    projectId: "petogram-fc579",
    storageBucket: "petogram-fc579.firebasestorage.app",
    messagingSenderId: "416525128084",
    appId: "1:416525128084:web:e8d6193b2178880843bf81",
    measurementId: "G-FRKJQBQPTZ"
  };

// Инициализация Firebase
const app = initializeApp(firebaseConfig);

// Инициализация сервисов
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
