import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA207yWv2vRnUeLO4d699kX-IP_jfy2-SM",
  authDomain: "mohab-98fff.firebaseapp.com",
  projectId: "mohab-98fff",
  storageBucket: "mohab-98fff.firebasestorage.app",
  messagingSenderId: "334695986854",
  appId: "1:334695986854:web:9b0d70c4927575db732667",
  measurementId: "G-QSP6B3JMM6"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);