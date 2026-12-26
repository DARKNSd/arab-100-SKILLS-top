import * as THREE from "three";
import { GameState } from "./core/GameState.js";
import { IslandWorld } from "./world/IslandWorld.js";
import { PlayerController } from "./player/PlayerController.js";
import { GameUI } from "./ui/UI.js";
import "./style.css";

const root = document.querySelector("#game-root");
const loadingScreen = document.querySelector("#loading-screen");
const uiLayer = document.querySelector("#game-ui");
const RESOURCE_LABELS = { wood: "خشب", stone: "حجر", crystal: "كريستال" };

let renderer;
let world;
let player;
let ui;
let state;
let animationFrame = 0;
let lastTime = 0;
let activeTarget = null;
let disposed = false;

function showFatalError(message) {
  loadingScreen.innerHTML = '<div class="load-error"><h2>تعذّر فتح الجزيرة</h2><p>' +
    message + '</p><button onclick="location.reload()">إعادة المحاولة</button></div>';
}

function createRenderer() {
  if (!("WebGLRenderingContext" in window)) throw new Error("هذا المتصفح لا يوفّر WebGL.");
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.4 : 1.7));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.id = "game-canvas";
  root.prepend(renderer.domElement);
}

function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x91b9af);
  scene.fog = new THREE.FogExp2(0x91b9af, 0.0049);
  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.1, 460);
  camera.position.set(0, 8, 13);

  const hemisphere = new THREE.HemisphereLight(0xe4f4e4, 0x536650, 1.9);
  scene.add(hemisphere);

  const sun = new THREE.DirectionalLight(0xffdfb2, 2.45);
  sun.position.set(-35, 58, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -78;
  sun.shadow.camera.right = 78;
  sun.shadow.camera.top = 78;
  sun.shadow.camera.bottom = -78;
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00012;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xb8e5d9, 0.48);
  fill.position.set(34, 22, -42);
  scene.add(fill);

  const sunPosition = new THREE.Vector3(-92, 68, -150);
  const sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe7bd, fog: false })
  );
  sunDisc.position.copy(sunPosition);
  scene.add(sunDisc);

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const context = glowCanvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,229,185,0.6)");
    gradient.addColorStop(0.28, "rgba(255,218,164,0.22)");
    gradient.addColorStop(1, "rgba(255,218,164,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      color: 0xffdfb2,
      transparent: true,
      depthWrite: false,
      fog: false
    }));
    glow.position.copy(sunPosition);
    glow.scale.set(48, 48, 1);
    scene.add(glow);
  }

  world = new IslandWorld(scene);
  player = new PlayerController(scene, camera, renderer.domElement, world.solidColliders);
  return { scene, camera };
}

function nearestTarget() {
  let best = null;
  let bestDistance = 3.4;
  for (const node of world.resourceNodes) {
    if (node.userData.gathered) continue;
    const distance = player.position.distanceTo(node.position);
    if (distance < bestDistance) {
      best = node;
      bestDistance = distance;
    }
  }
  const beaconDistance = player.position.distanceTo(world.beacon.position);
  if (beaconDistance < 4.2 && (!best || beaconDistance < bestDistance)) {
    return { node: world.beacon, distance: beaconDistance, type: "beacon" };
  }
  return best ? { node: best, distance: bestDistance, type: best.userData.type } : null;
}

function interact() {
  if (!player?.inputEnabled || !activeTarget) return;
  if (activeTarget.type === "beacon") {
    const result = state.activateBeacon();
    if (!result.ok) {
      ui.toast(result.reason === "requirements-not-met" ? "تحتاج المنارة إلى موارد أكثر." : "المنارة مضاءة بالفعل.");
      return;
    }
    world.beacon.children[1].material.color.set(0x9cf5dc);
    world.beacon.children[1].material.emissive.set(0x3de9b4);
    world.beacon.children[1].material.emissiveIntensity = 2.4;
    world.beaconLight.color.set(0x75ffe0);
    world.beaconLight.intensity = 3.8;
    ui.toast("عاد النور إلى الجزيرة! أحسنت.");
    state.save();
    ui.setState(state);
    return;
  }

  const node = activeTarget.node;
  const id = node.userData.id;
  const result = state.collect(id, activeTarget.type, activeTarget.type === "crystal" ? 1 : 2);
  if (!result.ok) return;
  node.userData.gathered = true;
  node.visible = false;
  world.solidColliders = world.solidColliders.filter((collider) => collider.id !== id);
  player.solidColliders = world.solidColliders;
  state.save();
  ui.setState(state);
  ui.toast("+" + result.amount + " " + (RESOURCE_LABELS[result.resourceType] ?? result.resourceType));
}

function bindInteraction() {
  window.addEventListener("keydown", (event) => {
    if (event.code === "KeyE" && !event.repeat) interact();
  });
  document.querySelector("#mobile-interact").addEventListener("click", interact);
}

function resize(camera) {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.4 : 1.7));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function frame(time, scene, camera) {
  if (disposed) return;
  animationFrame = requestAnimationFrame((next) => frame(next, scene, camera));
  const delta = Math.min((time - (lastTime || time)) / 1000, 0.04);
  lastTime = time;
  player.update(delta);
  world.update(delta, time / 1000);
  activeTarget = nearestTarget();
  if (activeTarget) {
    const prompt = activeTarget.type === "beacon"
      ? "اضغط تفاعل لإيقاظ المنارة"
      : "اجمع " + (RESOURCE_LABELS[activeTarget.type] ?? activeTarget.type);
    ui.showPrompt(prompt);
  } else {
    ui.hidePrompt();
  }
  renderer.render(scene, camera);
}

function boot() {
  try {
    createRenderer();
    const { scene, camera } = createScene();
    state = GameState.load().state;
    ui = new GameUI(player);
    ui.setState(state);
    for (const node of world.resourceNodes) {
      if (state.collectedNodeIds.has(node.userData.id)) {
        node.userData.gathered = true;
        node.visible = false;
      }
    }
    if (state.beaconActivated) {
      world.beacon.children[1].material.color.set(0x9cf5dc);
      world.beacon.children[1].material.emissive.set(0x3de9b4);
      world.beacon.children[1].material.emissiveIntensity = 2.4;
      world.beaconLight.color.set(0x75ffe0);
      world.beaconLight.intensity = 3.8;
    }
    bindInteraction();
    window.addEventListener("resize", () => resize(camera));
    loadingScreen.classList.add("finished");
    uiLayer.classList.add("ready");
    window.setTimeout(() => loadingScreen.remove(), 550);
    animationFrame = requestAnimationFrame((time) => frame(time, scene, camera));
  } catch (error) {
    console.error(error);
    showFatalError(error instanceof Error ? error.message : "حدث خطأ غير متوقع أثناء التشغيل.");
  }
}

window.addEventListener("pagehide", () => {
  disposed = true;
  cancelAnimationFrame(animationFrame);
  player?.dispose();
  world?.dispose();
  renderer?.dispose();
});
boot();