import * as THREE from "three";
import { terrainHeight, ISLAND_RADIUS } from "../world/IslandWorld.js";

export class PlayerController {
  constructor(scene, camera, domElement, solidColliders = []) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.solidColliders = solidColliders;
    this.position = new THREE.Vector3(0, terrainHeight(0, 0) + 0.1, 7);
    this.velocityY = 0;
    this.speed = 8.5;
    this.runMultiplier = 1.55;
    this.jumpSpeed = 8.8;
    this.gravity = 23;
    this.grounded = true;
    this.keys = new Set();
    this.mobileInput = new THREE.Vector2();
    this.inputEnabled = true;
    this.touchLook = null;
    this.yaw = 0;
    this.pitch = 0.42;
    this.cameraDistance = 8.5;
    this.animationTime = 0;
    this.createVisual();
    this.bindInput();
  }

  material(color, roughness = 0.82, metalness = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  addMesh(parent, geometry, material, position, scale = null) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  createVisual() {
    this.group = new THREE.Group();
    this.visualRoot = new THREE.Group();
    this.group.add(this.visualRoot);

    const skin = this.material(0xd6a77e, 0.88);
    const coat = this.material(0xb96f3e, 0.86);
    const coatLight = this.material(0xd18a4f, 0.84);
    const trousers = this.material(0x29434a, 0.92);
    const bootLeather = this.material(0x49382c, 0.9);
    const bootSole = this.material(0x202d2d, 0.95);
    const canvas = this.material(0x345a52, 0.95);
    const canvasLight = this.material(0x527568, 0.94);
    const brass = this.material(0xd8b36f, 0.42, 0.58);
    const dark = this.material(0x382c27, 0.9);
    const eye = new THREE.MeshStandardMaterial({ color: 0x282723, roughness: 0.45 });

    // Small explorer boots and articulated legs.
    this.legPivots = [];
    for (const side of [-1, 1]) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.19, 0.82, 0);
      this.visualRoot.add(legPivot);
      this.addMesh(legPivot, new THREE.CapsuleGeometry(0.135, 0.43, 4, 8), trousers, [0, -0.25, 0]);
      this.addMesh(legPivot, new THREE.BoxGeometry(0.31, 0.22, 0.43), bootLeather, [0, -0.55, 0.075]);
      this.addMesh(legPivot, new THREE.BoxGeometry(0.32, 0.07, 0.45), bootSole, [0, -0.67, 0.08]);
      this.addMesh(legPivot, new THREE.BoxGeometry(0.29, 0.055, 0.025), brass, [0, -0.48, 0.292]);
      this.legPivots.push(legPivot);
    }

    // A fitted field jacket with a raised collar, seams, and belt.
    this.addMesh(this.visualRoot, new THREE.CapsuleGeometry(0.36, 0.68, 5, 12), coat, [0, 1.31, 0], [1, 1, 0.82]);
    this.addMesh(this.visualRoot, new THREE.SphereGeometry(0.37, 14, 10), coatLight, [0, 1.62, 0.015], [1.02, 0.42, 0.82]);
    this.addMesh(this.visualRoot, new THREE.CylinderGeometry(0.14, 0.16, 0.18, 10), skin, [0, 1.86, 0]);
    const belt = this.addMesh(this.visualRoot, new THREE.TorusGeometry(0.31, 0.045, 7, 24), dark, [0, 0.99, 0], [1, 1, 0.8]);
    belt.rotation.x = Math.PI / 2;
    this.addMesh(this.visualRoot, new THREE.BoxGeometry(0.14, 0.13, 0.055), brass, [0, 1.0, 0.305]);
    for (let i = 0; i < 3; i += 1) {
      this.addMesh(this.visualRoot, new THREE.SphereGeometry(0.035, 8, 6), brass, [0, 1.48 - i * 0.18, 0.295]);
    }

    // Shoulder pieces and swinging arms.
    this.armPivots = [];
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * 0.39, 1.64, 0);
      this.visualRoot.add(arm);
      this.addMesh(arm, new THREE.SphereGeometry(0.19, 10, 8), coatLight, [side * 0.015, 0, 0], [1.08, 0.8, 0.9]);
      this.addMesh(arm, new THREE.CapsuleGeometry(0.13, 0.42, 4, 8), coat, [side * 0.035, -0.29, 0.025]);
      this.addMesh(arm, new THREE.TorusGeometry(0.13, 0.027, 6, 14), brass, [side * 0.04, -0.52, 0.025], [1, 1, 0.9]);
      this.addMesh(arm, new THREE.SphereGeometry(0.12, 10, 8), skin, [side * 0.045, -0.64, 0.04], [0.88, 0.9, 0.86]);
      this.armPivots.push(arm);
    }

    // Head, hair, face, and a practical travel cap.
    this.addMesh(this.visualRoot, new THREE.SphereGeometry(0.295, 18, 14), skin, [0, 2.13, 0.035], [0.96, 1.08, 0.9]);
    this.addMesh(this.visualRoot, new THREE.SphereGeometry(0.30, 14, 9), dark, [0, 2.32, -0.005], [1.02, 0.54, 0.96]);
    for (const side of [-1, 1]) {
      this.addMesh(this.visualRoot, new THREE.SphereGeometry(0.032, 8, 6), eye, [side * 0.105, 2.15, 0.292], [0.8, 1, 0.5]);
    }
    const hatBrim = this.addMesh(this.visualRoot, new THREE.CylinderGeometry(0.37, 0.35, 0.065, 18), canvas, [0, 2.39, 0.015]);
    hatBrim.scale.z = 0.9;
    this.addMesh(this.visualRoot, new THREE.CylinderGeometry(0.235, 0.27, 0.2, 14), canvasLight, [0, 2.48, -0.015]);
    this.addMesh(this.visualRoot, new THREE.TorusGeometry(0.245, 0.018, 6, 16), brass, [0, 2.41, -0.015], [1, 1, 0.9]);

    // Canvas backpack, straps, rolled blanket, and side pouch.
    this.addMesh(this.visualRoot, new THREE.BoxGeometry(0.58, 0.69, 0.28), canvas, [0, 1.39, -0.37]);
    this.addMesh(this.visualRoot, new THREE.BoxGeometry(0.43, 0.19, 0.31), canvasLight, [0, 1.78, -0.38]);
    for (const side of [-1, 1]) {
      const strap = this.addMesh(this.visualRoot, new THREE.BoxGeometry(0.075, 0.72, 0.035), bootLeather, [side * 0.22, 1.43, -0.2]);
      strap.rotation.z = side * -0.11;
    }
    const bedroll = this.addMesh(this.visualRoot, new THREE.CylinderGeometry(0.14, 0.14, 0.62, 10), coatLight, [0, 1.78, -0.56]);
    bedroll.rotation.z = Math.PI / 2;
    this.addMesh(this.visualRoot, new THREE.BoxGeometry(0.22, 0.27, 0.22), bootLeather, [0.37, 1.18, -0.36]);

    this.scene.add(this.group);
  }

  bindInput() {
    this.onKeyDown = (event) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft", "ShiftRight"].includes(event.code)) event.preventDefault();
      if (this.inputEnabled) this.keys.add(event.code);
    };
    this.onKeyUp = (event) => this.keys.delete(event.code);
    this.onBlur = () => {
      this.keys.clear();
      this.mobileInput.set(0, 0);
      this.touchLook = null;
    };
    this.onMouseMove = (event) => {
      if (this.inputEnabled && document.pointerLockElement === this.domElement) {
        this.yaw -= event.movementX * 0.0024;
        this.pitch = THREE.MathUtils.clamp(this.pitch + event.movementY * 0.0018, 0.12, 0.95);
      }
    };
    this.onCanvasClick = () => {
      if (window.matchMedia("(pointer:fine)").matches && document.pointerLockElement !== this.domElement) {
        this.domElement.requestPointerLock?.();
      }
    };
    this.onTouchStart = (event) => {
      if (!this.inputEnabled || event.pointerType !== "touch" || this.touchLook) return;
      this.touchLook = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    this.onTouchMove = (event) => {
      if (!this.inputEnabled || !this.touchLook || event.pointerId !== this.touchLook.id) return;
      const dx = event.clientX - this.touchLook.x;
      const dy = event.clientY - this.touchLook.y;
      this.touchLook.x = event.clientX;
      this.touchLook.y = event.clientY;
      this.yaw -= dx * 0.006;
      this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.004, 0.12, 0.95);
    };
    this.onTouchEnd = (event) => {
      if (this.touchLook && event.pointerId === this.touchLook.id) this.touchLook = null;
    };
    window.addEventListener("keydown", this.onKeyDown, { passive: false });
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    document.addEventListener("mousemove", this.onMouseMove);
    this.domElement.addEventListener("click", this.onCanvasClick);
    this.domElement.addEventListener("pointerdown", this.onTouchStart);
    this.domElement.addEventListener("pointermove", this.onTouchMove);
    this.domElement.addEventListener("pointerup", this.onTouchEnd);
    this.domElement.addEventListener("pointercancel", this.onTouchEnd);
  }

  setMobileInput(x, y) {
    this.mobileInput.set(THREE.MathUtils.clamp(x, -1, 1), THREE.MathUtils.clamp(y, -1, 1));
  }

  setInputEnabled(enabled) {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.mobileInput.set(0, 0);
      this.touchLook = null;
    }
  }

  jump() {
    if (!this.inputEnabled || !this.grounded) return false;
    this.velocityY = this.jumpSpeed;
    this.grounded = false;
    return true;
  }

  update(delta) {
    const forward = this.inputEnabled ? (this.keys.has("KeyW") ? 1 : 0) - (this.keys.has("KeyS") ? 1 : 0) + this.mobileInput.y : 0;
    const strafe = this.inputEnabled ? (this.keys.has("KeyD") ? 1 : 0) - (this.keys.has("KeyA") ? 1 : 0) + this.mobileInput.x : 0;
    if (this.inputEnabled && this.keys.has("Space") && this.grounded) this.jump();

    const direction = new THREE.Vector3(strafe, 0, forward);
    if (direction.lengthSq() > 1) direction.normalize();
    const forwardVector = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const rightVector = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = forwardVector.multiplyScalar(direction.z).add(rightVector.multiplyScalar(direction.x));
    const moving = move.lengthSq() > 0.001;
    const running = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");

    if (moving) {
      move.normalize();
      const distance = this.speed * (running ? this.runMultiplier : 1) * delta;
      let nextX = this.position.x + move.x * distance;
      let nextZ = this.position.z + move.z * distance;
      for (const collider of this.solidColliders) {
        const dx = nextX - collider.x;
        const dz = nextZ - collider.z;
        const minimum = collider.radius + 0.48;
        const separation = Math.hypot(dx, dz);
        if (separation < minimum) {
          const safeDistance = Math.max(separation, 0.001);
          nextX = collider.x + (dx / safeDistance) * minimum;
          nextZ = collider.z + (dz / safeDistance) * minimum;
        }
      }
      this.position.x = nextX;
      this.position.z = nextZ;
      this.group.rotation.y = Math.atan2(move.x, move.z);
    }

    this.velocityY -= this.gravity * delta;
    this.position.y += this.velocityY * delta;
    const ground = terrainHeight(this.position.x, this.position.z) + 0.05;
    if (this.position.y <= ground) {
      this.position.y = ground;
      this.velocityY = 0;
      this.grounded = true;
    }

    const radius = ISLAND_RADIUS - 4;
    const distanceFromCenter = Math.hypot(this.position.x, this.position.z);
    if (distanceFromCenter > radius) {
      this.position.x *= radius / distanceFromCenter;
      this.position.z *= radius / distanceFromCenter;
    }

    const gaitSpeed = running ? 11 : 7.5;
    if (moving) this.animationTime += delta * gaitSpeed;
    const gait = moving && this.grounded ? Math.sin(this.animationTime) : 0;
    this.legPivots[0].rotation.x = THREE.MathUtils.damp(this.legPivots[0].rotation.x, gait * 0.62, 12, delta);
    this.legPivots[1].rotation.x = THREE.MathUtils.damp(this.legPivots[1].rotation.x, -gait * 0.62, 12, delta);
    this.armPivots[0].rotation.x = THREE.MathUtils.damp(this.armPivots[0].rotation.x, -gait * 0.42, 10, delta);
    this.armPivots[1].rotation.x = THREE.MathUtils.damp(this.armPivots[1].rotation.x, gait * 0.42, 10, delta);
    this.visualRoot.position.y = THREE.MathUtils.damp(this.visualRoot.position.y, moving && this.grounded ? Math.abs(Math.sin(this.animationTime * 2)) * 0.035 : 0, 10, delta);
    this.visualRoot.rotation.z = THREE.MathUtils.damp(this.visualRoot.rotation.z, moving && this.grounded ? -strafe * 0.035 : 0, 8, delta);

    this.group.position.copy(this.position);
    const target = this.position.clone().add(new THREE.Vector3(0, 1.35, 0));
    const horizontal = this.cameraDistance * Math.cos(this.pitch);
    const cameraOffset = new THREE.Vector3(
      Math.sin(this.yaw) * horizontal,
      this.cameraDistance * Math.sin(this.pitch),
      Math.cos(this.yaw) * horizontal
    );
    this.camera.position.lerp(target.clone().add(cameraOffset), 1 - Math.exp(-8 * delta));
    this.camera.lookAt(target);
  }

  dispose() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    document.removeEventListener("mousemove", this.onMouseMove);
    this.domElement.removeEventListener("click", this.onCanvasClick);
    this.domElement.removeEventListener("pointerdown", this.onTouchStart);
    this.domElement.removeEventListener("pointermove", this.onTouchMove);
    this.domElement.removeEventListener("pointerup", this.onTouchEnd);
    this.domElement.removeEventListener("pointercancel", this.onTouchEnd);
    this.scene.remove(this.group);
    this.group.traverse((object) => {
      if (object.isMesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
        else object.material.dispose();
      }
    });
  }
}