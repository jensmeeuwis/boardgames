import React, { useState } from "react";
import {
  addGroupMember,
  createGroup,
  deleteGroup,
  removeGroupMember,
} from "../api/groups";
import { buttonClass } from "./buttonStyles";
import Field from "./Field";
import { PersonList, PersonRow } from "./PersonList";
import SmallButton from "./SmallButton";

export default function GroupsTab({
  profile,
  friends,
  groups,
  photos,
  run,
  busy,
}) {
  const [name, setName] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await run(() => createGroup(profile, name.trim()))) setName("");
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleCreate} className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="group-name"
            label="Nieuwe groep"
            placeholder="Spellenavond"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className={`shrink-0 ${buttonClass("primary")}`}
        >
          Maak aan
        </button>
      </form>

      <p className="text-sm text-gray-300">
        Iedereen in een groep kan elkaars spellen zien, ook als jullie geen
        vrienden zijn. Kies een groep bij "Spellen van" om samen te stemmen wat
        jullie gaan spelen.
      </p>

      {groups.map((group) => {
        const isOwner = group.ownerId === profile.id;
        const candidates = friends.filter(
          ({ friendId }) => !group.members.includes(friendId)
        );

        return (
          <section
            key={group.id}
            aria-label={group.name}
            className="border-t border-line pt-5"
          >
            <div className="mb-3 flex items-center gap-2">
              <h3 className="mr-auto min-w-0 truncate text-lg font-semibold">
                {group.name}
              </h3>
              {confirmId === group.id ? (
                <>
                  <SmallButton
                    disabled={busy}
                    onClick={() =>
                      run(() =>
                        isOwner
                          ? deleteGroup(group.id)
                          : removeGroupMember(group.id, profile.id)
                      )
                    }
                  >
                    {isOwner ? "Ja, verwijder" : "Ja, verlaat"}
                  </SmallButton>
                  <SmallButton onClick={() => setConfirmId(null)}>
                    Annuleren
                  </SmallButton>
                </>
              ) : (
                <SmallButton onClick={() => setConfirmId(group.id)}>
                  {isOwner ? "Verwijder groep" : "Verlaat groep"}
                </SmallButton>
              )}
            </div>

            <PersonList>
              {group.members.map((memberId) => (
                <PersonRow
                  key={memberId}
                  photo={photos[memberId]}
                  name={
                    memberId === profile.id
                      ? "Jij"
                      : group.names[memberId] ?? "Onbekend"
                  }
                  avatarName={
                    memberId === profile.id
                      ? profile.username
                      : group.names[memberId]
                  }
                >
                  {isOwner && memberId !== profile.id && (
                    <SmallButton
                      disabled={busy}
                      onClick={() =>
                        run(() => removeGroupMember(group.id, memberId))
                      }
                    >
                      Haal weg
                    </SmallButton>
                  )}
                </PersonRow>
              ))}
            </PersonList>

            {isOwner && candidates.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {candidates.map((friend) => (
                  <SmallButton
                    key={friend.friendId}
                    disabled={busy}
                    onClick={() => run(() => addGroupMember(group.id, friend))}
                  >
                    + {friend.name}
                  </SmallButton>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
