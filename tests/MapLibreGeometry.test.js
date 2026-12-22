import { expect, test } from "vitest";
import { boundsFor, hitTest, projectZone } from "../src/game/maplibre/geometry";
const map={getZoom:()=>3,project:([x,y])=>({x,y})};
test("convert coordinates at the SDK boundary without mutating game data",()=>{
  const bounds=[[30,-120],[40,-80]];
  expect(boundsFor(bounds)).toEqual([[-120,30],[-80,40]]);
  expect(bounds[0]).toEqual([30,-120]);
});
test("use circle distance and rectangular extents, ignoring completed zones",()=>{
  const a={id:"a",center:[10,20]}, b={id:"b",center:[10,40]};
  const single=projectZone(map,{id:"one",members:[a]});
  expect(hitTest([single],{},20,10)).toBe("one");
  expect(hitTest([single],{},20+single.rx,10+single.ry)).toBeNull();
  const pair=projectZone(map,{id:"pair",members:[a,b]});
  expect(hitTest([pair],{a:true},30+pair.rx,10+pair.ry)).toBe("pair");
  expect(hitTest([pair],{a:true,b:true},30,10)).toBeNull();
});
