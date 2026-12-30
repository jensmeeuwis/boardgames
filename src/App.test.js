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
    location: "Jens",
    minPlayers: 2,
    maxPlayers: 4,
    minDuration: 20,
    maxDuration: 30,
    ...extra,
  });
const games = {
  u1: [game("1", "Catan", "u1")],
  u2: [game("2", "Azul", "u2", { category: ["Puzzelen"] })],
  u3: [game("3", "Splendor", "u3")],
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
let active; // eigenaren met een open listener

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  active = [];
  authApi.subscribeToAuth.mockImplementation((onChange) => {
    setUser = onChange;
    return () => {};
  });
  boardgamesApi.subscribeToBoardgames.mockImplementation((owner, onChange) => {
    active.push(owner);
    onChange(owner ? games[owner] : Object.values(games).flat());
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
  screen.queryAllByRole("heading", { level: 2 }).map((h) => h.textContent);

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
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(3);
});

test("alleen een admin kan alle spellen kiezen", async () => {
  await start({ role: "editor" });
  await click(/^Spellen van/);
  expect(screen.getAllByRole("option")).toHaveLength(2);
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
  await click(/Alle categorieën/);
  fireEvent.click(screen.getByRole("checkbox", { name: "Puzzelen" }));
  expect(names()).toEqual(["Azul"]);
  await click("Wis filters");
  await change(screen.getByRole("searchbox"), "cat");
  expect(names()).toEqual(["Catan"]);
  await click(/Catan/);
  await click("Verwijder");
  expect(boardgamesApi.deleteBoardgame).not.toHaveBeenCalled();
  await click("Ja, verwijder");
  expect(boardgamesApi.deleteBoardgame).toHaveBeenCalledWith("1");
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(2);
  expect(usersApi.getProfile).toHaveBeenCalledTimes(1);
});

test("een viewer kan niets toevoegen of andermans spel aanpassen", async () => {
  await start({ friendships: [friend] });
  expect(screen.queryByRole("button", { name: "Nieuw bordspel" })).toBeNull();
  await click(/Azul/);
  expect(screen.queryByRole("button", { name: "Bewerk" })).toBeNull();
});

test("een editor kan een spel zonder foto toevoegen", async () => {
  await start({ role: "editor" });
  await click("Nieuw bordspel");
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
  await click("Maak bordspel aan");
  const saved = boardgamesApi.addBoardgame.mock.calls[0][0];
  expect(saved).toMatchObject({ name: "Splendor", location: "Jens", userId: "u1" });
  // De locatie is geen invoerveld en alleen een admin leest alle gebruikers
  expect(document.querySelector("#game-location")).toBeNull();
  expect(usersApi.getAllUsers).not.toHaveBeenCalled();
  expect(Object.values(saved)).not.toContain(undefined);
  expect(saved).not.toHaveProperty("imageUrl");
  expect(saved.category).toEqual(["Bluf", "Geluk", "Kennis"]);
});

test("een admin kan een foto en locatie wijzigen", async () => {
  usersApi.getAllUsers.mockResolvedValue([
    { id: "u1", name: "Jens" },
    { id: "u3", name: "Robin" },
    { id: "u2", name: "Sam" },
  ]);
  await start({ role: "admin", friendships: [friend] });
  await click(/Catan/);
  await click("Bewerk");
  const chooseImage = () =>
    act(async () =>
      fireEvent.change(screen.getByLabelText("Foto (optioneel)"), {
        target: { files: [new File(["x"], "foto.jpg")] },
      })
    );
  imagesApi.imageToDataUrl.mockRejectedValueOnce(new Error("onleesbaar"));
  await chooseImage();
  expect(screen.getByRole("alert")).toHaveTextContent("Deze foto");

  imagesApi.imageToDataUrl.mockResolvedValueOnce("data:image/jpeg;base64,abc");
  await chooseImage();
  expect(screen.getByRole("button", { name: "Locatie Jens" })).toBeVisible();
  await choose("Locatie", "Robin");
  await click("Opslaan");
  expect(boardgamesApi.updateBoardgame).toHaveBeenCalledWith(
    "1",
    expect.objectContaining({
      imageUrl: "data:image/jpeg;base64,abc",
      userId: "u3",
      location: "Robin",
    })
  );
});
