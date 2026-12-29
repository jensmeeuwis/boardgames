import React, { useEffect, useMemo, useState } from "react";
import { logout, subscribeToAuth } from "./api/auth";
import {
  addBoardgame,
  deleteBoardgame,
  subscribeToBoardgames,
  updateBoardgame,
} from "./api/boardgames";
import { getUserRole } from "./api/roles";
import Auth from "./components/Auth";
import BoardgameDetail from "./components/BoardgameDetail";
import BoardgameForm from "./components/BoardgameForm";
import BoardgameList, {
  BoardgameListSkeleton,
} from "./components/BoardgameList";
import Filters from "./components/Filters";
import Header from "./components/Header";
import {
  countActiveFilters,
  EMPTY_FILTERS,
  getFilterOptions,
  getVisibleBoardgames,
} from "./utils/boardgames";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = nog niet bekend
  const [userRole, setUserRole] = useState(null);
  const [boardgames, setBoardgames] = useState(null); // null = nog aan het laden
  const [loadError, setLoadError] = useState(false);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [showFilters, setShowFilters] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [isRandomPick, setIsRandomPick] = useState(false);
  const [form, setForm] = useState(null); // { boardgame } of null

  const userId = user?.uid;
  const role = userRole?.role;

  useEffect(() => subscribeToAuth(setUser), []);

  // Haal alleen de rol van de ingelogde gebruiker op, één keer per login
  useEffect(() => {
    setUserRole(null);
    if (!userId) return;

    let cancelled = false;
    getUserRole(userId)
      .then((role) => {
        // Bij een nieuwe registratie bestaat de rol nog niet; Auth zet hem dan zelf
        if (!cancelled && role) setUserRole(role);
      })
      .catch((error) => console.error("Error getting role: ", error));

    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    setBoardgames(null);
    setLoadError(false);
    setSelectedId(null);
    setForm(null);
    if (!userId) return;

    return subscribeToBoardgames(setBoardgames, (error) => {
      console.error("Error getting boardgames: ", error);
      setLoadError(true);
    });
  }, [userId]);

  const options = useMemo(
    () => getFilterOptions(boardgames ?? []),
    [boardgames]
  );
  const visibleBoardgames = useMemo(
    () =>
      getVisibleBoardgames(boardgames ?? [], { filters, search, sortOrder }),
    [boardgames, filters, search, sortOrder]
  );
  const selectedBoardgame = boardgames?.find(({ id }) => id === selectedId);

  const selectBoardgame = (id) => {
    setIsRandomPick(false);
    setSelectedId(id);
  };

  const pickRandom = () => {
    // Kies niet twee keer achter elkaar hetzelfde spel, tenzij er maar één is
    const others = visibleBoardgames.filter(({ id }) => id !== selectedId);
    const pool = others.length > 0 ? others : visibleBoardgames;
    if (pool.length === 0) return;

    setIsRandomPick(true);
    setSelectedId(pool[Math.floor(Math.random() * pool.length)].id);
  };

  // De listener werkt de lijst bij, dus opnieuw ophalen is niet nodig
  const handleSave = async (data) => {
    if (form.boardgame) {
      await updateBoardgame(form.boardgame.id, data);
    } else {
      await addBoardgame({ ...data, userId });
    }
  };

  if (user === undefined) {
    return <div className="min-h-screen bg-[#1E203C]" />;
  }
  if (!user) {
    return <Auth setUserRole={setUserRole} />;
  }

  return (
    <div className="min-h-screen bg-[#1E203C] text-white lg:flex">
      {/* Op mobiel klapt dit paneel open onder de zoekbalk */}
      <aside
        id="filters"
        className={`${
          showFilters ? "block" : "hidden"
        } fixed inset-x-0 bottom-0 top-[4.75rem] z-20 overflow-y-auto bg-gradient-to-b from-button to-[#355EA9] p-6 lg:sticky lg:p-5 lg:top-0 lg:block lg:h-screen lg:w-80 lg:shrink-0`}
      >
        <p className="mb-4 text-3xl font-bold max-lg:hidden">Boardgames</p>
        <Filters
          filters={filters}
          setFilters={setFilters}
          options={options}
          resultCount={visibleBoardgames.length}
          onRandom={pickRandom}
        />
        <button
          type="button"
          onClick={() => setShowFilters(false)}
          className="mt-6 w-full rounded-lg bg-[#1E203C] px-4 py-3 lg:hidden"
        >
          Toon resultaten ({visibleBoardgames.length})
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <Header
          search={search}
          setSearch={setSearch}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          showFilters={showFilters}
          toggleFilters={() => setShowFilters(!showFilters)}
          activeFilters={countActiveFilters(filters)}
          canAdd={role === "editor" || role === "admin"}
          onAdd={() => setForm({})}
          onLogout={() =>
            logout().catch((error) =>
              console.error("Error signing out: ", error)
            )
          }
        />

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <h1 className="sr-only">Bordspellen</h1>
          {loadError ? (
            <p role="alert">
              De bordspellen konden niet geladen worden. Ververs de pagina om
              het opnieuw te proberen.
            </p>
          ) : !boardgames ? (
            <BoardgameListSkeleton />
          ) : (
            <>
              <p className="mb-5 text-gray-300" aria-live="polite">
                {visibleBoardgames.length}{" "}
                {visibleBoardgames.length === 1 ? "bordspel" : "bordspellen"}
              </p>
              {visibleBoardgames.length > 0 ? (
                <BoardgameList
                  boardgames={visibleBoardgames}
                  onSelect={selectBoardgame}
                />
              ) : (
                <div className="py-16 text-center">
                  <p className="text-xl font-medium">
                    {boardgames.length > 0
                      ? "Geen spellen gevonden"
                      : "Er zijn nog geen bordspellen"}
                  </p>
                  {boardgames.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilters(EMPTY_FILTERS);
                        setSearch("");
                      }}
                      className="mt-4 rounded-lg border border-border bg-button px-5 py-3 transition hover:bg-border"
                    >
                      Wis zoekopdracht en filters
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {selectedBoardgame && !form && (
        <BoardgameDetail
          key={selectedBoardgame.id}
          boardgame={selectedBoardgame}
          canEdit={role === "admin" || userId === selectedBoardgame.userId}
          onEdit={() => setForm({ boardgame: selectedBoardgame })}
          onDelete={({ id }) => deleteBoardgame(id)}
          onReroll={isRandomPick ? pickRandom : undefined}
          onClose={() => setSelectedId(null)}
        />
      )}
      {form && (
        <BoardgameForm
          boardgame={form.boardgame}
          username={userRole?.username ?? ""}
          onSubmit={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
