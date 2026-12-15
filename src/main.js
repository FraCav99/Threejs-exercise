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

// Textures
const loadingManager = new THREE.LoadingManager();
const textureLoader = new THREE.TextureLoader(loadingManager);

// Planet Earth mesh
const earthTweaks = gui.addFolder("Earth");

const earthColorTexture = textureLoader.load(
  "../static/textures/earth/2k_earth_daymap.jpg",
);
earthColorTexture.colorSpace = THREE.SRGBColorSpace;

const earthNormalTexture = textureLoader.load(
  "../static/textures/earth/2k_earth_normal_map.png",
);

const earthGeometry = new THREE.SphereGeometry(1, 64, 64);
const earthMaterial = new THREE.MeshStandardMaterial();

earthMaterial.map = earthColorTexture;

earthMaterial.normalMap = earthNormalTexture;

const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earthMesh);
earthTweaks.add(earthMaterial, "wireframe");

debugObject.earthOrbitSpeed = 1;

earthTweaks
  .add(debugObject, "earthOrbitSpeed")
  .name("rotation speed")
  .min(0)
  .max(5)
  .step(0.1);

// Moon orbit group
const moonOrbitGroup = new THREE.Group();
scene.add(moonOrbitGroup);

// Moon mesh
const moonColorTexture = textureLoader.load(
  "../static/textures/moon/color.png",
);
const moonAmbientOcclusionTexture = textureLoader.load(
  "../static/textures/moon/ambientOcclusion.png",
);
const moonNormalTexture = textureLoader.load(
  "../static/textures/moon/normal.png",
);
const moonHeightTexture = textureLoader.load(
  "../static/textures/moon/height.png",
);
const moonRoughnessTexture = textureLoader.load(
  "../static/textures/moon/roughness.png",
);

moonColorTexture.colorSpace = THREE.SRGBColorSpace;

const moonGeometry = new THREE.SphereGeometry(1, 64, 64);
const moonMaterial = new THREE.MeshStandardMaterial();
moonMaterial.map = moonColorTexture;

moonMaterial.aoMap = moonAmbientOcclusionTexture;
moonMaterial.aoMapIntensity = 1;

moonMaterial.displacementMap = moonHeightTexture;
moonMaterial.displacementScale = 0.04;
moonMaterial.displacementBias = -0.02;

moonMaterial.normalMap = moonNormalTexture;
moonMaterial.normalScale.set(0.3, 0.3);

moonMaterial.roughnessMap = moonRoughnessTexture;
moonMaterial.roughness = 1;

const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
moonMesh.position.x = 2.2;
moonMesh.scale.setScalar(0.25);
moonOrbitGroup.add(moonMesh);

const moonTweaks = gui.addFolder("Moon");
moonTweaks.add(moonMaterial, "wireframe");
moonTweaks
  .add(moonMaterial, "displacementScale")
  .name("Displacement")
  .min(0)
  .max(0.2)
  .step(0.005);

debugObject.moonOrbitSpeed = 1;

moonTweaks
  .add(debugObject, "moonOrbitSpeed")
  .name("rotation speed")
  .min(0)
  .max(5)
  .step(0.1);

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 1);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
sunLight.position.set(5, 3, 4);
scene.add(sunLight);

const directionalLightHelper = new THREE.DirectionalLightHelper(sunLight, 0.5);
directionalLightHelper.visible = false;
scene.add(directionalLightHelper);

const lightsTweaks = gui.addFolder("Lights");

lightsTweaks
  .add(ambientLight, "intensity")
  .name("Ambient Intensity")
  .min(0)
  .max(2)
  .step(0.05);

lightsTweaks
  .add(sunLight, "intensity")
  .name("Sun Intensity")
  .min(0)
  .max(5)
  .step(0.1);

const sunPositionTweaks = lightsTweaks.addFolder("Sun Position");

sunPositionTweaks
  .add(sunLight.position, "x")
  .min(-10)
  .max(10)
  .step(0.5)
  .onChange(() => directionalLightHelper.update());

sunPositionTweaks
  .add(sunLight.position, "y")
  .min(-10)
  .max(10)
  .step(0.5)
  .onChange(() => directionalLightHelper.update());

sunPositionTweaks
  .add(sunLight.position, "z")
  .min(-10)
  .max(10)
  .step(0.5)
  .onChange(() => directionalLightHelper.update());

lightsTweaks
  .add(directionalLightHelper, "visible")
  .name("Toggle sun light helper");

const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};

// Camera
const fov = 75;
const aspectRatio = sizes.width / sizes.height;
const camera = new THREE.PerspectiveCamera(fov, aspectRatio, 0.1, 100);
camera.position.z = 5;

// Audio
const listener = new THREE.AudioListener();
camera.add(listener);

const sound = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

const audioTweaks = gui.addFolder("Audio controls");

debugObject.audioVolume = 0.5;
debugObject.volumePercent = `${Math.round(debugObject.audioVolume * 100)}%`;

debugObject.currentTime = 0;
debugObject.formattedTime = "00:00 / 00:00";

let isDraggingSlider = false;
let pendingSeekTime = null;
let playbackStartContextTime = 0;
let playbackOffset = 0;

const formatTime = (seconds = 0) => {
  const safeSec = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const updateTimeReadout = (currentSec) => {
  const totalSec = sound.buffer?.duration || 0;
  debugObject.formattedTime = `${formatTime(currentSec)} / ${formatTime(totalSec)}`;
  timeDisplayController.updateDisplay();
};

const syncPlaybackStart = (offsetSeconds = 0) => {
  const maxDur = sound.buffer?.duration || 0;
  playbackOffset = Math.max(0, Math.min(offsetSeconds, maxDur));
  playbackStartContextTime = listener.context.currentTime;
};

const getCurrentTrackTime = () => {
  if (!sound.buffer) return 0;
  if (!sound.isPlaying) return playbackOffset;
  const elapsedSincePlay =
    listener.context.currentTime - playbackStartContextTime;
  return Math.min(playbackOffset + elapsedSincePlay, sound.buffer.duration);
};

const applySeek = (targetTime) => {
  if (!sound.buffer) return;
  const clampedTime = Math.max(0, Math.min(targetTime, sound.buffer.duration));
  const wasPlaying = sound.isPlaying;

  if (wasPlaying) {
    sound.stop();
  }

  syncPlaybackStart(clampedTime);
  sound.offset = clampedTime;
  debugObject.currentTime = clampedTime;
  seekController.updateDisplay();
  updateTimeReadout(clampedTime);

  if (wasPlaying) {
    sound.play();
  }
};

debugObject.playAudio = () => {
  if (!sound.buffer) return;

  // Unlock AudioContext if browser suspended it
  if (listener.context.state === "suspended") {
    listener.context.resume();
  }

  if (sound.isPlaying) {
    playbackOffset = getCurrentTrackTime();
    sound.pause();
  } else {
    syncPlaybackStart(playbackOffset);
    sound.offset = playbackOffset;
    sound.play();
  }
};

audioTweaks.add(debugObject, "playAudio").name("Play / Pause Audio");

const updateVolumePercent = (volume) => {
  debugObject.volumePercent = `${Math.round(volume * 100)}%`;
  volumePercentController.updateDisplay();
};

const volumeController = audioTweaks
  .add(debugObject, "audioVolume")
  .name("Volume")
  .min(0)
  .max(1)
  .step(0.01)
  .onChange((volume) => {
    sound.setVolume(volume);
    updateVolumePercent(volume);
  });

if (volumeController.$input) {
  volumeController.$input.style.display = "none";
}

const volumePercentController = audioTweaks
  .add(debugObject, "volumePercent")
  .name("Volume (percentage)")
  .disable();

const seekController = audioTweaks
  .add(debugObject, "currentTime")
  .name("Seek (s)")
  .min(0)
  .max(100)
  .step(0.1)
  .onChange((targetTime) => {
    if (!sound.buffer) return;
    isDraggingSlider = true;
    pendingSeekTime = targetTime;
    // Update immediately MM:SS while dragging, without restart audio at every pixel
    updateTimeReadout(targetTime);
  });

// Hide input field near the slider
if (seekController.$input) {
  seekController.$input.style.display = "none";
}

const timeDisplayController = audioTweaks
  .add(debugObject, "formattedTime")
  .name("Tempo")
  .disable();

// When release pointer on the page, applies seek only once
const commitSliderSeek = () => {
  if (!isDraggingSlider || pendingSeekTime === null) return;
  const target = pendingSeekTime;
  isDraggingSlider = false;
  pendingSeekTime = null;
  applySeek(target);
};

window.addEventListener("pointerup", commitSliderSeek);
window.addEventListener("touchend", commitSliderSeek);

audioLoader.load("../static/sounds/interstellar-theme.mp3", function (buffer) {
  sound.setBuffer(buffer);
  sound.setVolume(debugObject.audioVolume);
  seekController.max(buffer.duration);
  seekController.updateDisplay();
  updateTimeReadout(0);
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
  moonOrbitGroup.rotation.y += delta * debugObject.moonOrbitSpeed;
  earthMesh.rotation.y += delta * debugObject.earthOrbitSpeed;

  // Make debris rotate
  debrisPoints.rotation.y += delta * 0.08;

  if (sound.buffer && sound.isPlaying && !isDraggingSlider) {
    const currentTime = getCurrentTrackTime();
    debugObject.currentTime = currentTime;
    seekController.updateDisplay();
    updateTimeReadout(currentTime);
  }

  renderer.render(scene, camera);

  window.requestAnimationFrame(tick);
};

tick();
