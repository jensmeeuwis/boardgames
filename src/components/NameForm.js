import React, { useState } from "react";
import { buttonClass } from "./buttonStyles";
import Field from "./Field";

// Voor bestaande accounts die nog geen naam hebben
export default function NameForm({ onSubmit }) {
  const [name, setName] = useState("");

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-button to-primary p-4 text-white">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSubmit(name.trim());
        }}
        className="flex w-full max-w-md flex-col gap-5 rounded-3xl bg-page p-8 shadow-2xl shadow-black/50 ring-1 ring-white/10"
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
          className={buttonClass("primary", "large")}
        >
          Verder
        </button>
      </form>
    </div>
  );
}
