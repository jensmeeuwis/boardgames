import React, { useCallback, useEffect, useState } from "react";
import { getAllUsers, setRole } from "../api/users";
import { getRoleName, ROLES } from "../utils/roles";
import Avatar from "./Avatar";
import Field from "./Field";
import Modal from "./Modal";
import Select from "./Select";
import SmallButton from "./SmallButton";
import Tabs from "./Tabs";
import UnownedGames from "./UnownedGames";

export default function AdminPanel({
  userId,
  users,
  setUsers,
  photos,
  onDeleteGame,
  onClose,
}) {
  const [tab, setTab] = useState("users");
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState(null); // wie admin gaat worden

  // Haal de lijst bij elk openen op, zodat ook nieuwe accounts erin staan
  const load = useCallback(() => {
    setLoadFailed(false);
    getAllUsers()
      .then(setUsers)
      .catch((error) => {
        console.error("Error getting users: ", error);
        setLoadFailed(true);
      });
  }, [setUsers]);
  useEffect(load, [load]);

  // Toon de nieuwe rol meteen, en draai dat terug als opslaan mislukt
  const changeRole = async (user, role) => {
    const show = (visibleRole) =>
      setUsers((current) =>
        current.map((other) =>
          other.id === user.id ? { ...other, role: visibleRole } : other
        )
      );

    setConfirmId(null);
    setError("");
    show(role);
    try {
      await setRole(user.id, role);
    } catch (error) {
      console.error("Error saving role: ", error);
      show(user.role);
      setError(
        `De rol van ${user.name} is niet opgeslagen. Probeer het opnieuw.`
      );
    }
  };

  const term = search.trim().toLowerCase();
  const visibleUsers = (users ?? []).filter(({ name }) =>
    name.toLowerCase().includes(term)
  );

  return (
    <Modal title="Adminpaneel" onClose={onClose} closeOnBackdrop>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="pr-12">
          <h2 className="text-2xl font-semibold">Adminpaneel</h2>
          {users && (
            <p className="text-gray-300">
              {users.length} {users.length === 1 ? "gebruiker" : "gebruikers"}
            </p>
          )}
        </div>

        <Tabs
          tabs={[
            { value: "users", label: "Gebruikers" },
            { value: "unowned", label: "Zonder eigenaar" },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === "unowned" ? (
          <UnownedGames users={users} onDelete={onDeleteGame} />
        ) : (
          <>
            {loadFailed && (
              <div className="flex flex-wrap items-center gap-3">
                <p role="alert" className="text-sm text-red-300">
                  De gebruikers konden niet geladen worden.
                </p>
                <SmallButton onClick={load}>Probeer opnieuw</SmallButton>
              </div>
            )}
            {!users && !loadFailed && (
              <p role="status" className="text-gray-300">
                Gebruikers laden...
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-red-300">
                {error}
              </p>
            )}

            {users && (
              <Field
                id="user-search"
                label="Zoek op gebruikersnaam"
                type="search"
                placeholder="Zoeken..."
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            )}

            {users && (
              <ul className="flex flex-col gap-2">
                {visibleUsers.map((user) => (
                  <li
                    key={user.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl bg-button p-3"
                  >
                    <Avatar name={user.name} photo={photos[user.id]} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {user.name}
                        {user.id === userId && " (jij)"}
                      </p>
                      {/* Namen zijn niet uniek, vriendcodes wel */}
                      <p className="truncate text-sm text-gray-300">
                        {user.friendCode}
                      </p>
                    </div>
                    {user.id === userId ? (
                      <p className="px-3 text-gray-300">
                        {getRoleName(user.role)}
                      </p>
                    ) : (
                      <div className="w-[7.5rem] shrink-0 sm:w-36">
                        <Select
                          id={`role-${user.id}`}
                          label={`Rol van ${user.name}`}
                          hideLabel
                          options={ROLES}
                          value={user.role}
                          onChange={(role) =>
                            role === "admin"
                              ? setConfirmId(user.id)
                              : changeRole(user, role)
                          }
                        />
                      </div>
                    )}
                    {confirmId === user.id && (
                      <div className="flex w-full flex-wrap items-center gap-2">
                        <p className="mr-auto text-sm">
                          {user.name} kan dan alles aanpassen, ook jouw rol.
                        </p>
                        <SmallButton
                          primary
                          onClick={() => changeRole(user, "admin")}
                        >
                          Ja, maak admin
                        </SmallButton>
                        <SmallButton onClick={() => setConfirmId(null)}>
                          Annuleren
                        </SmallButton>
                      </div>
                    )}
                  </li>
                ))}
                {visibleUsers.length === 0 && (
                  <li className="text-gray-300">Niemand gevonden.</li>
                )}
              </ul>
            )}

            <section className="text-sm text-gray-300">
              <h3 className="mb-2 font-semibold text-white">
                Wat mag welke rol?
              </h3>
              <dl className="flex flex-col gap-1">
                {ROLES.map(({ value, label, description }) => (
                  <div key={value}>
                    <dt className="inline font-medium text-white">{label}: </dt>
                    <dd className="inline">{description}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3">
                Iemand ziet een nieuwe rol na het verversen van de pagina.
              </p>
            </section>
          </>
        )}
      </div>
    </Modal>
  );
}
