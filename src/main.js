import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GUI from "lil-gui";

// Get canvas
const canvas = document.querySelector("canvas.webgl");

// Scene
const scene = new THREE.Scene();

// Planet Earth mesh
const earthGeometry = new THREE.SphereGeometry(1, 32, 32);
const earthMaterial = new THREE.MeshBasicMaterial({
  color: "blue",
  wireframe: true,
});
const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
scene.add(earthMesh);

// Moon orbit group
const moonOrbitGroup = new THREE.Group();
scene.add(moonOrbitGroup);

// Moon mesh
const moonGeometry = new THREE.SphereGeometry(1, 24, 24);
const moonMaterial = new THREE.MeshBasicMaterial({
  color: "lightgray",
  wireframe: true,
});
const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
moonMesh.position.x = 2.2;
moonMesh.scale.setScalar(0.25);
moonOrbitGroup.add(moonMesh);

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

  orbitControls.update();

  // Make the moon and earth rotate
  moonOrbitGroup.rotation.y = elapsedTime;
  earthMesh.rotation.y = elapsedTime;

  renderer.render(scene, camera);

  window.requestAnimationFrame(tick);
};

tick();
