import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// Firebase configuration using credentials from your ESP32 code.
// You can replace these placeholders if your environment setup changes.
const firebaseConfig = {
  apiKey: "AIzaSyCumJDusRQv4B4RyEZq9WSInydzEx_b-5c",
  authDomain: "final-year-c6892.firebaseapp.com",
  databaseURL: "https://final-year-c6892-default-rtdb.firebaseio.com",
  projectId: "final-year-c6892",
  storageBucket: "final-year-c6892.appspot.com",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
const db = getDatabase(app);

export { app, db };
export default db;
