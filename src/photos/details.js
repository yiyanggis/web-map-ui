export const photoUrl = photo => `/api/photos/${photo.id}/image`;

/** When a photo was taken, in words. Local time where it was taken, so without a time zone. */
export const takenText = ({ takenAt }, language) => new Date(takenAt + (takenAt.length === 10 ? "T00:00Z" : "Z"))
  .toLocaleString(language, { dateStyle: "long", ...(takenAt.length > 10 && { timeStyle: "short" }), timeZone: "UTC" });

/** Reads "45.52, -122.68", as copied from an online map. Returns { lat, lng } or null. */
export function readPosition(text) {
  const match = /^\s*(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(text);
  if (!match) return null;
  const [lat, lng] = [Number(match[1]), Number(match[2])];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
export const positionText = ({ lat, lng }) => lat.toFixed(5) + ", " + lng.toFixed(5);
