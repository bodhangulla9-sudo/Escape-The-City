import * as THREE from "three";

// --------------------------------------------------
// GAME SETUP
// --------------------------------------------------

const container = document.getElementById("game");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91c9ed);
scene.fog = new THREE.Fog(0x91c9ed, 42, 145);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 5, 10);
camera.lookAt(0, 1, -5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff, 0x394454, 1.65));

const sun = new THREE.DirectionalLight(0xfff1d5, 3.0);
sun.position.set(-12, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -24;
sun.shadow.camera.right = 24;
sun.shadow.camera.top = 28;
sun.shadow.camera.bottom = -28;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 65;
sun.shadow.bias = -0.00025;
scene.add(sun);
const coolFill = new THREE.DirectionalLight(0x9bcfff, 0.75);
coolFill.position.set(12, 9, -18);
scene.add(coolFill);

const clock = new THREE.Clock();

// --------------------------------------------------
// MATERIALS
// --------------------------------------------------

const materials = {
  road: new THREE.MeshStandardMaterial({ color: 0x252d38, roughness: 0.92 }),
  line: new THREE.MeshStandardMaterial({ color: 0xf6f4df, roughness: 0.7, emissive: 0x343020, emissiveIntensity: 0.12 }),
  building: new THREE.MeshStandardMaterial({ color: 0x465a70, roughness: 0.82, metalness: 0.12 }),
  windows: new THREE.MeshStandardMaterial({
    color: 0xffd98a,
    emissive: 0xffa52b,
    emissiveIntensity: 0.8
  }),
  player: new THREE.MeshStandardMaterial({ color: 0x168cff, roughness: 0.38, metalness: 0.18 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x14243a, roughness: 0.65 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xffc28b, roughness: 0.72 }),
  coin: new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.7,
    roughness: 0.2
  }),
  obstacle: new THREE.MeshStandardMaterial({ color: 0xd94a38, roughness: 0.58, metalness: 0.12 }),
  boss: new THREE.MeshStandardMaterial({
    color: 0x9b263b,
    metalness: 0.6,
    roughness: 0.35
  })
};

// --------------------------------------------------
// ROAD AND CITY - upgraded city environment
// --------------------------------------------------
const road = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 150), materials.road);
road.position.set(0, -0.2, -55);
road.receiveShadow = true;
scene.add(road);

const ground = new THREE.Mesh(new THREE.BoxGeometry(220, 0.2, 220), new THREE.MeshStandardMaterial({ color: 0x526b59, roughness: 1 }));
ground.position.set(0, -0.5, -55);
ground.receiveShadow = true;
scene.add(ground);

// Raised pavements, curbs and road-edge strips.
const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x89939b, roughness: 0.9 });
const curbMat = new THREE.MeshStandardMaterial({ color: 0xc4cbd0, roughness: 0.8 });
for (const side of [-1, 1]) {
  const pavement = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.32, 150), sidewalkMat);
  pavement.position.set(side * 5.7, -0.18, -55); pavement.receiveShadow = true; scene.add(pavement);
  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 150), curbMat);
  curb.position.set(side * 4.98, -0.12, -55); curb.receiveShadow = true; scene.add(curb);
}

const laneLines = [];
for (let z = 8; z > -110; z -= 8) {
  for (const x of [-1.65, 1.65]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 3.4), materials.line);
    line.position.set(x, -0.02, z); line.receiveShadow = true; scene.add(line); laneLines.push(line);
  }
}

// Layered buildings with roof caps, window frames, lit glass and neon signs.
const buildingPalette = [0x465a70, 0x596779, 0x394b60, 0x687889, 0x3c5269];
const signMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x27c8d8, emissive: 0x087d91, emissiveIntensity: 1.1, metalness: 0.25 }),
  new THREE.MeshStandardMaterial({ color: 0xffb347, emissive: 0xa34a08, emissiveIntensity: 0.9, metalness: 0.2 }),
  new THREE.MeshStandardMaterial({ color: 0xb78aff, emissive: 0x5122a0, emissiveIntensity: 1.0, metalness: 0.2 })
];
for (let z = 5; z > -110; z -= 12) {
  for (const side of [-1, 1]) {
    const height = 7 + Math.random() * 15;
    const width = 3.5 + Math.random() * 3.2;
    const bx = side * (8 + Math.random() * 4);
    const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, 8), new THREE.MeshStandardMaterial({ color: buildingPalette[Math.floor(Math.random() * buildingPalette.length)], roughness: 0.78, metalness: 0.16 }));
    building.position.set(bx, height / 2 - 0.4, z); building.castShadow = true; building.receiveShadow = true; scene.add(building);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.28, 8.3), new THREE.MeshStandardMaterial({ color: 0x253447, roughness: 0.7, metalness: 0.25 }));
    roof.position.set(bx, height - 0.28, z); roof.castShadow = true; scene.add(roof);
    const facade = new THREE.Mesh(new THREE.BoxGeometry(width - 0.35, height - 1.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x25364a, roughness: 0.8 }));
    facade.position.set(bx, height / 2 - 0.2, z + 4.06); scene.add(facade);
    for (let y = 1.5; y < height - 1.2; y += 2.05) {
      for (let x = -width / 2 + 0.55; x < width / 2 - 0.25; x += 1.05) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.02, 0.13), new THREE.MeshStandardMaterial({ color: 0x18283a, roughness: 0.45, metalness: 0.35 }));
        frame.position.set(bx + x, y, z + 4.16); scene.add(frame);
        const lit = Math.random() > 0.28;
        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.84, 0.06), lit ? materials.windows : new THREE.MeshStandardMaterial({ color: 0x42627a, roughness: 0.25, metalness: 0.35, emissive: 0x102b42, emissiveIntensity: 0.22 }));
        glass.position.set(bx + x, y, z + 4.24); scene.add(glass);
      }
    }
    for (const edgeX of [-width / 2 + 0.12, width / 2 - 0.12]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, height - 0.6, 0.18), new THREE.MeshStandardMaterial({ color: 0x8295a7, roughness: 0.5, metalness: 0.4 }));
      rib.position.set(bx + edgeX, height / 2 - 0.4, z + 4.12); scene.add(rib);
    }
    if (Math.random() > 0.55) {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 0.18), signMaterials[Math.floor(Math.random() * signMaterials.length)]);
      sign.position.set(bx, Math.min(height - 1.2, 5.2 + Math.random() * 3), z + 4.35); sign.castShadow = true; scene.add(sign);
    }
  }
}

// Street lamps with warm glowing bulbs.
const lampMetal = new THREE.MeshStandardMaterial({ color: 0x202c3a, metalness: 0.78, roughness: 0.3 });
const lampGlow = new THREE.MeshStandardMaterial({ color: 0xffe7b0, emissive: 0xffb84d, emissiveIntensity: 2.2, roughness: 0.25 });
for (let z = 2; z > -105; z -= 24) {
  for (const side of [-1, 1]) {
    const lamp = new THREE.Group(); lamp.position.set(side * 6.25, 0, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 5.3, 10), lampMetal); pole.position.y = 2.65; pole.castShadow = true; lamp.add(pole);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.1), lampMetal); arm.position.set(-side * 0.35, 5.15, 0); lamp.add(arm);
    const headLamp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.16, 0.42), lampMetal); headLamp.position.set(-side * 0.72, 5.05, 0); lamp.add(headLamp);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), lampGlow); bulb.position.set(-side * 0.72, 4.94, 0); lamp.add(bulb);
    scene.add(lamp);
  }
}

// Planters and trees add depth along the sidewalks.
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x62452f, roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x286b4b, roughness: 0.9 });
const planterMat = new THREE.MeshStandardMaterial({ color: 0x374554, roughness: 0.9 });
for (let z = -7; z > -100; z -= 24) {
  for (const side of [-1, 1]) {
    const tree = new THREE.Group(); tree.position.set(side * 8.2, 0, z - 5);
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.65, 1.35), planterMat); planter.position.y = 0.32; planter.castShadow = true; planter.receiveShadow = true; tree.add(planter);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 1.8, 8), trunkMat); trunk.position.y = 1.45; trunk.castShadow = true; tree.add(trunk);
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), leafMat); crown.position.y = 2.75; crown.scale.set(1, 1.15, 0.9); crown.castShadow = true; tree.add(crown);
    scene.add(tree);
  }
}

// 15 SKINS AND THEIR UNIQUE ABILITIES
// --------------------------------------------------

const baseCharacters = [
  {
    name: "Blue Runner",
    color: 0x168cff,
    price: 0,
    ability: "Speed Boost",
    description: "Run faster for a short time.",
    power: "speed"
  },
  {
    name: "Red Ninja",
    color: 0xe63946,
    price: 50,
    ability: "Double Jump",
    description: "Jump again while in the air.",
    power: "doubleJump"
  },
  {
    name: "Golden Hero",
    color: 0xffc300,
    price: 100,
    ability: "Golden Coins",
    description: "Attract extra coins for a short time.",
    power: "gold"
  },
  {
    name: "Purple Phantom",
    color: 0x9b5de5,
    price: 150,
    ability: "Ghost Mode",
    description: "Pass through obstacles temporarily.",
    power: "ghost"
  },
  {
    name: "Toxic Green",
    color: 0x70e000,
    price: 200,
    ability: "Toxic Shield",
    description: "Protect yourself from one collision.",
    power: "shield"
  },
  {
    name: "Magnet Runner",
    color: 0x00d4ff,
    price: 250,
    ability: "Coin Magnet",
    description: "Pull nearby coins towards you.",
    power: "magnet"
  },
  {
    name: "Demolition Hero",
    color: 0xff7b00,
    price: 300,
    ability: "Wall Breaker",
    description: "Break walls and obstacles in front of you.",
    power: "breaker"
  },
  {
    name: "Boss Slayer",
    color: 0xff0054,
    price: 350,
    ability: "Boss Damage",
    description: "Deal extra damage to the robot boss.",
    power: "bossDamage"
  },
  {
    name: "Shadow Dash",
    color: 0x343a40,
    price: 400,
    ability: "Shadow Dash",
    description: "Dash forward and avoid danger.",
    power: "dash"
  },
  {
    name: "Guardian",
    color: 0x80ed99,
    price: 450,
    ability: "Extra Protection",
    description: "Gain temporary protection.",
    power: "guardian"
  },
  {
    name: "Lucky Star",
    color: 0xff70a6,
    price: 500,
    ability: "Lucky Coins",
    description: "Collect a bonus of coins.",
    power: "lucky"
  },
  {
    name: "Rocket Runner",
    color: 0x90e0ef,
    price: 550,
    ability: "Super Jump",
    description: "Make a much higher jump.",
    power: "rocket"
  },
  {
    name: "Frost Runner",
    color: 0x48cae4,
    price: 600,
    ability: "Freeze Time",
    description: "Slow down the world temporarily.",
    power: "freeze"
  },
  {
    name: "Fire Runner",
    color: 0xff4800,
    price: 650,
    ability: "Fire Blast",
    description: "Destroy obstacles in front of you.",
    power: "fire"
  },
  {
    name: "Crystal Knight",
    color: 0xc77dff,
    price: 700,
    ability: "Healing Power",
    description: "Restore one health point.",
    power: "heal"
  }
];

const tierNames = ["Original", "V2 Elite", "V3 Ascended"];
const characters = [
  ...baseCharacters.map((c, i) => ({ ...c, baseIndex: i, tier: 0, version: "Original", displayName: c.name })),
  ...baseCharacters.map((c, i) => ({
    ...c, name: c.name + " V2", displayName: c.name + " V2", baseIndex: i,
    tier: 1, version: "V2 Elite", price: 0,
    ability: c.ability + "+", description: "Enhanced " + c.description.toLowerCase() + " Lasts longer and recharges faster.",
    durationMultiplier: 1.5, cooldownMultiplier: 0.75
  })),
  ...baseCharacters.map((c, i) => ({
    ...c, name: c.name + " V3", displayName: c.name + " V3", baseIndex: i,
    tier: 2, version: "V3 Ascended", price: 0,
    ability: "Ascended " + c.ability, description: "Advanced form: " + c.description + " Includes an extra power.",
    durationMultiplier: 2, cooldownMultiplier: 0.6
  }))
];

// --------------------------------------------------
// SAVED DATA AND GAME MODES
// --------------------------------------------------

let activeMode = "classic";
let bestScore = 0;
let modeTimeRemaining = 180;
let bestTimeAttackScore = loadSavedNumber("escapeTimeAttackBestScore", 0);

function getProfileKeys(mode = activeMode) {
  if (mode === "score") {
    return {
      coins: "escapeScoreBankCoins",
      owned: "escapeScoreOwnedCharacters",
      selected: "escapeScoreSelectedCharacter",
      bestLevel: "escapeScoreBestLevel",
      v2: "escapeScoreV2Announced",
      v3: "escapeScoreV3Announced"
    };
  }
  return {
    coins: "escapeBankCoins",
    owned: "escapeOwnedCharacters",
    selected: "escapeSelectedCharacter",
    bestLevel: "escapeBestLevel",
    v2: "escapeV2Announced",
    v3: "escapeV3Announced"
  };
}

function readOwnedCharacters(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[0]");
    return Array.isArray(value) ? [...new Set([0, ...value.filter(i => Number.isInteger(i) && i >= 0 && i < 45)])] : [0];
  } catch {
    return [0];
  }
}

function loadModeProfile(mode) {
  activeMode = mode;
  const keys = getProfileKeys(mode);
  bankCoins = loadSavedNumber(keys.coins, 0);
  ownedCharacters = readOwnedCharacters(keys.owned);
  selectedCharacter = loadSavedNumber(keys.selected, 0);
  if (!characters[selectedCharacter] || !ownedCharacters.includes(selectedCharacter)) selectedCharacter = 0;
  savedBestLevel = loadSavedNumber(keys.bestLevel, 1);
  if (mode === "score") bestScore = loadSavedNumber("escapeScoreBest", 0);
}

function loadSavedNumber(key, fallback) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) ? value : fallback;
}

let bankCoins = loadSavedNumber("escapeBankCoins", 0);
let ownedCharacters = readOwnedCharacters("escapeOwnedCharacters");
let selectedCharacter = loadSavedNumber("escapeSelectedCharacter", 0);
if (!characters[selectedCharacter] || !ownedCharacters.includes(selectedCharacter)) selectedCharacter = 0;
let savedBestLevel = loadSavedNumber("escapeBestLevel", 1);

// Remove old free V2/V3 unlocks from saves created by earlier builds.
if (localStorage.getItem("escapeTierPricingVersion") !== "2") {
  ownedCharacters = ownedCharacters.filter(index => index >= 0 && index < 15);
  localStorage.removeItem("escapeV2Announced");
  localStorage.removeItem("escapeV3Announced");
  localStorage.setItem("escapeTierPricingVersion", "2");
}

// --------------------------------------------------
// PLAYER
// --------------------------------------------------

const player = new THREE.Group();
scene.add(player);

const body = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 1.1, 0.45),
  materials.player
);

body.position.y = 1.45;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 20, 20),
  materials.skin
);

head.position.y = 2.25;
player.add(head);

const hair = new THREE.Mesh(
  new THREE.SphereGeometry(0.33, 16, 12),
  materials.dark
);

hair.scale.set(1, 0.55, 1);
hair.position.set(0, 2.43, 0);
player.add(hair);

const leftArm = new THREE.Mesh(
  new THREE.BoxGeometry(0.22, 0.85, 0.25),
  materials.player
);

leftArm.position.set(-0.55, 1.45, 0);
player.add(leftArm);

const rightArm = leftArm.clone();
rightArm.position.x = 0.55;
player.add(rightArm);

const leftLeg = new THREE.Mesh(
  new THREE.BoxGeometry(0.3, 0.8, 0.35),
  materials.dark
);

leftLeg.position.set(-0.22, 0.4, 0);
player.add(leftLeg);

const rightLeg = leftLeg.clone();
rightLeg.position.x = 0.22;
player.add(rightLeg);

// Extra base details: trainers, chest plate and luminous visor.
const shoeMat = new THREE.MeshStandardMaterial({ color: 0x101a29, roughness: 0.42, metalness: 0.18 });
for (const x of [-0.22, 0.22]) {
  const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.48), shoeMat);
  shoe.position.set(x, 0.12, 0.07); shoe.castShadow = true; player.add(shoe);
}
const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.08), new THREE.MeshStandardMaterial({ color: 0xc8eaff, metalness: 0.55, roughness: 0.28, emissive: 0x1b4c72, emissiveIntensity: 0.25 }));
chestPlate.position.set(0, 1.52, 0.255); player.add(chestPlate);
const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.055), new THREE.MeshStandardMaterial({ color: 0x17283a, metalness: 0.4, roughness: 0.18, emissive: 0x36cfff, emissiveIntensity: 0.5 }));
visor.position.set(0, 2.25, 0.285); player.add(visor);

// Distinct character accessories and upgrade auras.
const characterExtras = new THREE.Group();
player.add(characterExtras);
const auraRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.72, 0.055, 8, 32),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })
);
auraRing.rotation.x = Math.PI / 2;
auraRing.position.y = 0.12;
characterExtras.add(auraRing);

function clearCharacterExtras() {
  while (characterExtras.children.length > 1) {
    const item = characterExtras.children[characterExtras.children.length - 1];
    characterExtras.remove(item);
    if (item.geometry) item.geometry.dispose();
    if (item.material && item.material !== auraRing.material) item.material.dispose();
  }
}

function addAccessory(geometry, color, x, y, z, scale = 1) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    color, metalness: 0.35, roughness: 0.35, emissive: color, emissiveIntensity: 0.12
  }));
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(scale);
  mesh.castShadow = true;
  characterExtras.add(mesh);
}

function updateCharacterAppearance() {
  const c = characters[selectedCharacter];
  const colour = c.color;
  materials.player.color.setHex(colour);
  clearCharacterExtras();
  auraRing.material.color.setHex(c.tier === 2 ? 0xffd166 : c.tier === 1 ? 0x55eaff : colour);
  auraRing.material.opacity = c.tier === 0 ? 0.18 : c.tier === 1 ? 0.55 : 0.9;
  auraRing.scale.setScalar(c.tier === 2 ? 1.35 : c.tier === 1 ? 1.12 : 1);
  const dark = 0x172033;
  // Each original character has a recognisable accessory silhouette.
  switch (c.baseIndex) {
    case 1: // Ninja mask + headband
      addAccessory(new THREE.BoxGeometry(0.62, 0.18, 0.18), 0x171717, 0, 2.13, 0.27);
      addAccessory(new THREE.BoxGeometry(0.85, 0.09, 0.16), colour, 0, 2.53, -0.02);
      break;
    case 2: // Hero helmet + chest plate
      addAccessory(new THREE.SphereGeometry(0.38, 12, 10), 0xffdf65, 0, 2.42, 0);
      addAccessory(new THREE.BoxGeometry(0.62, 0.38, 0.12), 0xffef9b, 0, 1.48, 0.25);
      break;
    case 3: // Phantom hood + eyes
      addAccessory(new THREE.ConeGeometry(0.43, 0.58, 8), 0x35204f, 0, 2.53, -0.02);
      addAccessory(new THREE.BoxGeometry(0.42, 0.08, 0.08), 0xe9d5ff, 0, 2.22, 0.29);
      break;
    case 4: // Toxic shoulder tanks
      for (const x of [-0.48, 0.48]) addAccessory(new THREE.CylinderGeometry(0.11, 0.11, 0.48, 8), 0x9cff57, x, 1.75, -0.02);
      break;
    case 5: // Magnet backpack + antenna
      addAccessory(new THREE.BoxGeometry(0.48, 0.65, 0.22), 0x075b78, 0, 1.48, -0.32);
      addAccessory(new THREE.TorusGeometry(0.18, 0.05, 8, 16), 0x9bf6ff, 0, 2.78, 0);
      break;
    case 6: // Demolition helmet + gloves
      addAccessory(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12), 0xffc04a, 0, 2.48, 0);
      for (const x of [-0.57, 0.57]) addAccessory(new THREE.BoxGeometry(0.3, 0.3, 0.3), 0x252525, x, 1.2, 0.02);
      break;
    case 7: // Boss slayer shoulder armour
      for (const x of [-0.5, 0.5]) addAccessory(new THREE.BoxGeometry(0.36, 0.42, 0.42), 0x66152d, x, 1.86, 0);
      break;
    case 8: // Shadow hood + cape
      addAccessory(new THREE.ConeGeometry(0.42, 0.55, 8), 0x111827, 0, 2.5, -0.02);
      addAccessory(new THREE.BoxGeometry(0.9, 0.95, 0.12), 0x111827, 0, 1.35, -0.34);
      break;
    case 9: // Guardian shield
      addAccessory(new THREE.BoxGeometry(0.42, 0.72, 0.16), 0xc8ffe0, -0.72, 1.42, 0.12);
      break;
    case 10: // Lucky star crown
      addAccessory(new THREE.OctahedronGeometry(0.22), 0xffd166, 0, 2.75, 0);
      break;
    case 11: // Rocket pack
      addAccessory(new THREE.CylinderGeometry(0.16, 0.2, 0.72, 10), 0xe0faff, -0.38, 1.5, -0.35);
      addAccessory(new THREE.CylinderGeometry(0.16, 0.2, 0.72, 10), 0xe0faff, 0.38, 1.5, -0.35);
      break;
    case 12: // Frost crystals
      for (const x of [-0.48, 0.48]) addAccessory(new THREE.OctahedronGeometry(0.25), 0xc9f7ff, x, 1.9, 0);
      break;
    case 13: // Fire horns
      for (const x of [-0.25, 0.25]) addAccessory(new THREE.ConeGeometry(0.12, 0.42, 7), 0xffa32b, x, 2.68, 0);
      break;
    case 14: // Crystal crown + shoulder crystals
      addAccessory(new THREE.OctahedronGeometry(0.28), 0xf0c7ff, 0, 2.62, 0);
      for (const x of [-0.48, 0.48]) addAccessory(new THREE.OctahedronGeometry(0.23), 0xe6aaff, x, 1.9, 0);
      break;
    default: // Blue runner shoulder stripes
      for (const x of [-0.38, 0.38]) addAccessory(new THREE.BoxGeometry(0.12, 0.48, 0.5), 0x9bd4ff, x, 1.65, 0.02);
  }
  if (c.tier >= 1) {
    addAccessory(new THREE.TorusGeometry(0.52, 0.055, 8, 24), c.tier === 2 ? 0xffd166 : 0x55eaff, 0, 1.45, 0);
  }
  if (c.tier === 2) {
    addAccessory(new THREE.OctahedronGeometry(0.2), 0xfff0a6, 0, 2.95, 0);
    for (const x of [-0.62, 0.62]) addAccessory(new THREE.OctahedronGeometry(0.16), 0xffd166, x, 1.9, 0);
  }
}

player.position.set(0, 0, 3);

const lanePositions = [-3, 0, 3];

let lane = 1;
let jumping = false;
let jumpVelocity = 0;
let jumpCount = 0;
let sliding = false;
let slideTimer = 0;
let runTime = 0;

// --------------------------------------------------
// GAME STATE
// --------------------------------------------------

let coins = 0;
let distance = 0;
let level = 1;
let health = 3;

let running = false;
let gameEnded = false;
let shopOpen = false;
let bossActive = false;

let boss = null;
let bossHealth = 100;
let bossMaxHealth = 100;
let lastBossDefeated = 0;

let spawnTimer = 0;
let coinTimer = 0;
let bossAttackTimer = 0;

let abilityTimer = 0;
let abilityCooldown = 0;
let shieldHits = 0;
let doubleJumpAvailable = false;
let ghostMode = false;
let frozenTime = false;
let extraDamage = false;
let dashMode = false;
let fireMode = false;
let magnetMode = false;
let crystalHealUsed = false;

const obstacles = [];
const coinObjects = [];
const projectiles = [];
const bossProjectiles = [];
const particles = [];

let messageTimer = null;

// --------------------------------------------------
// HUD
// --------------------------------------------------

const levelDisplay = document.getElementById("level");
const distanceDisplay = document.getElementById("distance");
const coinsDisplay = document.getElementById("coins");
const healthDisplay = document.getElementById("health");

const bossHud = document.getElementById("bossHud");
const bossHealthBar = document.getElementById("bossHealth");
const bossHealthText = document.getElementById("bossHealthText");

const abilityName = document.getElementById("abilityName");
const abilityStatus = document.getElementById("abilityStatus");

function updateHUD() {
  levelDisplay.textContent = level;
  distanceDisplay.textContent = Math.floor(distance);
  coinsDisplay.textContent = bankCoins;
  const scoreValue = Math.floor(distance) + coins * 10;
  const scoreDisplay = document.getElementById("scoreValue");
  const bestDisplay = document.getElementById("bestScoreValue");
  const timerDisplay = document.getElementById("modeTimerValue");
  const modeDisplay = document.getElementById("modeName");
  const bestLabel = document.getElementById("bestLabel");
  if (scoreDisplay) scoreDisplay.textContent = scoreValue.toLocaleString();
  if (bestDisplay) bestDisplay.textContent = (activeMode === "score" ? bestScore : activeMode === "time" ? bestTimeAttackScore : savedBestLevel).toLocaleString();
  if (bestLabel) bestLabel.textContent = activeMode === "classic" ? "BEST LEVEL: " : "BEST SCORE: ";
  if (timerDisplay) {
    timerDisplay.textContent = Math.ceil(modeTimeRemaining) + "s";
    document.getElementById("modeTimerStat").classList.toggle("hidden", activeMode !== "time");
  }
  if (modeDisplay) modeDisplay.textContent = activeMode === "score" ? "SCORE MODE" : activeMode === "time" ? "TIME ATTACK" : "CLASSIC";
  healthDisplay.textContent =
    "❤️".repeat(health) + "🖤".repeat(Math.max(0, 3 - health));

  if (health > 3) {
    healthDisplay.textContent = "❤️".repeat(health);
  }

  const character = characters[selectedCharacter];

  abilityName.textContent = "ABILITY: " + character.ability;

  const crystalHealingSpent = character.power === "heal" && crystalHealUsed;
  abilityStatus.textContent = crystalHealingSpent
    ? "Healing used — available next game"
    : abilityCooldown > 0
      ? "Cooldown: " + abilityCooldown.toFixed(1) + "s"
      : (character.tier === 2 ? "F: Ability  |  G: V3 Power" : "Press F to use");
}

// --------------------------------------------------
// MESSAGE SYSTEM
// --------------------------------------------------

function showMessage(text, duration = 2500) {
  const message = document.getElementById("message");

  message.textContent = text;
  message.classList.add("show");

  clearTimeout(messageTimer);

  messageTimer = setTimeout(() => {
    message.classList.remove("show");
  }, duration);
}

// --------------------------------------------------
// SKIN SELECTION AND AUTOMATIC UNLOCKING
// --------------------------------------------------

function savePlayerData() {
  const keys = getProfileKeys();
  localStorage.setItem(keys.coins, bankCoins);
  localStorage.setItem(keys.owned, JSON.stringify(ownedCharacters));
  localStorage.setItem(keys.selected, selectedCharacter);
  localStorage.setItem(keys.bestLevel, savedBestLevel);
  if (activeMode === "score") localStorage.setItem("escapeScoreBest", bestScore);
}

function setCharacter(index, announce = false) {
  if (!characters[index] || !ownedCharacters.includes(index)) return;

  selectedCharacter = index;
  updateCharacterAppearance();

  savePlayerData();
  updateHUD();
  renderShop();

  if (announce) {
    showMessage("You have equipped " + characters[index].name + "!");
  }
}

function originalsAreComplete() {
  return baseCharacters.every((_, i) => ownedCharacters.includes(i));
}

function v2CollectionIsComplete() {
  return baseCharacters.every((_, i) => ownedCharacters.includes(i + 15));
}

function isTierUnlocked(index) {
  if (index < 15) return true;
  if (index < 30) return originalsAreComplete();
  return v2CollectionIsComplete();
}

function getCharacterPrice(index) {
  const character = characters[index];
  if (!character) return 0;

  const originalPrice = baseCharacters[character.baseIndex].price;

  if (character.tier === 1) return originalPrice * 2;
  if (character.tier === 2) return originalPrice * 4;
  return character.price;
}

function buyCharacter(index) {
  const character = characters[index];
  if (!character || ownedCharacters.includes(index)) return;

  if (!isTierUnlocked(index)) {
    showMessage(index >= 30
      ? "COLLECT ALL 15 V2 SKINS TO UNLOCK V3!"
      : "COLLECT ALL 15 ORIGINAL SKINS TO UNLOCK V2!");
    return;
  }

  const price = getCharacterPrice(index);
  if (bankCoins < price) {
    showMessage("You need " + (price - bankCoins) + " more coins!");
    return;
  }

  bankCoins -= price;
  ownedCharacters.push(index);
  savePlayerData();
  setCharacter(index, true);
  showMessage("PURCHASED " + character.name + "!", 2500);
  checkAutomaticUnlock();
}

function checkAutomaticUnlock() {
  let changed = false;

  // Original skins still unlock automatically in price order.
  while (true) {
    const nextIndex = ownedCharacters.filter(i => i >= 0 && i < 15).length;
    if (nextIndex >= 15) break;

    const next = characters[nextIndex];
    if (!next || bankCoins < next.price) break;

    bankCoins -= next.price;
    ownedCharacters.push(nextIndex);
    selectedCharacter = nextIndex;
    changed = true;
    showMessage("You have equipped " + next.name + "!", 2500);
  }

  const originalsComplete = originalsAreComplete();
  const v2Complete = v2CollectionIsComplete();

  const profileKeys = getProfileKeys();
  if (originalsComplete && !localStorage.getItem(profileKeys.v2)) {
    showMessage("ALL 15 ORIGINAL SKINS COLLECTED! V2 ELITE SHOP UNLOCKED!", 4000);
    localStorage.setItem(profileKeys.v2, "yes");
  }

  if (v2Complete && !localStorage.getItem(profileKeys.v3)) {
    showMessage("ALL 15 V2 SKINS COLLECTED! V3 ASCENDED SHOP UNLOCKED!", 4000);
    localStorage.setItem(profileKeys.v3, "yes");
  }

  if (changed) savePlayerData();
  renderShop();
  updateHUD();
}

function addCoins(amount) {
  bankCoins += amount;
  coins += amount;

  savePlayerData();
  checkAutomaticUnlock();
  updateHUD();
}

function renderShop() {
  document.getElementById("shopCoins").textContent = bankCoins;
  const shopHint = document.querySelector(".shopHint");
  if (shopHint) shopHint.textContent = activeMode === "score"
    ? "SCORE MODE COLLECTION: earn coins and recollect skins here. This collection and wallet are separate from Classic Mode. Prices and V2/V3 unlock requirements are unchanged."
    : "Unlock original skins with coins. Collect all 15 originals to unlock every V2 Elite skin, then collect all 15 V2 skins to unlock V3 Ascended forms.";
  const list = document.getElementById("characterList");
  list.innerHTML = "";
  const sections = [
    { title: "ORIGINAL SKINS", start: 0, end: 15, note: "Collect all 15 original skins to unlock the V2 shop." },
    { title: "V2 ELITE SKINS", start: 15, end: 30, note: "Costs 2x the matching V1 price. Collect all 15 V2 skins to unlock V3." },
    { title: "V3 ASCENDED SKINS", start: 30, end: 45, note: "Costs 2x the matching V2 price (4x V1). Includes the bonus secondary power (press G)." }
  ];
  sections.forEach(section => {
    const heading = document.createElement("h2");
    heading.className = "shopSectionTitle";
    heading.textContent = section.title;
    list.appendChild(heading);
    const note = document.createElement("p");
    note.className = "shopSectionNote";
    note.textContent = section.note;
    list.appendChild(note);
    for (let index = section.start; index < section.end; index++) {
      const character = characters[index];
      const owned = ownedCharacters.includes(index);
      const selected = selectedCharacter === index;
      const unlockedTier = isTierUnlocked(index);
      const price = getCharacterPrice(index);
      const card = document.createElement("div");
      card.className = "characterCard" + (character.tier ? " tierCard tier" + character.tier : "");
      const colour = "#" + character.color.toString(16).padStart(6, "0");

      let status;
      if (owned) {
        status = "UNLOCKED";
      } else if (!unlockedTier) {
        status = index >= 30 ? "LOCKED — COMPLETE ALL V2 SKINS" : "LOCKED — COMPLETE ALL ORIGINAL SKINS";
      } else {
        status = price === 0 ? "FREE" : price + " COINS";
      }

      const buttonLabel = selected
        ? "EQUIPPED"
        : owned
          ? "EQUIP"
          : !unlockedTier
            ? "LOCKED"
            : price === 0
              ? "CLAIM FREE"
              : "BUY — " + price + " COINS";

      const buttonDisabled = selected || (!owned && (!unlockedTier || bankCoins < price));

      card.innerHTML = `
        <div class="characterPreview" style="--skin-color:${colour};background:${colour}"><span>${character.tier === 2 ? "V3" : character.tier === 1 ? "V2" : ""}</span></div>
        <h3>${character.name}</h3>
        <p>${status}</p>
        <p class="abilityDescription"><strong>${character.ability}</strong><br>${character.description}</p>
        <button ${buttonDisabled ? "disabled" : ""}>${buttonLabel}</button>`;

      const actionButton = card.querySelector("button");
      if (owned && !selected) {
        actionButton.addEventListener("click", () => setCharacter(index, true));
      } else if (!owned && unlockedTier) {
        actionButton.addEventListener("click", () => buyCharacter(index));
      }

      list.appendChild(card);
    }
  });
}

// --------------------------------------------------
// CHARACTER ABILITIES
// --------------------------------------------------

function resetAbilityEffects() {
  abilityTimer = 0;
  ghostMode = false;
  frozenTime = false;
  extraDamage = false;
  dashMode = false;
  fireMode = false;
  magnetMode = false;
  shieldHits = 0;
  doubleJumpAvailable = false;
}

function activateAbility() {
  if (!running || shopOpen || gameEnded) return;

  const power = characters[selectedCharacter].power;

  if (power === "heal" && crystalHealUsed) {
    showMessage("CRYSTAL HEALING ALREADY USED! TRY AGAIN NEXT GAME.");
    return;
  }

  if (abilityCooldown > 0) {
    showMessage("Ability is recharging!");
    return;
  }

  const tierData = characters[selectedCharacter];
  abilityCooldown = 8 * (tierData.cooldownMultiplier || 1);
  abilityTimer = 6 * (tierData.durationMultiplier || 1);

  switch (power) {
    case "speed":
      abilityTimer = 5;
      showMessage("SPEED BOOST!");
      break;

    case "doubleJump":
      doubleJumpAvailable = true;
      abilityTimer = 0;
      showMessage("DOUBLE JUMP READY!");
      break;

    case "gold":
      abilityTimer = 8;
      magnetMode = true;
      showMessage("GOLDEN COINS!");
      break;

    case "ghost":
      ghostMode = true;
      showMessage("GHOST MODE!");
      break;

    case "shield":
      shieldHits = 1;
      abilityTimer = 0;
      showMessage("TOXIC SHIELD READY!");
      break;

    case "magnet":
      magnetMode = true;
      showMessage("COIN MAGNET ACTIVATED!");
      break;

    case "breaker":
      fireMode = true;
      showMessage("WALL BREAKER ACTIVATED!");
      break;

    case "bossDamage":
      extraDamage = true;
      showMessage("BOSS DAMAGE BOOST!");
      break;

    case "dash":
      dashMode = true;
      ghostMode = true;
      showMessage("SHADOW DASH!");
      break;

    case "guardian":
      shieldHits = 2;
      showMessage("GUARDIAN SHIELD READY!");
      break;

    case "lucky":
      addCoins(25);
      abilityTimer = 0;
      showMessage("LUCKY BONUS: 25 COINS!");
      break;

    case "rocket":
      if (!jumping) {
        jumping = true;
        jumpCount = 1;
        jumpVelocity = 15;
      } else {
        jumpVelocity = 15;
      }

      abilityTimer = 0;
      showMessage("SUPER JUMP!");
      break;

    case "freeze":
      frozenTime = true;
      showMessage("TIME FROZEN!");
      break;

    case "fire":
      fireMode = true;
      showMessage("FIRE BLAST!");
      break;

    case "heal":
      crystalHealUsed = true;
      if (health < 3) {
        health++;
      } else {
        addCoins(10);
      }

      abilityTimer = 0;
      showMessage("HEALING POWER!");
      updateHUD();
      break;
  }

  updateHUD();
}

function activateSecondaryAbility() {
  if (!running || shopOpen || gameEnded) return;
  const c = characters[selectedCharacter];
  if (c.tier < 2) {
    showMessage("Secondary power unlocks with V3 skins!");
    return;
  }
  // V3 bonus power: a short universal surge, with a shield against the next hit.
  shieldHits = Math.max(shieldHits, 1);
  magnetMode = true;
  abilityTimer = Math.max(abilityTimer, 4);
  showMessage("V3 ASCENDED SURGE! SHIELD + COIN MAGNET!");
  updateHUD();
}

function finishAbility() {
  abilityTimer = 0;
  ghostMode = false;
  frozenTime = false;
  extraDamage = false;
  dashMode = false;
  fireMode = false;
  magnetMode = false;
}

// --------------------------------------------------
// PLAYER MOVEMENT
// --------------------------------------------------

function changeLane(direction) {
  if (!running || shopOpen) return;

  lane = Math.max(0, Math.min(2, lane + direction));
}

function jump() {
  if (!running || shopOpen || sliding) return;

  if (!jumping) {
    jumping = true;
    jumpCount = 1;
    jumpVelocity = 8;
    return;
  }

  if (
    doubleJumpAvailable &&
    jumpCount === 1
  ) {
    jumpVelocity = 9;
    jumpCount = 2;
    doubleJumpAvailable = false;
    showMessage("DOUBLE JUMP!");
  }
}

function slide() {
  if (!running || shopOpen || jumping || sliding) return;

  sliding = true;
  slideTimer = 0.8;
  player.scale.y = 0.55;
}

// --------------------------------------------------
// PARTICLES
// --------------------------------------------------

function createParticles(position, colour = 0xffd700) {
  for (let i = 0; i < 10; i++) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 6, 6),
      new THREE.MeshBasicMaterial({ color: colour })
    );

    particle.position.copy(position);
    scene.add(particle);

    particles.push({
      mesh: particle,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        Math.random() * 5,
        (Math.random() - 0.5) * 5
      ),
      life: 0.6
    });
  }
}

// --------------------------------------------------
// OBSTACLES AND COINS
// --------------------------------------------------

function createObstacle() {
  const laneIndex = Math.floor(Math.random() * 3);

  const types = ["block", "barrier", "wall"];
  const type = types[Math.floor(Math.random() * types.length)];

  let geometry;
  let y;

  if (type === "block") {
    geometry = new THREE.BoxGeometry(1.5, 1.5, 1.2);
    y = 0.75;
  } else if (type === "barrier") {
    geometry = new THREE.BoxGeometry(2, 0.45, 1);
    y = 1.35;
  } else {
    geometry = new THREE.BoxGeometry(2.5, 2.8, 0.8);
    y = 1.4;
  }

  const obstacleMat = new THREE.MeshStandardMaterial({
    color: type === "barrier" ? 0xf0a52b : type === "wall" ? 0xb83d36 : 0xd94a38,
    roughness: 0.48, metalness: 0.22,
    emissive: type === "barrier" ? 0x482000 : 0x260606,
    emissiveIntensity: 0.18
  });
  const mesh = new THREE.Mesh(geometry, obstacleMat);
  mesh.position.set(lanePositions[laneIndex], y, -75);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(type === "wall" ? 2.35 : type === "barrier" ? 1.8 : 1.25, 0.12, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xffe18a, emissive: 0xff9d22, emissiveIntensity: 0.65, metalness: 0.25 })
  );
  stripe.position.set(0, type === "barrier" ? 0.04 : Math.min(geometry.parameters.height * 0.28, 0.55), type === "wall" ? 0.43 : 0.63);
  mesh.add(stripe);
  scene.add(mesh);

  obstacles.push({
    mesh,
    type,
    height: geometry.parameters.height,
    hit: false
  });
}

function createCoin() {
  const laneIndex = Math.floor(Math.random() * 3);

  const coin = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.12, 14, 32),
    new THREE.MeshStandardMaterial({ color: 0xffd84a, metalness: 0.82, roughness: 0.16, emissive: 0x8b5300, emissiveIntensity: 0.32 })
  );

  coin.position.set(lanePositions[laneIndex], 1.4, -75);
  coin.rotation.x = Math.PI / 2;
  const coinCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xffc52e, emissiveIntensity: 1.1, metalness: 0.55, roughness: 0.18 }));
  coin.add(coinCore);

  scene.add(coin);
  coinObjects.push(coin);
}

function collectCoin(coin, index) {
  addCoins(1);
  createParticles(coin.position.clone());

  scene.remove(coin);
  coinObjects.splice(index, 1);
}

// --------------------------------------------------
// BOSS FIGHTS
// --------------------------------------------------

function createBoss() {
  bossActive = true;
  bossMaxHealth = 100 + (activeMode === "score" ? Math.min(level, 200) : level) * 15;
  bossHealth = bossMaxHealth;
  bossAttackTimer = 0;

  bossHud.classList.remove("hidden");
  document.getElementById("bossTitle").textContent =
    "LEVEL " + level + " BOSS";

  boss = new THREE.Group();

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(3, 3.5, 1.8),
    materials.boss
  );

  torso.position.y = 3;
  boss.add(torso);

  const bossArmorMat = new THREE.MeshStandardMaterial({ color: 0x303a50, metalness: 0.82, roughness: 0.24 });
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.0, 1.35), bossArmorMat);
    shoulder.position.set(side * 1.75, 1.15, 0); shoulder.castShadow = true; boss.add(shoulder);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 6), bossArmorMat);
    spike.position.set(side * 1.9, 2.0, -0.05); spike.rotation.z = side * -0.35; spike.castShadow = true; boss.add(spike);
  }
  const reactor = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 1), new THREE.MeshStandardMaterial({ color: 0x59eaff, emissive: 0x00bfff, emissiveIntensity: 2.0, metalness: 0.4, roughness: 0.2 }));
  reactor.position.set(0, 0.25, 0.98); boss.add(reactor); boss.userData.reactor = reactor;

  const headMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1.5, 1.5),
    materials.dark
  );

  headMesh.position.y = 5.5;
  boss.add(headMesh);

  const eyeMaterial = new THREE.MeshBasicMaterial({
    color: 0xff0000
  });

  for (const x of [-0.5, 0.5]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      eyeMaterial
    );

    eye.position.set(x, 5.6, 0.8);
    boss.add(eye);
  }

  const armGeometry = new THREE.BoxGeometry(0.7, 2.5, 0.8);

  for (const x of [-2, 2]) {
    const arm = new THREE.Mesh(armGeometry, materials.boss);
    arm.position.set(x, 3, 0);
    boss.add(arm);
  }

  boss.position.set(0, 0, -24);
  scene.add(boss);

  bossHealthBar.style.width = "100%";
  updateBossHealth();

  showMessage("BOSS FIGHT! LEVEL " + level, 3000);
}

function updateBossHealth() {
  const percentage = Math.max(
    0,
    (bossHealth / bossMaxHealth) * 100
  );

  bossHealthBar.style.width = percentage + "%";
  bossHealthText.textContent =
    Math.ceil(bossHealth) + " / " + bossMaxHealth;
}

function damageBoss(amount) {
  if (!bossActive || gameEnded) return;

  bossHealth = Math.max(0, bossHealth - amount);
  updateBossHealth();

  if (bossHealth <= 0) {
    defeatBoss();
  }
}

function defeatBoss() {
  if (!bossActive) return;

  createParticles(boss.position.clone(), 0xffd700);

  scene.remove(boss);
  boss = null;

  // Remove any bullets left on screen
  for (const projectile of projectiles) {
    scene.remove(projectile);
  }

  for (const projectile of bossProjectiles) {
    scene.remove(projectile);
  }

  projectiles.length = 0;
  bossProjectiles.length = 0;

  bossActive = false;
  lastBossDefeated = level;

  bossHud.classList.add("hidden");

  addCoins(50 + level * 2);

  showMessage(
    "BOSS DEFEATED! LEVEL " + level + " COMPLETE!",
    3500
  );

  if (level === 100 && activeMode === "classic") {
    endGame(true);
  }
}

function bossAttack() {
  const projectile = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xff3030 })
  );

  projectile.position.set(
    boss.position.x,
    1.5,
    boss.position.z + 2
  );

  scene.add(projectile);
  bossProjectiles.push(projectile);
}

function attackBoss() {
  if (!running || !bossActive || shopOpen) return;

  const projectile = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x38e8ff })
  );

  projectile.position.set(player.position.x, 1.5, 2);

  scene.add(projectile);
  projectiles.push(projectile);
}

// --------------------------------------------------
// DAMAGE AND GAME OVER
// --------------------------------------------------

function damagePlayer() {
  if (gameEnded || ghostMode || dashMode) return;

  if (shieldHits > 0) {
    shieldHits--;
    showMessage("SHIELD BLOCKED THE HIT!");
    return;
  }

  health--;
  updateHUD();

  if (health > 0) {
    showMessage("YOU LOST A HEART! " + health + " " + (health === 1 ? "HEART" : "HEARTS") + " LEFT!", 2400);
  } else {
    showMessage("YOU LOST YOUR LAST HEART!", 2400);
    endGame(false);
  }
}

function endGame(won, timeUp = false) {
  if (gameEnded) return;

  running = false;
  gameEnded = true;
  const finalScore = Math.floor(distance) + coins * 10;

  if (activeMode !== "time") savedBestLevel = Math.max(savedBestLevel, level);
  if (activeMode === "score") bestScore = Math.max(bestScore, finalScore);
  if (activeMode === "time") {
    bestTimeAttackScore = Math.max(bestTimeAttackScore, finalScore);
    localStorage.setItem("escapeTimeAttackBestScore", bestTimeAttackScore);
  }
  savePlayerData();

  document.getElementById("endTitle").textContent = won ? "YOU ESCAPED!" : timeUp ? "TIME UP!" : "GAME OVER";
  let endingText;
  if (activeMode === "score") {
    endingText = "INFINITE RUN SCORE: " + finalScore.toLocaleString() + " · BEST SCORE: " + bestScore.toLocaleString() + ". Your Score Mode skins and coins are saved.";
  } else if (activeMode === "time") {
    endingText = "TIME ATTACK SCORE: " + finalScore.toLocaleString() + " · BEST: " + bestTimeAttackScore.toLocaleString() + ". Collect coins and survive for the full 3 minutes.";
  } else {
    endingText = won
      ? "You defeated all 10 bosses and completed all 100 levels!"
      : "You reached level " + level + ". Try again and get further!";
  }
  document.getElementById("endMessage").textContent = endingText;
  updateHUD();
  document.getElementById("gameOverScreen").classList.remove("hidden");
  bossHud.classList.add("hidden");
}

// --------------------------------------------------
// RESET GAME
// --------------------------------------------------

function resetGame() {
  for (const obstacle of obstacles) {
    scene.remove(obstacle.mesh);
  }

  for (const coin of coinObjects) {
    scene.remove(coin);
  }

  for (const projectile of projectiles) {
    scene.remove(projectile);
  }

  for (const projectile of bossProjectiles) {
    scene.remove(projectile);
  }

  for (const particle of particles) {
    scene.remove(particle.mesh);
  }

  obstacles.length = 0;
  coinObjects.length = 0;
  projectiles.length = 0;
  bossProjectiles.length = 0;
  particles.length = 0;

  if (boss) {
    scene.remove(boss);
    boss = null;
  }

  coins = 0;
  distance = 0;
  level = 1;
  health = 3;
  modeTimeRemaining = 180;
  gameEnded = false;

  lane = 1;
  jumping = false;
  jumpVelocity = 0;
  jumpCount = 0;
  sliding = false;
  slideTimer = 0;

  bossActive = false;
  bossHealth = 100;
  bossMaxHealth = 100;
  lastBossDefeated = 0;

  spawnTimer = 0;
  coinTimer = 0;
  bossAttackTimer = 0;

  abilityCooldown = 0;
  crystalHealUsed = false;
  resetAbilityEffects();

  player.position.set(0, 0, 3);
  player.scale.set(1, 1, 1);

  leftArm.rotation.set(0, 0, 0);
  rightArm.rotation.set(0, 0, 0);
  leftLeg.rotation.set(0, 0, 0);
  rightLeg.rotation.set(0, 0, 0);

  bossHealthBar.style.width = "100%";
  bossHud.classList.add("hidden");

  setCharacter(selectedCharacter);
  updateHUD();
}

// --------------------------------------------------
// SHOP
// --------------------------------------------------

function openShop() {
  shopOpen = true;
  document.getElementById("shop").classList.remove("hidden");
  renderShop();
}

function closeShop() {
  shopOpen = false;
  document.getElementById("shop").classList.add("hidden");
}

// --------------------------------------------------
// CONTROLS
// --------------------------------------------------

document.addEventListener("keydown", (event) => {
  if (
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)
  ) {
    event.preventDefault();
  }

  if (event.repeat) return;

  if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
    changeLane(-1);
  }

  if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
    changeLane(1);
  }

  if (
    event.key === "ArrowUp" ||
    event.key.toLowerCase() === "w" ||
    event.key === " "
  ) {
    jump();
  }

  if (
    event.key === "ArrowDown" ||
    event.key.toLowerCase() === "s"
  ) {
    slide();
  }

  if (event.key.toLowerCase() === "f") {
    activateAbility();
  }

  if (event.key.toLowerCase() === "e") {
    attackBoss();
  }

  if (event.key.toLowerCase() === "g") {
    activateSecondaryAbility();
  }
});

document.querySelectorAll("#mobileControls button").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    if (action === "left") changeLane(-1);
    if (action === "right") changeLane(1);
    if (action === "jump") jump();
    if (action === "slide") slide();
    if (action === "ability") activateAbility();
  });
});

function startMode(mode, isRestart = false) {
  if (!isRestart) loadModeProfile(mode);
  if (mode === "score") {
    // Score Mode always begins each run with the default Blue Runner.
    selectedCharacter = 0;
  }
  resetGame();
  running = true;
  gameEnded = false;
  document.getElementById("startScreen").classList.add("hidden");
  document.getElementById("gameOverScreen").classList.add("hidden");
  updateHUD();
}

document.getElementById("startButton").addEventListener("click", () => startMode("classic"));
document.getElementById("startScoreButton").addEventListener("click", () => startMode("score"));
document.getElementById("startTimeButton").addEventListener("click", () => startMode("time"));

document.getElementById("restartButton").addEventListener("click", () => {
  startMode(activeMode, true);
});

document.getElementById("returnToMenuButton").addEventListener("click", () => {
  running = false;
  gameEnded = false;
  document.getElementById("gameOverScreen").classList.add("hidden");
  document.getElementById("startScreen").classList.remove("hidden");
});

document.getElementById("shopButton").addEventListener("click", openShop);
document.getElementById("closeShop").addEventListener("click", closeShop);

// --------------------------------------------------
// MAIN GAME LOOP
// --------------------------------------------------

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  runTime += delta;
  auraRing.rotation.z += delta * 0.8;
  auraRing.position.y = 0.12 + Math.sin(runTime * 3) * 0.035;

  if (running && !shopOpen && !gameEnded) {
    const currentCharacter = characters[selectedCharacter];

    if (activeMode === "time") {
      modeTimeRemaining = Math.max(0, modeTimeRemaining - delta);
      if (modeTimeRemaining <= 0) {
        endGame(false, true);
      }
    }

    if (gameEnded) {
      renderer.render(scene, camera);
      return;
    }

    // Ability timers
    abilityCooldown = Math.max(0, abilityCooldown - delta);

    if (abilityTimer > 0) {
      abilityTimer -= delta;

      if (abilityTimer <= 0) {
        finishAbility();
      }
    }

    // Level calculation
    const newLevel = activeMode === "score"
      ? Math.floor(distance / 100) + 1
      : Math.min(100, Math.floor(distance / 100) + 1);

    if (newLevel > level) {
      level = newLevel;
      showMessage("LEVEL " + level + "!");
    }

    if (activeMode !== "time") savedBestLevel = Math.max(savedBestLevel, level);
    const liveScore = Math.floor(distance) + coins * 10;
    if (activeMode === "score" && liveScore > bestScore) {
      bestScore = liveScore;
      localStorage.setItem("escapeScoreBest", bestScore);
    }

    // Speed increases with each level
    let speed = activeMode === "score"
      ? Math.min(36, 18 + level * 0.18)
      : 18 + level * 0.18;

    if (currentCharacter.power === "speed" && abilityTimer > 0) {
      speed *= 1.7;
    }

    if (frozenTime) {
      speed *= 0.3;
    }

    if (dashMode) {
      speed *= 2;
    }

    // Boss level check: boss appears at levels 10, 20, 30...100
    if (
      !bossActive &&
      level % 10 === 0 &&
      level !== lastBossDefeated
    ) {
      createBoss();
    }

    // Distance only advances outside boss fights
    if (!bossActive) {
      distance += delta * 10 * (speed / 18);
    }
    
    // Keep the game moving visually
    if (!bossActive) {
      laneLines.forEach((line) => {
        line.position.z += speed * delta;
    
        if (line.position.z > 10) {
          line.position.z -= 120;
        }
      });
    }

    // Player movement
    player.position.x = THREE.MathUtils.lerp(
      player.position.x,
      lanePositions[lane],
      delta * 12
    );

    if (jumping) {
      player.position.y += jumpVelocity * delta;
      jumpVelocity -= 20 * delta;

      if (player.position.y <= 0) {
        player.position.y = 0;
        jumping = false;
        jumpVelocity = 0;
        jumpCount = 0;
      }
    }

    if (sliding) {
      slideTimer -= delta;

      if (slideTimer <= 0) {
        sliding = false;
        player.scale.y = 1;
      }
    }

    // Running animation
    if (!jumping && !sliding) {
      leftLeg.rotation.x = Math.sin(runTime * 12) * 0.65;
      rightLeg.rotation.x = -Math.sin(runTime * 12) * 0.65;
      leftArm.rotation.x = -Math.sin(runTime * 12) * 0.5;
      rightArm.rotation.x = Math.sin(runTime * 12) * 0.5;
    }

    // Spawn obstacles and coins only outside boss fights
    if (!bossActive) {
      spawnTimer += delta;
      coinTimer += delta;

      const obstacleDelay = Math.max(0.55, 1.2 - level * 0.005);

      if (spawnTimer > obstacleDelay) {
        createObstacle();
        spawnTimer = 0;
      }

      if (coinTimer > 0.65) {
        createCoin();
        coinTimer = 0;
      }
    }

    // Move and check obstacles
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];

      obstacle.mesh.position.z += speed * delta;

      const closeHorizontally =
        Math.abs(obstacle.mesh.position.z - player.position.z) < 1 &&
        Math.abs(obstacle.mesh.position.x - player.position.x) < 1.2;

      // Compare the player's vertical space with the obstacle's actual height.
      // A high enough jump clears blocks/walls; sliding lowers the player below barriers.
      const playerBottom = player.position.y;
      const playerHeight = sliding ? 1.0 : 2.8;
      const playerTop = playerBottom + playerHeight;
      const obstacleBottom = obstacle.mesh.position.y - obstacle.height / 2;
      const obstacleTop = obstacle.mesh.position.y + obstacle.height / 2;
      const verticalOverlap = playerBottom < obstacleTop && playerTop > obstacleBottom;
      const touching = closeHorizontally && verticalOverlap;

      if (touching && !obstacle.hit) {
        if (fireMode) {
          createParticles(obstacle.mesh.position.clone(), 0xff6b00);
          scene.remove(obstacle.mesh);
          obstacles.splice(i, 1);
          continue;
        }

        if (obstacle.type === "wall" && currentCharacter.power === "breaker" && fireMode) {
          scene.remove(obstacle.mesh);
          obstacles.splice(i, 1);
          continue;
        }

        obstacle.hit = true;
        damagePlayer();
      }

      if (obstacle.mesh.position.z > 12) {
        scene.remove(obstacle.mesh);
        obstacles.splice(i, 1);
      }
    }

    // Move and collect coins
    for (let i = coinObjects.length - 1; i >= 0; i--) {
      const coin = coinObjects[i];

      coin.position.z += speed * delta;
      coin.rotation.z += delta * 5;

      if (magnetMode) {
        const distanceToPlayer = coin.position.distanceTo(
          player.position.clone().add(new THREE.Vector3(0, 1.4, 0))
        );

        if (distanceToPlayer < 14) {
          coin.position.x = THREE.MathUtils.lerp(
            coin.position.x,
            player.position.x,
            delta * 5
          );

          coin.position.y = THREE.MathUtils.lerp(
            coin.position.y,
            player.position.y + 1.4,
            delta * 5
          );
        }
      }

      if (
        Math.abs(coin.position.z - player.position.z) < 1.3 &&
        Math.abs(coin.position.x - player.position.x) < 1.2
      ) {
        collectCoin(coin, i);
        continue;
      }

      if (coin.position.z > 12) {
        scene.remove(coin);
        coinObjects.splice(i, 1);
      }
    }

    // Boss fight
    if (bossActive && boss) {
      boss.position.x = Math.sin(runTime * 1.5) * 2;
      if (boss.userData.reactor) {
        const pulse = 1 + Math.sin(runTime * 6) * 0.12;
        boss.userData.reactor.scale.setScalar(pulse);
      }

      bossAttackTimer += delta;

      if (bossAttackTimer > 1.5) {
        bossAttack();
        bossAttackTimer = 0;
      }

      // Player projectiles
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const projectile = projectiles[i];

        projectile.position.z -= 35 * delta;

        if (projectile.position.z < -20) {
          const damage = extraDamage ? 30 : 10;

          damageBoss(damage);
          createParticles(projectile.position.clone(), 0x38e8ff);

          scene.remove(projectile);
          projectiles.splice(i, 1);
          continue;
        }

        if (projectile.position.z < -35) {
          scene.remove(projectile);
          projectiles.splice(i, 1);
        }
      }

      // Boss projectiles
      for (let i = bossProjectiles.length - 1; i >= 0; i--) {
        const projectile = bossProjectiles[i];

        projectile.position.z += 12 * delta;

        if (
          Math.abs(projectile.position.z - player.position.z) < 0.8 &&
          Math.abs(projectile.position.x - player.position.x) < 0.8
        ) {
          damagePlayer();

          scene.remove(projectile);
          bossProjectiles.splice(i, 1);
          continue;
        }

        if (projectile.position.z > 10) {
          scene.remove(projectile);
          bossProjectiles.splice(i, 1);
        }
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];

      particle.life -= delta;
      particle.mesh.position.addScaledVector(particle.velocity, delta);
      particle.velocity.y -= 8 * delta;

      if (particle.life <= 0) {
        scene.remove(particle.mesh);
        particles.splice(i, 1);
      }
    }

    // Win after defeating the level 100 boss
    if (activeMode === "classic" && level >= 100 && lastBossDefeated === 100) {
      endGame(true);
    }

    updateHUD();
  }

  renderer.render(scene, camera);
}

// --------------------------------------------------
// WINDOW RESIZE
// --------------------------------------------------

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
});

// --------------------------------------------------
// STARTUP
// --------------------------------------------------

loadModeProfile("classic");
setCharacter(selectedCharacter);
checkAutomaticUnlock();
updateCharacterAppearance();
renderShop();
updateHUD();
animate();