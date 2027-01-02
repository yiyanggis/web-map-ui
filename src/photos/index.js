// Import separately from web-map-ui/photos, because it needs maplibre-gl.
export { default as PhotoUpload } from "./PhotoUpload.jsx";
export { default as PhotoDetails } from "./PhotoDetails.jsx";
export { addPhotoMarkers } from "./markers.js";
export { photoUrl, positionText, takenText } from "./details.js";
