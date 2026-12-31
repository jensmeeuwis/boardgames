import React, { useState } from "react";
import Field from "./Field";

// Voor bestaande accounts die nog geen naam hebben
export default function NameForm({ onSubmit }) {
  const [name, setName] = useState("");

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-button to-[#355EA9] p-4 text-white">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSubmit(name.trim());
        }}
        className="flex w-full max-w-md flex-col gap-5 rounded-3xl bg-[#1E203C] p-8 shadow-2xl shadow-black/50"
      >
        <h1 className="text-3xl font-semibold">Hoe heet je?</h1>
        <p className="text-gray-300">
          Vrienden zien deze naam, en hij staat als locatie bij je spellen.
        </p>
        <Field
          id="profile-name"
          label="Naam"
          autoComplete="name"
          maxLength={50}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <button
          type="submit"
          className="rounded-lg bg-[#355EA9] px-5 py-3 text-lg font-medium transition hover:bg-[#4270c4]"
        >
          Verder
        </button>
      </form>
    </div>
  );
}
