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

// Langere stukken bewaren we niet, dat houdt de lijst met zoekwoorden klein
export const MAX_KEYWORD = 8;
const MAX_KEYWORDS = 500; // staat ook in firestore.rules

// "Coöperatief spel!" wordt ["cooperatief", "spel"]
export const splitWords = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

// Firestore kan niet op een deel van een woord zoeken, dus bewaren we elk stuk:
// "afrika" is ook te vinden met "afr", "rik" en "frika"
export const createKeywords = (name) => {
  const keywords = new Set();
  splitWords(name).forEach((word) => {
    for (let start = 0; start < word.length; start++) {
      const longest = Math.min(MAX_KEYWORD, word.length - start);
      for (let length = 1; length <= longest; length++) {
        keywords.add(word.slice(start, start + length));
      }
    }
  });
  return [...keywords].slice(0, MAX_KEYWORDS);
};

// Is het spel opgeslagen met een oudere versie van createKeywords?
export const hasOldKeywords = ({ name, keywords }) =>
  String(createKeywords(name)) !== String(keywords);

const matchesAny = (selected, values) =>
  selected.length === 0 || selected.some((item) => values.includes(item));

export const getVisibleBoardgames = (
  boardgames,
  { filters, search, sortOrder, favorites = [] }
) => {
  const query = search.trim().toLowerCase();
  const { players, minDuration, maxDuration } = filters;
  const direction = sortOrder === "asc" ? 1 : -1;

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
    .sort((a, b) => direction * a.name.localeCompare(b.name, "nl"));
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

export const formatRange = (min, max) =>
  min === max || !max ? `${min}` : `${min}–${max}`;
