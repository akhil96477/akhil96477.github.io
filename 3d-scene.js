// ── THREE.JS 3D HERO SCENE ──
(function () {
  const container = document.getElementById('three-container');
  if (!container || typeof THREE === 'undefined') return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 30;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;
  }

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  // Position 3D focal group slightly right on desktop so hero headline stays crisp
  const focalGroup = new THREE.Group();
  focalGroup.position.x = window.innerWidth > 960 ? 11 : 0;
  scene.add(focalGroup);

  // 1. Core Icosahedron
  const coreGeo = new THREE.IcosahedronGeometry(11, 1);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xc8ff00,
    wireframe: true,
    transparent: true,
    opacity: 0.16
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  focalGroup.add(core);

  // 2. Inner Geometric Octahedron
  const innerGeo = new THREE.OctahedronGeometry(6.2, 0);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  focalGroup.add(innerCore);

  // 3. Outer Orbital Rings
  const ringGeo = new THREE.TorusGeometry(16.5, 0.08, 16, 120);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xc8ff00,
    transparent: true,
    opacity: 0.28
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2.2;
  focalGroup.add(ring);

  const ring2Geo = new THREE.TorusGeometry(20, 0.05, 12, 120);
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: 0x00d4ff,
    transparent: true,
    opacity: 0.2
  });
  const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = Math.PI / 5;
  focalGroup.add(ring2);

  // 4. Dual-Tone Floating Particle Starfield
  const particleCount = prefersReducedMotion ? 140 : 420;
  const particlesGeo = new THREE.BufferGeometry();
  const posArray = new Float32Array(particleCount * 3);
  const colorArray = new Float32Array(particleCount * 3);
  const lime = new THREE.Color(0xc8ff00);
  const cyan = new THREE.Color(0x00d4ff);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    posArray[i3] = (Math.random() - 0.5) * 72;
    posArray[i3 + 1] = (Math.random() - 0.5) * 60;
    posArray[i3 + 2] = (Math.random() - 0.5) * 45;

    const c = i % 3 === 0 ? cyan : lime;
    colorArray[i3] = c.r;
    colorArray[i3 + 1] = c.g;
    colorArray[i3 + 2] = c.b;
  }

  particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  particlesGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  const particlesMat = new THREE.PointsMaterial({
    size: 0.14,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
  });
  const particles = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;

  if (!prefersReducedMotion) {
    document.addEventListener('mousemove', (event) => {
      mouseX = event.clientX - window.innerWidth / 2;
      mouseY = event.clientY - window.innerHeight / 2;
    }, { passive: true });
  }

  const clock = new THREE.Clock();

  function renderFrame() {
    const elapsedTime = clock.getElapsedTime();
    const targetX = mouseX * 0.0008;
    const targetY = mouseY * 0.0008;

    if (!prefersReducedMotion) {
      core.rotation.y += 0.002;
      core.rotation.x += 0.001;

      innerCore.rotation.y -= 0.0028;
      innerCore.rotation.z += 0.0014;

      ring.rotation.z += 0.0016;
      ring.rotation.y += 0.001;

      ring2.rotation.x += 0.001;
      ring2.rotation.z -= 0.0014;

      particles.rotation.y = elapsedTime * 0.04;

      scene.rotation.x += 0.05 * (targetY - scene.rotation.x);
      scene.rotation.y += 0.05 * (targetX - scene.rotation.y);
    }

    renderer.render(scene, camera);

    if (!prefersReducedMotion) {
      requestAnimationFrame(renderFrame);
    }
  }

  renderFrame();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    focalGroup.position.x = window.innerWidth > 960 ? 11 : 0;
    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    }
  });
})();
