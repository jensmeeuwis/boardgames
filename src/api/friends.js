import { db } from "../config/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

const toFriendship = (userId, snapshot) => {
  const { users, names, requestedBy, status } = snapshot.data();
  const friendId = users.find((id) => id !== userId);
  return {
    id: snapshot.id,
    friendId,
    name: names[friendId] ?? "Onbekend",
    incoming: requestedBy !== userId,
    // Pas na bevestiging door de server mag je de spellen van de ander lezen
    accepted: status === "accepted" && !snapshot.metadata.hasPendingWrites,
  };
};

export const subscribeToFriendships = (userId, onChange, onError) =>
  onSnapshot(
    query(
      collection(db, "Friendships"),
      where("users", "array-contains", userId)
    ),
    { includeMetadataChanges: true },
    (snapshot) =>
      onChange(
        snapshot.docs
          .map((friendship) => toFriendship(userId, friendship))
          .sort((a, b) => a.name.localeCompare(b.name, "nl"))
      ),
    onError
  );

export const findUserByCode = async (code) => {
  const snapshot = await getDoc(doc(db, "FriendCodes", code));
  return snapshot.exists() ? snapshot.data() : null;
};

export const sendFriendRequest = (profile, friend) => {
  const users = [profile.id, friend.userId].sort();
  return setDoc(doc(db, "Friendships", users.join("_")), {
    users,
    names: {
      [profile.id]: profile.username,
      [friend.userId]: friend.username,
    },
    requestedBy: profile.id,
    status: "pending",
  });
};

export const acceptFriendship = (id) =>
  updateDoc(doc(db, "Friendships", id), { status: "accepted" });

export const removeFriendship = (id) => deleteDoc(doc(db, "Friendships", id));
