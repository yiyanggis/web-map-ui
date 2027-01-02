const MAX_SIDE = 1600, MAX_BYTES = 700 * 1024;   // as text in JSON it must stay below 1 MB

/** Turns any picture this browser can open into a smaller JPEG. Redrawing also removes the GPS position and other hidden details. */
export async function shrinkPhoto(file) {
  const picture = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    for (let side = MAX_SIDE, quality = .85; side >= 400; quality > .6 ? quality -= .12 : side *= .75) {
      const scale = Math.min(1, side / Math.max(picture.width, picture.height));
      canvas.width = Math.max(1, Math.round(picture.width * scale));
      canvas.height = Math.max(1, Math.round(picture.height * scale));
      const pen = canvas.getContext("2d");
      pen.fillStyle = "#fff";                        // JPEG has no transparency
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= MAX_BYTES) return blob;
    }
  } finally {
    picture.close();
  }
  throw new Error("The picture is too large");
}

/** The bytes of a picture as base64 text. */
export const toBase64 = blob => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.split(",")[1]);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});
