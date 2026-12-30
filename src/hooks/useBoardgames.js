import { useEffect, useRef, useState } from "react";
import { subscribeToBoardgames } from "../api/boardgames";

export const ALL_OWNERS = "*";

// Eén listener per eigenaar. Komt er een vriend bij, dan worden alleen de
// spellen van die vriend gelezen en niet de hele lijst opnieuw.
// Geeft per eigenaar een lijst terug; een ontbrekende eigenaar laadt nog.
export default function useBoardgames(ownerIds) {
  const [gamesByOwner, setGamesByOwner] = useState({});
  const listeners = useRef(new Map());
  const key = [...new Set(ownerIds)].sort().join(",");

  useEffect(() => {
    const wanted = key.split(",").filter(Boolean);

    listeners.current.forEach((unsubscribe, ownerId) => {
      if (wanted.includes(ownerId)) return;
      unsubscribe();
      listeners.current.delete(ownerId);
      setGamesByOwner(({ [ownerId]: removed, ...rest }) => rest);
    });

    wanted.forEach((ownerId) => {
      if (listeners.current.has(ownerId)) return;
      const setGames = (games) =>
        setGamesByOwner((current) => ({ ...current, [ownerId]: games }));

      listeners.current.set(
        ownerId,
        subscribeToBoardgames(
          ownerId === ALL_OWNERS ? null : ownerId,
          setGames,
          (error) => {
            console.error("Error getting boardgames: ", error);
            setGames([]);
          }
        )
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

  return gamesByOwner;
}
