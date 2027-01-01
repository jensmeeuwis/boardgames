import { initializeApp } from "firebase/app";
import {
  clearIndexedDbPersistence,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC_VY47ya7mL2DmOt5Z1MMYHEWfKMQGiAk",
  authDomain: "boardgamessophens.firebaseapp.com",
  projectId: "boardgamessophens",
  storageBucket: "boardgamessophens.appspot.com",
  messagingSenderId: "235141425174",
  appId: "1:235141425174:web:b18af42e91c2037003ad37",
  measurementId: "G-GFDQR1MQM1",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Bewaart data in de browser, zodat herladen niet steeds alles opnieuw leest
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});

const CACHE_KEY = "databaseCache";
const CACHE_VERSION = "2"; // verhoog dit om bij iedereen de opslag te wissen
const MAX_WAIT = 5000;

// Wist zo nodig wat de browser van de database bewaart. Dat moet klaar zijn
// voordat de app iets leest
export const prepareCache = async () => {
  if (localStorage.getItem(CACHE_KEY) === CACHE_VERSION) return;
  try {
    // Een ander tabblad kan het wissen tegenhouden; wacht daar niet eindeloos op
    await Promise.race([
      clearIndexedDbPersistence(db),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Clearing took too long")), MAX_WAIT)
      ),
    ]);
    localStorage.removeItem("catalog"); // hoort bij de gewiste spellen
    localStorage.setItem(CACHE_KEY, CACHE_VERSION);
  } catch (error) {
    console.error("Error clearing cache: ", error);
  }
};

export default app;
