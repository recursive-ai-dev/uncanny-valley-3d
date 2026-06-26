import * as THREE from "three";

// Villager responses for interactions
export const villagerResponses = [
  "The villager opens their mouth. Only the field answers, rustling behind you.",
  "They stare past your shoulder and slowly shake their head. No words come.",
  "For a second every villager turns toward the well. Then they all look away.",
  "They press one finger to their lips, but there is no sound to hush.",
  "Their eyes follow you. Their face offers nothing you can call speech.",
];

/**
 * Deterministic random number generator
 */
export function seededRandom(seed: number = 7) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/**
 * Creates a house with the given parameters
 */
export function makeHouse(
  x: number,
  z: number,
  rotation: number,
  scale: number,
  wallColor: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  group.scale.setScalar(scale);

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: wallColor,
    roughness: 0.95,
  });
  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0x211918,
    roughness: 1,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.6,
  });

  // Walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 4.8), wallMaterial);
  walls.position.y = 1.6;
  walls.castShadow = true;
  walls.receiveShadow = true;
  group.add(walls);

  // Roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.4, 4), roofMaterial);
  roof.position.y = 4;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  // Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.8, 0.08), darkMaterial);
  door.position.set(0, 0.9, -2.45);
  group.add(door);

  // Windows
  for (const side of [-1, 1]) {
    const window = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.1), darkMaterial);
    window.position.set(side * 1.45, 2, -2.5);
    group.add(window);
  }

  // Subtle lean effect based on position
  const lean = new THREE.Vector3(0.04 * Math.sin(x), 0, 0.04 * Math.cos(z));
  walls.rotation.set(lean.x, 0, lean.z);
  roof.rotation.z = -lean.x * 2;

  return group;
}

/**
 * Creates a villager character
 */
export function makeVillager(
  label: string,
  x: number,
  z: number,
  color: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.userData.baseY = 0;
  group.userData.label = label;

  const clothMaterial = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const skinMaterial = new THREE.MeshStandardMaterial({ color: 0xd8cfbd, roughness: 1 });
  const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x090909, roughness: 0.4 });

  // Body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 1.35, 12), clothMaterial);
  body.position.y = 0.78;
  body.castShadow = true;
  group.add(body);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 18), skinMaterial);
  head.scale.set(0.82, 1.22, 0.76);
  head.position.y = 1.62;
  head.castShadow = true;
  group.add(head);

  // Eyes and arms
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMaterial);
    eye.position.set(side * 0.12, 1.68, -0.27);
    group.add(eye);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.18, 8), clothMaterial);
    arm.position.set(side * 0.47, 0.75, -0.02);
    arm.rotation.z = side * 0.16;
    arm.castShadow = true;
    group.add(arm);
  }

  return group;
}

/**
 * Creates a tree with the given parameters
 */
export function makeTree(
  x: number,
  z: number,
  scale: number,
  bend: number
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x2d2119, roughness: 1 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x1d3520, roughness: 1 });

  // Trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.2, 9), trunkMaterial);
  trunk.position.y = 1.6;
  trunk.rotation.z = bend;
  trunk.castShadow = true;
  group.add(trunk);

  // Crown (leaves)
  for (let index = 0; index < 3; index += 1) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15 - index * 0.16, 1),
      leafMaterial
    );
    crown.position.set((index - 1) * 0.52, 3.05 + index * 0.32, -0.1 * index);
    crown.castShadow = true;
    group.add(crown);
  }

  return group;
}

/**
 * Creates the village sign
 */
export function makeSign(): THREE.Group {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 1 });
  const chalk = new THREE.MeshStandardMaterial({ color: 0xc7c0a4, roughness: 1 });

  // Post
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.8, 0.18), wood);
  post.position.y = 0.9;
  group.add(post);

  // Board
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.72, 0.16), wood);
  board.position.y = 1.55;
  board.rotation.z = -0.08;
  group.add(board);

  // Chalk marks
  const mark = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 0.03), chalk);
  mark.position.set(0, 1.58, -0.1);
  mark.rotation.z = -0.08;
  group.add(mark);

  const smallerMark = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.03), chalk);
  smallerMark.position.set(0.1, 1.38, -0.1);
  smallerMark.rotation.z = 0.04;
  group.add(smallerMark);

  group.position.set(-4.5, 0, -25.5);
  group.rotation.y = -0.32;
  return group;
}

/**
 * Creates the well
 */
export function makeWell(): THREE.Group {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x626058, roughness: 1 });
  const black = new THREE.MeshStandardMaterial({ color: 0x020304, roughness: 0.4 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x2d2119, roughness: 1 });

  // Stone wall
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.55, 0.95, 18, 1, true), stone);
  wall.position.y = 0.48;
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  // Water
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.22, 24), black);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.12;
  group.add(water);

  // Wooden posts
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), wood);
    post.position.set(side * 1.15, 1.25, 0);
    group.add(post);
  }

  // Beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.16, 0.16), wood);
  beam.position.y = 2.38;
  group.add(beam);

  group.position.set(0, 0, -48);
  return group;
}

/**
 * Creates the ground plane
 */
export function makeGround(): THREE.Mesh {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 180, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x303f22, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}

/**
 * Creates the path
 */
export function makePath(): THREE.Mesh {
  const pathMaterial = new THREE.MeshStandardMaterial({ color: 0x5d4d35, roughness: 1 });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 95), pathMaterial);
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.018, -24);
  return path;
}

/**
 * Creates the village square
 */
export function makeSquare(): THREE.Mesh {
  const pathMaterial = new THREE.MeshStandardMaterial({ color: 0x5d4d35, roughness: 1 });
  const square = new THREE.Mesh(new THREE.CircleGeometry(18, 48), pathMaterial);
  square.rotation.x = -Math.PI / 2;
  square.position.set(0, 0.02, -48);
  return square;
}

/**
 * Creates instanced grass
 */
export function makeGrass(random: () => number): THREE.InstancedMesh {
  const grassGeometry = new THREE.PlaneGeometry(0.14, 1.05);
  grassGeometry.translate(0, 0.52, 0);
  const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x4e6b31,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  const grass = new THREE.InstancedMesh(grassGeometry, grassMaterial, 2600);
  const dummy = new THREE.Object3D();

  for (let index = 0; index < 2600; index += 1) {
    const x = random() * 160 - 80;
    const z = random() * 130 - 84;
    const nearPath = Math.abs(x) < 3.1 && z < 22 && z > -72;
    const villageSquare = Math.hypot(x, z + 48) < 17.2;
    dummy.position.set(x, 0.025, z);
    dummy.rotation.set(0, random() * Math.PI, (random() - 0.5) * 0.16);
    const height = nearPath || villageSquare ? 0.22 + random() * 0.26 : 0.52 + random() * 1.25;
    dummy.scale.set(0.8 + random() * 1.8, height, 0.8 + random() * 0.6);
    dummy.updateMatrix();
    grass.setMatrixAt(index, dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate = true;
  return grass;
}

/**
 * Creates swaying reeds
 */
export function makeReeds(random: () => number, count: number = 150): THREE.Mesh[] {
  const swayers: THREE.Mesh[] = [];
  const reedMaterial = new THREE.MeshStandardMaterial({
    color: 0x6f7d43,
    roughness: 1,
    side: THREE.DoubleSide,
  });
  const reedGeometry = new THREE.PlaneGeometry(0.18, 1.8);
  reedGeometry.translate(0, 0.9, 0);

  for (let index = 0; index < count; index += 1) {
    const reed = new THREE.Mesh(reedGeometry, reedMaterial);
    reed.position.set(random() * 120 - 60, 0.03, random() * 96 - 70);
    reed.rotation.y = random() * Math.PI;
    reed.scale.setScalar(0.7 + random() * 0.9);
    swayers.push(reed);
  }

  return swayers;
}
