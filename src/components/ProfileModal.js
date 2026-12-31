import React, { useState } from "react";
import { IoLogOutOutline, IoShieldCheckmarkOutline } from "react-icons/io5";
import Modal from "./Modal";
import FriendsTab from "./FriendsTab";
import GroupsTab from "./GroupsTab";
import { getRoleName } from "../utils/roles";

export default function ProfileModal({
  profile,
  friendships,
  groups,
  onAdmin, // alleen voor een admin: opent het adminpaneel
  onLogout,
  onClose,
}) {
  const [tab, setTab] = useState("friends");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch (error) {
      console.warn("Could not copy code: ", error);
    }
  };

  const tabButton = (value, label) => (
    <button
      type="button"
      aria-pressed={tab === value}
      onClick={() => {
        setTab(value);
        setError("");
      }}
      className={`flex-1 rounded-md px-4 py-2.5 font-medium transition ${
        tab === value ? "bg-[#355EA9]" : "text-gray-300 hover:text-white"
      }`}
    >
      {label}
    </button>
  );

  return (
    <Modal title="Profiel" onClose={onClose} closeOnBackdrop>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-center gap-4 pr-12">
          <span
            aria-hidden="true"
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#f6f1e4] text-3xl font-bold text-[#1E203C]"
          >
            {profile.username[0].toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-semibold">
              {profile.username}
            </h2>
            <p className="text-gray-300">{getRoleName(profile.role)}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-button px-4 py-3">
          <div className="mr-auto">
            <p className="text-sm text-gray-300">Jouw vriendcode</p>
            <p className="text-xl font-semibold tracking-wider">{code}</p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="rounded-lg border border-border px-4 py-2 transition hover:bg-border"
          >
            {copied ? "Gekopieerd" : "Kopieer"}
          </button>
        </div>

        <div className="flex gap-1 rounded-lg bg-button p-1">
          {tabButton(
            "friends",
            requestCount > 0 ? `Vrienden (${requestCount} nieuw)` : "Vrienden"
          )}
          {tabButton("groups", "Groepen")}
        </div>

        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}

        {tab === "friends" ? (
          <FriendsTab
            profile={profile}
            friendships={friendships}
            run={run}
            busy={busy}
          />
        ) : (
          <GroupsTab
            profile={profile}
            friends={friendships.filter(({ accepted }) => accepted)}
            groups={groups}
            run={run}
            busy={busy}
          />
        )}

        {onAdmin && (
          <button
            type="button"
            onClick={onAdmin}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#355EA9] px-4 py-3 font-medium transition hover:bg-[#4270c4]"
          >
            <IoShieldCheckmarkOutline aria-hidden="true" className="text-xl" />{" "}
            Adminpaneel
          </button>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center justify-center gap-2 rounded-lg border border-border bg-button px-4 py-3 transition hover:bg-border"
        >
          <IoLogOutOutline aria-hidden="true" className="text-xl" /> Uitloggen
        </button>
      </div>
    </Modal>
  );
}
