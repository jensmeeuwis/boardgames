import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import * as authApi from "./api/auth";
import * as boardgamesApi from "./api/boardgames";
import * as imagesApi from "./api/images";
import * as rolesApi from "./api/roles";
import { normalizeBoardgame } from "./utils/boardgames";

// De tests praten nooit met de echte Firebase
jest.mock("./api/auth");
jest.mock("./api/boardgames");
jest.mock("./api/images");
jest.mock("./api/roles");

const catan = normalizeBoardgame("1", {
  name: "Catan",
  userId: "u1",
  imageUrl: "https://x/catan.jpg",
});
const azul = normalizeBoardgame("2", {
  name: "Azul",
  userId: "u2",
  location: "Sam",
  category: ["Puzzelen"],
});

let setUser;
let pushGames;
const unsubscribe = jest.fn();

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  unsubscribe.mockReset();
  authApi.subscribeToAuth.mockImplementation((onChange) => {
    setUser = onChange;
    return () => {};
  });
  boardgamesApi.subscribeToBoardgames.mockImplementation((onChange) => {
    pushGames = onChange;
    return unsubscribe;
  });
});

const start = async (role) => {
  rolesApi.getUserRole.mockResolvedValue({ role, username: "Jens" });
  render(<App />);
  await act(async () => setUser({ uid: "u1" }));
  await act(async () => pushGames([catan, azul]));
};

const click = (name) =>
  act(async () => fireEvent.click(screen.getByRole("button", { name })));

test("leest niets zolang je niet bent ingelogd", async () => {
  render(<App />);
  await act(async () => setUser(null));
  expect(screen.getByText("Inloggen")).toBeInTheDocument();
  expect(rolesApi.getUserRole).not.toHaveBeenCalled();
  expect(boardgamesApi.subscribeToBoardgames).not.toHaveBeenCalled();
});

test("leest één keer, ook na zoeken, openen en verwijderen", async () => {
  await start("viewer");
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "cat" },
  });
  expect(screen.queryByText("Azul")).toBeNull();

  await click(/Catan/);
  await click("Verwijder");
  expect(boardgamesApi.deleteBoardgame).not.toHaveBeenCalled();
  await click("Ja, verwijder");
  expect(boardgamesApi.deleteBoardgame).toHaveBeenCalledWith("1");

  expect(rolesApi.getUserRole).toHaveBeenCalledTimes(1);
  expect(boardgamesApi.subscribeToBoardgames).toHaveBeenCalledTimes(1);

  await act(async () => setUser(null));
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

test("filtert op categorie via de dropdown", async () => {
  await start("viewer");
  expect(screen.queryByRole("checkbox")).toBeNull();
  await click(/Alle categorieën/);
  fireEvent.click(screen.getByRole("checkbox", { name: "Puzzelen" }));
  expect(screen.queryByText("Catan")).toBeNull();
  expect(screen.getByText("Azul")).toBeInTheDocument();

  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("checkbox")).toBeNull();
});

test("een viewer kan niets toevoegen of andermans spel aanpassen", async () => {
  await start("viewer");
  expect(screen.queryByRole("button", { name: "Nieuw bordspel" })).toBeNull();
  await click(/Azul/);
  expect(screen.queryByRole("button", { name: "Bewerk" })).toBeNull();
});

test("een editor kan een spel zonder foto toevoegen", async () => {
  boardgamesApi.addBoardgame.mockResolvedValue();
  await start("editor");
  await click("Nieuw bordspel");
  const fill = (label, value) =>
    fireEvent.change(screen.getByLabelText(label, { selector: "[id^=game-]" }), {
      target: { value },
    });
  fill("Naam", "Splendor");
  fill("Min. spelers", "5");
  fill("Max. spelers", "4");
  fill("Min. tijd (minuten)", "30");
  fill("Max. tijd (minuten)", "30");
  await click("Maak bordspel aan");
  expect(screen.getByRole("alert")).toHaveTextContent("Min. spelers");

  fill("Min. spelers", "2");
  await click("Maak bordspel aan");
  const saved = boardgamesApi.addBoardgame.mock.calls[0][0];
  expect(saved).toMatchObject({
    name: "Splendor",
    location: "Jens",
    minPlayers: 2,
    userId: "u1",
  });
  expect(Object.values(saved)).not.toContain(undefined);
  expect(saved).not.toHaveProperty("imageUrl");
});

test("een admin kan elk spel bewerken", async () => {
  boardgamesApi.updateBoardgame.mockResolvedValue();
  await start("admin");
  await click(/Azul/);
  await click("Bewerk");
  expect(screen.getByLabelText("Naam")).toHaveValue("Azul");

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
  for (const label of ["Min. spelers", "Max. spelers"]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: "2" } });
  }
  for (const label of ["Min. tijd (minuten)", "Max. tijd (minuten)"]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: "20" } });
  }
  await click("Opslaan");
  expect(boardgamesApi.updateBoardgame).toHaveBeenCalledWith(
    "2",
    expect.objectContaining({ imageUrl: "data:image/jpeg;base64,abc" })
  );
});
