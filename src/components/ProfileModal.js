import React, { useState } from "react";
import { IoLogOutOutline, IoShieldCheckmarkOutline } from "react-icons/io5";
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

  return (
    <Modal title="Profiel" onClose={onClose} closeOnBackdrop>
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-center gap-4 pr-12">
          <Avatar name={profile.username} size="large" />
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-semibold">
              {profile.username}
            </h2>
            <p className="text-gray-300">{getRoleName(profile.role)}</p>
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
