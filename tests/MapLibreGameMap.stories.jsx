import { useRef, useState } from "react";
import { http, passthrough } from "msw";
import GameMap from "../src/game/maplibre/MapLibreGameMap";
import "../src/game/beginner-guide.css";

const level = {
  id:"demo", bounds:[[22,-128],[58,-66]],
  zones:{
    plains:{id:"plains", l:"Great Plains", areaHint:"Open grasslands east of the Rocky Mountains.",
      members:[{id:"a",center:[43,-102],radius:160000},{id:"b",center:[41,-98],radius:160000}]},
    lakes:{id:"lakes",l:"Great Lakes",areaHint:"Freshwater lakes along the US and Canadian border.",
      members:[{id:"c",center:[46,-83],radius:120000}]}
  }
};
const region={bounds:[[35,-112],[50,-90]]};
export default {
  title:"Games/MapLibre GameMap",
  parameters:{msw:{handlers:[http.get("*.geojson*",()=>passthrough()),http.get("https://tile.openstreetmap.org/*",()=>passthrough())]}}
};

export function Habitats() {
  const [placed,setPlaced]=useState({});
  const [hint,setHint]=useState(false);
  const ref=useRef(null);
  return <>
    <GameMap ref={ref} level={level} targetLabel="Habitat targets" initialBasemap="countries"
      hint={hint ? region : null} placed={placed} guideZone={hint ? "plains" : null}
      renderSvg={()=>'<svg viewBox="0 0 40 40"><circle fill="#196" cx="20" cy="20" r="15"/></svg>'}/>
    <button onClick={()=>setHint(!hint)}>Toggle hint</button>
    <button onClick={()=>ref.current.openZoneHint("plains")}>Open clue</button>
    <button onClick={()=>setPlaced({a:{icon:"a"},b:{icon:"b"}})}>Fill shared zone</button>
    <button onClick={()=>setPlaced({})}>Clear</button>
  </>;
}
