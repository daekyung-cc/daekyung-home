import * as THREE from 'three';

const canvas = document.getElementById('bg-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x0a0a0a);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 50;

// --- Particles ---
const PARTICLE_COUNT = 2500;
const particleGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(PARTICLE_COUNT * 3);
const sizes = new Float32Array(PARTICLE_COUNT);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 120;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 120;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
  sizes[i] = Math.random() * 1.5 + 0.5;
}

particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
particleGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const particleMaterial = new THREE.PointsMaterial({
  color: 0x7b68ee,
  size: 0.15,
  transparent: true,
  opacity: 0.6,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  sizeAttenuation: true,
});

const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

// --- Wireframe Icosahedrons ---
const icoConfigs = [
  { radius: 8, position: [-15, 5, -10], rotation: [0.001, 0.002, 0], opacity: 0.08 },
  { radius: 12, position: [18, -8, -20], rotation: [-0.0015, 0.001, 0.0005], opacity: 0.05 },
  { radius: 6, position: [-5, -12, 5], rotation: [0.002, -0.001, 0.001], opacity: 0.06 },
];

const icosahedrons = icoConfigs.map(cfg => {
  const geo = new THREE.IcosahedronGeometry(cfg.radius, 1);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x8a7bff,
    wireframe: true,
    transparent: true,
    opacity: cfg.opacity,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...cfg.position);
  mesh.userData.rotSpeed = cfg.rotation;
  scene.add(mesh);
  return mesh;
});

// --- Mouse Parallax ---
const mouse = { x: 0, y: 0 };
const target = { x: 0, y: 0 };

document.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

// --- Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Animation Loop ---
function animate() {
  requestAnimationFrame(animate);

  // Smooth mouse follow
  target.x += (mouse.x - target.x) * 0.02;
  target.y += (mouse.y - target.y) * 0.02;

  // Rotate particles slowly
  particles.rotation.y += 0.0003;
  particles.rotation.x += 0.0001;

  // Mouse parallax on camera
  camera.position.x = target.x * 3;
  camera.position.y = -target.y * 3;
  camera.lookAt(scene.position);

  // Rotate icosahedrons
  icosahedrons.forEach(mesh => {
    mesh.rotation.x += mesh.userData.rotSpeed[0];
    mesh.rotation.y += mesh.userData.rotSpeed[1];
    mesh.rotation.z += mesh.userData.rotSpeed[2];
  });

  renderer.render(scene, camera);
}

animate();
