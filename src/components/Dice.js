import React, { useState } from "react";
import { motion } from "motion/react";

// Welke van de 9 vakjes een stip krijgen, per aantal ogen
const pips = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const randomValue = () => Math.floor(Math.random() * 6) + 1;
const rollDice = () => [randomValue(), randomValue()];

function Die({ value, rotate, delay = 0 }) {
  return (
    <motion.div
      className="grid h-24 w-24 grid-cols-3 grid-rows-3 place-items-center rounded-2xl bg-[#f6f1e4] p-3 shadow-xl shadow-black/40"
      initial={false}
      animate={{ rotate }}
      transition={{ type: "spring", duration: 1.1, bounce: 0.25, delay }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <motion.span
          key={i}
          className="h-4 w-4 rounded-full bg-[#1E203C]"
          initial={false}
          animate={{ scale: pips[value].includes(i) ? 1 : 0 }}
          transition={{ duration: 0.25, delay: delay + 0.2 }}
        />
      ))}
    </motion.div>
  );
}

// Rolt mee met het paneel: naar links bij registreren, terug bij inloggen
export default function Dice({ rolled }) {
  const [values, setValues] = useState(rollDice);
  const [previousRolled, setPreviousRolled] = useState(rolled);

  // Gooi opnieuw zodra het paneel wisselt
  if (rolled !== previousRolled) {
    setPreviousRolled(rolled);
    setValues(rollDice());
  }

  return (
    <div className="flex items-center gap-6" aria-hidden="true">
      <Die value={values[0]} rotate={rolled ? -372 : -12} />
      <div className="mt-10">
        <Die value={values[1]} rotate={rolled ? -345 : 15} delay={0.06} />
      </div>
    </div>
  );
}
