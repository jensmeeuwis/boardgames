import { useEffect, useRef, useState } from "react";
import { subscribeToCollection } from "../api/boardgames";

// Eén listener per eigenaar: { [eigenaar]: { games, wishlist } }.
// Een ontbrekende eigenaar laadt nog; null betekent nog geen verzameling.
export default function useCollections(ownerIds) {
  const [collections, setCollections] = useState({});
  const listeners = useRef(new Map());
  const key = [...new Set(ownerIds)].sort().join(",");

  useEffect(() => {
    const wanted = key.split(",").filter(Boolean);

    listeners.current.forEach((unsubscribe, ownerId) => {
      if (wanted.includes(ownerId)) return;
      unsubscribe();
      listeners.current.delete(ownerId);
      setCollections(({ [ownerId]: removed, ...rest }) => rest);
    });

    wanted.forEach((ownerId) => {
      if (listeners.current.has(ownerId)) return;
      const setCollection = (collection) =>
        setCollections((current) => ({ ...current, [ownerId]: collection }));

      listeners.current.set(
        ownerId,
        subscribeToCollection(ownerId, setCollection, (error) => {
          console.error("Error getting collection: ", error);
          setCollection({ games: {}, wishlist: {} });
        })
      );
    });
  }, [key]);

  useEffect(() => {
    const active = listeners.current;
    return () => {
      active.forEach((unsubscribe) => unsubscribe());
      active.clear();
    };
  }, []);

  return collections;
}
