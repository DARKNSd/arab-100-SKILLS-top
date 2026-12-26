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
    this.createVisual();
    this.bindInput();
  }

  createVisual() {
    this.group = new THREE.Group();
    const skin = new THREE.MeshStandardMaterial({ color: 0xd6a77e, roughness: 0.85 });
    const shirt = new THREE.MeshStandardMaterial({ color: 0xd58b52, roughness: 0.9 });
    const trousers = new THREE.MeshStandardMaterial({ color: 0x344b53, roughness: 0.9 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.72, 5, 10), shirt);
    body.position.y = 1.18;
    body.castShadow = true;
    this.group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), skin);
    head.position.y = 2.05;
    head.castShadow = true;
    this.group.add(head);
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.55, 4, 8), trousers);
      leg.position.set(side * 0.2, 0.42, 0);
      leg.castShadow = true;
      this.group.add(leg);
    }
    this.scene.add(this.group);
  }

  bindInput() {
    this.onKeyDown = (event) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD", "Space", "ShiftLeft", "ShiftRight"].includes(event.code)) event.preventDefault();
      if (this.inputEnabled) this.keys.add(event.code);
    };
    this.onKeyUp = (event) => this.keys.delete(event.code);
    this.onBlur = () => this.keys.clear();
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
      if (!this.inputEnabled || event.pointerType !== "touch") return;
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
    window.addEventListener("keydown", this.onKeyDown);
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
    this.mobileInput.set(x, y);
  }

  setInputEnabled(enabled) {
    this.inputEnabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.mobileInput.set(0, 0);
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
    if (move.lengthSq() > 0.001) {
      move.normalize();
      const running = this.keys.has("ShiftLeft") || this.keys.has("ShiftRight");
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
    const distance = Math.hypot(this.position.x, this.position.z);
    if (distance > radius) {
      this.position.x *= radius / distance;
      this.position.z *= radius / distance;
    }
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
        object.material.dispose();
      }
    });
  }
}