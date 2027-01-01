import { act, fireEvent, render, screen, within } from "@testing-library/react";
import App from "./App";
import * as authApi from "./api/auth";
import * as boardgamesApi from "./api/boardgames";
import * as friendsApi from "./api/friends";
import * as groupsApi from "./api/groups";
import * as imagesApi from "./api/images";
import * as usersApi from "./api/users";
import { normalizeBoardgame } from "./utils/boardgames";

// De tests praten nooit met de echte Firebase
jest.mock("firebase/auth", () => ({ getAuth: () => ({}) }));
jest.mock("./api/auth");
jest.mock("./api/boardgames");
jest.mock("./api/friends");
jest.mock("./api/groups");
jest.mock("./api/images");
jest.mock("./api/users");

const game = (id, name, userId, extra) =>
  normalizeBoardgame(id, {
    name,
    userId,
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 20,
    maxDuration: 30,
    ...extra,
  });
const games = {
  1: game("1", "Catan", "u1"),
  2: game("2", "Azul", "u2", { category: ["Puzzelen"] }),
  3: game("3", "Splendor", "u3"),
};
const friend = {
  id: "u1_u2",
  friendId: "u2",
  name: "Sam",
  incoming: true,
  accepted: true,
};
const group = {
  id: "g1",
  name: "Spellenavond",
  ownerId: "u2",
  members: ["u1", "u2", "u3"],
  names: { u1: "Jens", u2: "Sam", u3: "Robin" },
};

let setUser;
let pushFriendships;
let pushGroups;
let collections; // wie heeft welk spel
let wishlists;
let photos;
let pushCollection;
let pushCatalog;
let stopCatalog;
let active; // eigenaren met een open listener

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  active = [];
  localStorage.clear();
  collections = { u1: { 1: "Jens" }, u2: { 2: "Sam" }, u3: { 3: "Robin" } };
  wishlists = {};
  photos = {};
  pushCollection = {};
  boardgamesApi.MAX_IDS = 30;
  stopCatalog = jest.fn();
  boardgamesApi.subscribeToCatalog.mockImplementation((onChange) => {
    pushCatalog = onChange;
    onChange([games[1], games[3]]);
    return stopCatalog;
  });
  authApi.subscribeToAuth.mockImplementation((onChange) => {
    setUser = onChange;
    return () => {};
  });
  boardgamesApi.subscribeToBoardgames.mockImplementation((ids, onChange) => {
    onChange(ids ? ids.map((id) => games[id]) : Object.values(games));
    return () => {};
  });
  boardgamesApi.subscribeToCollection.mockImplementation((owner, onChange) => {
    active.push(owner);
    pushCollection[owner] = (owned, wishlist = {}) =>
      onChange({ games: owned, wishlist, photo: photos[owner] });
    pushCollection[owner](collections[owner], wishlists[owner]);
    return () => {
      active = active.filter((id) => id !== owner);
    };
  });
});

const start = async ({ role = "viewer", friendships = [], groups = [] } = {}) => {
  usersApi.getProfile.mockResolvedValue({
    id: "u1",
    username: "Jens",
    role,
    friendCode: "ABCDEFGH",
  });
  friendsApi.subscribeToFriendships.mockImplementation((id, onChange) => {
    pushFriendships = onChange;
    onChange(friendships);
    return () => {};
  });
  groupsApi.subscribeToGroups.mockImplementation((id, onChange) => {
    pushGroups = onChange;
    onChange(groups);
    return () => {};
  });
  render(<App />);
  await act(async () => setUser({ uid: "u1" }));
};

const click = (name) =>
  act(async () => fireEvent.click(screen.getByRole("button", { name })));
const change = (element, value) =>
  act(async () => fireEvent.change(element, { target: { value } }));
const choose = async (label, option) => {
  await click(new RegExp(`^${label}`));
  await act(async () =>
    fireEvent.click(screen.getByRole("option", { name: option }))
  );
};
const names = () =>
  screen
    .queryAllByRole("heading", { level: 2 })
    .map((h) => h.textContent)
    .filter((name) => name !== "Wat gaan jullie spelen?"); // kop van het stemmen

test("leest niets zolang je niet bent ingelogd", async () => {
  render(<App />);
  await act(async () => setUser(null));
  expect(screen.getByText("Inloggen")).toBeInTheDocument();
  expect(usersApi.getProfile).not.toHaveBeenCalled();
  expect(boardgamesApi.subscribeToBoardgames).not.toHaveBeenCalled();
});

test("toont alleen spellen van jezelf en geaccepteerde vrienden", async () => {
  await start({ friendships: [{ ...friend, accepted: false }] });
  expect(names()).toEqual(["Catan"]);
  expect(active).toEqual(["u1"]);

  await act(async () => pushFriendships([friend]));
  expect(names()).toEqual(["Azul", "Catan"]);
  // Je eigen spellen worden niet opnieuw gelezen
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(2);

  await act(async () => pushFriendships([]));
  expect(names()).toEqual(["Catan"]);
  expect(active).toEqual(["u1"]);

  await act(async () => setUser(null));
  expect(active).toEqual([]);
});

test("toont bij een groep de spellen van alle leden", async () => {
  await start({ friendships: [friend], groups: [group] });
  expect(names()).toEqual(["Azul", "Catan"]);
  await choose("Spellen van", "Spellenavond");
  expect(usersApi.setActiveGroup).toHaveBeenCalledWith("u1", "g1");
  expect(names()).toEqual(["Azul", "Catan", "Splendor"]);
  await choose("Spellen van", "Alleen mij");
  expect(names()).toEqual(["Catan"]);
  // Eén keer voor je vrienden samen, en één keer voor het nieuwe groepslid
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(2);
});

test("kan de filters inklappen en houdt gekozen filters", async () => {
  await start({ friendships: [friend] });
  await click(/^Categorieën/);
  fireEvent.click(screen.getByRole("checkbox", { name: "Puzzelen" }));
  await click("Filters inklappen");
  const button = screen.getByRole("button", { name: "Filters uitklappen" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(button).toHaveTextContent("1");
  expect(names()).toEqual(["Azul"]);
  await click("Filters uitklappen");
  expect(screen.getByRole("button", { name: "Filters inklappen" })).toHaveAttribute(
    "aria-expanded",
    "true"
  );
});

test("toont vrienden in een dropdown als het er meer dan 2 zijn", async () => {
  const friends = ["Sam", "Robin", "Kim", "Noa"].map((name, i) => ({
    ...friend,
    id: `u1_u${i + 2}`,
    friendId: `u${i + 2}`,
    name,
  }));
  collections.u4 = { 3: "Kim" };
  collections.u5 = { 3: "Noa" };
  await start({ friendships: friends.slice(0, 2) });
  // Met jezelf erbij zijn het 3 namen, maar 2 vrienden
  expect(screen.getByRole("button", { name: "Robin" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Locatie/ })).toBeNull();

  await act(async () => pushFriendships(friends));
  expect(screen.queryByRole("button", { name: "Robin" })).toBeNull();
  await click(/^Locatie/);
  fireEvent.click(screen.getByRole("checkbox", { name: "Noa" }));
  expect(names()).toEqual(["Splendor"]);
  fireEvent.click(screen.getByRole("checkbox", { name: "Sam" }));
  expect(names()).toEqual(["Azul", "Splendor"]);
});

test("bewaart favorieten en filtert erop", async () => {
  usersApi.setFavorite.mockResolvedValue();
  await start({ friendships: [friend] });
  const star = () => screen.getByRole("button", { name: "Favoriet: Azul" });
  expect(star()).toHaveAttribute("aria-pressed", "false");
  await click("Favoriet: Azul");
  expect(usersApi.setFavorite).toHaveBeenCalledWith("u1", "2", true);
  expect(star()).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("dialog")).toBeNull();

  await click("Alleen favorieten");
  expect(names()).toEqual(["Azul"]);
  await click("Wis filters");
  expect(names()).toEqual(["Azul", "Catan"]);

  // Lukt het opslaan niet, dan gaat het sterretje terug
  usersApi.setFavorite.mockRejectedValueOnce(new Error("nee"));
  await click("Favoriet: Azul");
  expect(usersApi.setFavorite).toHaveBeenLastCalledWith("u1", "2", false);
  expect(star()).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("alert")).toHaveTextContent("niet opgeslagen");
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(1);
});

test("zet spellen op je wishlist en toont die van vrienden", async () => {
  boardgamesApi.setWished.mockResolvedValue();
  // Splendor is van iemand die je niet kent
  wishlists.u2 = { 1: true, 3: true };
  await start({ friendships: [friend] });
  expect(names()).toEqual(["Azul", "Catan"]);
  // Wat je al hebt, hoeft niet op je wishlist
  expect(screen.queryByRole("button", { name: "Wishlist: Catan" })).toBeNull();
  await click("Wishlist: Azul");
  expect(boardgamesApi.setWished).toHaveBeenLastCalledWith("u1", "2", true);
  await act(async () => pushCollection.u1({ 1: "Jens" }, { 2: true }));
  expect(screen.getByRole("button", { name: "Wishlist: Azul" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  await choose("Spellen van", "Mijn wishlist (1)");
  expect(names()).toEqual(["Azul"]);

  await choose("Spellen van", "Wishlist van Sam (2)");
  expect(names()).toEqual(["Catan", "Splendor"]);
  // Alleen het onbekende spel wordt extra gelezen
  expect(boardgamesApi.subscribeToBoardgames.mock.calls.map(([ids]) => ids)).toEqual(
    [["1", "2"], ["3"]]
  );
  await click(/^Splendor/);
  expect(screen.getByText("Op de wishlist van Sam")).toBeVisible();

  boardgamesApi.setWished.mockRejectedValueOnce(new Error("nee"));
  await act(async () =>
    fireEvent.click(screen.getAllByRole("button", { name: "Wishlist: Splendor" })[1])
  );
  expect(screen.getAllByRole("alert")[0]).toHaveTextContent("niet opgeslagen");
});

test("een lege wishlist legt uit hoe het werkt", async () => {
  await start();
  await choose("Spellen van", "Mijn wishlist");
  expect(names()).toEqual([]);
  expect(screen.getByText("Deze wishlist is nog leeg")).toBeVisible();
});

test("loot een spel en laat de spellen voorbijrollen", async () => {
  collections.u2 = { 2: "Sam", 3: "Sam" };
  await start({ friendships: [friend] });
  await click("Kies een spel");
  expect(screen.getByRole("dialog", { name: "Spel kiezen" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Gooi opnieuw" })).toBeNull();
  await click("Sla over");
  expect(screen.queryByRole("dialog", { name: "Spel kiezen" })).toBeNull();
  expect(screen.getByRole("dialog", { name: /Azul|Catan|Splendor/ })).toBeVisible();

  await click("Gooi opnieuw");
  expect(screen.getByRole("dialog", { name: "Spel kiezen" })).toBeVisible();
});

test("onthoudt of je kleinere kaarten wilt", async () => {
  await start({ friendships: [friend] });
  expect(screen.getByText("Puzzelen")).toBeInTheDocument();
  await click("Kleinere kaarten");
  // Kleine kaarten tonen alleen naam, spelers en speelduur
  expect(names()).toEqual(["Azul", "Catan"]);
  expect(screen.queryByText("Puzzelen")).toBeNull();
  expect(screen.getAllByText("20–30 min")).toHaveLength(2);

  await act(async () => setUser(null));
  await act(async () => setUser({ uid: "u1" }));
  await click("Grotere kaarten");
  expect(screen.getByText("Puzzelen")).toBeInTheDocument();
});

test("stemt in een groep en toont de meeste stemmen vooraan", async () => {
  groupsApi.setVote.mockResolvedValue();
  groupsApi.resetVotes.mockResolvedValue();
  // Stemmen van iemand die niet meer in de groep zit tellen niet mee
  const votes = { u2: ["1", "2"], u3: ["1"], u9: ["3"] };
  await start({ friendships: [friend], groups: [{ ...group, votes }] });
  expect(screen.queryByRole("button", { name: /^Stem op/ })).toBeNull();
  await choose("Spellen van", "Spellenavond");
  const panel = within(screen.getByRole("region", { name: "Stemmen" }));
  const ranking = () =>
    panel.getAllByRole("listitem").map((item) => item.textContent);
  expect(ranking()).toEqual(["CatanSam, Robin2", "AzulSam1"]);
  expect(panel.queryByText("Nieuwe ronde")).toBeNull(); // geen eigenaar

  await click("Stem op Splendor, 0 stemmen");
  expect(groupsApi.setVote).toHaveBeenLastCalledWith("g1", "u1", "3", true);
  // Je mag op alle spellen stemmen
  await act(async () =>
    pushGroups([
      { ...group, ownerId: "u1", votes: { ...votes, u1: ["3", "2", "1"] } },
    ])
  );
  expect(ranking()).toEqual([
    "CatanJij, Sam, Robin3",
    "AzulJij, Sam2",
    "SplendorJij1",
  ]);
  await click("Stem op Azul, 2 stemmen");
  expect(groupsApi.setVote).toHaveBeenLastCalledWith("g1", "u1", "2", false);

  await click("Nieuwe ronde");
  expect(groupsApi.resetVotes).not.toHaveBeenCalled();
  await click("Ja, wis alle stemmen");
  expect(groupsApi.resetVotes).toHaveBeenCalledWith("g1");
});

test("toont na scrollen een knop naar boven", async () => {
  window.scrollTo = jest.fn();
  await start();
  expect(screen.queryByRole("button", { name: "Naar boven" })).toBeNull();
  window.scrollY = 900;
  await act(async () => fireEvent.scroll(window));
  await click("Naar boven");
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  window.scrollY = 0;
  await act(async () => fireEvent.scroll(window));
  expect(screen.queryByRole("button", { name: "Naar boven" })).toBeNull();
});

test("alleen een admin kan alle spellen kiezen", async () => {
  await start({ role: "editor" });
  await click(/^Spellen van/);
  expect(screen.getAllByRole("option")).toHaveLength(3);
  expect(screen.queryByText("Iedereen (admin)")).toBeNull();
});

test("neemt naam en rol over van een bestaand account", async () => {
  usersApi.getProfile.mockResolvedValue(null);
  const legacy = { id: "r1", userId: "u1", role: "editor", username: "Jens" };
  usersApi.getLegacyRole.mockResolvedValue(legacy);
  usersApi.createProfile.mockReturnValue(new Promise(() => {}));
  render(<App />);
  await act(async () => setUser({ uid: "u1" }));
  expect(usersApi.createProfile).toHaveBeenCalledWith("u1", "Jens", legacy);
});

test("vraagt om een naam als die onbekend is", async () => {
  usersApi.getProfile.mockResolvedValue(null);
  usersApi.getLegacyRole.mockResolvedValue(null);
  usersApi.createProfile.mockReturnValue(new Promise(() => {}));
  render(<App />);
  await act(async () => setUser({ uid: "u1" }));
  await change(screen.getByLabelText("Naam"), "Robin");
  await click("Verder");
  expect(usersApi.createProfile).toHaveBeenCalledWith("u1", "Robin", null);
});

test("voegt een vriend toe met een code", async () => {
  friendsApi.findUserByCode.mockResolvedValue({ userId: "u3", username: "Robin" });
  await start({ friendships: [friend] });
  await click("Profiel");
  const input = screen.getByLabelText("Vriend toevoegen met code");
  await change(input, "abcd-efgh");
  await click("Voeg toe");
  expect(screen.getByRole("alert")).toHaveTextContent("eigen code");
  await change(input, "wxyz-2345");
  await click("Voeg toe");
  expect(friendsApi.findUserByCode).toHaveBeenCalledWith("WXYZ2345");
  expect(friendsApi.sendFriendRequest).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("status")).toHaveTextContent("Robin");
});

test("toont profielfoto's en laat je de eigen foto wijzigen en verwijderen", async () => {
  photos = { u2: "data:sam" };
  await start({ friendships: [friend] });
  const sources = (element) =>
    [...element.querySelectorAll("img")].map((img) => img.getAttribute("src"));
  const button = screen.getByRole("button", { name: "Profiel" });
  expect(button).toHaveTextContent("J");
  await click("Profiel");
  const dialog = screen.getByRole("dialog");
  expect(sources(dialog)).toEqual(["data:sam"]);
  expect(screen.queryByText("Foto verwijderen")).toBeNull();

  imagesApi.imageToAvatar.mockResolvedValue("data:jens");
  const file = new File(["x"], "ik.png", { type: "image/png" });
  await act(async () =>
    fireEvent.change(screen.getByLabelText("Profielfoto"), {
      target: { files: [file] },
    })
  );
  expect(usersApi.setPhoto).toHaveBeenCalledWith("u1", "data:jens");

  photos.u1 = "data:jens";
  await act(async () => pushCollection.u1(collections.u1));
  expect(sources(button)).toEqual(["data:jens"]);
  await click("Foto verwijderen");
  expect(usersApi.setPhoto).toHaveBeenLastCalledWith("u1", null);

  jest.spyOn(console, "error").mockImplementation(() => {});
  imagesApi.imageToAvatar.mockRejectedValue(new Error("kapot"));
  await act(async () =>
    fireEvent.change(screen.getByLabelText("Profielfoto"), {
      target: { files: [file] },
    })
  );
  expect(screen.getByRole("alert")).toHaveTextContent("niet gelezen");
  console.error.mockRestore();
});

test("toont actieve filters boven de lijst en wie een spel heeft", async () => {
  photos = { u2: "data:sam" };
  collections = { u1: { 1: "Jens", 2: "Jens" }, u2: { 2: "Sam" } };
  await start({ friendships: [friend] });
  const card = screen.getByRole("button", { name: /^Azul/ });
  const images = [...card.querySelectorAll("dl img")];
  expect(images.map((img) => img.getAttribute("src"))).toEqual(["data:sam"]);
  expect(within(card).getByText("Jens, Sam")).toBeInTheDocument();

  expect(screen.queryByRole("group", { name: "Actieve filters" })).toBeNull();
  await change(screen.getByLabelText("Aantal spelers"), "3");
  await click("Sam");
  const bar = within(screen.getByRole("group", { name: "Actieve filters" }));
  expect(bar.getByText("3 spelers")).toBeInTheDocument();
  expect(names()).toEqual(["Azul"]);
  await click("Wis filter Sam");
  expect(names()).toEqual(["Azul", "Catan"]);
  expect(screen.getByLabelText("Aantal spelers")).toHaveValue(3);
  await click("Sam");
  await click("Alles wissen");
  expect(screen.queryByRole("group", { name: "Actieve filters" })).toBeNull();
  expect(screen.getByLabelText("Aantal spelers")).toHaveValue(null);
});

test("alleen de eigenaar van een groep kan leden beheren", async () => {
  await start({
    friendships: [friend],
    groups: [group, { ...group, id: "g2", name: "Familie", ownerId: "u1", members: ["u1"] }],
  });
  await click("Profiel");
  await click("Groepen");
  const other = within(screen.getByRole("region", { name: "Spellenavond" }));
  expect(other.queryByText("Haal weg")).toBeNull();
  expect(other.getByText("Verlaat groep")).toBeInTheDocument();
  await click("+ Sam");
  expect(groupsApi.addGroupMember).toHaveBeenCalledWith("g2", friend);
});

test("zoekt, filtert en verwijdert zonder extra reads", async () => {
  await start({ friendships: [friend] });
  await click(/^Categorieën/);
  fireEvent.click(screen.getByRole("checkbox", { name: "Puzzelen" }));
  expect(names()).toEqual(["Azul"]);
  await click("Wis filters");
  await change(screen.getByRole("searchbox"), "cat");
  expect(names()).toEqual(["Catan"]);
  await click(/^Catan/);
  await click("Verwijder");
  expect(boardgamesApi.removeFromCollection).not.toHaveBeenCalled();
  await click("Ja, verwijder");
  // Het spel zelf blijft bestaan voor anderen
  expect(boardgamesApi.removeFromCollection).toHaveBeenCalledWith("u1", "1");
  expect(boardgamesApi.deleteBoardgame).not.toHaveBeenCalled();
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(1);
  expect(usersApi.getProfile).toHaveBeenCalledTimes(1);
});

test("toont een gedeeld spel één keer, met alle eigenaren", async () => {
  collections.u2 = { 1: "Sam", 2: "Sam" };
  await start({ friendships: [friend] });
  expect(names()).toEqual(["Azul", "Catan"]);
  await click(/^Catan/);
  expect(screen.getAllByText("Jens, Sam").length).toBeGreaterThan(0);

  // Haal je het zelf weg, dan houdt je vriend het
  await act(async () => pushCollection.u1({}));
  expect(screen.getByRole("button", { name: "Ik heb deze ook" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Verwijder" })).toBeNull();
  await click("Ik heb deze ook");
  expect(boardgamesApi.addToCollection).toHaveBeenCalledWith(
    { id: "u1", name: "Jens" },
    "1"
  );
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(1);
});

test("een nieuw account zonder spellen kan meteen beginnen", async () => {
  collections.u1 = {};
  await start();
  expect(names()).toEqual([]);
  await click("Bordspel toevoegen");
  expect(screen.getByRole("dialog")).toBeVisible();
  // De app schrijft niets uit zichzelf
  expect(boardgamesApi.addToCollection).not.toHaveBeenCalled();
});

test("ruimt oude zoekwoorden op bij spellen die je mag bewerken", async () => {
  boardgamesApi.removeKeywords.mockResolvedValue();
  const old = { 1: { ...games[1], keywords: ["ca"] }, 2: { ...games[2], keywords: ["az"] } };
  boardgamesApi.subscribeToBoardgames.mockImplementation((ids, onChange) => {
    onChange(ids.map((id) => old[id]));
    return () => {};
  });
  await start({ friendships: [friend] });
  expect(boardgamesApi.removeKeywords.mock.calls).toEqual([["1"]]);
});

test("een viewer kan een bestaand spel van een vreemde toevoegen", async () => {
  await start();
  await click("Bordspel toevoegen");
  expect(screen.queryByText("Maak bordspel aan")).toBeNull();
  // Leest de spellen pas vanaf 3 tekens
  await change(screen.getByLabelText("Zoek op naam"), "ca ");
  expect(boardgamesApi.subscribeToCatalog).not.toHaveBeenCalled();
  expect(screen.queryByText("Staat er al in")).toBeNull();
  await change(screen.getByLabelText("Zoek op naam"), "cat");
  expect(screen.getByText("Staat er al in")).toBeVisible();
  await change(screen.getByLabelText("Zoek op naam"), "xyz");
  expect(screen.getByText(/^Dit spel bestaat nog niet/)).toBeVisible();
  // Een spel dat iemand anders nu toevoegt, zie je meteen
  await act(async () => pushCatalog([games[1], games[3], game("9", "Xyz", "u9")]));
  expect(screen.getByRole("button", { name: "Voeg Xyz toe" })).toBeVisible();
  expect(boardgamesApi.subscribeToCatalog).toHaveBeenCalledTimes(1);
  await click("Sluiten");
  expect(stopCatalog).toHaveBeenCalledTimes(1);
  await click("Bordspel toevoegen");
  await change(screen.getByLabelText("Zoek op naam"), "LEND");
  expect(screen.queryByRole("button", { name: "Voeg Catan toe" })).toBeNull();
  await click("Voeg Splendor toe");
  expect(boardgamesApi.addToCollection).toHaveBeenCalledWith(
    { id: "u1", name: "Jens" },
    "3"
  );
  expect(boardgamesApi.addBoardgame).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("een admin ziet alle spellen met hun locatie", async () => {
  usersApi.getAllUsers.mockResolvedValue([
    { id: "u1", name: "Jens" },
    { id: "u3", name: "Robin" },
  ]);
  await start({ role: "admin" });
  await choose("Spellen van", "Iedereen (admin)");
  expect(names()).toEqual(["Azul", "Catan", "Splendor"]);
  await click(/^Splendor/);
  expect(screen.getAllByText("Robin").length).toBeGreaterThan(0);
  await click("Verwijder voor iedereen");
  await click("Ja, verwijder");
  expect(boardgamesApi.deleteBoardgame).toHaveBeenCalledWith("3");
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(2);
});

test("vraagt bij registreren het wachtwoord twee keer", async () => {
  authApi.register.mockResolvedValue({ uid: "u1" });
  render(<App />);
  await act(async () => setUser(null));
  expect(screen.queryByLabelText("Herhaal wachtwoord")).toBeNull();
  await act(async () =>
    fireEvent.click(screen.getAllByRole("button", { name: "Registreer" })[0])
  );
  await change(await screen.findByLabelText("Naam"), "Jens");
  await change(screen.getByLabelText("Email"), "jens@voorbeeld.nl");
  await change(screen.getByLabelText("Wachtwoord"), "geheim1");
  const repeat = screen.getByLabelText("Herhaal wachtwoord");
  await change(repeat, "geheim1");
  // Elk oogje toont alleen het eigen veld
  expect(repeat).toHaveAttribute("type", "password");
  await act(async () =>
    fireEvent.click(screen.getAllByRole("button", { name: "Toon wachtwoord" })[1])
  );
  expect(repeat).toHaveAttribute("type", "text");
  expect(screen.getByLabelText("Wachtwoord")).toHaveAttribute(
    "type",
    "password"
  );
  await click("Verberg wachtwoord");
  expect(repeat).toHaveAttribute("type", "password");
  expect(authApi.register).not.toHaveBeenCalled();

  const submit = () => act(async () => fireEvent.submit(repeat.form));
  await submit();
  expect(screen.getByRole("alert")).toHaveTextContent("alle eisen");
  expect(screen.getByText("Zwak")).toBeVisible();

  await change(screen.getByLabelText("Wachtwoord"), "Geheim1!");
  expect(screen.getByText("Goed")).toBeVisible();
  await submit();
  expect(screen.getByRole("alert")).toHaveTextContent("niet hetzelfde");
  expect(authApi.register).not.toHaveBeenCalled();

  await change(repeat, "Geheim1!");
  await submit();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(authApi.register).toHaveBeenCalledWith("jens@voorbeeld.nl", "Geheim1!");
});

test("stuurt een mail als je je wachtwoord vergeten bent", async () => {
  render(<App />);
  await act(async () => setUser(null));
  await change(screen.getByLabelText("Email"), "jens@voorbeeld.nl");
  await click("Wachtwoord vergeten?");
  // Het emailadres blijft staan
  expect(await screen.findByText(/^Vul je emailadres in/)).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveValue("jens@voorbeeld.nl");
  expect(screen.queryByLabelText("Wachtwoord")).toBeNull();

  jest.spyOn(console, "error").mockImplementationOnce(() => {});
  authApi.sendPasswordReset.mockRejectedValueOnce({
    code: "auth/too-many-requests",
  });
  await click("Stuur resetlink");
  expect(screen.getByRole("alert")).toHaveTextContent("Te veel pogingen");
  expect(screen.queryByRole("status")).toBeNull();

  authApi.sendPasswordReset.mockResolvedValueOnce();
  await click("Stuur resetlink");
  expect(authApi.sendPasswordReset).toHaveBeenLastCalledWith(
    "jens@voorbeeld.nl"
  );
  expect(screen.getByRole("status")).toHaveTextContent("jens@voorbeeld.nl");
  expect(authApi.login).not.toHaveBeenCalled();

  // Ga je registreren, dan verdwijnt de melding
  await act(async () =>
    fireEvent.click(screen.getAllByRole("button", { name: "Registreer" })[0])
  );
  expect(await screen.findByLabelText("Naam")).toBeInTheDocument();
  expect(screen.queryByRole("status")).toBeNull();
});

test("een admin past rollen aan in het adminpaneel", async () => {
  usersApi.getAllUsers.mockResolvedValue([
    { id: "u1", name: "Jens", role: "admin", friendCode: "ABCDEFGH" },
    { id: "u2", name: "Sam", role: "viewer", friendCode: "JKLMNPQR" },
  ]);
  usersApi.setRole.mockResolvedValue();
  await start({ role: "admin" });
  expect(usersApi.getAllUsers).not.toHaveBeenCalled();
  await click("Profiel");
  await click("Adminpaneel");
  const roleButton = () => screen.getByRole("button", { name: /^Rol van/ });
  expect(roleButton()).toHaveTextContent("Kijker"); // alleen Sam, niet jezelf

  await choose("Rol van Sam", "Editor");
  expect(usersApi.setRole).toHaveBeenLastCalledWith("u2", "editor");
  expect(roleButton()).toHaveTextContent("Editor");

  await change(screen.getByLabelText("Zoek op gebruikersnaam"), " JEN");
  expect(screen.queryByRole("button", { name: /^Rol van/ })).toBeNull();
  await change(screen.getByLabelText("Zoek op gebruikersnaam"), "x");
  expect(screen.getByText("Niemand gevonden.")).toBeVisible();
  await change(screen.getByLabelText("Zoek op gebruikersnaam"), "sa");

  // Iemand admin maken vraagt om een bevestiging
  await choose("Rol van Sam", "Admin");
  expect(usersApi.setRole).toHaveBeenCalledTimes(1);
  jest.spyOn(console, "error").mockImplementationOnce(() => {});
  usersApi.setRole.mockRejectedValueOnce(new Error("nee"));
  await click("Ja, maak admin");
  expect(usersApi.setRole).toHaveBeenLastCalledWith("u2", "admin");
  expect(screen.getByRole("alert")).toHaveTextContent("De rol van Sam");
  expect(roleButton()).toHaveTextContent("Editor");
});

test("een admin ruimt spellen zonder eigenaar op", async () => {
  usersApi.getAllUsers.mockResolvedValue([
    { id: "u1", name: "Jens", role: "admin", friendCode: "ABCDEFGH" },
    { id: "u2", name: "Sam", role: "viewer", friendCode: "JKLMNPQR" },
  ]);
  // Van de spellen in de catalogus heeft alleen Catan een eigenaar
  boardgamesApi.getAllCollections.mockResolvedValue([
    { id: "u1", games: { 1: "Jens" }, wishlist: {} },
    { id: "u2", games: {}, wishlist: { 3: true } },
  ]);
  boardgamesApi.deleteBoardgame.mockResolvedValue();
  await start({ role: "admin" });
  await click("Profiel");
  await click("Adminpaneel");
  expect(boardgamesApi.getAllCollections).not.toHaveBeenCalled();
  await click("Zonder eigenaar");
  expect(screen.getByText(/^1 spel staat bij niemand/)).toBeVisible();
  expect(screen.getByText("Op de wishlist van Sam")).toBeVisible();
  expect(screen.queryByRole("button", { name: "Verwijder Catan" })).toBeNull();

  // Heeft iemand het intussen toegevoegd, dan blijft het bestaan
  boardgamesApi.isOwned.mockResolvedValueOnce(true);
  await click("Verwijder Splendor");
  await click("Ja, verwijder");
  expect(boardgamesApi.deleteBoardgame).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("net toegevoegd");

  await click("Gebruikers");
  await click("Zonder eigenaar");
  boardgamesApi.isOwned.mockResolvedValueOnce(false);
  await click("Verwijder Splendor");
  expect(boardgamesApi.deleteBoardgame).not.toHaveBeenCalled();
  await click("Ja, verwijder");
  expect(boardgamesApi.deleteBoardgame).toHaveBeenCalledWith("3");
  expect(screen.getByText(/^Elk spel is van iemand/)).toBeVisible();
});

test("alleen een admin ziet het adminpaneel", async () => {
  await start({ role: "editor" });
  await click("Profiel");
  expect(screen.queryByRole("button", { name: "Adminpaneel" })).toBeNull();
});

test("een viewer kan andermans spel niet aanpassen", async () => {
  await start({ friendships: [friend] });
  await click(/^Azul/);
  expect(screen.queryByRole("button", { name: "Bewerk" })).toBeNull();
});

test("een editor kan een spel alleen met foto toevoegen", async () => {
  await start({ role: "editor" });
  await click("Bordspel toevoegen");
  const fill = (label, value) =>
    change(screen.getByLabelText(label, { selector: "[id^=game-]" }), value);
  await fill("Naam", "Splendor");
  await fill("Min. spelers", "5");
  await fill("Max. spelers", "4");
  await fill("Min. tijd (minuten)", "30");
  await fill("Max. tijd (minuten)", "30");
  await click("Maak bordspel aan");
  expect(screen.getByRole("alert")).toHaveTextContent("Min. spelers");

  for (const category of ["Bluf", "Geluk", "Humor"]) await click(category);
  expect(screen.getByRole("button", { name: "Kennis" })).toBeDisabled();
  await click("Humor"); // een keuze weghalen maakt weer plek
  await click("Kennis");

  await fill("Min. spelers", "2");
  // De spelmodus begint leeg, en zonder keuze wordt er niets opgeslagen
  await click("Maak bordspel aan");
  expect(screen.getByRole("alert")).toHaveTextContent("Kies een spelmodus.");
  expect(boardgamesApi.addBoardgame).not.toHaveBeenCalled();
  await choose("Spelmodus", "PvP");
  await click("Maak bordspel aan");
  expect(screen.getByRole("alert")).toHaveTextContent("Voeg een foto toe.");
  expect(boardgamesApi.addBoardgame).not.toHaveBeenCalled();
  imagesApi.imageToDataUrl.mockResolvedValueOnce("data:image/jpeg;base64,abc");
  await act(async () =>
    fireEvent.change(screen.getByLabelText("Foto uploaden"), {
      target: { files: [new File(["x"], "foto.jpg")] },
    })
  );
  await click("Maak bordspel aan");
  const [saved, owner] = boardgamesApi.addBoardgame.mock.calls[0];
  expect(saved.name).toBe("Splendor");
  expect(saved.gamemode).toBe("PvP");
  expect(owner).toEqual({ id: "u1", name: "Jens" });
  // De locatie is geen invoerveld en alleen een admin leest alle gebruikers
  expect(document.querySelector("#game-location")).toBeNull();
  expect(usersApi.getAllUsers).not.toHaveBeenCalled();
  expect(Object.values(saved)).not.toContain(undefined);
  expect(saved.imageUrl).toBe("data:image/jpeg;base64,abc");
  expect(saved.category).toEqual(["Bluf", "Geluk", "Kennis"]);
});

test("een admin kan een foto wijzigen en een spel bij iemand toevoegen", async () => {
  usersApi.getAllUsers.mockResolvedValue([
    { id: "u1", name: "Jens" },
    { id: "u3", name: "Robin" },
    { id: "u2", name: "Sam" },
  ]);
  await start({ role: "admin", friendships: [friend] });
  await click(/^Catan/);
  await click("Bewerk");
  const chooseImage = () =>
    act(async () =>
      fireEvent.change(screen.getByLabelText("Foto uploaden"), {
        target: { files: [new File(["x"], "foto.jpg")] },
      })
    );
  imagesApi.imageToDataUrl.mockRejectedValueOnce(new Error("onleesbaar"));
  await chooseImage();
  expect(screen.getByRole("alert")).toHaveTextContent("Deze foto");

  imagesApi.imageToDataUrl.mockResolvedValueOnce("data:image/jpeg;base64,abc");
  await chooseImage();
  await choose("Ook toevoegen bij", "Robin");
  await click("Opslaan");
  expect(boardgamesApi.updateBoardgame).toHaveBeenCalledWith(
    "1",
    expect.objectContaining({
      imageUrl: "data:image/jpeg;base64,abc",
    })
  );
  // De maker blijft dezelfde
  expect(boardgamesApi.updateBoardgame.mock.calls[0][1]).not.toHaveProperty(
    "userId"
  );
  expect(boardgamesApi.addToCollection).toHaveBeenCalledWith(
    { id: "u3", name: "Robin" },
    "1"
  );
});

test("houdt de gekozen foto als de camera niet mag", async () => {
  await start({ role: "editor" });
  await click("Bordspel toevoegen");
  const preview = () => screen.queryByAltText("Voorbeeld van de foto");
  imagesApi.imageToDataUrl.mockResolvedValueOnce("data:image/jpeg;base64,g");
  await act(async () =>
    fireEvent.change(screen.getByLabelText("Foto uploaden"), {
      target: { files: [new File(["x"], "foto.jpg")] },
    })
  );
  expect(preview()).toHaveAttribute("src", "data:image/jpeg;base64,g");

  // Mag de camera niet, dan blijft de gekozen foto staan
  const stop = jest.fn();
  const getUserMedia = jest
    .fn()
    .mockRejectedValueOnce(new Error("nee"))
    .mockResolvedValueOnce({ getTracks: () => [{ stop }] });
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  });
  await click("Maak een foto");
  expect(screen.getByRole("alert")).toHaveTextContent("De camera kan niet");
  expect(preview()).toHaveAttribute("src", "data:image/jpeg;base64,g");
  await click("Maak een foto");
  expect(screen.getByRole("button", { name: "Camera starten..." })).toBeDisabled();
  await click("Annuleren");
  expect(stop).toHaveBeenCalledTimes(1); // de camera gaat echt uit
});
