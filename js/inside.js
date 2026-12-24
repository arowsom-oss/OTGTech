// inside.js
// The "Look inside" section on the Specs page: a real 3D model that opens and comes apart as you scroll.
//
// How it works:
//   1. The section is much taller than the screen and its contents are "sticky" (see style.css),
//      so they stay put while you scroll through that height.
//   2. How far you have scrolled (0 to 1) is cut into 7 equal steps, one for each step in the list.
//   3. Each part of the model has a home position, a step, and a height. When its step comes, it rises.
//      The Back and Next buttons do the same thing: they jump the scroll to the next step.
//   4. Tap a part, or pick it from the list, and it lights up and tells you what it is.
//      The words are in js/part-info.js.
//   5. three.js (js/vendor/three.min.js) draws the parts with the graphics card (WebGL).
//
// The model is only downloaded when someone scrolls near it. If JavaScript is off, WebGL is missing,
// or the visitor asks for less motion, the section stays a normal one with a still picture.

const STEP_COUNT = 7;       // Closed, Open, Leather, Chargers, Power, Battery, Everything

// Every part that moves: [step it rises in, how high it rises in millimeters].
// Parts not listed here stay where they are.
const LIFTS = {
  // Leather and felt come off first
  left_stitching: [2, 306], left_top: [2, 300], door_leather: [2, 290], door_screw: [2, 280],
  battery_door: [2, 262], top_plate: [2, 250],
  middle_felt_stitching: [2, 100], middle_border: [2, 95], middle_felt: [2, 85], middle_core_skin: [2, 60], middle_core: [2, 35],
  right_felt_stitching: [2, 100], right_border: [2, 95], right_felt: [2, 85], right_core_skin: [2, 60], right_core: [2, 35],
  shut_magnet: [2, 35],

  // The phone stand and its charger go with the leather, so they never poke through it
  stand_face: [2, 385], stand_coil: [2, 362], stand_magnets: [2, 362], stand_ferrite: [2, 342],
  stand_back: [2, 318], stand_prop: [2, 318], prop_pin: [2, 318],
  stand_lead_top: [2, 318], stand_grommet: [2, 318],

  // Watch and earbuds chargers
  watch_cap: [3, 220], magnet_plate: [3, 208], watch_magnet: [3, 196], watch_coil: [3, 178], watch_ferrite: [3, 160], watch_body: [3, 130],
  earbuds_cap: [3, 212], earbuds_coil: [3, 178], earbuds_ferrite: [3, 160], earbuds_body: [3, 130],

  // Circuit boards, ports and the wires between them
  port_housing: [4, 190], usb_c: [4, 160], usb_a: [4, 160], power_inlet: [4, 145], port_board: [4, 140],
  power_board: [4, 150], coil_board: [4, 150], shut_sensor: [4, 150], board_screw: [4, 172],
  port_seal: [4, 125], port_grommet: [4, 150], port_lead: [4, 150], board_lead: [4, 150], battery_socket: [4, 150],
  watch_lead: [4, 150], earbuds_lead: [4, 150], stand_lead: [4, 150], wall_grommet: [4, 150],

  // Battery pack and its cable
  pack_lid: [5, 215], temp_sensor: [5, 190], battery_lead: [5, 170], battery_plug: [5, 170], lead_grommet: [5, 170], pack_board: [5, 170], cell: [5, 165], foam: [5, 142], pack_tray: [5, 122],

  // The frame
  stand_pin: [6, 150], stand_latch: [6, 135], stand_rails: [6, 118],
  chassis: [6, 75], thermal_pads: [6, 50], standoff: [6, 42], base_plate: [6, 30], base_screw: [6, 14]
};

// Parts from the later steps that you can already see through the holes in the leather.
// The rest are not drawn until the leather lifts, which saves a phone a lot of work.
const SEEN_FROM_OUTSIDE = /_cap$|^port_|^usb|^power_inlet|^stand_|^chassis|^base_plate/;

// While the insides are showing (steps 3 to 5), the lifted-off top goes this much higher, out of the way
const TOP_OUT_OF_THE_WAY = 420;

// Where the camera sits in each step: what it looks at (x, y, z), how far away, and its angles in degrees
const VIEWS = [
  { look: [-311, 0, 15], distance: 1250, turn: -28, tilt: 38 },
  { look: [-4, 0, 20], distance: 1950, turn: -18, tilt: 40 },
  { look: [-60, 0, 130], distance: 2150, turn: -24, tilt: 26 },
  { look: [-300, 20, 110], distance: 1050, turn: -24, tilt: 34 },
  { look: [-305, -40, 90], distance: 1000, turn: -16, tilt: 40 },
  { look: [-305, -90, 105], distance: 1000, turn: -22, tilt: 33 },
  { look: [-50, 0, 175], distance: 2050, turn: -30, tilt: 21 }
];

// The name tags that show in each step: [part, words]
const TAGS = [
  [],
  [["stand_face", "Phone stand"], ["watch_cap", "Watch pad"], ["earbuds_cap", "Earbuds pad"], ["port_housing", "USB ports"], ["middle_felt", "Felt"]],
  [["left_top", "Leather top"], ["top_plate", "Stiff top plate"], ["middle_core", "Honeycomb core"], ["right_felt", "Wool felt"]],
  [["watch_cap", "Soft cap"], ["watch_coil", "Watch coil"], ["earbuds_coil", "Earbuds coil"], ["earbuds_ferrite", "Ferrite sheet"]],
  [["power_board", "Power board"], ["coil_board", "Charging board"], ["port_housing", "Port housing"], ["power_inlet", "USB-C power in"], ["shut_sensor", "Shut-off sensor"]],
  [["pack_lid", "Steel lid"], ["cell_2", "Battery cells"], ["pack_board", "Protection board"], ["pack_tray", "Aluminum case"], ["battery_lead", "Battery cable"]],
  [["stand_face", "Phone stand"], ["left_top", "Leather top"], ["cell_2", "Battery"], ["middle_core", "Honeycomb core"], ["right_felt", "Wool felt"]]
];

const insideSection = document.getElementById("inside");
const insideStage = document.getElementById("inside-picture");
const insideStill = document.getElementById("inside-still");
const insideSteps = document.querySelectorAll("#inside-steps li");

// ---------- The scroll math ----------

// How far through the section we have scrolled: 0 at the top, 1 at the end
function insideProgress() {
  const box = insideSection.getBoundingClientRect();
  return clamp01(-box.top / (box.height - window.innerHeight));
}

function clamp01(number) {
  return Math.min(1, Math.max(0, number));
}

// How far one step's parts should be spread: 0 = together, 1 = fully apart.
//   progress  how far you have scrolled through the section, 0 to 1
//   start     the progress where this step begins
//   end       the progress where this step ends
//
// TODO (Alex): right now this snaps. A step is either 0 or 1, and the model glides over by itself.
// Make it follow the scroll bar instead: 0 at start, 1 at end, and halfway between them, 0.5.
// Look up "inverse lerp". Don't forget what happens before start and after end.
function stepSpread(progress, start, end) {
  if (progress >= start) {
    return 1;
  }
  return 0;
}

// The spread of every step. Step 0 (closed) is where we begin, so it is always 1.
function wantedSpreads() {
  const progress = insideProgress();
  const spreads = [1];
  for (let step = 1; step < STEP_COUNT; step++) {
    // Each step finishes moving 60% of the way through its share of the scroll, then holds still to read
    const start = (step - 0.1) / STEP_COUNT;
    spreads.push(stepSpread(progress, start, start + 0.6 / STEP_COUNT));
  }
  return spreads;
}

// ---------- The Back and Next buttons ----------

const backButton = document.getElementById("inside-back");
const nextButton = document.getElementById("inside-next");

// Which step the scroll is on right now, 0 to 6
function currentStep() {
  let step = 0;
  wantedSpreads().forEach(function (spread, i) {
    if (spread > 0.35) { step = i; }
  });
  return step;
}

// Jump the page to a step. The model glides there by itself.
function goToStep(step) {
  const box = insideSection.getBoundingClientRect();
  const top = box.top + window.scrollY;
  const progress = step === 0 ? 0 : (step + 0.55) / STEP_COUNT;        // just after the step has finished moving
  window.scrollTo({ top: top + progress * (box.height - window.innerHeight), behavior: "instant" });
  showStep(step);
}

// After the last step, Next starts again
function goNext() {
  goToStep((currentStep() + 1) % STEP_COUNT);
}

// Light up one step in the list, and say on the button what comes next
function showStep(step) {
  insideSteps.forEach(function (item, i) { item.classList.toggle("is-active", i === step); });
  backButton.disabled = step === 0;
  const next = insideSteps[step + 1];
  nextButton.textContent = next ? "Next: " + next.querySelector("h3").textContent : "Start again";
}

backButton.addEventListener("click", function () { goToStep(Math.max(0, currentStep() - 1)); });
nextButton.addEventListener("click", goNext);

// ---------- Building the scene ----------

function startInside() {
  const canvas = document.createElement("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (error) {
    showStill();                                   // no WebGL
    return;
  }
  const isTouch = window.matchMedia("(pointer: coarse)").matches;    // a phone or tablet: draw a little less detail so it stays smooth
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isTouch ? 1.5 : 2));
  canvas.addEventListener("webglcontextlost", showStill);            // the device ran out of graphics memory
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(26, 1, 50, 9000);
  camera.up.set(0, 0, 1);                          // the CAD model has Z pointing up

  const sun = new THREE.DirectionalLight("#ffffff", 2.2);
  sun.position.set(-1000, 700, 1700);
  sun.target.position.set(-30, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isTouch ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 1.2;
  Object.assign(sun.shadow.camera, { left: -800, right: 800, top: 900, bottom: -650, near: 200, far: 3600 });
  scene.add(sun, sun.target);

  const frontLight = new THREE.DirectionalLight("#ffffff", 0.9);     // no shadow: it only lifts the dark front sides
  frontLight.position.set(-200, -1500, 500);
  scene.add(frontLight);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({ color: "#01173b", opacity: 0.26 }));
  floor.position.z = -0.5;
  floor.receiveShadow = true;
  scene.add(floor);

  // The model arrives as text. Turn it back into bytes, then let three.js read it.
  const bytes = Uint8Array.from(atob(MODEL_GLB), function (letter) { return letter.charCodeAt(0); });
  const loader = new THREE.GLTFLoader();
  loader.setMeshoptDecoder(THREE.MeshoptDecoder);
  loader.parse(bytes.buffer, "", function (gltf) {
    const model = buildModel(gltf.scene);
    scene.add(model.left);
    insideStage.prepend(canvas);
    insideStatus.remove();
    runInside(renderer, scene, camera, model, canvas);
  }, showStill);
}

// A joint: things added to it turn around the given point
function makeJoint(parent, x, y, z) {
  const joint = new THREE.Group();
  joint.position.set(x, y, z);
  const inner = new THREE.Group();
  inner.position.set(-x, -y, -z);
  joint.add(inner);
  parent.add(joint);
  return { joint: joint, inner: inner };
}

function buildModel(source) {
  const left = new THREE.Group();
  const hinge = makeJoint(left, -159.86, 0, 13.9);
  const middle = makeJoint(hinge.inner, -151, 0, 7.9);
  const right = makeJoint(middle.inner, 151.6, 0, 8.7);
  const stand = makeJoint(left, -310.86, 78, 8);
  const prop = makeJoint(left, -310.86, 106.831, 62.965);
  const strap = new THREE.Group();
  left.add(strap);

  const materials = makeMaterials();
  const parts = {};
  source.updateMatrixWorld(true);

  source.children.slice().forEach(function (node) {
    const id = node.name;
    const part = new THREE.Group();
    part.add(node);

    let home = left;
    if (/^(middle|back)_|^hinge_flap_1/.test(id)) { home = middle.inner; }
    if (/^(right_|shut_magnet)/.test(id)) { home = right.inner; }
    if (/^hinge_web/.test(id)) { home = hinge.inner; }
    if (/^stand_(back|ferrite|magnets|coil|face|grommet|lead_top)|^prop_pin/.test(id)) { home = stand.inner; }
    if (/^stand_prop/.test(id)) { home = prop.inner; }
    if (/^(band|band_front|band_back|band_stitching|badge|strap_hook|clasp_magnet_1)$/.test(id)) { home = strap; }
    home.add(part);
    const bends = home === strap;

    node.traverse(function (mesh) {
      if (mesh.isMesh) { dressMesh(mesh, id, materials); }
    });
    if (id === "badge") { part.add(makeLogo()); }

    const lift = LIFTS[id] || LIFTS[id.replace(/_\d$/, "")] || [0, 0];     // "cell_2" uses the "cell" line
    parts[id] = { group: part, size: partSize(node), bends: bends, step: lift[0], height: lift[1], isTop: lift[0] === 2 && lift[1] > 200, isHidden: lift[0] > 2 && !SEEN_FROM_OUTSIDE.test(id) };
  });

  const strapMeshes = [];
  strap.traverse(function (mesh) {
    if (mesh.isMesh) { strapMeshes.push(makeBendable(mesh)); }
  });

  return { left: left, hinge: hinge, middle: middle, right: right, stand: stand, prop: prop, strapMeshes: strapMeshes, parts: parts };
}

// How big a part is, corner to corner, in millimeters
function partSize(node) {
  let size = 0;
  node.traverse(function (mesh) {
    if (!mesh.isMesh) { return; }
    mesh.geometry.computeBoundingSphere();
    size = Math.max(size, 2 * mesh.geometry.boundingSphere.radius * mesh.matrixWorld.getMaxScaleOnAxis());
  });
  return size;
}

// ---------- The words for each part ----------

const partPicker = document.getElementById("inside-parts");
const partCard = document.getElementById("inside-part");

// The line of part-info.js for a word like "cell", or undefined
function findInfo(word) {
  for (const group of Object.values(PART_INFO)) {
    if (Object.hasOwn(group, word)) { return group[word]; }
  }
  return undefined;
}

// Turn a part's name in the model into its word: "cell_2" is "cell", "right_felt" is "felt"
function infoWord(id) {
  const noNumber = id.replace(/_\d$/, "");
  return findInfo(noNumber) ? noNumber : noNumber.replace(/^(middle|right)_/, "");
}

function fillPicker() {
  Object.entries(PART_INFO).forEach(function (entry) {
    const group = document.createElement("optgroup");
    group.label = entry[0];
    Object.entries(entry[1]).forEach(function (line) {
      group.appendChild(new Option(line[1][0], line[0]));
    });
    partPicker.appendChild(group);
  });
}

// ---------- Materials ----------

// A square picture of random bumps, so leather looks like leather and felt like felt
function makeBumps(size, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const pen = canvas.getContext("2d");
  const image = pen.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const shade = paint(i % size, Math.floor(i / size));
    image.data.set([shade, shade, shade, 255], i * 4);
  }
  pen.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function makeMaterials() {
  // Leather grain: scatter one dot in each square of a grid. Each pixel is as bright as it is far
  // from its nearest dot, which draws little pebbles with creases between them (Worley noise).
  const cells = 32;
  const dots = [];
  for (let i = 0; i < cells * cells; i++) { dots.push([Math.random(), Math.random()]); }
  const grain = makeBumps(256, function (x, y) {
    const gx = x / 256 * cells;
    const gy = y / 256 * cells;
    let nearest = 9;
    let second = 9;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = Math.floor(gx) + dx;
        const cy = Math.floor(gy) + dy;
        const dot = dots[(cx + cells) % cells + (cy + cells) % cells * cells];
        const distance = Math.hypot(cx + dot[0] - gx, cy + dot[1] - gy);
        if (distance < nearest) { second = nearest; nearest = distance; }
        else if (distance < second) { second = distance; }
      }
    }
    return Math.min(1, (second - nearest) * 2.2) * 200 + Math.random() * 30;
  });
  const fuzz = makeBumps(256, function () { return Math.random() * 255; });

  return {
    leather: { roughness: 0.7, metalness: 0, bumpMap: grain, bumpScale: 1.1 },
    felt: { roughness: 1, metalness: 0, bumpMap: fuzz, bumpScale: 1.6 },
    metal: { roughness: 0.34, metalness: 0.85 },
    copper: { roughness: 0.28, metalness: 0.9 },
    plastic: { roughness: 0.55, metalness: 0 }
  };
}

function dressMesh(mesh, id, materials) {
  let kind = "plastic";
  if (/leather|shell|border|^left_top|stand_face|^band$|^band_(front|back|tab)|hinge/.test(id)) { kind = "leather"; }
  if (/_felt$/.test(id)) { kind = "felt"; }
  if (/plate|door$|screw|pin|lid|tray|latch|magnet|stand_back|stand_prop|usb|inlet|rivet|anchor|strike|hook|standoff/.test(id) && !/^(top|magnet)_plate/.test(id)) { kind = "metal"; }
  if (/coil$/.test(id)) { kind = "copper"; }

  const material = new THREE.MeshStandardMaterial({ color: mesh.material.color });
  Object.assign(material, materials[kind]);
  if (kind === "leather") { material.color.multiplyScalar(0.58); }      // the lights brighten it back up
  mesh.material = material;
  mesh.castShadow = !/stitching/.test(id);
  mesh.receiveShadow = true;

  if (kind === "leather" || kind === "felt") {
    // Lay the bump picture over the part from above, one copy every 45 mm (leather) or 20 mm (felt)
    const spot = new THREE.Vector3();
    const positions = mesh.geometry.attributes.position;
    const map = new Float32Array(positions.count * 2);
    const size = kind === "leather" ? 45 : 20;
    for (let i = 0; i < positions.count; i++) {
      spot.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
      map[i * 2] = spot.x / size;
      map[i * 2 + 1] = (spot.y + spot.z) / size;
    }
    mesh.geometry.setAttribute("uv", new THREE.BufferAttribute(map, 2));
  }
}

// The real logo, on top of the badge
function makeLogo() {
  const texture = new THREE.TextureLoader().load(MODEL_LOGO, function () { needsDraw = true; });
  texture.colorSpace = THREE.SRGBColorSpace;
  const logo = new THREE.Mesh(new THREE.CircleGeometry(19.8, 64), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.3, metalness: 0.2 }));
  logo.position.set(-310.86, 0, 37.4);
  return logo;
}

// ---------- Moving it ----------

let needsDraw = true;

// The phone stand's prop: [stand angle, prop's pivot y, pivot z, prop angle], measured from the CAD model
const PROP_TABLE = [
  [0, 140, 5.1, 0], [10, 139.562, 15.91, -10.208], [20, 137.253, 26.48, -20.518], [30, 133.144, 36.489, -30.968],
  [40, 127.359, 45.631, -41.64], [50, 120.074, 53.631, -52.711], [60, 111.511, 60.244, -64.688], [65, 106.831, 62.965, -71.553]
];

function mix(from, to, amount) {
  return from + (to - from) * amount;
}

// ---------- The strap ----------

// The strap is fixed to the back edge of the left panel. Seen from the side it is a line that goes
// up the back, forward across the top, and down the front. These are the sizes of that line, in mm.
const STRAP = { backY: 229.3, frontY: -233.1, fixedZ: 10.5, topZ: 34, length: 518 };
const STRAP_CORNER = STRAP.topZ - STRAP.fixedZ;                        // how far along the line the back corner is
const STRAP_FRONT_CORNER = STRAP_CORNER + STRAP.backY - STRAP.frontY;

// Which way the line points, in degrees, "along" mm from the fixed end. 0 = backward, 90 = up, 180 = forward, 270 = down
function strapClosedAngle(along) {
  if (along < STRAP_CORNER) { return 90; }
  return along < STRAP_FRONT_CORNER ? 180 : 270;
}

// The same, once it is laid back on the desk behind the mat: over the edge, down to the desk, then flat
function strapOpenAngle(along) {
  if (along < 14) { return mix(90, -40, along / 14); }
  return -40 * (1 - clamp01((along - 30.4) / 10));
}

// Work out where the whole strap is. peel: 0 = closed, 1 = laid back. The bend starts at the front end and rolls to the back.
function strapLine(peel) {
  const bendLength = 230;
  const line = [];
  let y = STRAP.backY;
  let z = STRAP.fixedZ;
  let closedY = y;
  let closedZ = z;
  for (let along = 0; along <= STRAP.length; along++) {
    const bendFront = STRAP.length - peel * (STRAP.length + bendLength);       // everything past here has started to bend
    const amount = THREE.MathUtils.smoothstep(along, bendFront, bendFront + bendLength);
    const closed = strapClosedAngle(along);
    const angle = mix(closed, strapOpenAngle(along), amount);
    line.push({ y: y, z: z, closedY: closedY, closedZ: closedZ, turn: THREE.MathUtils.degToRad(angle - closed) });
    y += Math.cos(THREE.MathUtils.degToRad(angle));                            // walk 1 mm the way it points
    z += Math.sin(THREE.MathUtils.degToRad(angle));
    closedY += Math.cos(THREE.MathUtils.degToRad(closed));
    closedZ += Math.sin(THREE.MathUtils.degToRad(closed));
  }
  return line;
}

// How far along the strap a spot is, from its place when closed. -1 or less = below the fixed end, so it never moves
function alongStrap(y, z) {
  const inFromEdge = y > 0 ? STRAP.backY - y : y - STRAP.frontY;
  if (inFromEdge > STRAP.topZ - z) { return STRAP_CORNER + STRAP.backY - y; }
  return y > 0 ? z - STRAP.fixedZ : STRAP_FRONT_CORNER + STRAP.topZ - z;
}

// Remember where every point of a strap part is when closed, so bendStrap can move it from there
function makeBendable(mesh) {
  mesh.updateWorldMatrix(true, false);
  const geometry = mesh.geometry.clone();
  const count = geometry.attributes.position.count;
  const spots = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const along = new Float32Array(count);
  const spot = new THREE.Vector3();
  const middle = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    spot.fromBufferAttribute(geometry.attributes.position, i).applyMatrix4(mesh.matrixWorld);
    spot.toArray(spots, i * 3);
    middle.addScaledVector(spot, 1 / count);
    along[i] = alongStrap(spot.y, spot.z);
    spot.fromBufferAttribute(geometry.attributes.normal, i).transformDirection(mesh.matrixWorld).toArray(normals, i * 3);
  }
  geometry.computeBoundingBox();
  const isLeather = geometry.boundingBox.getSize(spot).applyMatrix3(new THREE.Matrix3().setFromMatrix4(mesh.matrixWorld)).y > 100;
  const isBadge = !isLeather && middle.z > STRAP.topZ;
  if (!isLeather) { along.fill(alongStrap(middle.y, middle.z)); }              // the badge and magnets are hard: they turn, but don't bend

  geometry.setAttribute("position", new THREE.BufferAttribute(spots.slice(), 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals.slice(), 3));
  mesh.geometry = geometry;
  mesh.parent.matrixWorld.clone().invert().decompose(mesh.position, mesh.quaternion, mesh.scale);     // the points are in place already, so undo the parent's move
  mesh.frustumCulled = false;
  return { mesh: mesh, spots: spots, normals: normals, along: along, isBadge: isBadge };
}

function bendStrap(strapMeshes, peel) {
  const line = strapLine(peel);
  strapMeshes.forEach(function (item) {
    const position = item.mesh.geometry.attributes.position;
    const normal = item.mesh.geometry.attributes.normal;
    let lift = 0;
    if (item.isBadge) {                            // a flat badge can't follow a curve, so it rides up on its rim (20 mm from its middle)
      const middle = Math.round(item.along[0]);
      lift = 5 * Math.abs(line[middle + 20].turn - line[middle - 20].turn);
    }
    for (let i = 0; i < item.along.length; i++) {
      if (item.along[i] <= 0) { continue; }
      const at = line[Math.min(line.length - 1, Math.round(item.along[i]))];
      const cos = Math.cos(at.turn);
      const sin = Math.sin(at.turn);
      const y = item.spots[i * 3 + 1] - at.closedY;
      const z = item.spots[i * 3 + 2] - at.closedZ + lift;
      position.setY(i, at.y + y * cos - z * sin);
      position.setZ(i, at.z + y * sin + z * cos);
      normal.setY(i, item.normals[i * 3 + 1] * cos - item.normals[i * 3 + 2] * sin);
      normal.setZ(i, item.normals[i * 3 + 1] * sin + item.normals[i * 3 + 2] * cos);
    }
    position.needsUpdate = true;
    normal.needsUpdate = true;
  });
}

// open: 0 = folded shut, 1 = flat on the desk. The strap goes first, then the panels, then the stand.
function poseModel(model, spreads) {
  const open = spreads[1];
  const peel = clamp01(open / 0.42);
  const leftFold = 1 - clamp01((open - 0.4) / 0.34);
  const rightFold = 1 - clamp01((open - 0.6) / 0.28);
  const standAngle = 65 * clamp01((open - 0.86) / 0.14);

  if (peel !== model.peel) {                       // bending is the slowest part, so only do it when it moved
    bendStrap(model.strapMeshes, peel);
    model.peel = peel;
  }

  model.hinge.joint.rotation.y = -THREE.MathUtils.degToRad(124.1 * leftFold);
  model.middle.joint.rotation.y = -THREE.MathUtils.degToRad(55.9 * leftFold);
  model.right.joint.rotation.y = -THREE.MathUtils.degToRad(180 * rightFold);
  model.stand.joint.rotation.x = THREE.MathUtils.degToRad(standAngle - 65);

  let row = 0;
  while (row < PROP_TABLE.length - 2 && standAngle > PROP_TABLE[row + 1][0]) { row++; }
  const a = PROP_TABLE[row];
  const b = PROP_TABLE[row + 1];
  const between = (standAngle - a[0]) / (b[0] - a[0]);
  model.prop.joint.position.set(-310.86, mix(a[1], b[1], between), mix(a[2], b[2], between));
  model.prop.joint.rotation.x = THREE.MathUtils.degToRad(mix(a[3], b[3], between) + 71.553);

  const topExtra = TOP_OUT_OF_THE_WAY * (spreads[3] - spreads[6]);
  Object.values(model.parts).forEach(function (part) {
    part.group.visible = !part.isHidden || part.isChosen || spreads[2] > 0.001;
    part.group.position.z = part.height * (part.step ? spreads[part.step] : 0) + (part.isTop ? topExtra : 0);
  });
}

function runInside(renderer, scene, camera, model, canvas) {
  const now = wantedSpreads();                     // what is on screen, always gliding toward what we want
  const view = { look: VIEWS[0].look.slice(), distance: 0, turn: 0, tilt: 0 };
  let drag = 0;                                    // how far the visitor has turned the model by hand
  let activeStep = -1;
  let chosen = null;                               // the part someone tapped: { ids, step }
  let glows = [];
  const glowMaterial = new THREE.MeshBasicMaterial({ color: "#0a8bf5", transparent: true, opacity: 0.55, depthTest: false, depthWrite: false });
  let last = 0;
  let firstFrame = true;
  let onScreen = true;

  const tags = [];
  for (let i = 0; i < 5; i++) {
    const tag = document.createElement("span");
    tag.className = "inside-tag";
    tag.setAttribute("aria-hidden", "true");       // the list of steps already says this in words
    insideStage.appendChild(tag);
    tags.push(tag);
  }

  function resize() {
    const width = insideStage.clientWidth;
    const height = insideStage.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    needsDraw = true;
  }

  function frame(time) {
    requestAnimationFrame(frame);
    if (!onScreen) { return; }
    const seconds = Math.min(0.05, (time - last) / 1000);
    last = time;
    const glide = firstFrame ? 1 : 1 - Math.exp(-seconds * 4.5);   // the same speed on fast and slow screens

    const wanted = wantedSpreads();
    let moving = firstFrame;
    const step = currentStep();
    wanted.forEach(function (target, i) {
      const change = target - now[i];
      if (Math.abs(change) > 0.0005) { moving = true; }

      // However fast you scroll: no layer lifts until the mat is open, and the mat doesn't fold until every layer is back down
      const mustWait = i > 1 ? change > 0 && now[1] < 0.98 : change < 0 && Math.max(...now.slice(2)) > 0.02;
      if (mustWait && !firstFrame) { return; }

      // Glide, but never faster than this many whole moves a second. Opening has the most to show, so it goes slowest
      // (unless the visitor has already scrolled past it)
      const limit = firstFrame ? 1 : seconds * (i === 1 && wanted[2] === 0 && target === 1 ? 0.4 : 1.1);
      now[i] += Math.max(-limit, Math.min(limit, change * glide));
    });

    if (chosen && chosen.step !== step) { choosePart(""); }              // moved to another step
    const goal = chosen ? closeUp(VIEWS[step]) : VIEWS[step];
    ["distance", "turn", "tilt"].forEach(function (key) {
      const change = goal[key] - view[key];
      view[key] += change * glide;
      if (Math.abs(change) > 0.02) { moving = true; }
    });
    goal.look.forEach(function (value, i) {
      const change = value - view.look[i];
      view.look[i] += change * glide;
      if (Math.abs(change) > 0.05) { moving = true; }
    });

    if (step !== activeStep) {
      activeStep = step;
      showStep(step);
    }
    if (!moving && !needsDraw) { return; }         // nothing changed, so save the battery
    needsDraw = false;
    firstFrame = false;

    poseModel(model, now);

    // A tall, narrow screen has to stand further back to fit the same width
    const distance = view.distance * Math.max(1, 1.35 / camera.aspect);
    const turn = THREE.MathUtils.degToRad(view.turn + drag);
    const tilt = THREE.MathUtils.degToRad(view.tilt);
    camera.position.set(
      view.look[0] + distance * Math.sin(turn) * Math.cos(tilt),
      view.look[1] - distance * Math.cos(turn) * Math.cos(tilt),
      view.look[2] + distance * Math.sin(tilt)
    );
    camera.lookAt(view.look[0], view.look[1], view.look[2]);
    renderer.render(scene, camera);
    placeTags();
  }

  // Put each name tag over its part: turn a 3D spot into a spot on the screen
  function placeTags() {
    const taken = [];
    // A tapped part gets the only tag, so even a tiny one is easy to find
    const entries = chosen ? [[chosen.ids[0], findInfo(infoWord(chosen.ids[0]))[0]]] : TAGS[activeStep];
    tags.forEach(function (tag, i) {
      const entry = entries[i];
      if (entry) { tag.textContent = entry[1]; }
      const part = entry && model.parts[entry[0]];
      const settled = part && (chosen || (part.step === 0 || now[part.step] > 0.9) && (activeStep === 0 || now[1] > 0.97));
      tag.classList.toggle("is-shown", Boolean(settled));
      if (!settled) { return; }
      const spot = partCenter(part).project(camera);
      const x = (spot.x + 1) / 2 * insideStage.clientWidth;
      let y = (1 - spot.y) / 2 * insideStage.clientHeight;
      taken.forEach(function (other) {             // keep two tags from sitting on each other
        const apart = tag.offsetHeight + 2;
        if (Math.abs(other[0] - x) < 130 && Math.abs(other[1] - y) < apart) { y = other[1] + apart; }
      });
      taken.push([x, y]);
      tag.style.transform = "translate(" + Math.round(x) + "px, " + Math.round(y) + "px)";
    });
  }

  // The middle of a part, worked out once, then moved along with it
  function partCenter(part) {
    if (!part.center || part.bends) {
      const sum = new THREE.Vector3();
      let count = 0;
      part.group.traverse(function (mesh) {
        if (!mesh.isMesh) { return; }
        mesh.geometry.computeBoundingBox();
        const middle = mesh.geometry.boundingBox.getCenter(new THREE.Vector3());
        sum.add(part.group.worldToLocal(mesh.localToWorld(middle)));
        count++;
      });
      part.center = sum.divideScalar(count);
    }
    return part.group.localToWorld(part.center.clone());
  }

  // ---------- Tapping a part ----------

  // Light up a part and show its words. word: which line of part-info.js, or "" to close
  function choosePart(word) {
    glows.forEach(function (glow) { glow.removeFromParent(); });
    glows = [];
    chosen = null;
    needsDraw = true;
    Object.keys(model.parts).forEach(function (id) { model.parts[id].isChosen = infoWord(id) === word; });
    partPicker.value = word;
    insideSection.classList.toggle("has-part", word !== "");
    partCard.replaceChildren();
    if (!word) { return; }

    // Every copy lights up: all eight board screws, or the felt on both panels
    const ids = Object.keys(model.parts).filter(function (id) { return model.parts[id].isChosen; });
    chosen = { ids: ids, step: currentStep() };
    ids.forEach(function (id) {
      const meshes = [];
      model.parts[id].group.traverse(function (mesh) { if (mesh.isMesh) { meshes.push(mesh); } });
      meshes.forEach(function (mesh) {
        const glow = new THREE.Mesh(mesh.geometry, glowMaterial);        // the same shape again, in see-through blue
        glow.raycast = function () {};                                   // taps go through it
        glow.frustumCulled = false;
        glow.renderOrder = 1;                                            // drawn last, so it shows even behind other parts
        mesh.add(glow);
        glows.push(glow);
      });
    });
    fillCard(findInfo(word));
  }

  function fillCard(info) {
    const name = document.createElement("h3");
    name.textContent = info[0];
    const madeOf = document.createElement("p");
    madeOf.className = "inside-made";
    madeOf.textContent = info[1];
    const job = document.createElement("p");
    job.textContent = info[2];
    const close = document.createElement("button");
    close.type = "button";
    close.className = "inside-close";
    close.setAttribute("aria-label", "Close part details");
    close.textContent = "\u00d7";
    close.addEventListener("click", function () { choosePart(""); partPicker.focus({ preventScroll: true }); });
    partCard.append(name, madeOf, job, close);
  }

  // Which part is under this spot on the screen? Shoot a line from the camera through it
  // and take the first part it hits. This is called raycasting.
  function partAt(clientX, clientY) {
    const box = canvas.getBoundingClientRect();
    const spot = new THREE.Vector2(                                      // three.js counts from -1 to 1, with 0 in the middle
      (clientX - box.left) / box.width * 2 - 1,
      1 - (clientY - box.top) / box.height * 2
    );
    model.strapMeshes.forEach(function (item) {                          // the strap bends, so measure it again
      item.mesh.geometry.computeBoundingBox();
      item.mesh.geometry.computeBoundingSphere();
    });
    const line = new THREE.Raycaster();
    line.setFromCamera(spot, camera);
    let nearest = Infinity;
    let found = "";
    Object.entries(model.parts).forEach(function (entry) {
      if (!entry[1].group.visible) { return; }
      const hit = line.intersectObject(entry[1].group)[0];
      if (hit && hit.distance < nearest) {
        nearest = hit.distance;
        found = entry[0];
      }
    });
    return found;
  }

  // Where the camera should look to see the chosen parts up close
  function closeUp(view) {
    const centers = chosen.ids.map(function (id) { return partCenter(model.parts[id]); });
    const middle = new THREE.Vector3();
    centers.forEach(function (center) { middle.addScaledVector(center, 1 / centers.length); });
    let size = 0;
    centers.forEach(function (center, i) {
      size = Math.max(size, model.parts[chosen.ids[i]].size + 2 * center.distanceTo(middle));
    });
    return { look: middle.toArray(), distance: Math.min(view.distance, Math.max(520, size * 2.6)), turn: view.turn, tilt: view.tilt };
  }

  canvas.addEventListener("click", function (event) {
    if (dragged > 6) { return; }                   // that was a drag, not a tap
    const id = partAt(event.clientX, event.clientY);
    choosePart(id ? infoWord(id) : "");            // tapping empty space closes it
  });

  // Picking from the list pulls everything apart first, so no part is hidden inside another
  partPicker.addEventListener("change", function () {
    const word = partPicker.value;
    if (word) { goToStep(STEP_COUNT - 1); }
    choosePart(word);
  });
  fillPicker();
  partPicker.hidden = false;

  // ---------- Turning the model ----------

  // Drag sideways to turn the model. Up and down still scrolls the page.
  let dragged = 0;                                 // how many pixels this touch has moved
  let grabbedAt = null;
  canvas.addEventListener("pointerdown", function (event) {
    grabbedAt = event.clientX;
    dragged = 0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", function (event) {
    if (grabbedAt === null) { return; }
    dragged += Math.abs(event.clientX - grabbedAt);
    drag -= (event.clientX - grabbedAt) * 0.35;
    grabbedAt = event.clientX;
    needsDraw = true;
  });
  ["pointerup", "pointercancel"].forEach(function (name) {
    canvas.addEventListener(name, function () { grabbedAt = null; });
  });

  new IntersectionObserver(function (entries) {
    onScreen = entries[0].isIntersecting;
    needsDraw = true;
  }).observe(insideSection);
  new ResizeObserver(resize).observe(insideStage);
  resize();
  requestAnimationFrame(frame);
}

// ---------- Loading it ----------

// The words shown while the model downloads
const insideStatus = document.createElement("p");
insideStatus.className = "inside-status";
insideStatus.textContent = "Loading the 3D model...";

// Go back to the still picture and the plain list. Used when anything goes wrong.
function showStill() {
  insideSection.classList.remove("is-live");
  insideStatus.remove();
  partPicker.hidden = true;
  insideSection.classList.remove("has-part");
  const canvas = insideStage.querySelector("canvas");
  if (canvas) { canvas.remove(); }
}

// Add a <script> to the page, and call "done" when it has run
function loadScript(address, done) {
  const script = document.createElement("script");
  script.src = address;
  script.addEventListener("load", done);
  script.addEventListener("error", showStill);
  document.body.appendChild(script);
}

function goLive() {
  insideSection.classList.add("is-live");
  showStep(0);
  insideStage.appendChild(insideStatus);

  const insideWatcher = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      insideWatcher.disconnect();
      loadScript("js/vendor/three.min.js?v=2", function () {
        loadScript("js/model-data.js", startInside);
      });
    }
  }, { rootMargin: "60% 0px" });
  insideWatcher.observe(insideSection);
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // This visitor asked their device for less motion, so don't start by itself. Let them choose.
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button inside-start";
  button.textContent = "Show the moving 3D version";
  button.addEventListener("click", function () {
    button.remove();
    goLive();
    insideSection.scrollIntoView({ behavior: "instant" });
  });
  insideSection.querySelector(".inside-head").appendChild(button);
} else {
  goLive();
}
