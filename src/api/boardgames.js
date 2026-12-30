import { db } from "../config/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { normalizeBoardgame } from "../utils/boardgames";

const boardgamesCollectionRef = collection(db, "Boardgames");

// Eén listener: na de eerste keer laden kosten alleen wijzigingen nog reads.
// Zonder ownerId krijg je alle spellen; dat mag alleen een admin.
// Geeft een functie terug waarmee je de listener weer stopt.
export const subscribeToBoardgames = (ownerId, onChange, onError) =>
  onSnapshot(
    ownerId
      ? query(boardgamesCollectionRef, where("userId", "==", ownerId))
      : boardgamesCollectionRef,
    (snapshot) =>
      onChange(
        snapshot.docs.map((doc) => normalizeBoardgame(doc.id, doc.data()))
      ),
    onError
  );

export const addBoardgame = (boardgameData) =>
  addDoc(boardgamesCollectionRef, boardgameData);

export const updateBoardgame = (id, changes) =>
  updateDoc(doc(db, "Boardgames", id), changes);

export const deleteBoardgame = (id) => deleteDoc(doc(db, "Boardgames", id));
