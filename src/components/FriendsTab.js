import React, { useState } from "react";
import {
  acceptFriendship,
  findUserByCode,
  removeFriendship,
  sendFriendRequest,
} from "../api/friends";
import Field from "./Field";
import SmallButton from "./SmallButton";

const fail = (userMessage) => {
  throw Object.assign(new Error(userMessage), { userMessage });
};

export default function FriendsTab({ profile, friendships, run, busy }) {
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const friends = friendships.filter(({ accepted }) => accepted);
  const incoming = friendships.filter((f) => !f.accepted && f.incoming);
  const outgoing = friendships.filter((f) => !f.accepted && !f.incoming);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSentTo("");
    const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, "");

    const succeeded = await run(async () => {
      if (cleanCode.length !== 8) fail("Een vriendcode heeft 8 tekens.");
      if (cleanCode === profile.friendCode) fail("Dit is je eigen code.");

      const friend = await findUserByCode(cleanCode);
      if (!friend) fail("Er is niemand met deze code.");

      const existing = friendships.find((f) => f.friendId === friend.userId);
      if (existing?.accepted) fail(`${friend.username} is al je vriend.`);
      if (existing?.incoming) {
        await acceptFriendship(existing.id);
      } else if (existing) {
        fail(`Je hebt ${friend.username} al een verzoek gestuurd.`);
      } else {
        await sendFriendRequest(profile, friend);
        setSentTo(friend.username);
      }
    });
    if (succeeded) setCode("");
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleAdd} className="flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <Field
            id="friend-code"
            label="Vriend toevoegen met code"
            placeholder="ABCD-EFGH"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-[#355EA9] px-4 py-3 font-medium transition hover:bg-[#4270c4] disabled:opacity-60"
        >
          Voeg toe
        </button>
      </form>
      {sentTo && (
        <p role="status" className="-mt-3 text-sm text-gray-300">
          Verzoek verstuurd naar {sentTo}.
        </p>
      )}

      {incoming.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">Verzoeken aan jou</h3>
          <ul className="flex flex-col gap-3">
            {incoming.map(({ id, name }) => (
              <li key={id} className="flex items-center gap-2">
                <span className="mr-auto min-w-0 truncate">{name}</span>
                <SmallButton
                  primary
                  disabled={busy}
                  onClick={() => run(() => acceptFriendship(id))}
                >
                  Accepteer
                </SmallButton>
                <SmallButton
                  disabled={busy}
                  onClick={() => run(() => removeFriendship(id))}
                >
                  Weiger
                </SmallButton>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className="mb-2 font-semibold">Vrienden</h3>
        {friends.length === 0 && (
          <p className="text-gray-300">
            Je hebt nog geen vrienden toegevoegd. Deel je code of vul die van
            een ander in.
          </p>
        )}
        <ul className="flex flex-col gap-3">
          {friends.map(({ id, name }) => (
            <li key={id} className="flex items-center gap-2">
              <span className="mr-auto min-w-0 truncate">{name}</span>
              {confirmId === id ? (
                <>
                  <SmallButton
                    disabled={busy}
                    onClick={() => run(() => removeFriendship(id))}
                  >
                    Ja, verwijder
                  </SmallButton>
                  <SmallButton onClick={() => setConfirmId(null)}>
                    Annuleren
                  </SmallButton>
                </>
              ) : (
                <SmallButton onClick={() => setConfirmId(id)}>
                  Verwijder
                </SmallButton>
              )}
            </li>
          ))}
        </ul>
      </section>

      {outgoing.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">Wacht op antwoord</h3>
          <ul className="flex flex-col gap-3">
            {outgoing.map(({ id, name }) => (
              <li key={id} className="flex items-center gap-2">
                <span className="mr-auto min-w-0 truncate">{name}</span>
                <SmallButton
                  disabled={busy}
                  onClick={() => run(() => removeFriendship(id))}
                >
                  Trek in
                </SmallButton>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
