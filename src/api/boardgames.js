import { db } from "../config/firebase";
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  documentId,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  createKeywords,
  MAX_KEYWORD,
  normalizeBoardgame,
  splitWords,
} from "../utils/boardgames";

// Een spel staat één keer in Boardgames. Wie het heeft, staat in Collections:
// per gebruiker één document met { games: { [spel-id]: locatie } }, en als die
// er is ook { wishlist: { [spel-id]: true } }.
const boardgamesRef = collection(db, "Boardgames");
const collectionsRef = collection(db, "Collections");

export const MAX_IDS = 30; // meer staat Firestore niet toe in één vraag
const MAX_BATCH = 400;

const toBoardgames = (snapshot) =>
  snapshot.docs.map((game) => normalizeBoardgame(game.id, game.data()));

// Geeft null door als deze gebruiker nog geen verzameling heeft
export const subscribeToCollection = (userId, onChange, onError) =>
  onSnapshot(
    doc(collectionsRef, userId),
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.exists()) {
        const { games = {}, wishlist = {} } = snapshot.data();
        onChange({ games, wishlist });
      }
      // Zonder verbinding weten we niet of hij echt ontbreekt
      else if (!snapshot.metadata.fromCache) onChange(null);
    },
    onError
  );

// Zonder ids krijg je alle spellen; dat mag alleen een admin
export const subscribeToBoardgames = (ids, onChange, onError) =>
  onSnapshot(
    ids
      ? query(boardgamesRef, where(documentId(), "in", ids), limit(MAX_IDS))
      : boardgamesRef,
    (snapshot) => onChange(toBoardgames(snapshot)),
    onError
  );

export const searchBoardgames = async (text) => {
  const words = splitWords(text);
  if (words.length === 0) return [];

  // Firestore zoekt op één woord; de rest controleren we hier
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a));
  const snapshot = await getDocs(
    query(
      boardgamesRef,
      where("keywords", "array-contains", longest.slice(0, MAX_KEYWORD)),
      limit(10)
    )
  );
  return toBoardgames(snapshot).filter(({ name }) => {
    const nameWords = splitWords(name);
    return words.every((word) =>
      nameWords.some((nameWord) => nameWord.includes(word))
    );
  });
};

// Wat je hebt, hoeft niet meer op je wishlist
export const addToCollection = (owner, gameId) =>
  setDoc(
    doc(collectionsRef, owner.id),
    {
      games: { [gameId]: owner.name },
      wishlist: { [gameId]: deleteField() },
    },
    { merge: true }
  );

export const setWished = (userId, gameId, isWished) =>
  setDoc(
    doc(collectionsRef, userId),
    { wishlist: { [gameId]: isWished ? true : deleteField() } },
    { merge: true }
  );

// Het spel zelf blijft bestaan voor anderen die het ook hebben
export const removeFromCollection = (userId, gameId) =>
  updateDoc(doc(collectionsRef, userId), {
    [`games.${gameId}`]: deleteField(),
  });

export const addBoardgame = (data, owner) => {
  const gameRef = doc(boardgamesRef);
  const batch = writeBatch(db);
  batch.set(gameRef, {
    ...data,
    userId: owner.id,
    keywords: createKeywords(data.name),
  });
  batch.set(
    doc(collectionsRef, owner.id),
    { games: { [gameRef.id]: owner.name } },
    { merge: true }
  );
  return batch.commit();
};

export const updateBoardgame = (id, changes) =>
  updateDoc(doc(boardgamesRef, id), {
    ...changes,
    keywords: createKeywords(changes.name),
  });

export const updateKeywords = ({ id, name }) =>
  updateDoc(doc(boardgamesRef, id), { keywords: createKeywords(name) });

// Alleen voor een admin: verwijdert het spel bij iedereen
export const deleteBoardgame = (id) => deleteDoc(doc(boardgamesRef, id));

const commitInBatches = async (items, addToBatch) => {
  for (let i = 0; i < items.length; i += MAX_BATCH) {
    const batch = writeBatch(db);
    items.slice(i, i + MAX_BATCH).forEach((item) => addToBatch(batch, item));
    await batch.commit();
  }
};

// Zet spellen van vóór de verzamelingen eenmalig om. Een admin doet dat meteen
// voor iedereen, anderen alleen voor hun eigen spellen.
export const migrateCollections = async ({ id: userId, username, role }) => {
  const isAdmin = role === "admin";
  const [{ docs: games }, existing] = await Promise.all([
    getDocs(
      isAdmin
        ? boardgamesRef
        : query(boardgamesRef, where("userId", "==", userId))
    ),
    isAdmin ? getDocs(collectionsRef) : { docs: [] },
  ]);
  const migrated = new Set(existing.docs.map(({ id }) => id));
  const valid = games.filter((game) => {
    const { name } = game.data();
    return typeof name === "string" && name && name.length <= 200;
  });

  // 1. Maak alle spellen vindbaar
  await commitInBatches(
    valid.filter((game) => !game.data().keywords),
    (batch, game) =>
      batch.update(game.ref, { keywords: createKeywords(game.data().name) })
  );

  // 2. Maak de verzamelingen, met de locatie die bij het spel stond
  const collections = new Map([[userId, {}]]);
  const moved = games.filter((game) => {
    const { userId: ownerId, location } = game.data();
    if (!ownerId || migrated.has(ownerId)) return false;
    if (!collections.has(ownerId)) collections.set(ownerId, {});
    collections.get(ownerId)[game.id] =
      location || (ownerId === userId ? username : "Onbekend");
    return true;
  });
  // Iedereen kan spellen opzoeken, dus daar hoort die locatie niet meer bij
  const withLocation = moved.filter(
    (game) => valid.includes(game) && "location" in game.data()
  );
  await commitInBatches(
    [
      ...[...collections].map(([ownerId, ownerGames]) => (batch) =>
        batch.set(
          doc(collectionsRef, ownerId),
          { games: ownerGames },
          { merge: true }
        )
      ),
      ...withLocation.map(({ ref }) => (batch) =>
        batch.update(ref, { location: deleteField() })
      ),
    ],
    (batch, write) => write(batch)
  );
};
