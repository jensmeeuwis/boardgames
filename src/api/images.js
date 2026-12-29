// Foto's staan als tekst (data-url) in het bordspel zelf, omdat Firebase Storage
// een betaald abonnement vereist. Een foto kost zo geen extra read, maar moet
// klein blijven: de lijst laadt alle foto's mee en een document mag max. 1 MB zijn.
const MAX_BYTES = 50 * 1024;

// Van mooi naar klein: de eerste stap die onder MAX_BYTES blijft wint
const STEPS = [
  { size: 640, quality: 0.8 },
  { size: 640, quality: 0.65 },
  { size: 560, quality: 0.6 },
  { size: 480, quality: 0.55 },
  { size: 400, quality: 0.5 },
  { size: 320, quality: 0.4 },
];

const drawImage = (bitmap, { size, quality }) => {
  const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext("2d");
  context.fillStyle = "#fff"; // JPEG kent geen transparantie
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
};

export const imageToDataUrl = async (file) => {
  const bitmap = await createImageBitmap(file);
  try {
    let dataUrl;
    for (const step of STEPS) {
      dataUrl = drawImage(bitmap, step);
      if (dataUrl.length <= MAX_BYTES) break;
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
};
