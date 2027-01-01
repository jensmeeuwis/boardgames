export const GAMEMODES = ["Coöperatief", "PvP", "Teams"];

export const CATEGORIES = [
  "Behendigheid",
  "Bluf",
  "Cijfermatig",
  "Communicatie",
  "Geheugen",
  "Geluk",
  "Gokken",
  "Humor",
  "Inzicht",
  "Kennis",
  "Logica",
  "Mensenkennis",
  "Nauwkeurigheid",
  "Planning",
  "Puzzelen",
  "Reactievermogen",
  "Risico",
  "Strategie",
  "Symboliek",
  "Taalkundig",
  "Tactiek",
  "Vaardigheid",
];

export const MAX_CATEGORIES = 3;

export const EMPTY_FILTERS = {
  favorites: false,
  players: "",
  minDuration: "",
  maxDuration: "",
  locations: [],
  gamemodes: [],
  categories: [],
};

export const SORT_OPTIONS = [
  { value: "name", label: "Titel A-Z" },
  { value: "nameDesc", label: "Titel Z-A" },
  { value: "gamemode", label: "Spelmodus A-Z" },
  { value: "gamemodeDesc", label: "Spelmodus Z-A" },
  { value: "location", label: "Locatie A-Z" },
  { value: "locationDesc", label: "Locatie Z-A" },
];

const toList = (value) => {
  if (!value) return [];
  return (typeof value === "object" ? Object.values(value) : [value]).filter(
    Boolean
  );
};

// Oudere spellen hebben getallen als tekst opgeslagen of missen velden
export const normalizeBoardgame = (id, data) => ({
  ...data,
  id,
  name: String(data.name ?? ""),
  locations: data.location ? [data.location] : [],
  gamemode: data.gamemode ?? "",
  category: toList(data.category),
  minPlayers: Number(data.minPlayers) || 0,
  maxPlayers: Number(data.maxPlayers) || 0,
  minDuration: Number(data.minDuration) || 0,
  maxDuration: Number(data.maxDuration) || 0,
});

// "Coöperatief spel!" wordt ["cooperatief", "spel"]
const splitWords = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// Vindt "Afrika" ook met "rik", en "7 Wonders" met "wonders 7"
export const searchByName = (boardgames, text) => {
  const words = splitWords(text);
  if (words.length === 0) return [];
  return boardgames
    .filter(({ name }) => {
      const nameWords = splitWords(name);
      return words.every((word) =>
        nameWords.some((nameWord) => nameWord.includes(word))
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
};

// Spellen die in geen enkele verzameling staan, met wie ze op de wishlist heeft.
export const getUnownedGames = (boardgames, collections) => {
  const owned = new Set(collections.flatMap(({ games }) => Object.keys(games)));

  return boardgames
    .filter(({ id }) => !owned.has(id))
    .map((game) => ({
      ...game,
      wishedBy: collections
        .filter(({ wishlist }) => game.id in wishlist)
        .map(({ id }) => id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
};

const matchesAny = (selected, values) =>
  selected.length === 0 || selected.some((item) => values.includes(item));

const compareNames = (a, b) => a.name.localeCompare(b.name, "nl");

// Bij dezelfde spelmodus of locatie telt de titel. Spellen zonder komen achteraan
const compareBy =
  (getText, direction = 1) =>
  (a, b) => {
    const [textA, textB] = [getText(a), getText(b)];
    return (
      !textA - !textB ||
      direction * textA.localeCompare(textB, "nl") ||
      compareNames(a, b)
    );
  };

const getGamemode = ({ gamemode }) => gamemode;
const getLocations = ({ locations }) =>
  [...locations].sort((a, b) => a.localeCompare(b, "nl")).join(", ");

const COMPARE = {
  name: compareNames,
  nameDesc: (a, b) => compareNames(b, a),
  gamemode: compareBy(getGamemode),
  gamemodeDesc: compareBy(getGamemode, -1),
  location: compareBy(getLocations),
  locationDesc: compareBy(getLocations, -1),
};

export const getVisibleBoardgames = (
  boardgames,
  { filters, search, sortBy = "name", favorites = [] }
) => {
  const query = search.trim().toLowerCase();
  const { players, minDuration, maxDuration } = filters;

  return boardgames
    .filter(
      (game) =>
        game.name.toLowerCase().includes(query) &&
        (!filters.favorites || favorites.includes(game.id)) &&
        (players === "" ||
          (game.minPlayers <= Number(players) &&
            Number(players) <= game.maxPlayers)) &&
        (minDuration === "" || game.minDuration >= Number(minDuration)) &&
        (maxDuration === "" || game.maxDuration <= Number(maxDuration)) &&
        matchesAny(filters.locations, game.locations) &&
        matchesAny(filters.gamemodes, [game.gamemode]) &&
        matchesAny(filters.categories, game.category)
    )
    .sort(COMPARE[sortBy]);
};

export const getFilterOptions = (boardgames) => {
  const unique = (values) =>
    [...new Set(values.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "nl")
    );

  return {
    locations: unique(boardgames.flatMap((game) => game.locations)),
    gamemodes: unique(boardgames.map((game) => game.gamemode)),
    categories: unique(boardgames.flatMap((game) => game.category)),
  };
};

export const countActiveFilters = (filters) =>
  Object.values(filters).filter((value) => value === true || value.length > 0)
    .length;

// Elk gekozen filter los, met de filters zoals ze zijn als je het weghaalt
export const getActiveFilters = (filters) => {
  const { players, minDuration, maxDuration } = filters;
  const single = (key, label) =>
    filters[key]
      ? [{ id: key, label, without: { ...filters, [key]: EMPTY_FILTERS[key] } }]
      : [];
  const list = (key) =>
    filters[key].map((value) => ({
      id: `${key}-${value}`,
      label: value,
      without: {
        ...filters,
        [key]: filters[key].filter((other) => other !== value),
      },
    }));

  return [
    ...single(
      "players",
      `${players} ${players === "1" ? "speler" : "spelers"}`
    ),
    ...single("minDuration", `Vanaf ${minDuration} min`),
    ...single("maxDuration", `Tot ${maxDuration} min`),
    ...list("locations"),
    ...list("gamemodes"),
    ...list("categories"),
    ...single("favorites", "Favorieten"),
  ];
};

export const formatRange = (min, max) =>
  min === max || !max ? `${min}` : `${min}–${max}`;
