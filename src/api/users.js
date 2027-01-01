import { db } from "../config/firebase";
import {
  arrayRemove,
  arrayUnion,
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

// Zonder tekens die op elkaar lijken, zoals 0/O en 1/I
const CODE_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const createFriendCode = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (byte) => CODE_CHARACTERS[byte % CODE_CHARACTERS.length]
  ).join("");

export const getProfile = async (userId) => {
  const snapshot = await getDoc(doc(db, "Users", userId));
  return snapshot.exists() ? { id: userId, ...snapshot.data() } : null;
};

// Accounts van vóór de profielen hebben hun naam en rol in de collectie Roles
export const getLegacyRole = async (userId) => {
  const { empty, docs } = await getDocs(
    query(collection(db, "Roles"), where("userId", "==", userId), limit(1))
  );
  return empty ? null : { id: docs[0].id, ...docs[0].data() };
};

export const createProfile = (userId, username, legacyRole) =>
  runTransaction(db, async (transaction) => {
    const userRef = doc(db, "Users", userId);
    const existing = await transaction.get(userRef);
    if (existing.exists()) return { id: userId, ...existing.data() };

    const profile = {
      username,
      role: legacyRole?.role ?? "viewer",
      friendCode: createFriendCode(),
      activeGroup: "",
      ...(legacyRole?.role && { legacyRoleId: legacyRole.id }),
    };
    transaction.set(userRef, profile);
    transaction.set(doc(db, "FriendCodes", profile.friendCode), {
      userId,
      username,
    });
    return { id: userId, ...profile };
  });

// Alleen een admin mag alle gebruikers opvragen
export const getAllUsers = async () => {
  const { docs } = await getDocs(collection(db, "Users"));
  return docs
    .map((user) => {
      const { username, role, friendCode } = user.data();
      return { id: user.id, name: username, role, friendCode };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
};

// Alleen een admin mag dit, en niet bij zichzelf
export const setRole = (userId, role) =>
  updateDoc(doc(db, "Users", userId), { role });

// Favorieten staan in je eigen profiel, dus alleen jij ziet ze
export const setFavorite = (userId, gameId, isFavorite) =>
  updateDoc(doc(db, "Users", userId), {
    favorites: isFavorite ? arrayUnion(gameId) : arrayRemove(gameId),
  });

// De beveiligingsregels geven toegang tot de spellen van je gekozen groep
export const setActiveGroup = (userId, groupId) =>
  updateDoc(doc(db, "Users", userId), { activeGroup: groupId });

// Je foto staat in je verzameling: die lezen je vrienden toch al, dus hij kost
// geen extra reads. null haalt de foto weg
export const setPhoto = (userId, photo) =>
  setDoc(
    doc(db, "Collections", userId),
    { photo: photo ?? deleteField() },
    { merge: true }
  );
