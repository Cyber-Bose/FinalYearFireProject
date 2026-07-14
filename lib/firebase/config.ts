import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCumJDusRQv4B4RyEZq9WSInydzEx_b-5c",
  authDomain: "final-year-c6892.firebaseapp.com",
  databaseURL: "https://final-year-c6892-default-rtdb.firebaseio.com",
  projectId: "final-year-c6892",
  storageBucket: "final-year-c6892.appspot.com",
};

// Prevent duplicate initializations on Next.js server-side hot reloads
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const db = getDatabase(app);
const firestore = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, firestore, storage, auth };

