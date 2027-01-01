import {
  getUnownedGames,
  EMPTY_FILTERS,
  formatRange,
  getVisibleBoardgames,
  normalizeBoardgame,
  searchByName,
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

const visible = (filters = {}, search = "", sortBy = "name") =>
  getVisibleBoardgames(games, {
    filters: { ...EMPTY_FILTERS, ...filters },
    search,
    sortBy,
  }).map(({ name }) => name);

test("zet oude gegevens om naar getallen en lijsten", () => {
  expect(games[0].minPlayers).toBe(3);
  expect(games[1].category).toEqual([]);
});

test("sorteert en zoekt", () => {
  expect(visible()).toEqual(["Azul", "Catan"]);
  expect(visible({}, "", "nameDesc")).toEqual(["Catan", "Azul"]);
  expect(visible({}, " CAT ")).toEqual(["Catan"]);
});

test("sorteert op spelmodus en locatie, met de titel als tweede", () => {
  const make = (name, gamemode, locations = []) => ({
    ...normalizeBoardgame(name, { name, gamemode }),
    locations,
  });
  const list = [
    make("A"), // zonder gegevens
    make("D", "PvP", ["Sam", "Jens"]),
    make("C", "Teams", ["Sam"]),
    make("B", "PvP", ["Jens"]),
  ];
  const sorted = (sortBy) =>
    getVisibleBoardgames(list, { filters: EMPTY_FILTERS, search: "", sortBy })
      .map(({ name }) => name)
      .join("");
  expect(sorted("name")).toBe("ABCD");
  expect(sorted("nameDesc")).toBe("DCBA");
  expect(sorted("gamemode")).toBe("BDCA");
  expect(sorted("location")).toBe("BDCA");
  expect(sorted("gamemodeDesc")).toBe("CBDA");
  expect(sorted("locationDesc")).toBe("CDBA");
});

test("filtert op spelers, tijd en keuzes", () => {
  expect(visible({ players: "10" })).toEqual(["Azul"]);
  expect(visible({ maxDuration: "45" })).toEqual(["Azul"]);
  expect(visible({ minDuration: "60" })).toEqual(["Catan"]);
  expect(visible({ locations: ["Sam"] })).toEqual(["Azul"]);
  expect(visible({ categories: ["Strategie"] })).toEqual(["Catan"]);
});

test("zoekt een spel op elk stuk van de naam", () => {
  const games = ["Onafscheidelijken", "Afrika", "7 Wonders: Café"].map(
    (name) => ({ name })
  );
  const search = (text) => searchByName(games, text).map(({ name }) => name);
  expect(search("rik")).toEqual(["Afrika"]);
  expect(search("afscheidelijk")).toEqual(["Onafscheidelijken"]);
  expect(search("CAFE  won")).toEqual(["7 Wonders: Café"]);
  expect(search("af")).toEqual(["7 Wonders: Café", "Afrika", "Onafscheidelijken"]);
  expect(search("catan")).toEqual([]);
  expect(search(" ")).toEqual([]);
});

test("toont een bereik", () => {
  expect(formatRange(2, 4)).toBe("2–4");
  expect(formatRange(2, 2)).toBe("2");
});

test("vindt spellen die niemand heeft", () => {
  const game = (id, userId) => normalizeBoardgame(id, { name: id, userId });
  const collections = [
    { id: "u1", games: { a: "Jens" }, wishlist: { c: true } },
    { id: "u2", games: {}, wishlist: {} },
  ];
  const unowned = getUnownedGames(
    [game("d", "weg"), game("c", "u2"), game("a", "u2"), game("b")],
    collections
  );
  expect(unowned.map(({ id }) => id)).toEqual(["b", "c", "d"]);
  expect(unowned.map(({ wishedBy }) => wishedBy)).toEqual([[], ["u1"], []]);
});
