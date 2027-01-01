import React, { useRef, useState } from "react";
import { IoCameraOutline, IoCloudUploadOutline } from "react-icons/io5";
import { imageToDataUrl } from "../api/images";
import BoardgameImage from "./BoardgameImage";
import WebcamCapture from "./WebcamCapture";

const buttonClass =
  "flex items-center justify-center gap-2 rounded-lg border border-border bg-button px-3 py-2.5 text-sm transition hover:bg-border disabled:opacity-60";

const isTouchDevice = () =>
  Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);

// Kies een foto met je camera of van je apparaat
export default function ImagePicker({
  src,
  onChange, // krijgt de foto als data-url
  onError,
  loading,
  setLoading,
}) {
  const uploadRef = useRef(null);
  const cameraRef = useRef(null);
  const [showWebcam, setShowWebcam] = useState(false);

  const pick = async (file) => {
    if (!file) return;
    onError("");
    setLoading(true);
    try {
      onChange(await imageToDataUrl(file));
    } catch (error) {
      console.error("Error reading image: ", error);
      onError("Deze foto kan niet gelezen worden. Kies een JPG of PNG.");
    } finally {
      setLoading(false);
    }
  };

  const handleFile = (e) => {
    const [file] = e.target.files;
    pick(file);
    e.target.value = ""; // zo kun je dezelfde foto nog een keer kiezen
  };

  const openCamera = () => {
    onError("");
    if (isTouchDevice() || !navigator.mediaDevices?.getUserMedia) {
      cameraRef.current.click();
    } else setShowWebcam(true);
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">Foto</legend>
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        aria-label="Foto uploaden"
        onChange={handleFile}
        className="hidden"
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        aria-label="Foto maken"
        onChange={handleFile}
        className="hidden"
      />

      {showWebcam ? (
        <WebcamCapture
          onCapture={(photo) => {
            setShowWebcam(false);
            pick(photo);
          }}
          onError={(error) => {
            console.error("Error opening camera: ", error);
            setShowWebcam(false);
            onError(
              "De camera kan niet geopend worden. Controleer of je toestemming hebt gegeven."
            );
          }}
          onClose={() => setShowWebcam(false)}
        />
      ) : (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <BoardgameImage
            src={src}
            alt="Voorbeeld van de foto"
            className="h-32 w-32 shrink-0 self-center rounded-lg"
          />
          <div className="grid min-w-0 flex-1 gap-2">
            <button
              type="button"
              onClick={openCamera}
              disabled={loading}
              className={buttonClass}
            >
              <IoCameraOutline aria-hidden="true" className="text-lg" />
              Maak een foto
            </button>
            <button
              type="button"
              onClick={() => uploadRef.current.click()}
              disabled={loading}
              className={buttonClass}
            >
              <IoCloudUploadOutline aria-hidden="true" className="text-lg" />
              Uploaden
            </button>
          </div>
        </div>
      )}
    </fieldset>
  );
}
