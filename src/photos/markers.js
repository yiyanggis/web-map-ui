import { Marker } from "maplibre-gl";
import { photoUrl } from "./details.js";
import "./photos.css";

/** Puts photos on a map that MapLibreGameMap hands to addOverlay. `onPress` receives a photo, and `label` gives its name.
    Returns a function that takes them away. */
export function addPhotoMarkers(map, photos, { onPress, label }) {
  const markers = photos.map(photo => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "photo-marker";
    element.title = label(photo);
    element.setAttribute("aria-label", label(photo));
    const picture = element.appendChild(document.createElement("img"));
    picture.src = photoUrl(photo);
    picture.alt = "";
    picture.loading = "lazy";
    element.addEventListener("click", event => { event.stopPropagation(); onPress(photo); });
    return new Marker({ element, anchor: "bottom" }).setLngLat([photo.lng, photo.lat]).addTo(map);
  });
  return () => markers.forEach(marker => marker.remove());
}
