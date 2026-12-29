import { db } from "../config/firebase";
import {
  addDoc,
  getDocs,
  collection,
  limit,
  query,
  where,
} from "firebase/firestore";

const rolesCollectionRef = collection(db, "Roles");

export const getUserRole = async (userId) => {
  try {
    const data = await getDocs(
      query(rolesCollectionRef, where("userId", "==", userId), limit(1))
    );
    if (data.empty) return null;
    const roleDoc = data.docs[0];
    return { id: roleDoc.id, ...roleDoc.data() };
  } catch (error) {
    console.error("Error getting role: ", error);
    return null;
  }
};

export const addRole = async (rolesData) => {
  try {
    await addDoc(rolesCollectionRef, rolesData);
    console.log("Role added successfully!");
  } catch (error) {
    console.error("Error adding role: ", error);
  }
};
