import React, { useEffect, useRef, useState } from "react";
import { logout, subscribeToAuth } from "./api/auth";
import { createProfile, getLegacyRole, getProfile } from "./api/users";
import Auth from "./components/Auth";
import Home from "./components/Home";
import NameForm from "./components/NameForm";

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = nog niet bekend
  const [profile, setProfile] = useState(null);
  const [nameRequest, setNameRequest] = useState(null); // { legacyRole } of null
  const [profileError, setProfileError] = useState(false);
  const registeredName = useRef(""); // naam uit het registratieformulier

  const userId = user?.uid;

  useEffect(() => subscribeToAuth(setUser), []);

  // Lees je profiel één keer per login, of maak het aan als het er nog niet is
  useEffect(() => {
    setProfile(null);
    setNameRequest(null);
    setProfileError(false);
    if (!userId) return;

    let cancelled = false;
    const loadProfile = async () => {
      const existing = await getProfile(userId);
      if (existing) return existing;

      const legacyRole = await getLegacyRole(userId);
      const name = (registeredName.current || legacyRole?.username || "")
        .trim()
        .slice(0, 50);
      if (name) return createProfile(userId, name, legacyRole);

      if (!cancelled) setNameRequest({ legacyRole });
      return null;
    };

    loadProfile()
      .then((loaded) => {
        if (!cancelled) setProfile(loaded);
      })
      .catch((error) => {
        console.error("Error getting profile: ", error);
        if (!cancelled) setProfileError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleName = async (name) => {
    const { legacyRole } = nameRequest;
    setNameRequest(null);
    try {
      setProfile(await createProfile(userId, name, legacyRole));
    } catch (error) {
      console.error("Error creating profile: ", error);
      setProfileError(true);
    }
  };

  if (user === null) {
    return (
      <Auth
        onRegister={(name) => {
          registeredName.current = name;
        }}
      />
    );
  }
  if (profileError) {
    return (
      <div className="grid min-h-screen place-content-center gap-4 bg-[#1E203C] p-6 text-center text-white">
        <p role="alert">
          Je profiel kon niet geladen worden. Ververs de pagina om het opnieuw
          te proberen.
        </p>
        <button type="button" onClick={logout} className="underline">
          Uitloggen
        </button>
      </div>
    );
  }
  if (nameRequest) return <NameForm onSubmit={handleName} />;
  if (!profile || profile.id !== userId) {
    return <div className="min-h-screen bg-[#1E203C]" />;
  }
  return <Home key={userId} profile={profile} />;
}
