import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const ref = doc(db, 'accounts', firebaseUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setProfile(snap.data());
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  // Called once, right after signup, to create the starting account record
  async function createAccountRecord(uid, fullName) {
    const iban = generateFakeIban();
    const ref = doc(db, 'accounts', uid);
    await setDoc(ref, {
      fullName,
      iban,
      balance: 2500.0, // starting demo balance
      currency: 'EUR',
      createdAt: serverTimestamp(),
    });
  }

  const value = { user, profile, setProfile, loading, createAccountRecord };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Generates a realistic-looking but entirely fake IBAN for demo purposes
function generateFakeIban() {
  const countries = ['NL', 'DE', 'SE', 'FI'];
  const country = countries[Math.floor(Math.random() * countries.length)];
  const digits = () => Math.floor(Math.random() * 10);
  const checksum = String(10 + Math.floor(Math.random() * 89));
  const bank = 'NHLB';
  const rest = Array.from({ length: 10 }, digits).join('');
  return `${country}${checksum} ${bank} ${rest.slice(0, 4)} ${rest.slice(
    4,
    8
  )} ${rest.slice(8)}`;
}
