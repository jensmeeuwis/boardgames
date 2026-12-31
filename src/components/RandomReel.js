import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import BoardgameImage from "./BoardgameImage";
import Modal from "./Modal";
import SmallButton from "./SmallButton";

const LENGTH = 24; // zoveel spellen rollen voorbij
const WINNER = LENGTH - 3; // daarna nog twee, zodat de rol niet leeg eindigt
const STEP = 176; // breedte van een spel met de ruimte ernaast
const DURATION = 2.6; // seconden
const HOLD = 700; // zo lang blijft het gekozen spel nog even staan, in ms

const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

// Laat de spellen voorbijrollen en stopt bij het gekozen spel
export default function RandomReel({ boardgames, winner, onDone, onClose }) {
  const [reel] = useState(() => {
    const games = [];
    for (let i = 0; i < LENGTH; i++) {
      // Niet twee keer hetzelfde spel naast elkaar, als er genoeg spellen zijn
      const neighbours = [games[i - 1], i === WINNER - 1 && winner];
      const others = boardgames.filter((game) => !neighbours.includes(game));
      games.push(
        i === WINNER
          ? winner
          : pickFrom(others.length > 0 ? others : boardgames)
      );
    }
    return games;
  });
  const [stopped, setStopped] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const stop = setTimeout(() => setStopped(true), DURATION * 1000);
    const finish = setTimeout(() => done.current(), DURATION * 1000 + HOLD);
    return () => {
      clearTimeout(stop);
      clearTimeout(finish);
    };
  }, []);

  return (
    <Modal title="Spel kiezen" onClose={onClose}>
      <div className="flex flex-col items-center gap-6 py-8">
        <h2 className="px-14 text-center text-xl font-semibold sm:text-2xl">
          {stopped ? "Dit wordt het!" : "Wat gaan we spelen?"}
        </h2>
        <div
          aria-hidden="true"
          className="relative h-48 w-full overflow-hidden"
        >
          <motion.div
            className="absolute left-1/2 top-4 flex gap-4"
            initial={{ x: -(2 * STEP + 80) }}
            animate={{ x: -(WINNER * STEP + 80) }}
            transition={{ duration: DURATION, ease: [0.12, 0.7, 0.2, 1] }}
          >
            {reel.map((game, i) => (
              <div
                key={i}
                className={`w-40 shrink-0 transition duration-300 ${
                  stopped && i !== WINNER ? "opacity-30" : ""
                }`}
              >
                <BoardgameImage
                  src={game.imageUrl}
                  alt=""
                  className="h-40 w-40 rounded-xl"
                />
              </div>
            ))}
          </motion.div>
          {/* Kader waar het gekozen spel in stopt */}
          <div className="absolute left-1/2 top-2 h-44 w-44 -translate-x-1/2 rounded-2xl border-4 border-[#7da2e8]" />
        </div>
        <SmallButton onClick={onDone}>Sla over</SmallButton>
      </div>
    </Modal>
  );
}
