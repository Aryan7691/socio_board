import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAhrRedP3WKM96McyizRrMH4aIlVO6LDdU",
  authDomain: "resproj-5ab42.firebaseapp.com",
  projectId: "resproj-5ab42",
  storageBucket: "resproj-5ab42.firebasestorage.app",
  messagingSenderId: "119814323193",
  appId: "1:119814323193:web:7c9e19de6409c8f73adb28",
  measurementId: "G-Q85GZ0M5YV"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
