import React, { useState } from "react";
import { login, register, sendPasswordReset } from "../api/auth";
import { motion, AnimatePresence, MotionConfig } from "motion/react";
import Dice from "./Dice";
import Field from "./Field";
import Logo from "./Logo";
import PasswordField from "./PasswordField";
import PasswordStrength from "./PasswordStrength";
import { isValidPassword } from "../utils/password";

const slide = { type: "spring", duration: 0.9, bounce: 0.15 };

const errorMessages = {
  "auth/invalid-credential": "Email of wachtwoord klopt niet.",
  "auth/invalid-login-credentials": "Email of wachtwoord klopt niet.",
  "auth/user-not-found": "Email of wachtwoord klopt niet.",
  "auth/wrong-password": "Email of wachtwoord klopt niet.",
  "auth/invalid-email": "Dit is geen geldig emailadres.",
  "auth/email-already-in-use": "Er bestaat al een account met dit emailadres.",
  "auth/weak-password": "Kies een sterker wachtwoord.",
  "auth/password-does-not-meet-requirements":
    "Je wachtwoord voldoet nog niet aan alle eisen.",
  "auth/too-many-requests": "Te veel pogingen. Probeer het later opnieuw.",
  "auth/network-request-failed": "Geen verbinding. Controleer je internet.",
};

const getErrorMessage = (error) =>
  errorMessages[error.code] ?? "Er ging iets mis. Probeer het opnieuw.";

export default function Auth({ onRegister }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatedPassword, setRepeatedPassword] = useState(""); // bij registreren
  const [showLogin, setShowLogin] = useState(true);
  const [resetting, setResetting] = useState(false); // wachtwoord vergeten
  const [resetSentTo, setResetSentTo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // App maakt met deze naam het profiel aan zodra het account bestaat
    onRegister(username.trim());
    try {
      await register(email, password);
    } catch (error) {
      onRegister("");
      throw error;
    }
  };

  const handleReset = async () => {
    setResetSentTo("");
    await sendPasswordReset(email);
    setResetSentTo(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Voorkomt standaard pagina-refresh
    setError("");
    if (!showLogin && !isValidPassword(password)) {
      setError("Je wachtwoord voldoet nog niet aan alle eisen.");
      return;
    }
    if (!showLogin && password !== repeatedPassword) {
      setError("De wachtwoorden zijn niet hetzelfde.");
      return;
    }
    setLoading(true);
    try {
      if (resetting) await handleReset();
      else if (showLogin) await login(email, password);
      else await handleRegister();
    } catch (error) {
      console.error("Error submitting auth form: ", error);
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const toggleForm = () => {
    setShowLogin(!showLogin);
    setRepeatedPassword("");
    setResetting(false);
    setResetSentTo("");
    setError("");
  };

  const toggleReset = () => {
    setResetting(!resetting);
    setResetSentTo("");
    setError("");
  };

  const title = resetting
    ? "Wachtwoord vergeten"
    : showLogin
      ? "Inloggen"
      : "Registreren";
  const submitLabel = resetting
    ? resetSentTo
      ? "Stuur opnieuw"
      : "Stuur resetlink"
    : showLogin
      ? "Login"
      : "Registreer";

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen w-full flex-col items-center justify-center gap-8 bg-gradient-to-b from-button to-[#355EA9] px-4 py-8 text-white">
        <h1 className="lg:hidden">
          <Logo className="text-4xl sm:text-5xl" />
        </h1>

        <motion.div
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-[#1E203C] shadow-2xl shadow-black/50 lg:max-w-5xl"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {/* Het formulier staat links bij inloggen en rechts bij registreren */}
          <div className="grid min-h-[600px] lg:grid-cols-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.form
                key={title}
                onSubmit={handleSubmit}
                className={`flex flex-col justify-center gap-5 p-8 sm:p-12 lg:px-16 ${
                  showLogin ? "lg:col-start-1" : "lg:col-start-2"
                }`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <h2 className="mb-2 text-3xl font-semibold">{title}</h2>

                {resetting && (
                  <p className="-mt-4 text-gray-300">
                    Vul je emailadres in. Je krijgt een link waarmee je een
                    nieuw wachtwoord kiest.
                  </p>
                )}

                {!showLogin && (
                  <Field
                    id="username"
                    label="Naam"
                    type="text"
                    placeholder="Naam"
                    autoComplete="name"
                    maxLength={50}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                )}
                <Field
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="naam@mail.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                {!resetting && (
                  <PasswordField
                    id="password"
                    label="Wachtwoord"
                    placeholder="Wachtwoord"
                    autoComplete={
                      showLogin ? "current-password" : "new-password"
                    }
                    aria-describedby={showLogin ? undefined : "password-rules"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                )}
                {!showLogin && (
                  <PasswordStrength id="password-rules" password={password} />
                )}
                {!showLogin && (
                  <PasswordField
                    id="repeat-password"
                    label="Herhaal wachtwoord"
                    placeholder="Herhaal wachtwoord"
                    autoComplete="new-password"
                    value={repeatedPassword}
                    onChange={(e) => setRepeatedPassword(e.target.value)}
                    required
                  />
                )}
                {showLogin && !resetting && (
                  <button
                    type="button"
                    onClick={toggleReset}
                    disabled={loading}
                    className="-my-2 self-end py-1 text-sm text-gray-300 underline underline-offset-4 transition hover:text-white"
                  >
                    Wachtwoord vergeten?
                  </button>
                )}

                {resetSentTo && (
                  <p role="status" className="break-words text-sm">
                    Als er een account is met {resetSentTo}, dan is de mail
                    onderweg. Kijk ook in je spam.
                  </p>
                )}

                {error && (
                  <p role="alert" className="text-sm text-red-300">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 w-full rounded-lg bg-[#355EA9] px-5 py-3 text-lg font-medium transition duration-200 hover:bg-[#4270c4] active:scale-[0.98] disabled:opacity-60"
                >
                  {loading ? "Even geduld..." : submitLabel}
                </button>

                {resetting && (
                  <button
                    type="button"
                    onClick={toggleReset}
                    disabled={loading}
                    className="self-center p-2 text-sm font-semibold underline underline-offset-4"
                  >
                    Terug naar inloggen
                  </button>
                )}

                {/* Op kleine schermen is er geen paneel, dus wisselen kan hier */}
                <p className="text-center text-sm text-gray-300 lg:hidden">
                  {showLogin ? "Nog geen account?" : "Heb je al een account?"}{" "}
                  <button
                    type="button"
                    onClick={toggleForm}
                    disabled={loading}
                    className="p-2 font-semibold text-white underline underline-offset-4"
                  >
                    {showLogin ? "Registreer" : "Login"}
                  </button>
                </p>
              </motion.form>
            </AnimatePresence>
          </div>

          {/* Schuivend paneel: precies de helft breed, dus 100% = de andere kant */}
          <motion.div
            className="absolute inset-y-0 left-0 z-10 w-1/2 overflow-hidden bg-button bg-cover bg-center shadow-2xl shadow-black/60 max-lg:hidden"
            style={{ backgroundImage: "url(/login.jpg)" }}
            initial={false}
            animate={{ x: showLogin ? "100%" : "0%" }}
            transition={slide}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-[#1E203C]/80 via-[#1E203C]/85 to-[#355EA9]/90" />

            <div className="relative flex h-full flex-col items-center justify-between p-12 text-center">
              <h1>
                <Logo className="text-5xl" />
              </h1>

              <Dice rolled={!showLogin} />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={showLogin ? "naar-registreren" : "naar-login"}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="text-3xl font-semibold">
                    {showLogin ? "Nieuw hier?" : "Welkom terug!"}
                  </h2>
                  <p className="mt-2 text-gray-200">
                    {showLogin
                      ? "Nog geen account? Registreer dan hier."
                      : "Heb je al een account? Log dan hier in."}
                  </p>
                  <button
                    type="button"
                    onClick={toggleForm}
                    disabled={loading}
                    className="mt-6 rounded-lg border border-white/60 px-8 py-3 font-medium transition duration-200 hover:bg-white hover:text-[#1E203C]"
                  >
                    {showLogin ? "Registreer" : "Login"}
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
