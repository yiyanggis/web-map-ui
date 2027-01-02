import { useCallback, useEffect, useRef, useState } from "react";
import { Marker } from "maplibre-gl";
import { MapLibreGameMap, mapLibrePreferences } from "../game/maplibre/MapLibreGameMap.jsx";

const world = { id: "photo-place", zones: {}, bounds: [[-50, -170], [70, 170]] };
const preferences = { ...mapLibrePreferences, map: { min_zoom: -1, max_zoom: 17 } };

/** A map to press for choosing a place. `place` is { lat, lng } or null. */
export default function PlacePicker({ place, onPick }) {
  const pick = useRef(onPick);
  pick.current = onPick;
  const [map, setMap] = useState(null);
  const attach = useCallback(map => {
    const press = ({ lngLat }) => {
      const { lat, lng } = lngLat.wrap();
      pick.current({ lat, lng });
    };
    map.on("click", press);
    map.getCanvas().style.cursor = "crosshair";
    setMap(map);
    return () => { map.off("click", press); setMap(null); };
  }, []);
  useEffect(() => {
    if (!map || !place) return;
    const marker = new Marker({ color: "#d1491f" }).setLngLat([place.lng, place.lat]).addTo(map);
    // A typed position can be out of sight.
    if (!map.getBounds().contains([place.lng, place.lat])) map.easeTo({ center: [place.lng, place.lat], zoom: Math.max(map.getZoom(), 8), duration: 0 });
    return () => marker.remove();
  }, [map, place]);
  return <div className="place-picker">
    <MapLibreGameMap level={world} preferences={preferences} renderWorldCopies collapsed disableHints targetLabel="Places" addOverlay={attach} />
  </div>;
}
