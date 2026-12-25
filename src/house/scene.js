import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { makeHouse, storey } from "./model.js";

const ease = t => t*t*(3-2*t);

// Draws the house in `host`. React owns the buttons, and `tags` holds the name tag of each room.
export function createHouseScene(host, { house, levels, animals, sign, tags, onOpen, onRoom }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.prepend(canvas);

  const top = levels.length-1, height = levels.length*storey(house);
  const base = level => level*storey(house);
  const rooms = levels.flatMap((level, index) => level.rooms.map(room => ({ ...room, level: index })));
  const reach = Math.max(house.width, house.depth, height*1.6);
  const scene = new T.Scene();
  scene.background = new T.Color("#cfe8ea");
  scene.add(new T.HemisphereLight("#ffffff", "#9aa27c", 1.9));
  const sun = new T.DirectionalLight("#fff0d2", 2.4);
  sun.position.set(14, 26, 16).multiplyScalar(reach/26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -.0006;
  const spread = reach*.85;
  Object.assign(sun.shadow.camera, { left: -spread, right: spread, top: spread, bottom: -spread, far: reach*3 });
  scene.add(sun);
  const lawn = new T.Mesh(new T.CircleGeometry(reach*2.3, 64), new T.MeshStandardMaterial({ color: "#a9cb7c", roughness: 1 }));
  lawn.rotation.x = -Math.PI/2;
  lawn.position.y = -.4;
  lawn.receiveShadow = true;
  scene.add(lawn);
  for (const side of [-1, 1]) {
    const path = new T.Mesh(new T.BoxGeometry(22, .1, house.door+.4), new T.MeshStandardMaterial({ color: "#ecd9ac", roughness: 1 }));
    path.position.set(side*(house.width/2+11), -.36, 0);
    path.receiveShadow = true;
    scene.add(path);
  }
  const model = makeHouse({ house, levels, animals, sign });
  scene.add(model.root);

  const camera = new T.PerspectiveCamera(40, 1, .5, reach*8);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.maxPolarAngle = 1.45;
  controls.minDistance = 7;
  controls.maxDistance = reach*3.5;

  let state = { open: false, low: true, level: top, room: null };
  let flight, press, sized = false, visible = true, time = 0;
  const now = { open: 0, away: levels.map(() => 0), low: levels.map(() => 0) };
  // How far the roof, or the level above, is off this level.
  const cover = level => level === top ? now.open : now.away[level+1];

  // Keep the wanted width in view on narrow screens too.
  function fly(target, direction, size) {
    const tall = Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const distance = size/2/(tall*Math.min(1, camera.aspect*.85));
    const to = new T.Vector3(...target);
    const eye = new T.Vector3(...direction).normalize().multiplyScalar(distance).add(to);
    flight = { from: camera.position.clone(), aim: controls.target.clone(), eye, to, t: still ? 1 : 0 };
  }
  function frame() {
    const room = rooms.find(r => r.id === state.room);
    if (room) fly([room.x, base(room.level)+.4, room.z+1], [.1, 1.2, .8], Math.max(room.w, 9)*1.12);
    else if (state.open) fly([0, base(state.level), 0], [.22, 1.1, .85], reach*1.15);
    else fly([0, height/2, 0], [1, .55, .85], reach*1.27);
  }

  // A tap picks a room or opens the house. A drag only turns the view.
  const ray = new T.Raycaster(), pointer = new T.Vector2();
  canvas.addEventListener("pointerdown", e => { press = [e.clientX, e.clientY]; flight = null; });
  canvas.addEventListener("pointerup", e => {
    if (!press || Math.hypot(e.clientX-press[0], e.clientY-press[1]) > 6) return;
    const box = canvas.getBoundingClientRect();
    pointer.set((e.clientX-box.left)/box.width*2-1, 1-(e.clientY-box.top)/box.height*2);
    ray.setFromCamera(pointer, camera);
    if (!state.open) {
      if (ray.intersectObject(model.root, true).length) onOpen();
      return;
    }
    // Rays also meet hidden levels, so look only at the one on show.
    const hits = ray.intersectObject(model.floors[state.level].group, true);
    const id = hits.find(h => h.object.userData.room)?.object.userData.room;
    if (id) onRoom(id);
  });

  const resizing = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    frame();
    if (!sized) { sized = true; flight.t = 1; }
  });
  resizing.observe(host);
  // Rest while the house is scrolled out of view.
  const watching = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  watching.observe(host);

  const clock = new T.Clock(), spot = new T.Vector3();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .1);
    if (!visible || !sized) return;
    if (!still) time += dt;
    const step = still ? 1 : dt/1.1;
    const toward = (value, goal) => value+Math.sign(goal-value)*Math.min(step, Math.abs(goal-value));
    now.open = toward(now.open, state.open ? 1 : 0);
    levels.forEach((_, i) => { now.away[i] = toward(now.away[i], state.open && i > state.level ? 1 : 0); });
    // Walls come down once whatever is above has begun to clear them.
    levels.forEach((_, i) => { now.low[i] = toward(now.low[i], state.open && state.low && i === state.level && cover(i) > .4 ? 1 : 0); });
    model.pose({ open: ease(now.open), away: now.away.map(ease), low: now.low.map(ease) });
    model.move(time);
    if (flight) {
      flight.t = Math.min(1, flight.t+dt/1.2);
      camera.position.lerpVectors(flight.from, flight.eye, ease(flight.t));
      controls.target.lerpVectors(flight.aim, flight.to, ease(flight.t));
      if (flight.t === 1) flight = null;
    }
    controls.update();
    renderer.render(scene, camera);
    for (const room of rooms) {
      const tag = tags[room.id];
      if (!tag) continue;
      spot.set(room.x, base(room.level)+1.5, room.z-room.d*.415).project(camera);
      const shown = room.level === state.level && cover(room.level) >= .9 && now.away[room.level] < .02 && room.id !== state.room && Math.abs(spot.x) < .97 && Math.abs(spot.y) < .97;
      tag.style.display = shown ? "" : "none";
      tag.style.transform = `translate(${(spot.x+1)*host.clientWidth/2}px,${(1-spot.y)*host.clientHeight/2}px) translate(-50%,-50%)`;
    }
  });

  return {
    update(next) {
      const moved = next.open !== state.open || next.level !== state.level || next.room !== state.room;
      state = next;
      if (moved && sized) frame();
    },
    dispose() {
      renderer.setAnimationLoop(null);
      resizing.disconnect();
      watching.disconnect();
      controls.dispose();
      scene.traverse(o => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
