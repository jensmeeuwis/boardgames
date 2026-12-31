import React, { useState } from "react";
import Modal from "./Modal";
import ExistingGames from "./ExistingGames";
import Field from "./Field";
import Chips from "./Chips";
import Select from "./Select";
import BoardgameImage from "./BoardgameImage";
import { imageToDataUrl } from "../api/images";
import { CATEGORIES, GAMEMODES, MAX_CATEGORIES } from "../utils/boardgames";

const numberFields = [
  { key: "minPlayers", label: "Min. spelers", min: 1 },
  { key: "maxPlayers", label: "Max. spelers", min: 1 },
  { key: "minDuration", label: "Min. tijd (minuten)", min: 0 },
  { key: "maxDuration", label: "Max. tijd (minuten)", min: 0 },
];

// Zonder boardgame maakt dit formulier een nieuw spel aan, anders bewerkt het
export default function BoardgameForm({
  boardgame,
  profile,
  users, // alleen voor een admin: iedereen bij wie je een spel kunt zetten
  allGames, // om in te zoeken, null = nog niet geladen
  subscribeToAllGames,
  canCreate, // zonder dit recht kun je alleen een bestaand spel toevoegen
  hasGame, // (eigenaar, spel) => heeft die het spel al
  onSubmit,
  onAddExisting,
  isWished,
  onToggleWish,
  toggleError,
  onClose,
}) {
  const [values, setValues] = useState({
    name: boardgame?.name ?? "",
    gamemode: boardgame?.gamemode ?? "",
    category: boardgame?.category ?? [],
    minPlayers: boardgame?.minPlayers || "",
    maxPlayers: boardgame?.maxPlayers || "",
    minDuration: boardgame?.minDuration || "",
    maxDuration: boardgame?.maxDuration || "",
  });
  // Bij wie het spel komt te staan; leeg = niemand erbij
  const [ownerId, setOwnerId] = useState(boardgame ? "" : profile.id);
  const [imageUrl, setImageUrl] = useState(null); // alleen bij een nieuwe foto
  const [loadingImage, setLoadingImage] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const me = { id: profile.id, name: profile.username };
  const owner = (users ?? [me]).find(({ id }) => id === ownerId);
  // Bij bewerken kan een admin het spel ook bij iemand anders zetten
  const newOwners = users?.filter(
    ({ id }) => !boardgame || !hasGame(id, boardgame.id)
  );
  const title = boardgame
    ? "Bordspel bewerken"
    : canCreate
    ? "Nieuw bordspel"
    : "Bordspel toevoegen";

  const setValue = (key, value) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleImageChange = async (e) => {
    const input = e.target;
    const file = input.files[0];
    setImageUrl(null);
    setError("");
    if (!file) return;

    setLoadingImage(true);
    try {
      setImageUrl(await imageToDataUrl(file));
    } catch (error) {
      console.error("Error reading image: ", error);
      input.value = "";
      setError("Deze foto kan niet gelezen worden. Kies een JPG of PNG.");
    } finally {
      setLoadingImage(false);
    }
  };

  const save = async (action) => {
    setError("");
    setSaving(true);
    try {
      await action();
      onClose();
    } catch (error) {
      console.error("Error saving boardgame: ", error);
      setError("Opslaan is niet gelukt. Probeer het opnieuw.");
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!boardgame && !canCreate) return;

    const data = {
      ...values,
      name: values.name.trim(),
    };
    numberFields.forEach(({ key }) => {
      data[key] = Number(data[key]);
    });

    if (!data.name) {
      setError("Vul een naam in.");
      return;
    }
    if (data.minPlayers > data.maxPlayers) {
      setError("Min. spelers mag niet hoger zijn dan max. spelers.");
      return;
    }
    if (data.minDuration > data.maxDuration) {
      setError("Min. tijd mag niet hoger zijn dan max. tijd.");
      return;
    }

    if (!boardgame && !data.gamemode) {
      setError("Kies een spelmodus.");
      return;
    }

    await save(() =>
      onSubmit(imageUrl ? { ...data, imageUrl } : data, owner)
    );
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6 sm:p-8">
        <h2 className="pr-12 text-3xl font-semibold">{title}</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="game-name"
            label={boardgame || canCreate ? "Naam" : "Zoek op naam"}
            value={values.name}
            onChange={(e) => setValue("name", e.target.value)}
            required
          />
          {users ? (
            <Select
              id="game-location"
              label={boardgame ? "Ook toevoegen bij" : "Locatie"}
              options={[
                ...(boardgame ? [{ value: "", label: "Niemand" }] : []),
                ...newOwners.map(({ id, name }) => ({ value: id, label: name })),
              ]}
              value={ownerId}
              onChange={setOwnerId}
            />
          ) : (
            <div>
              <p className="mb-2 text-sm font-medium">Locatie</p>
              <p className="truncate rounded-lg border border-border px-4 py-3 text-white">
                {boardgame ? boardgame.locations.join(", ") : me.name}
              </p>
            </div>
          )}
        </div>

        {!boardgame && (
          <ExistingGames
            name={values.name}
            games={allGames}
            subscribeToGames={subscribeToAllGames}
            hasGame={(gameId) => hasGame(ownerId, gameId)}
            onAdd={(gameId) => save(() => onAddExisting(gameId, owner ?? me))}
            isMine={(gameId) => hasGame(profile.id, gameId)}
            isWished={isWished}
            onToggleWish={onToggleWish}
            disabled={saving}
            emptyText={
              canCreate
                ? undefined
                : "Dit spel bestaat nog niet. Alleen een editor kan een nieuw spel aanmaken."
            }
          />
        )}

        {(boardgame || canCreate) && (
          <>
            <div className="grid grid-cols-2 gap-5">
              {numberFields.map(({ key, label, min }) => (
                <Field
                  key={key}
                  id={`game-${key}`}
                  label={label}
                  type="number"
                  inputMode="numeric"
                  min={min}
                  value={values[key]}
                  onChange={(e) => setValue(key, e.target.value)}
                  required
                />
              ))}
            </div>

            <Select
              id="game-gamemode"
              label="Spelmodus"
              placeholder="Kies een spelmodus"
              options={[...new Set([...GAMEMODES, values.gamemode])]
                .filter(Boolean)
                .map((gamemode) => ({ value: gamemode, label: gamemode }))}
              value={values.gamemode}
              onChange={(gamemode) => setValue("gamemode", gamemode)}
            />

            <Chips
              label={`Categorieën (${values.category.length} van max. ${MAX_CATEGORIES})`}
              max={MAX_CATEGORIES}
              options={[...new Set([...CATEGORIES, ...values.category])]}
              selected={values.category}
              onChange={(category) => setValue("category", category)}
            />

            <div className="flex items-end gap-4">
              <BoardgameImage
                src={imageUrl ?? boardgame?.imageUrl}
                alt="Voorbeeld van de foto"
                className="h-24 w-24 shrink-0 rounded-lg"
              />
              <div className="min-w-0 flex-1">
                <Field
                  id="game-image"
                  label="Foto (optioneel)"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loadingImage}
                />
              </div>
            </div>
          </>
        )}

        {(error || toggleError) && (
          <p role="alert" className="text-sm text-red-300">
            {error || toggleError}
          </p>
        )}

        {(boardgame || canCreate) && (
          <button
            type="submit"
            disabled={saving || loadingImage}
            className="w-full rounded-lg bg-[#355EA9] px-5 py-3 text-lg font-medium transition hover:bg-[#4270c4] disabled:opacity-60"
          >
            {saving ? "Opslaan..." : boardgame ? "Opslaan" : "Maak bordspel aan"}
          </button>
        )}
      </form>
    </Modal>
  );
}
