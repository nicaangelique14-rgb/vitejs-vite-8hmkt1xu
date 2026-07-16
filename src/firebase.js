import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDJmvxJTrAydaf-Qvr1mGa_5q4aaFa3R7s',
  authDomain: 'testnord-651fb.firebaseapp.com',
  projectId: 'testnord-651fb',
  storageBucket: 'testnord-651fb.firebasestorage.app',
  messagingSenderId: '494768882787',
  appId: '1:494768882787:web:7bc54ad38674b508b66456',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
