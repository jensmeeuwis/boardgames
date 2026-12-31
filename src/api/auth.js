import { auth } from "../config/firebase";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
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

// Firebase verstuurt de mail en regelt ook de pagina voor het nieuwe wachtwoord
export const sendPasswordReset = async (email) => {
  auth.languageCode = "nl"; // de taal van de mail
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    // Verklap niet of er een account met dit emailadres bestaat
    if (error.code !== "auth/user-not-found") throw error;
  }
};

export const logout = () => signOut(auth);
