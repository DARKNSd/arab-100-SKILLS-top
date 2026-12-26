import * as THREE from "three";
import { GameState } from "./core/GameState.js";
import { IslandWorld } from "./world/IslandWorld.js";
import { PlayerController } from "./player/PlayerController.js";
import { GameUI } from "./ui/UI.js";
import "./style.css";

const root = document.querySelector("#game-root");
const loadingScreen = document.querySelector("#loading-screen");
const uiLayer = document.querySelector("#game-ui");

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
  loadingScreen.innerHTML = `<div class="load-error"><h2>Island unavailable</h2><p>${message}</p><button onclick="location.reload()">Try again</button></div>`;
}

function createRenderer() {
  if (!("WebGLRenderingContext" in window)) throw new Error("This browser does not expose WebGL.");
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.id = "game-canvas";
  root.prepend(renderer.domElement);
}

function createScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9abeb5);
  scene.fog = new THREE.FogExp2(0x9abeb5, 0.0065);
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 420);
  camera.position.set(0, 8, 13);
  const hemisphere = new THREE.HemisphereLight(0xd8eddf, 0x52624d, 1.65);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xffe4bd, 2.25);
  sun.position.set(-35, 58, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -78;
  sun.shadow.camera.right = 78;
  sun.shadow.camera.top = 78;
  sun.shadow.camera.bottom = -78;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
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
      ui.toast(result.reason === "requirements-not-met" ? "The beacon needs more resources." : "The beacon is already awake.");
      return;
    }
    world.beacon.children[1].material.color.set(0x9cf5dc);
    world.beacon.children[1].material.emissive.set(0x3de9b4);
    world.beacon.children[1].material.emissiveIntensity = 2.4;
    ui.toast("The beacon is alive. The island remembers you.");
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
  ui.toast(`+${result.amount} ${result.resourceType}`);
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function frame(time, scene, camera) {
  if (disposed) return;
  animationFrame = requestAnimationFrame((next) => frame(next, scene, camera));
  const delta = Math.min((time - (lastTime || time)) / 1000, 0.04);
  lastTime = time;
  player.update(delta);
  activeTarget = nearestTarget();
  if (activeTarget) {
    ui.showPrompt(activeTarget.type === "beacon" ? "E  •  Restore the beacon" : `E  •  Gather ${activeTarget.type}`);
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
    }
    bindInteraction();
    window.addEventListener("resize", () => resize(camera));
    loadingScreen.classList.add("finished");
    uiLayer.classList.add("ready");
    window.setTimeout(() => loadingScreen.remove(), 500);
    animationFrame = requestAnimationFrame((time) => frame(time, scene, camera));
  } catch (error) {
    console.error(error);
    showFatalError(error instanceof Error ? error.message : "Unexpected startup error.");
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