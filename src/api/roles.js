import { db } from "../config/firebase";
import {
  addDoc,
  collection,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";

const rolesCollectionRef = collection(db, "Roles");

export const getUserRole = async (userId) => {
  const { empty, docs } = await getDocs(
    query(rolesCollectionRef, where("userId", "==", userId), limit(1))
  );
  return empty ? null : { id: docs[0].id, ...docs[0].data() };
};

export const addRole = (roleData) => addDoc(rolesCollectionRef, roleData);
