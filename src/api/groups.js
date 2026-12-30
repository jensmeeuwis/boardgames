import { db } from "../config/firebase";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";

export const subscribeToGroups = (userId, onChange, onError) =>
  onSnapshot(
    query(collection(db, "Groups"), where("members", "array-contains", userId)),
    (snapshot) =>
      onChange(
        snapshot.docs
          .map((group) => ({ id: group.id, ...group.data() }))
          .sort((a, b) => a.name.localeCompare(b.name, "nl"))
      ),
    onError
  );

export const createGroup = (profile, name) =>
  addDoc(collection(db, "Groups"), {
    name,
    ownerId: profile.id,
    members: [profile.id],
    names: { [profile.id]: profile.username },
  });

export const addGroupMember = (groupId, { friendId, name }) =>
  updateDoc(doc(db, "Groups", groupId), {
    members: arrayUnion(friendId),
    [`names.${friendId}`]: name,
  });

export const removeGroupMember = (groupId, userId) =>
  updateDoc(doc(db, "Groups", groupId), {
    members: arrayRemove(userId),
    [`names.${userId}`]: deleteField(),
  });

export const deleteGroup = (groupId) => deleteDoc(doc(db, "Groups", groupId));
