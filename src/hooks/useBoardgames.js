import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_IDS, subscribeToBoardgames } from "../api/boardgames";

const ALL = "*";

// Leest elk spel één keer, ook als meerdere vrienden het hebben. Komen er
// spellen bij, dan worden alleen de nieuwe gelezen.
// Geeft { [id]: spel } terug, of null tot de eerste keer alles geladen is.
// Zijn de ids nog niet bekend (null), dan blijven de listeners zoals ze zijn.
export default function useBoardgames(ids, showAll) {
  const [loaded, setLoaded] = useState({}); // per listener een lijst spellen
  const listeners = useRef(new Map()); // sleutel -> { ids, unsubscribe }
  const hasLoaded = useRef(false);
  const key = ids && [...new Set(ids)].sort().join(",");

  useEffect(() => {
    if (key === null) return;
    const active = listeners.current;
    const wanted = new Set(key.split(",").filter(Boolean));

    active.forEach((listener, listenerKey) => {
      const needed =
        listenerKey === ALL
          ? showAll
          : listener.ids.some((id) => wanted.has(id));
      if (needed) {
        listener.ids.forEach((id) => wanted.delete(id));
        return;
      }
      listener.unsubscribe();
      active.delete(listenerKey);
      setLoaded(({ [listenerKey]: removed, ...rest }) => rest);
    });

    const subscribe = (listenerKey, listenerIds) => {
      const setGames = (games) =>
        setLoaded((current) => ({ ...current, [listenerKey]: games }));
      const listener = { ids: listenerIds ?? [], unsubscribe: () => {} };
      active.set(listenerKey, listener);
      listener.unsubscribe = subscribeToBoardgames(
        listenerIds,
        setGames,
        (error) => {
          console.error("Error getting boardgames: ", error);
          setGames([]);
        }
      );
    };

    if (showAll) {
      if (!active.has(ALL)) subscribe(ALL, null);
      return; // daar zit al alles in
    }
    const missing = [...wanted];
    for (let i = 0; i < missing.length; i += MAX_IDS) {
      const chunk = missing.slice(i, i + MAX_IDS);
      subscribe(chunk.join(","), chunk);
    }
  }, [key, showAll]);

  useEffect(() => {
    const active = listeners.current;
    return () => {
      active.forEach(({ unsubscribe }) => unsubscribe());
      active.clear();
    };
  }, []);

  return useMemo(() => {
    const covered = new Set(
      Object.keys(loaded).flatMap((listenerKey) => listenerKey.split(","))
    );
    const isLoaded =
      key !== null &&
      (showAll
        ? covered.has(ALL)
        : key.split(",").every((id) => !id || covered.has(id)));
    if (isLoaded) hasLoaded.current = true;
    if (!hasLoaded.current) return null;

    return Object.fromEntries(
      Object.values(loaded)
        .flat()
        .map((game) => [game.id, game])
    );
  }, [loaded, key, showAll]);
}
