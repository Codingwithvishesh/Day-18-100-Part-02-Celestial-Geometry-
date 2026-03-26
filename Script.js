console.clear();

/* SETUP */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); 

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
camera.position.z = 800; 

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio > 1 ? 2 : 1);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

/* MOUSE TRACKING */
let mouseX = 0, mouseY = 0;
document.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX - window.innerWidth / 2);
  mouseY = (e.clientY - window.innerHeight / 2);
});

/* PERFECT SHARP STAR MATH */
const vertices = [];
const particleCount = 4000; // Density aur badha di taaki color solid dikhe
const outerRadius = 350; 
const innerRadius = 150; 
const pointsCount = 5; 

for (let i = 0; i < particleCount; i++) {
  const angle = (i / particleCount) * Math.PI * 2;
  
  // High-precision Star Math for Sharp Corners
  const modAngle = angle % (Math.PI * 2 / pointsCount);
  const halfStep = Math.PI / pointsCount;
  const r = modAngle < halfStep 
            ? THREE.MathUtils.lerp(outerRadius, innerRadius, modAngle / halfStep)
            : THREE.MathUtils.lerp(innerRadius, outerRadius, (modAngle - halfStep) / halfStep);

  const x = Math.cos(angle - Math.PI / 2) * r;
  const y = Math.sin(angle - Math.PI / 2) * r;

  const vector = new THREE.Vector3(x, y, 0);
  
  // Randomness kam rakhi hai taaki shape clear dikhe
  vector.x += (Math.random() - 0.5) * 10;
  vector.y += (Math.random() - 0.5) * 10;
  vector.z += (Math.random() - 0.5) * 40;
  vertices.push(vector);
}

const geometry = new THREE.BufferGeometry().setFromPoints(vertices);

/* HIGH-GLOW BLUE TEXTURE */
const createParticleTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)'); // Pure White Core
  gradient.addColorStop(0.3, 'rgba(0, 255, 255, 0.8)'); // Cyan/Electric Blue
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
};

/* THE "CLEAR BLUE" MATERIAL */
const material = new THREE.PointsMaterial({
  color: 0x00ffff, // PURE CYAN - Ye sabse bright blue hai black par
  size: 6,
  map: createParticleTexture(),
  blending: THREE.AdditiveBlending,
  transparent: true,
  depthWrite: false
});

const particles = new THREE.Points(geometry, material);
scene.add(particles);

/* ENTRANCE ANIMATION (As per your original file) */
vertices.forEach((v, i) => {
  gsap.from(v, {
    x: 0, y: 0, z: 0,
    duration: 2 + Math.random() * 2,
    delay: i * 0.0003,
    ease: "expo.out"
  });
});

function render() {
  requestAnimationFrame(render);
  geometry.setFromPoints(vertices);
  
  // Smooth rotation interaction
  particles.rotation.y += (mouseX * 0.0003 - particles.rotation.y) * 0.1;
  particles.rotation.x += (mouseY * 0.0003 - particles.rotation.x) * 0.1;
  
  renderer.render(scene, camera);
}
render();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});