import React, { useRef, useState } from "react";
import {
  IoCamera,
  IoLogOutOutline,
  IoShieldCheckmarkOutline,
} from "react-icons/io5";
import { imageToAvatar } from "../api/images";
import { setPhoto } from "../api/users";
import Avatar from "./Avatar";
import { buttonClass } from "./buttonStyles";
import Modal from "./Modal";
import FriendsTab from "./FriendsTab";
import GroupsTab from "./GroupsTab";
import Tabs from "./Tabs";
import { getRoleName } from "../utils/roles";

export default function ProfileModal({
  profile,
  friendships,
  groups,
  photos, // { [gebruiker]: foto }
  onAdmin, // alleen voor een admin: opent het adminpaneel
  onLogout,
  onClose,
}) {
  const [tab, setTab] = useState("friends");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const photo = photos[profile.id];
  const photoInput = useRef(null);

  const code = `${profile.friendCode.slice(0, 4)}-${profile.friendCode.slice(4)}`;
  const requestCount = friendships.filter(
    ({ accepted, incoming }) => !accepted && incoming
  ).length;

  // Voert een actie uit en geeft terug of het gelukt is
  const run = async (action) => {
    setError("");
    setBusy(true);
    try {
      await action();
      return true;
    } catch (error) {
      console.error("Error updating profile: ", error);
      setError(error.userMessage ?? "Dat is niet gelukt. Probeer het opnieuw.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handlePhoto = (e) => {
    const [file] = e.target.files;
    e.target.value = ""; // zo kun je dezelfde foto nog een keer kiezen
    if (!file) return;
    run(async () => {
      let newPhoto;
      try {
        newPhoto = await imageToAvatar(file);
      } catch (error) {
        error.userMessage =
          "Deze foto kan niet gelezen worden. Kies een JPG of PNG.";
        throw error;
      }
      await setPhoto(profile.id, newPhoto);
    });
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch (error) {
      console.warn("Could not copy code: ", error);
    }
  };

  return (
    <Modal title="Profiel" onClose={onClose} closeOnBackdrop>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-center gap-4 pr-12">
          {/* De knop ernaast doet hetzelfde, dus deze slaan schermlezers over */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            disabled={busy}
            onClick={() => photoInput.current.click()}
            className="relative shrink-0 transition hover:brightness-110 disabled:opacity-60"
          >
            <Avatar name={profile.username} photo={photo} size="large" />
            <span className="absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full bg-primary text-sm ring-2 ring-page">
              <IoCamera />
            </span>
          </button>
          <input
            ref={photoInput}
            type="file"
            accept="image/*"
            aria-label="Profielfoto"
            onChange={handlePhoto}
            className="hidden"
          />
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-semibold">
              {profile.username}
            </h2>
            <p className="text-gray-300">{getRoleName(profile.role)}</p>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-accent-light">
              <button
                type="button"
                disabled={busy}
                onClick={() => photoInput.current.click()}
                className="underline-offset-4 hover:text-white hover:underline disabled:opacity-60"
              >
                {photo ? "Foto wijzigen" : "Foto toevoegen"}
              </button>
              {photo && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => setPhoto(profile.id, null))}
                  className="underline-offset-4 hover:text-white hover:underline disabled:opacity-60"
                >
                  Foto verwijderen
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-button px-4 py-3">
          <div className="mr-auto">
            <p className="text-sm text-gray-300">Jouw vriendcode</p>
            <p className="text-xl font-semibold tracking-wider">{code}</p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className={buttonClass("secondary", "small")}
          >
            {copied ? "Gekopieerd" : "Kopieer"}
          </button>
        </div>

        <Tabs
          tabs={[
            {
              value: "friends",
              label:
                requestCount > 0
                  ? `Vrienden (${requestCount} nieuw)`
                  : "Vrienden",
            },
            { value: "groups", label: "Groepen" },
          ]}
          value={tab}
          onChange={(value) => {
            setTab(value);
            setError("");
          }}
        />

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}

        {tab === "friends" ? (
          <FriendsTab
            profile={profile}
            friendships={friendships}
            photos={photos}
            run={run}
            busy={busy}
          />
        ) : (
          <GroupsTab
            profile={profile}
            friends={friendships.filter(({ accepted }) => accepted)}
            groups={groups}
            photos={photos}
            run={run}
            busy={busy}
          />
        )}

        <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row">
          {onAdmin && (
            <button
              type="button"
              onClick={onAdmin}
              className={`flex-1 ${buttonClass("primary")}`}
            >
              <IoShieldCheckmarkOutline
                aria-hidden="true"
                className="text-xl"
              />{" "}
              Adminpaneel
            </button>
          )}
          <button
            type="button"
            onClick={onLogout}
            className={`flex-1 ${buttonClass()}`}
          >
            <IoLogOutOutline aria-hidden="true" className="text-xl" /> Uitloggen
          </button>
        </div>
      </div>
    </Modal>
  );
}
