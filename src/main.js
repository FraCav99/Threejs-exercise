import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";

// Get canvas
const canvas = document.querySelector("canvas.webgl");

// Debug
const gui = new GUI({
  width: 340,
  title: "Universe controls ui",
});

function fullScreenToggle() {
  if (!document.fullscreenElement) {
    canvas.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

window.addEventListener("keydown", (event) => {
  if (event.key === "h") {
    gui.show(gui._hidden);
  }

  if (event.key === "f") {
    fullScreenToggle();
  }
});

document.addEventListener("dblclick", fullScreenToggle);

const debugObject = {};

// Scene
const scene = new THREE.Scene();

// Adding debris in the scene
const debrisCount = 500;
const positionArray = new Float32Array(debrisCount * 3);

for (let i = 0; i < debrisCount * 3; i += 3) {
  // Distribuzione casuale in una fascia intorno al centro
  const radius = 1.6 + Math.random() * 2.5;
  const angle = Math.random() * Math.PI * 2;
  const spreadY = (Math.random() - 0.5) * 0.8;

  positionArray[i] = Math.cos(angle) * radius; // x
  positionArray[i + 1] = spreadY; // y
  positionArray[i + 2] = Math.sin(angle) * radius; // z
}

const debrisGeometry = new THREE.BufferGeometry();

debrisGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positionArray, 3),
);

debugObject.debrisColor = "#fff";

const debrisMaterial = new THREE.PointsMaterial({
  size: 0.04,
  color: debugObject.debrisColor,
});

const debrisPoints = new THREE.Points(debrisGeometry, debrisMaterial);
scene.add(debrisPoints);

// Planet Earth mesh
debugObject.earthColor = "#00f";
const earthTweaks = gui.addFolder("Earth");
const earthGeometry = new THREE.SphereGeometry(1, 32, 32);
const earthMaterial = new THREE.MeshBasicMaterial({
  color: debugObject.earthColor,
});
const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earthMesh);
earthTweaks.add(earthMaterial, "wireframe");

// Moon orbit group
const moonOrbitGroup = new THREE.Group();
scene.add(moonOrbitGroup);

// Moon mesh
debugObject.moonColor = "#d3d3d3";
const moonGeometry = new THREE.SphereGeometry(1, 24, 24);
const moonMaterial = new THREE.MeshBasicMaterial({
  color: debugObject.moonColor,
});
const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
moonMesh.position.x = 2.2;
moonMesh.scale.setScalar(0.25);
moonOrbitGroup.add(moonMesh);

const moonTweaks = gui.addFolder("Moon");
moonTweaks.add(moonMaterial, "wireframe");
moonTweaks.addColor(debugObject, "moonColor").onChange(() => {
  moonMaterial.color.set(debugObject.moonColor);
});

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

// Camera
const fov = 75;
const aspectRatio = sizes.width / sizes.height;
const camera = new THREE.PerspectiveCamera(fov, aspectRatio, 0.1, 100);
camera.position.z = 5;
scene.add(camera);

// Audio
const listener = new THREE.AudioListener();
camera.add(listener);

const sound = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

debugObject.playAudio = () => {
  if (!sound.buffer) return;

  // Unlock AudioContext if browser suspended it
  if (listener.context.state === "suspended") {
    listener.context.resume();
  }

  if (sound.isPlaying) {
    sound.pause();
  } else {
    sound.play();
  }
};

const audioTweaks = gui.addFolder("Audio controls");

debugObject.audioVolume = 0.5;

audioTweaks.add(debugObject, "playAudio").name("Play / Pause Audio");
audioTweaks
  .add(debugObject, "audioVolume")
  .name("Volume")
  .min(0)
  .max(1)
  .step(0.01)
  .onChange((volume) => {
    sound.setVolume(volume);
  });

audioLoader.load("../static/sounds/interstellar-theme.mp3", function (buffer) {
  sound.setBuffer(buffer);
  sound.setVolume(debugObject.audioVolume);
});

// Orbit controls
const orbitControls = new OrbitControls(camera, canvas);
orbitControls.enableDamping = true;

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas });
renderer.setSize(sizes.width, sizes.height);
renderer.render(scene, camera);

// Resize event
window.addEventListener("resize", () => {
  // Update sizes
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;

  // Update camera
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();

  // Update renderer
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// Animate
const timer = new THREE.Timer();

const tick = () => {
  timer.update();
  const elapsedTime = timer.getElapsed();
  const delta = timer.getDelta();

  orbitControls.update();

  // Make the moon and earth rotate
  moonOrbitGroup.rotation.y = elapsedTime;
  earthMesh.rotation.y = elapsedTime;

  // Make debris rotate
  debrisPoints.rotation.y += delta * 0.08;

  renderer.render(scene, camera);

  window.requestAnimationFrame(tick);
};

tick();
