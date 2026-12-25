import { HouseView } from "../src/house/index.js";

const house = { width: 26, depth: 18, wall: 3.8, lowWall: 1, partition: 1.3, door: 3 };
const rooms = [
  { id: "python", name: "Ball python", latin: "Python regius", fact: "A frightened ball python curls into a tight ball.", x: -6.5, z: -5.75, w: 13, d: 6.5, floor: "#d9b77c" },
  { id: "frog", name: "Blue poison frog", latin: "Dendrobates tinctorius", fact: "Frogs are amphibians, not reptiles.", x: 6.5, z: -5.75, w: 13, d: 6.5, floor: "#7fa565" },
  { id: "alligator", name: "American alligator", latin: "Alligator mississippiensis", fact: "Nest warmth decides whether babies hatch male or female.", x: 0, z: 5.75, w: 26, d: 6.5, floor: "#cdb988", pool: true }
];
export default { component: HouseView, decorators: [Story => <div style={{ height: 680 }}><Story /></div>] };
export const ReptileHouse = { args: { title: "Reptile House", note: "Made-up rooms and animals.", house, rooms } };
export const TwoFloors = { args: { title: "Reptile House", note: "Made-up rooms and animals.", house, levels: [
  { id: "ground", name: "Ground floor", rooms },
  { id: "upper", name: "Upper floor", rooms: [{ ...rooms[0], id: "nursery", name: "Python nursery", animal: "python", scale: .6 }] }
] } };
