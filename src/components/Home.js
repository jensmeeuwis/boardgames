import React, { useEffect, useMemo, useRef, useState } from "react";
import { BsGrid, BsGrid3X3Gap } from "react-icons/bs";
import { logout } from "../api/auth";
import {
  addBoardgame,
  addToCollection,
  deleteBoardgame,
  migrateCollections,
  restoreCollection,
  removeFromCollection,
  removeKeywords,
  setWished,
  subscribeToCatalog,
  updateBoardgame,
} from "../api/boardgames";
import { subscribeToFriendships } from "../api/friends";
import { resetVotes, setVote, subscribeToGroups } from "../api/groups";
import { getAllUsers, setActiveGroup, setFavorite } from "../api/users";
import useBoardgames from "../hooks/useBoardgames";
import useCollections from "../hooks/useCollections";
import AdminPanel from "./AdminPanel";
import BoardgameDetail from "./BoardgameDetail";
import BoardgameForm from "./BoardgameForm";
import BoardgameList, { BoardgameListSkeleton } from "./BoardgameList";
import Filters from "./Filters";
import Header from "./Header";
import ProfileModal from "./ProfileModal";
import RandomReel from "./RandomReel";
import ScrollToTop from "./ScrollToTop";
import Select from "./Select";
import VotePanel from "./VotePanel";
import { getRanking } from "../utils/votes";
import {
  countActiveFilters,
  EMPTY_FILTERS,
  getFilterOptions,
  getVisibleBoardgames,
} from "../utils/boardgames";

const COMPACT_KEY = "compactCards"; // onthoudt per apparaat hoe groot de kaarten zijn
const WISHLIST = "wishlist:"; // met daarachter van wie

export default function Home({ profile }) {
  const [friendships, setFriendships] = useState(null); // null = nog aan het laden
  const [groups, setGroups] = useState([]);
  const [scope, setScope] = useState("friends"); // friends, mine, all, groep-id of wishlist
  const [scopeError, setScopeError] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [compact, setCompact] = useState(
    () => localStorage.getItem(COMPACT_KEY) === "true"
  );
  const toggleCompact = () => {
    localStorage.setItem(COMPACT_KEY, !compact);
    setCompact(!compact);
  };

  const [showFilters, setShowFilters] = useState(false); // op mobiel
  const [filtersCollapsed, setFiltersCollapsed] = useState(false); // op grote schermen

  // Op mobiel mogen de spellen achter het filterscherm niet meescrollen
  useEffect(() => {
    if (!showFilters) return;
    document.body.classList.add("max-lg:overflow-hidden");
    return () => document.body.classList.remove("max-lg:overflow-hidden");
  }, [showFilters]);

  const [selectedId, setSelectedId] = useState(null);
  const [reel, setReel] = useState(null); // { boardgames, winner } tijdens loten
  const [isRandomPick, setIsRandomPick] = useState(false);
  const [form, setForm] = useState(null); // { boardgame } of null
  const [catalog, setCatalog] = useState(null); // alle spellen, om in te zoeken
  const [allUsers, setAllUsers] = useState(null); // alleen voor een admin

  const { id: userId, username, role } = profile;

  const [favorites, setFavorites] = useState(profile.favorites ?? []);
  const [toggleError, setToggleError] = useState("");

  // Kleur het sterretje meteen, en draai dat terug als opslaan mislukt
  const toggleFavorite = async (gameId) => {
    const isFavorite = !favorites.includes(gameId);
    const show = (visible) =>
      setFavorites((current) => {
        const others = current.filter((id) => id !== gameId);
        return visible ? [...others, gameId] : others;
      });

    setToggleError("");
    show(isFavorite);
    try {
      await setFavorite(userId, gameId, isFavorite);
    } catch (error) {
      console.error("Error saving favorite: ", error);
      show(!isFavorite);
      setToggleError("Je favoriet is niet opgeslagen. Probeer het opnieuw.");
    }
  };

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
  const wishlistOwner = friendIds.find((id) => scope === WISHLIST + id);
  const activeScope =
    group || wishlistOwner || ["mine", "all"].includes(scope)
      ? scope
      : "friends";
  const showAll = activeScope === "all";
  const visibleOwners =
    group?.members ??
    {
      mine: [userId],
      friends: friendIds,
      all: allUsers?.map(({ id }) => id) ?? friendIds,
    }[activeScope] ??
    friendIds; // bij een wishlist zie je wie van je vrienden het spel al heeft

  // Vrienden blijven geladen, zodat wisselen van weergave geen reads kost
  const ownerIds = [...new Set([...friendIds, ...visibleOwners])];
  const collections = useCollections(ownerIds);

  // Bestaande spellen worden één keer omgezet naar verzamelingen
  const [migrationFailed, setMigrationFailed] = useState(false);
  const needsMigration = collections[userId] === null && !migrationFailed;
  useEffect(() => {
    if (!needsMigration) return;
    migrateCollections(profile).catch((error) => {
      console.error("Error migrating boardgames: ", error);
      setMigrationFailed(true);
    });
  }, [needsMigration, profile]);

  // Is je verzameling bij het openen leeg, kijk dan één keer of er spellen
  // van jou zijn die er bij het omzetten niet in gekomen zijn
  const ownCollection = collections[userId];
  const checkedRestore = useRef(false);
  useEffect(() => {
    if (!ownCollection || checkedRestore.current) return;
    checkedRestore.current = true;
    if (Object.keys(ownCollection.games).length > 0) return;
    restoreCollection(profile).catch((error) =>
      console.error("Error restoring boardgames: ", error)
    );
  }, [ownCollection, profile]);

  const collectionsLoaded =
    friendships !== null &&
    !needsMigration &&
    ownerIds.every((id) => id in collections);
  const gamesById = useBoardgames(
    collectionsLoaded
      ? [
          ...ownerIds.flatMap((id) =>
            Object.keys(collections[id]?.games ?? {})
          ),
          // Een spel op een wishlist kan van iemand zijn die je niet kent
          ...Object.keys(collections[wishlistOwner]?.wishlist ?? {}),
        ]
      : null,
    showAll
  );

  // Ruim de oude zoekwoorden op van geladen spellen die je mag bewerken
  const checkedKeywords = useRef(new Set());
  useEffect(() => {
    Object.values(gamesById ?? {}).forEach(
      ({ id, userId: maker, keywords }) => {
        const canEdit = role === "admin" || maker === userId;
        if (!keywords || !canEdit || checkedKeywords.current.has(id)) return;
        checkedKeywords.current.add(id); // probeer het maar één keer
        removeKeywords(id).catch((error) =>
          console.error("Error removing keywords: ", error)
        );
      }
    );
  }, [gamesById, role, userId]);

  // Alle spellen worden pas gelezen als je er een zoekt. De spellen die al op je
  // scherm staan gaan voor, want die blijven altijd bijgewerkt
  const searchableGames = useMemo(() => {
    if (!showAll && !catalog) return null;
    const byId = Object.fromEntries((catalog ?? []).map((g) => [g.id, g]));
    return gamesById && Object.values({ ...byId, ...gamesById });
  }, [catalog, gamesById, showAll]);

  const ownersKey = visibleOwners.join(",");
  const boardgames = useMemo(() => {
    if (!gamesById) return null;

    // Verzamel per spel bij wie het staat
    const locations = new Map();
    ownersKey.split(",").forEach((ownerId) =>
      Object.entries(collections[ownerId]?.games ?? {}).forEach(
        ([id, location]) => {
          const others = locations.get(id) ?? [];
          locations.set(id, [...new Set([...others, location])]);
        }
      )
    );
    const ids = wishlistOwner
      ? Object.keys(collections[wishlistOwner]?.wishlist ?? {})
      : showAll
        ? Object.keys(gamesById)
        : [...locations.keys()];
    return ids
      .filter((id) => gamesById[id]) // kan door een admin verwijderd zijn
      .map((id) => ({
        ...gamesById[id],
        locations: locations.get(id) ?? gamesById[id].locations,
      }));
  }, [collections, gamesById, ownersKey, showAll, wishlistOwner]);

  // Pas toevoegen als je eigen verzameling er is, anders wordt die niet omgezet
  const canAdd = boardgames !== null && Boolean(collections[userId]);
  const me = { id: userId, name: username };
  const hasGame = (ownerId, gameId) =>
    gameId in (collections[ownerId]?.games ?? {});
  const isMine = (gameId) => hasGame(userId, gameId);

  const isWished = (gameId, ownerId = userId) =>
    gameId in (collections[ownerId]?.wishlist ?? {});
  // De listener toont de wijziging meteen, en draait hem terug als het mislukt
  const toggleWish = async (gameId) => {
    setToggleError("");
    try {
      await setWished(userId, gameId, !isWished(gameId));
    } catch (error) {
      console.error("Error saving wishlist: ", error);
      setToggleError("Je wishlist is niet opgeslagen. Probeer het opnieuw.");
    }
  };
  const wishlistLabel = (label, ownerId) => {
    const count = Object.keys(collections[ownerId]?.wishlist ?? {}).length;
    return count > 0 ? `${label} (${count})` : label;
  };

  const compactLabel = compact ? "Grotere kaarten" : "Kleinere kaarten";
  const scopeOptions = [
    { value: "friends", label: "Mij en mijn vrienden" },
    { value: "mine", label: "Alleen mij" },
    ...(role === "admin" ? [{ value: "all", label: "Iedereen (admin)" }] : []),
    ...groups.map(({ id, name }, i) => ({
      value: id,
      label: name,
      heading: i === 0 ? "Groepen" : undefined,
    })),
    {
      value: WISHLIST + userId,
      label: wishlistLabel("Mijn wishlist", userId),
      heading: "Wishlists",
    },
    ...friends.map(({ friendId, name }) => ({
      value: WISHLIST + friendId,
      label: wishlistLabel(`Wishlist van ${name}`, friendId),
    })),
  ];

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
      getVisibleBoardgames(boardgames ?? [], {
        filters,
        search,
        sortOrder,
        favorites,
      }),
    [boardgames, filters, search, sortOrder, favorites]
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

    const winner = pool[Math.floor(Math.random() * pool.length)];
    const skipReel =
      pool.length === 1 ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (skipReel) showWinner(winner);
    else setReel({ boardgames: pool, winner });
  };

  const showWinner = (winner) => {
    setReel(null);
    setIsRandomPick(true);
    setSelectedId(winner.id);
  };

  // Stemmen kan alleen als je een groep hebt gekozen
  const ranking = group ? getRanking(group, boardgames ?? [], userId) : [];
  const saveVotes = async (action) => {
    setToggleError("");
    try {
      await action();
    } catch (error) {
      console.error("Error saving votes: ", error);
      setToggleError("De stemmen zijn niet opgeslagen. Probeer het opnieuw.");
    }
  };
  const getVote = ({ id, name }) => {
    const isVoted = group.votes?.[userId]?.includes(id) ?? false;
    return {
      name,
      isVoted,
      count:
        ranking.find(({ boardgame }) => boardgame.id === id)?.voters.length ??
        0,
      onToggle: () => saveVotes(() => setVote(group.id, userId, id, !isVoted)),
    };
  };

  // Lees de gebruikers pas als een admin ze nodig heeft, en maar één keer
  const needsUsers =
    role === "admin" && (form !== null || showAll) && !allUsers;
  useEffect(() => {
    if (!needsUsers) return;
    getAllUsers()
      .then(setAllUsers)
      .catch((error) => console.error("Error getting users: ", error));
  }, [needsUsers]);

  // Tijdens het laden, of als dat mislukt, kun je uit je vrienden kiezen
  const selectableUsers =
    role === "admin"
      ? (allUsers ?? [
          me,
          ...friends.map(({ friendId: id, name }) => ({ id, name })),
        ])
      : undefined;

  // De listener werkt de lijst bij, dus opnieuw ophalen is niet nodig
  const handleSave = async (data, owner) => {
    const existing = form.boardgame;
    if (!existing) {
      await addBoardgame(data, owner);
      return;
    }
    // Een oud spel zonder maker krijgt de eerste eigenaar als maker
    const maker = !existing.userId && owner ? { userId: owner.id } : {};
    await updateBoardgame(existing.id, { ...data, ...maker });
    if (owner) await addToCollection(owner, existing.id);
  };

  const handleDelete = async (id) => {
    await deleteBoardgame(id);
    setCatalog((games) => games?.filter((game) => game.id !== id) ?? null);
    if (isMine(id)) await removeFromCollection(userId, id);
  };

  return (
    <div className="min-h-screen bg-[#1E203C] text-white">
      <Header
        search={search}
        setSearch={setSearch}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        showFilters={showFilters}
        toggleFilters={() => setShowFilters(!showFilters)}
        filtersCollapsed={filtersCollapsed}
        toggleCollapsed={() => setFiltersCollapsed(!filtersCollapsed)}
        activeFilters={countActiveFilters(filters)}
        onAdd={() => canAdd && setForm({})}
        username={username}
        requestCount={requestCount}
        onProfile={() => setShowProfile(true)}
      />

      <div className="lg:flex">
        {/* Op mobiel vult dit paneel het scherm onder de zoekbalk. Het begint iets
            achter die balk, zodat er geen kier tussen zit */}
        <aside
          id="filters"
          className={`${showFilters ? "block" : "hidden"} ${
            filtersCollapsed ? "lg:invisible lg:-ml-80" : ""
          } fixed inset-x-0 bottom-0 top-16 z-20 overflow-y-auto overscroll-contain bg-gradient-to-b from-button to-[#355EA9] p-6 pt-8 lg:sticky lg:inset-x-auto lg:p-5 lg:top-[4.5rem] lg:flex lg:h-[calc(100vh-4.5rem)] lg:flex-col lg:w-80 lg:shrink-0 lg:transition-[margin,visibility] lg:duration-300 motion-reduce:transition-none`}
        >
          <Filters
            filters={filters}
            setFilters={setFilters}
            options={options}
            username={username}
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
          <main className="mx-auto max-w-[160rem] p-4 sm:p-8">
            <h1 className="sr-only">Bordspellen</h1>
            {migrationFailed ? (
              <p role="alert" className="py-16 text-center text-red-300">
                Je spellen konden niet geladen worden. Ververs de pagina om het
                opnieuw te proberen.
              </p>
            ) : !boardgames ? (
              <BoardgameListSkeleton compact={compact} />
            ) : (
              <>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-gray-300" aria-live="polite">
                    {visibleBoardgames.length}{" "}
                    {visibleBoardgames.length === 1
                      ? "bordspel"
                      : "bordspellen"}
                  </p>
                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    <div className="min-w-0 flex-1">
                      <Select
                        id="scope"
                        label="Spellen van"
                        inline
                        options={scopeOptions}
                        value={activeScope}
                        onChange={changeScope}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={toggleCompact}
                      aria-label={compactLabel}
                      title={compactLabel}
                      className="grid h-[3.125rem] w-[3.125rem] shrink-0 place-items-center rounded-lg border border-border bg-button text-xl transition hover:bg-border"
                    >
                      {compact ? <BsGrid /> : <BsGrid3X3Gap />}
                    </button>
                  </div>
                </div>
                {scopeError && (
                  <p role="alert" className="mb-5 text-red-300">
                    Deze groep kon niet geladen worden. Probeer het opnieuw.
                  </p>
                )}
                {toggleError && (
                  <p role="alert" className="mb-5 text-red-300">
                    {toggleError}
                  </p>
                )}
                {group && boardgames.length > 0 && (
                  <VotePanel
                    key={group.id}
                    ranking={ranking}
                    onSelect={selectBoardgame}
                    onReset={
                      group.ownerId === userId
                        ? () => saveVotes(() => resetVotes(group.id))
                        : undefined
                    }
                  />
                )}
                {visibleBoardgames.length > 0 ? (
                  <BoardgameList
                    boardgames={visibleBoardgames}
                    compact={compact}
                    favorites={favorites}
                    onToggleFavorite={toggleFavorite}
                    isMine={isMine}
                    isWished={isWished}
                    onToggleWish={toggleWish}
                    getVote={group && getVote}
                    onSelect={selectBoardgame}
                  />
                ) : (
                  <div className="py-16 text-center">
                    <p className="text-xl font-medium">
                      {boardgames.length > 0
                        ? "Geen spellen gevonden"
                        : wishlistOwner
                          ? "Deze wishlist is nog leeg"
                          : "Er zijn nog geen bordspellen"}
                    </p>
                    {boardgames.length === 0 && wishlistOwner === userId && (
                      <p className="mt-2 text-gray-300">
                        Klik bij een spel op het cadeautje om het erop te
                        zetten. Je vrienden kunnen je wishlist zien.
                      </p>
                    )}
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
          <ScrollToTop />
        </div>
      </div>

      {reel && (
        <RandomReel
          {...reel}
          onDone={() => showWinner(reel.winner)}
          onClose={() => setReel(null)}
        />
      )}
      {selectedBoardgame && !form && !reel && (
        <BoardgameDetail
          key={selectedBoardgame.id}
          boardgame={selectedBoardgame}
          isMine={isMine(selectedBoardgame.id)}
          isFavorite={favorites.includes(selectedBoardgame.id)}
          isWished={isWished(selectedBoardgame.id)}
          onToggleWish={() => toggleWish(selectedBoardgame.id)}
          vote={group && getVote(selectedBoardgame)}
          wishedBy={friends
            .filter(({ friendId }) => isWished(selectedBoardgame.id, friendId))
            .map(({ name }) => name)}
          toggleError={toggleError}
          onToggleFavorite={() => toggleFavorite(selectedBoardgame.id)}
          canEdit={role === "admin" || userId === selectedBoardgame.userId}
          onEdit={() => setForm({ boardgame: selectedBoardgame })}
          onAdd={() => addToCollection(me, selectedBoardgame.id)}
          onRemove={() => removeFromCollection(userId, selectedBoardgame.id)}
          onDelete={
            role === "admin"
              ? () => handleDelete(selectedBoardgame.id)
              : undefined
          }
          onReroll={isRandomPick ? pickRandom : undefined}
          onClose={() => setSelectedId(null)}
        />
      )}
      {form && (
        <BoardgameForm
          boardgame={form.boardgame}
          profile={profile}
          users={selectableUsers}
          allGames={searchableGames}
          subscribeToAllGames={
            showAll
              ? undefined
              : (onError) => subscribeToCatalog(setCatalog, onError)
          }
          canCreate={role === "editor" || role === "admin"}
          hasGame={hasGame}
          onSubmit={handleSave}
          onAddExisting={(gameId, owner) => addToCollection(owner, gameId)}
          isWished={isWished}
          onToggleWish={toggleWish}
          toggleError={toggleError}
          onClose={() => setForm(null)}
        />
      )}
      {showProfile && (
        <ProfileModal
          profile={profile}
          friendships={friendships ?? []}
          groups={groups}
          onAdmin={
            role === "admin"
              ? () => {
                  setShowProfile(false);
                  setShowAdmin(true);
                }
              : undefined
          }
          onLogout={() =>
            logout().catch((error) =>
              console.error("Error signing out: ", error)
            )
          }
          onClose={() => setShowProfile(false)}
        />
      )}
      {showAdmin && (
        <AdminPanel
          userId={userId}
          users={allUsers}
          setUsers={setAllUsers}
          onDeleteGame={handleDelete}
          onClose={() => setShowAdmin(false)}
        />
      )}
    </div>
  );
}
