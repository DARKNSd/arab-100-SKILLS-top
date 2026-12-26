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
    new THREE.CylinderGeometry(0.2 * scale, 0.34 * scale, 2.65 * scale, 8),
    palette.trunk
  );
  trunk.position.y = 1.3 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  for (const side of [-1, 1]) {
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07 * scale, 0.12 * scale, 1.05 * scale, 6),
      palette.trunk
    );
    branch.position.set(side * 0.48 * scale, 1.95 * scale, 0.02 * scale);
    branch.rotation.z = side * -0.62;
    branch.castShadow = true;
    group.add(branch);
  }

  const crownCount = 4;
  for (let i = 0; i < crownCount; i += 1) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry((1.34 - i * 0.13) * scale, 1),
      palette.leaves[i % palette.leaves.length]
    );
    crown.position.set(
      (random() - 0.5) * 0.72 * scale,
      (2.35 + i * 0.5) * scale,
      (random() - 0.5) * 0.66 * scale
    );
    crown.scale.set(1.05, 0.9 + random() * 0.22, 1);
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  }

  group.position.set(x, terrainHeight(x, z), z);
  group.rotation.y = random() * Math.PI * 2;
  group.scale.setScalar(0.96 + random() * 0.08);
  return group;
}

function makeResourceNode(id, type, x, z, palette) {
  const group = new THREE.Group();
  group.userData = { id, type, gathered: false, baseY: terrainHeight(x, z) };

  if (type === "wood") {
    for (let i = 0; i < 3; i += 1) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 1.55, 10), palette.wood);
      log.rotation.z = Math.PI / 2;
      log.position.set(0, 0.32 + (i === 2 ? 0.44 : 0), (i - 1) * 0.34);
      log.castShadow = true;
      log.receiveShadow = true;
      group.add(log);

      for (const side of [-1, 1]) {
        const cut = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.018, 10), palette.ring);
        cut.rotation.z = Math.PI / 2;
        cut.position.set(side * 0.78, log.position.y, log.position.z);
        group.add(cut);
      }
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 6, 14), palette.rope);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(0, 0.45, 0.35);
    group.add(tie);
  } else if (type === "stone") {
    const rocks = [
      { p: [-0.55, 0.43, 0.08], s: [0.83, 0.64, 0.76], r: [0.1, 0.2, -0.12] },
      { p: [0.42, 0.48, -0.18], s: [0.72, 0.7, 0.78], r: [-0.08, 0.7, 0.14] },
      { p: [0.03, 0.92, 0.12], s: [0.58, 0.72, 0.6], r: [0.12, 0.3, -0.08] }
    ];
    for (const rockData of rocks) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.78, 1), palette.stone);
      rock.position.set(...rockData.p);
      rock.scale.set(...rockData.s);
      rock.rotation.set(...rockData.r);
      rock.castShadow = true;
      rock.receiveShadow = true;
      group.add(rock);
    }
    const vein = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 5, 16), palette.stoneVein);
    vein.position.set(0.1, 0.88, 0.43);
    vein.rotation.set(0.7, 0.2, -0.3);
    group.add(vein);
  } else {
    const crystalMaterial = palette.crystal;
    for (let i = 0; i < 5; i += 1) {
      const height = 1.15 + (i % 3) * 0.34;
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMaterial);
      crystal.scale.set(0.65, height, 0.68);
      crystal.position.set((i - 2) * 0.34, height * 0.61, (i % 2 ? 0.16 : -0.14));
      crystal.rotation.z = (i - 2) * 0.11;
      crystal.rotation.x = (i % 2 ? 0.1 : -0.08);
      crystal.castShadow = true;
      group.add(crystal);
    }
    const glow = new THREE.PointLight(0x70eadf, 1.25, 5.5, 2);
    glow.position.set(0, 1.2, 0);
    group.add(glow);
  }

  group.position.set(x, group.userData.baseY, z);
  return group;
}

export class IslandWorld {
  constructor(scene) {
    this.scene = scene;
    this.resourceNodes = [];
    this.solidColliders = [];
    this.palette = {
      grass: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, vertexColors: true }),
      trunk: new THREE.MeshStandardMaterial({ color: 0x654431, roughness: 0.98 }),
      leaves: [0x477d59, 0x5c9364, 0x397351, 0x75a36b].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.94 })),
      wood: new THREE.MeshStandardMaterial({ color: 0x9b6842, roughness: 0.88 }),
      rope: new THREE.MeshStandardMaterial({ color: 0xd3b27d, roughness: 0.92 }),
      ring: new THREE.MeshStandardMaterial({ color: 0xd6b77b, roughness: 0.72 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x858d87, roughness: 0.96 }),
      stoneVein: new THREE.MeshStandardMaterial({ color: 0xc5c3aa, roughness: 0.8 }),
      crystal: new THREE.MeshStandardMaterial({ color: 0x77e4d8, emissive: 0x1a8c82, emissiveIntensity: 1.2, roughness: 0.2, metalness: 0.16 })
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
    const sand = new THREE.Color(0xdcc697);
    const grass = new THREE.Color(0x5b9367);
    const grassLight = new THREE.Color(0x78a66e);
    const rock = new THREE.Color(0x899184);
    const color = new THREE.Color();

    for (let i = 0; i < positions.count; i += 1) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const y = terrainHeight(x, z);
      positions.setY(i, y);
      const shore = smoothstep(-1.65, 0.55, y);
      const patch = (Math.sin(x * 0.19 + z * 0.11) + Math.cos(z * 0.16 - x * 0.07)) * 0.5;
      color.copy(sand).lerp(grass, shore);
      color.lerp(grassLight, clamp(patch * 0.15 + 0.08, 0, 0.16) * shore);
      if (y > 7) color.lerp(rock, smoothstep(7, 13, y) * 0.78);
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
      new THREE.CircleGeometry(190, 128),
      new THREE.MeshPhysicalMaterial({
        color: 0x2d7e87,
        roughness: 0.2,
        metalness: 0.06,
        clearcoat: 0.72,
        clearcoatRoughness: 0.24
      })
    );
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -2.3;
    ocean.receiveShadow = true;
    ocean.name = "surrounding-ocean";
    this.scene.add(ocean);
    this.ocean = ocean;

    const skyGeometry = new THREE.SphereGeometry(260, 48, 32);
    const skyPositions = skyGeometry.attributes.position;
    const skyColors = [];
    const low = new THREE.Color(0x99c4b7);
    const mid = new THREE.Color(0x8cb8b6);
    const high = new THREE.Color(0x527f83);
    const skyColor = new THREE.Color();
    for (let i = 0; i < skyPositions.count; i += 1) {
      const height = skyPositions.getY(i) / 260;
      if (height < 0.08) skyColor.copy(low).lerp(mid, smoothstep(-0.5, 0.08, height));
      else skyColor.copy(mid).lerp(high, smoothstep(0.08, 0.95, height));
      skyColors.push(skyColor.r, skyColor.g, skyColor.b);
    }
    skyGeometry.setAttribute("color", new THREE.Float32BufferAttribute(skyColors, 3));
    const sky = new THREE.Mesh(
      skyGeometry,
      new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true })
    );
    sky.position.y = 26;
    sky.name = "island-sky-dome";
    this.scene.add(sky);
    this.sky = sky;
  }

  buildEnvironment() {
    const random = seededRandom(42);
    for (let i = 0; i < 125; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 19 + random() * 43;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) < 10 && z > -9 && z < 14) continue;
      if (Math.sqrt(x * x + z * z) > 69) continue;
      const scale = 0.74 + random() * 0.7;
      this.scene.add(makeTree(x, z, scale, this.palette, random));
      this.solidColliders.push({ x, z, radius: 0.78 * scale });
    }

    const pathMaterial = new THREE.MeshStandardMaterial({ color: 0xb5a078, roughness: 1 });
    for (let i = 0; i < 22; i += 1) {
      const x = -8 + i * 0.78;
      const z = 10 + Math.sin(i * 0.28) * 2.1;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + random() * 0.34, 0), pathMaterial);
      stone.position.set(x, terrainHeight(x, z) + 0.04, z);
      stone.scale.y = 0.15;
      stone.rotation.y = random() * Math.PI;
      this.scene.add(stone);
    }

    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(8, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0x58b6ad,
        roughness: 0.14,
        metalness: 0.04,
        clearcoat: 0.95,
        transparent: true,
        opacity: 0.9
      })
    );
    pond.rotation.x = -Math.PI / 2;
    pond.scale.set(1.3, 0.75, 1);
    pond.position.set(27, terrainHeight(27, -18) + 0.08, -18);
    this.scene.add(pond);
    this.pond = pond;

    this.buildGroundDetails(random);
  }

  buildGroundDetails(random) {
    const bladeGeometry = new THREE.ConeGeometry(0.065, 0.28, 4);
    const bladeMaterial = new THREE.MeshStandardMaterial({ color: 0x78a96d, roughness: 1 });
    const grass = new THREE.InstancedMesh(bladeGeometry, bladeMaterial, 760);
    grass.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    let placed = 0;
    let attempts = 0;

    while (placed < grass.count && attempts < 4200) {
      attempts += 1;
      const angle = random() * Math.PI * 2;
      const radius = 9 + random() * 53;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = terrainHeight(x, z);
      if (y < -0.8) continue;
      if (Math.abs(x) < 11 && z > -10 && z < 25) continue;
      if (x > 16 && x < 38 && z > -30 && z < -8) continue;
      const scale = 0.55 + random() * 0.9;
      dummy.position.set(x, y + 0.13 * scale, z);
      dummy.rotation.set((random() - 0.5) * 0.18, random() * Math.PI, (random() - 0.5) * 0.18);
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      grass.setMatrixAt(placed, dummy.matrix);
      tint.setHSL(0.27 + random() * 0.055, 0.25 + random() * 0.22, 0.38 + random() * 0.16);
      grass.setColorAt(placed, tint);
      placed += 1;
    }
    grass.count = placed;
    grass.castShadow = false;
    grass.receiveShadow = false;
    this.scene.add(grass);
    this.grassDetails = grass;

    const flowerGeometry = new THREE.SphereGeometry(0.075, 7, 5);
    const flowerMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, vertexColors: true });
    const flowers = new THREE.InstancedMesh(flowerGeometry, flowerMaterial, 72);
    const flowerColors = [0xf0d28e, 0xf0e9d0, 0xd9b9df, 0xe9a78c].map((hex) => new THREE.Color(hex));
    for (let i = 0; i < flowers.count; i += 1) {
      const angle = random() * Math.PI * 2;
      const radius = 13 + random() * 42;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = terrainHeight(x, z);
      dummy.position.set(x, y + 0.2, z);
      dummy.rotation.set(0, random() * Math.PI, 0);
      const scale = 0.65 + random() * 0.7;
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
      flowers.setColorAt(i, flowerColors[Math.floor(random() * flowerColors.length)]);
    }
    flowers.castShadow = false;
    this.scene.add(flowers);
    this.flowers = flowers;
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
      this.solidColliders.push({ id, x, z, radius: type === "crystal" ? 1.05 : 0.92 });
      this.scene.add(node);
    }
  }

  buildCamp() {
    const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x887456, roughness: 0.88 });
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.9, 0.52, 16), platformMaterial);
    platform.position.set(0, terrainHeight(0, 0) + 0.12, 0);
    platform.receiveShadow = true;
    platform.castShadow = true;
    this.scene.add(platform);

    const platformTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.24, 4.32, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0xb49a70, roughness: 0.9 })
    );
    platformTop.position.set(0, terrainHeight(0, 0) + 0.42, 0);
    platformTop.receiveShadow = true;
    this.scene.add(platformTop);

    const border = new THREE.Mesh(
      new THREE.TorusGeometry(4.38, 0.11, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0xd2b17a, roughness: 0.68, metalness: 0.16 })
    );
    border.rotation.x = Math.PI / 2;
    border.position.set(0, terrainHeight(0, 0) + 0.48, 0);
    this.scene.add(border);

    const beacon = new THREE.Group();
    beacon.userData = { id: "beacon", type: "beacon" };
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.18, 1.15, 10),
      new THREE.MeshStandardMaterial({ color: 0x59635b, roughness: 0.68 })
    );
    base.position.y = 0.65;
    base.castShadow = true;
    base.receiveShadow = true;
    beacon.add(base);

    // Keep the luminous core as child index 1; game-state restoration updates it.
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 1),
      new THREE.MeshStandardMaterial({ color: 0x63958d, emissive: 0x1b4842, emissiveIntensity: 0.58, roughness: 0.18, metalness: 0.14 })
    );
    core.position.y = 1.72;
    core.castShadow = true;
    beacon.add(core);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.075, 8, 24), this.palette.ring);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.18;
    beacon.add(collar);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.035, 6, 36), this.palette.ring);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.73;
    beacon.add(halo);
    this.beaconHalo = halo;

    for (let i = 0; i < 4; i += 1) {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.12, 0.8, 7),
        new THREE.MeshStandardMaterial({ color: 0xa28a62, roughness: 0.72 })
      );
      const angle = (i / 4) * Math.PI * 2;
      pillar.position.set(Math.cos(angle) * 0.83, 0.82, Math.sin(angle) * 0.83);
      pillar.castShadow = true;
      beacon.add(pillar);
    }

    const beaconLight = new THREE.PointLight(0x72d9bd, 1.25, 13, 2);
    beaconLight.position.y = 2.1;
    beacon.add(beaconLight);

    beacon.position.set(0, terrainHeight(0, 0) + 0.43, -1.7);
    this.scene.add(beacon);
    this.beacon = beacon;
    this.beaconCore = core;
    this.beaconLight = beaconLight;
  }

  update(delta, elapsedTime) {
    for (const node of this.resourceNodes) {
      if (node.userData.type !== "crystal" || node.userData.gathered) continue;
      node.rotation.y += delta * 0.16;
      node.position.y = node.userData.baseY + Math.sin(elapsedTime * 1.7 + node.position.x) * 0.045;
    }
    if (this.beaconCore) {
      this.beaconCore.rotation.y += delta * 0.42;
      this.beaconCore.position.y = 1.72 + Math.sin(elapsedTime * 1.5) * 0.07;
      this.beaconHalo.rotation.z += delta * 0.28;
      this.beaconLight.intensity = 1.15 + Math.sin(elapsedTime * 2.2) * 0.12;
    }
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