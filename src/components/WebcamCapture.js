import React, { useEffect, useRef, useState } from "react";
import SmallButton from "./SmallButton";

// Beeld van de webcam met een knop om een foto te maken. Op een telefoon
// gebruiken we de gewone camera-app, want die maakt betere foto's
export default function WebcamCapture({ onCapture, onError, onClose }) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);

  // Onthoud de nieuwste functie, zodat de camera niet steeds opnieuw start
  const handleError = useRef(onError);
  handleError.current = onError;

  useEffect(() => {
    let stopped = false;
    let stream;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 } },
        });
        // Al gesloten terwijl je nog toestemming gaf
        if (stopped) stop();
        else videoRef.current.srcObject = stream;
      } catch (error) {
        if (!stopped) handleError.current(error);
      }
    };
    start();

    return () => {
      stopped = true;
      stop();
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(onCapture, "image/png");
  };

  return (
    <div className="flex flex-col gap-3">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        onLoadedData={() => setReady(true)}
        aria-label="Beeld van je camera"
        className="aspect-video w-full rounded-lg bg-black object-contain"
      />
      <div className="flex gap-2">
        <SmallButton primary disabled={!ready} onClick={capture}>
          {ready ? "Maak foto" : "Camera starten..."}
        </SmallButton>
        <SmallButton onClick={onClose}>Annuleren</SmallButton>
      </div>
    </div>
  );
}
