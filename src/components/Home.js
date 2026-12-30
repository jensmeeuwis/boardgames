import React, { useEffect, useMemo, useState } from "react";
import { logout } from "../api/auth";
import {
  addBoardgame,
  deleteBoardgame,
  updateBoardgame,
} from "../api/boardgames";
import { subscribeToFriendships } from "../api/friends";
import { subscribeToGroups } from "../api/groups";
import { setActiveGroup } from "../api/users";
import useBoardgames, { ALL_OWNERS } from "../hooks/useBoardgames";
import BoardgameDetail from "./BoardgameDetail";
import BoardgameForm from "./BoardgameForm";
import BoardgameList, {
  BoardgameListSkeleton,
} from "./BoardgameList";
import Filters from "./Filters";
import Header from "./Header";
import Logo from "./Logo";
import ProfileModal from "./ProfileModal";
import {
  countActiveFilters,
  EMPTY_FILTERS,
  getFilterOptions,
  getVisibleBoardgames,
} from "../utils/boardgames";

export default function Home({ profile }) {
  const [friendships, setFriendships] = useState(null); // null = nog aan het laden
  const [groups, setGroups] = useState([]);
  const [scope, setScope] = useState("friends"); // friends, mine, all of een groep-id
  const [scopeError, setScopeError] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [showFilters, setShowFilters] = useState(false);

  const [selectedId, setSelectedId] = useState(null);
  const [isRandomPick, setIsRandomPick] = useState(false);
  const [form, setForm] = useState(null); // { boardgame } of null

  const { id: userId, username, role } = profile;

  useEffect(
    () =>
      subscribeToFriendships(userId, setFriendships, (error) => {
        console.error("Error getting friends: ", error);
        setFriendships([]);
      }),
    [userId]
  );
  useEffect(
    () =>
      subscribeToGroups(userId, setGroups, (error) =>
        console.error("Error getting groups: ", error)
      ),
    [userId]
  );

  const friends = (friendships ?? []).filter(({ accepted }) => accepted);
  const requestCount = (friendships ?? []).filter(
    ({ accepted, incoming }) => !accepted && incoming
  ).length;
  const friendIds = [userId, ...friends.map(({ friendId }) => friendId)];

  // Bestaat de gekozen groep niet meer, dan val je terug op je vrienden
  const group = groups.find(({ id }) => id === scope);
  const activeScope =
    group || ["mine", "all"].includes(scope) ? scope : "friends";
  const visibleOwners =
    group?.members ??
    { mine: [userId], all: [ALL_OWNERS], friends: friendIds }[activeScope];

  // Vrienden blijven geladen, zodat wisselen van weergave geen reads kost
  const gamesByOwner = useBoardgames([...friendIds, ...visibleOwners]);
  const ownersKey = visibleOwners.join(",");
  const boardgames = useMemo(() => {
    const lists = ownersKey.split(",").map((id) => gamesByOwner[id]);
    return friendships && lists.every(Boolean) ? lists.flat() : null;
  }, [friendships, gamesByOwner, ownersKey]);

  const changeScope = async (value) => {
    setScopeError(false);
    try {
      if (groups.some(({ id }) => id === value)) {
        await setActiveGroup(userId, value);
      }
      setScope(value);
    } catch (error) {
      console.error("Error selecting group: ", error);
      setScopeError(true);
    }
  };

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

  return (
    <div className="min-h-screen bg-[#1E203C] text-white lg:flex">
      {/* Op mobiel klapt dit paneel open onder de zoekbalk */}
      <aside
        id="filters"
        className={`${
          showFilters ? "block" : "hidden"
        } fixed inset-x-0 bottom-0 top-[4.75rem] z-20 overflow-y-auto bg-gradient-to-b from-button to-[#355EA9] p-6 lg:sticky lg:p-5 lg:top-0 lg:flex lg:h-screen lg:flex-col lg:w-80 lg:shrink-0`}
      >
        <Logo className="mb-4 text-3xl max-lg:hidden" />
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
          username={username}
          requestCount={requestCount}
          onProfile={() => setShowProfile(true)}
        />

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <h1 className="sr-only">Bordspellen</h1>
          {!boardgames ? (
            <BoardgameListSkeleton />
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-gray-300" aria-live="polite">
                  {visibleBoardgames.length}{" "}
                  {visibleBoardgames.length === 1 ? "bordspel" : "bordspellen"}
                </p>
                <label className="flex min-w-0 items-center gap-3">
                  <span className="shrink-0 text-gray-300">Spellen van</span>
                  <select
                    id="scope"
                    value={activeScope}
                    onChange={(e) => changeScope(e.target.value)}
                    className="min-w-0 rounded-lg border border-border bg-button px-3 py-2.5 outline-none transition focus:border-[#7da2e8] focus:ring-2 focus:ring-[#7da2e8]/40"
                  >
                    <option value="friends">Mij en mijn vrienden</option>
                    <option value="mine">Alleen mij</option>
                    {role === "admin" && (
                      <option value="all">Iedereen (admin)</option>
                    )}
                    {groups.length > 0 && (
                      <optgroup label="Groepen">
                        {groups.map(({ id, name }) => (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </label>
              </div>
              {scopeError && (
                <p role="alert" className="mb-5 text-red-300">
                  Deze groep kon niet geladen worden. Probeer het opnieuw.
                </p>
              )}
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
          username={username}
          owners={
            role === "admin"
              ? [
                  { id: userId, name: username },
                  ...friends.map(({ friendId: id, name }) => ({ id, name })),
                ]
              : undefined
          }
          onSubmit={handleSave}
          onClose={() => setForm(null)}
        />
      )}
      {showProfile && (
        <ProfileModal
          profile={profile}
          friendships={friendships ?? []}
          groups={groups}
          onLogout={() =>
            logout().catch((error) =>
              console.error("Error signing out: ", error)
            )
          }
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}
