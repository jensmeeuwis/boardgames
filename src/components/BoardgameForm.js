import React, { useState } from "react";
import Modal from "./Modal";
import Field, { inputClass } from "./Field";
import Chips from "./Chips";
import BoardgameImage from "./BoardgameImage";
import { imageToDataUrl } from "../api/images";
import { CATEGORIES, GAMEMODES } from "../utils/boardgames";

const numberFields = [
  { key: "minPlayers", label: "Min. spelers", min: 1 },
  { key: "maxPlayers", label: "Max. spelers", min: 1 },
  { key: "minDuration", label: "Min. tijd (minuten)", min: 0 },
  { key: "maxDuration", label: "Max. tijd (minuten)", min: 0 },
];

// Zonder boardgame maakt dit formulier een nieuw spel aan, anders bewerkt het
export default function BoardgameForm({
  boardgame,
  username,
  owners, // alleen voor een admin
  onSubmit,
  onClose,
}) {
  const [values, setValues] = useState({
    name: boardgame?.name ?? "",
    location: boardgame?.location ?? username,
    gamemode: boardgame?.gamemode || GAMEMODES[0],
    description: boardgame?.description ?? "",
    category: boardgame?.category ?? [],
    minPlayers: boardgame?.minPlayers || "",
    maxPlayers: boardgame?.maxPlayers || "",
    minDuration: boardgame?.minDuration || "",
    maxDuration: boardgame?.maxDuration || "",
  });
  const [ownerId, setOwnerId] = useState(boardgame?.userId ?? "");
  const [imageUrl, setImageUrl] = useState(null); // alleen bij een nieuwe foto
  const [loadingImage, setLoadingImage] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // De locatie ligt vast, behalve als er nog geen bekend is
  const [locationLocked] = useState(Boolean(values.location));
  const title = boardgame ? "Bordspel bewerken" : "Nieuw bordspel";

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      ...values,
      name: values.name.trim(),
      location: values.location.trim(),
      description: values.description.trim(),
    };
    numberFields.forEach(({ key }) => {
      data[key] = Number(data[key]);
    });

    if (boardgame && ownerId && ownerId !== boardgame.userId) {
      data.userId = ownerId;
    }

    if (!data.name || !data.location) {
      setError("Vul een naam en locatie in.");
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

    setError("");
    setSaving(true);
    try {
      await onSubmit(imageUrl ? { ...data, imageUrl } : data);
      onClose();
    } catch (error) {
      console.error("Error saving boardgame: ", error);
      setError("Opslaan is niet gelukt. Probeer het opnieuw.");
      setSaving(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-6 sm:p-8">
        <h2 className="pr-12 text-3xl font-semibold">{title}</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="game-name"
            label="Naam"
            placeholder="Beverbende"
            value={values.name}
            onChange={(e) => setValue("name", e.target.value)}
            required
          />
          <Field
            id="game-location"
            label="Locatie"
            value={values.location}
            onChange={(e) => setValue("location", e.target.value)}
            readOnly={locationLocked}
            required
          />
        </div>

        {boardgame && owners && (
          <div>
            <label
              htmlFor="game-owner"
              className="mb-2 block text-sm font-medium"
            >
              Eigenaar
            </label>
            <select
              id="game-owner"
              className={inputClass}
              value={ownerId}
              onChange={(e) => {
                const owner = owners.find(({ id }) => id === e.target.value);
                setOwnerId(e.target.value);
                setValue("location", owner?.name ?? boardgame.location);
              }}
            >
              {!owners.some(({ id }) => id === boardgame.userId) && (
                <option value={boardgame.userId ?? ""}>
                  {boardgame.userId ? "Huidige eigenaar" : "Geen eigenaar"}
                </option>
              )}
              {owners.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}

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

        <div>
          <label
            htmlFor="game-gamemode"
            className="mb-2 block text-sm font-medium"
          >
            Spelmodus
          </label>
          <select
            id="game-gamemode"
            className={inputClass}
            value={values.gamemode}
            onChange={(e) => setValue("gamemode", e.target.value)}
          >
            {[...new Set([...GAMEMODES, values.gamemode])].map((gamemode) => (
              <option key={gamemode}>{gamemode}</option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="game-description"
            className="mb-2 block text-sm font-medium"
          >
            Beschrijving
          </label>
          <textarea
            id="game-description"
            rows={3}
            className={inputClass}
            placeholder="Dit bordspel is leuk..."
            value={values.description}
            onChange={(e) => setValue("description", e.target.value)}
          />
        </div>

        <Chips
          label="Categorieën"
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

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || loadingImage}
          className="w-full rounded-lg bg-[#355EA9] px-5 py-3 text-lg font-medium transition hover:bg-[#4270c4] disabled:opacity-60"
        >
          {saving ? "Opslaan..." : boardgame ? "Opslaan" : "Maak bordspel aan"}
        </button>
      </form>
    </Modal>
  );
}
