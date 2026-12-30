import {
  createKeywords,
  EMPTY_FILTERS,
  formatRange,
  getVisibleBoardgames,
  normalizeBoardgame,
  splitWords,
} from "./boardgames";

const games = [
  normalizeBoardgame("1", {
    name: "Catan",
    category: ["Strategie"],
    location: "Jens",
    minPlayers: "3",
    maxPlayers: "4",
    minDuration: "60",
    maxDuration: "120",
  }),
  normalizeBoardgame("2", {
    name: "Azul",
    category: null,
    location: "Sam",
    minPlayers: 2,
    maxPlayers: 10,
    minDuration: 30,
    maxDuration: 45,
  }),
];

const visible = (filters = {}, search = "", sortOrder = "asc") =>
  getVisibleBoardgames(games, {
    filters: { ...EMPTY_FILTERS, ...filters },
    search,
    sortOrder,
  }).map(({ name }) => name);

test("zet oude gegevens om naar getallen en lijsten", () => {
  expect(games[0].minPlayers).toBe(3);
  expect(games[1].category).toEqual([]);
});

test("sorteert en zoekt", () => {
  expect(visible()).toEqual(["Azul", "Catan"]);
  expect(visible({}, "", "desc")).toEqual(["Catan", "Azul"]);
  expect(visible({}, " CAT ")).toEqual(["Catan"]);
});

test("filtert op spelers, tijd en keuzes", () => {
  expect(visible({ players: "10" })).toEqual(["Azul"]);
  expect(visible({ maxDuration: "45" })).toEqual(["Azul"]);
  expect(visible({ minDuration: "60" })).toEqual(["Catan"]);
  expect(visible({ locations: ["Sam"] })).toEqual(["Azul"]);
  expect(visible({ categories: ["Strategie"] })).toEqual(["Catan"]);
});

test("maakt een naam vindbaar op elk stuk van een woord", () => {
  const keywords = createKeywords("7 Wonders: Café");
  ["7", "wo", "wonders", "onder", "cafe"].forEach((word) =>
    expect(keywords).toContain(word)
  );
  expect(createKeywords("Afrika")).toContain("rik");
  expect(createKeywords("Onafscheidelijken")).toContain("scheidel");
  // Lange namen blijven binnen de grens van de database
  const long = Array.from({ length: 200 }, (_, i) => ((i * i) % 36).toString(36));
  expect(createKeywords(long.join("")).length).toBeLessThanOrEqual(500);
  expect(splitWords(" CAFÉ  won")).toEqual(["cafe", "won"]);
});

test("toont een bereik", () => {
  expect(formatRange(2, 4)).toBe("2–4");
  expect(formatRange(2, 2)).toBe("2");
});
