import * as THREE from "three";

const WORLD_RADIUS = 78;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function terrainHeight(x, z) {
  const r = Math.sqrt(x * x + z * z);
  if (r >= WORLD_RADIUS) return -3.2;
  const island = 1 - smoothstep(48, WORLD_RADIUS, r);
  const hills = Math.sin(x * 0.075) * 2.4 + Math.cos(z * 0.09) * 1.8 + Math.sin((x + z) * 0.045) * 3.2;
  const ridge = Math.max(0, Math.sin((x * 0.7 - z * 0.42) * 0.07)) * 7;
  return Math.max(-2.4, island * (2.5 + hills + ridge) - 2.4);
}

function seededRandom(seed = 19) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeTree(x, z, scale, palette, random) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.36 * scale, 2.5 * scale, 7),
    palette.trunk
  );
  trunk.position.y = 1.25 * scale;
  trunk.castShadow = true;
  group.add(trunk);
  const crownCount = 3;
  for (let i = 0; i < crownCount; i += 1) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry((1.35 - i * 0.16) * scale, 1),
      palette.leaves[i % palette.leaves.length]
    );
    crown.position.set((random() - 0.5) * 0.55 * scale, (2.45 + i * 0.62) * scale, (random() - 0.5) * 0.5 * scale);
    crown.scale.set(1, 0.9 + random() * 0.25, 1);
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  }
  group.position.set(x, terrainHeight(x, z), z);
  group.rotation.y = random() * Math.PI * 2;
  return group;
}

function makeResourceNode(id, type, x, z, palette) {
  const group = new THREE.Group();
  group.userData = { id, type, gathered: false };
  if (type === "wood") {
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.25, 8), palette.wood);
    stump.position.y = 0.62;
    stump.castShadow = true;
    group.add(stump);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.055, 6, 16), palette.ring);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 1.27;
    group.add(ring);
  } else if (type === "stone") {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), palette.stone);
    rock.scale.set(1.15, 0.78, 0.92);
    rock.position.y = 0.68;
    rock.rotation.set(0.1, 0.4, -0.08);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  } else {
    for (let i = 0; i < 3; i += 1) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.72 - i * 0.1, 0), palette.crystal);
      crystal.position.set((i - 1) * 0.52, 0.85 + (i % 2) * 0.45, (i % 2 ? 0.18 : -0.16));
      crystal.rotation.z = 0.12 * (i - 1);
      crystal.castShadow = true;
      group.add(crystal);
    }
  }
  group.position.set(x, terrainHeight(x, z), z);
  return group;
}

export class IslandWorld {
  constructor(scene) {
    this.scene = scene;
    this.resourceNodes = [];
    this.solidColliders = [];
    this.palette = {
      grass: new THREE.MeshStandardMaterial({ color: 0x648f63, roughness: 1, vertexColors: true }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x684a35, roughness: 1 }),
      leaves: [0x477c59, 0x5f9365, 0x3d7053].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95 })),
      wood: new THREE.MeshStandardMaterial({ color: 0x9b704b, roughness: 0.9 }),
      ring: new THREE.MeshStandardMaterial({ color: 0xd7b47a, roughness: 0.75 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x777e7c, roughness: 0.95 }),
      crystal: new THREE.MeshStandardMaterial({ color: 0x74e1d4, emissive: 0x176f68, emissiveIntensity: 0.8, roughness: 0.24, metalness: 0.12 })
    };
    this.buildTerrain();
    this.buildOcean();
    this.buildEnvironment();
    this.buildResources();
    this.buildCamp();
  }

  buildTerrain() {
    const geometry = new THREE.PlaneGeometry(160, 160, 160, 160);
    geometry.rotateX(-Math.PI / 2);
    const positions = geometry.attributes.position;
    const colors = [];
    const sand = new THREE.Color(0xc6b58a);
    const grass = new THREE.Color(0x648f63);
    const rock = new THREE.Color(0x777d72);
    const color = new THREE.Color();
    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const y = terrainHeight(x, z);
      positions.setY(i, y);
      const shore = smoothstep(-1.6, 0.4, y);
      color.copy(sand).lerp(grass, shore);
      if (y > 7) color.lerp(rock, smoothstep(7, 13, y) * 0.8);
      colors.push(color.r, color.g, color.b);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const terrain = new THREE.Mesh(geometry, this.palette.grass);
    terrain.receiveShadow = true;
    terrain.name = "island-terrain";
    this.scene.add(terrain);
    this.terrain = terrain;
  }

  buildOcean() {
    const ocean = new THREE.Mesh(
      new THREE.CircleGeometry(190, 96),
      new THREE.MeshStandardMaterial({ color: 0x286b78, roughness: 0.28, metalness: 0.08 })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -2.3;
    ocean.receiveShadow = true;
    this.scene.add(ocean);
    const horizon = new THREE.Mesh(
      new THREE.SphereGeometry(260, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x9bbab0, side: THREE.BackSide })
    );
    horizon.position.y = 26;
    this.scene.add(horizon);
  }

  buildEnvironment() {
    const random = seededRandom(42);
    for (let i = 0; i < 115; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 19 + random() * 43;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) < 10 && z > -9 && z < 14) continue;
      if (Math.sqrt(x * x + z * z) > 69) continue;
      const scale = 0.75 + random() * 0.65;
      this.scene.add(makeTree(x, z, scale, this.palette, random));
      this.solidColliders.push({ x, z, radius: 0.72 * scale });
    }
    const pathMaterial = new THREE.MeshStandardMaterial({ color: 0xb4a27a, roughness: 1 });
    for (let i = 0; i < 18; i += 1) {
      const x = -7 + i * 0.8;
      const z = 10 + Math.sin(i * 0.3) * 2.1;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 + random() * 0.35, 0), pathMaterial);
      stone.position.set(x, terrainHeight(x, z) + 0.04, z);
      stone.scale.y = 0.16;
      stone.rotation.y = random() * Math.PI;
      this.scene.add(stone);
    }
    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(8, 48),
      new THREE.MeshPhysicalMaterial({ color: 0x3b9a9b, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.88 })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.scale.set(1.3, 0.75, 1);
    pond.position.set(27, terrainHeight(27, -18) + 0.08, -18);
    this.scene.add(pond);
  }

  buildResources() {
    const placements = [
      ["wood-01", "wood", -13, 8], ["wood-02", "wood", -19, 18], ["wood-03", "wood", 7, 27],
      ["wood-04", "wood", 25, 11], ["wood-05", "wood", -31, -5], ["wood-06", "wood", 39, -7],
      ["stone-01", "stone", 17, -4], ["stone-02", "stone", 22, -10], ["stone-03", "stone", -34, 24],
      ["stone-04", "stone", 42, 17], ["stone-05", "stone", -42, -18],
      ["crystal-01", "crystal", -43, 31], ["crystal-02", "crystal", -48, 26], ["crystal-03", "crystal", -39, 37]
    ];
    for (const [id, type, x, z] of placements) {
      const node = makeResourceNode(id, type, x, z, this.palette);
      this.resourceNodes.push(node);
      this.solidColliders.push({ id, x, z, radius: 0.82 });
      this.scene.add(node);
    }
  }

  buildCamp() {
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.8, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x8b7457, roughness: 0.95 }));
    platform.position.set(0, terrainHeight(0, 0) + 0.12, 0);
    platform.receiveShadow = true;
    platform.castShadow = true;
    this.scene.add(platform);
    const beacon = new THREE.Group();
    beacon.userData = { id: "beacon", type: "beacon" };
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 1.1, 8), new THREE.MeshStandardMaterial({ color: 0x5b625b, roughness: 0.65 }));
    base.position.y = 0.65;
    base.castShadow = true;
    beacon.add(base);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.58, 1), new THREE.MeshStandardMaterial({ color: 0x4e7774, emissive: 0x102d2b, emissiveIntensity: 0.3, roughness: 0.2 }));
    core.position.y = 1.65;
    beacon.add(core);
    beacon.position.set(0, terrainHeight(0, 0) + 0.35, -1.7);
    this.scene.add(beacon);
    this.beacon = beacon;
  }

  dispose() {
    this.scene.traverse((object) => {
      if (object.isMesh) {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material?.dispose();
      }
    });
  }
}

export const ISLAND_RADIUS = WORLD_RADIUS;