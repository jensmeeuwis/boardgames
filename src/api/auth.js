import { auth } from "../config/firebase";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

// Geeft een functie terug waarmee je de listener weer stopt
export const subscribeToAuth = (onChange) => onAuthStateChanged(auth, onChange);

export const login = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const register = async (email, password) => {
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  return user;
};

export const logout = () => signOut(auth);
