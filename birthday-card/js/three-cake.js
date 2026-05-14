/* ============================================
   three-cake.js — 樱花粒子蛋糕 · 粉色渐变银白
   蓝银星环 · 精致樱花羊 · 321倒计时
   ============================================ */

import * as THREE from 'three';

let scene, camera, renderer, clock;
let cakeGroup, orbitGroup;
let cakePts, sheepPts, countdownPts, starfield;
let cakeData = { candlesBlown: false, photoReady: false, phase: 'countdown' };
export function getCakeData() { return cakeData; }
export function getScene() { return scene; }

let cakeBasePos, cakeBaseCol, photoPos, photoCol;
let morphProgress = 0, morphTarget = 0, isMorphing = false;
let scatterPhase = false;
let countdownPhase = 0, countdownTimer = 0;

const P = 0.020;
const ADD = THREE.AdditiveBlending;
let sakuraTex, blueSakuraTex;

// ==================== SAKURA TEXTURE ====================

function createSakuraTexture(baseHue) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32;
  const ctx = c.getContext('2d');
  // 5 petals
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.translate(16, 16);
    ctx.rotate(i * Math.PI * 2 / 5 + 0.05);
    const hue = baseHue + (Math.random() - 0.5) * 0.03;
    ctx.fillStyle = `hsl(${hue * 360}, 70%, 78%)`;
    ctx.beginPath();
    ctx.ellipse(0, -8, 4, 9, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Center
  ctx.fillStyle = '#fff8f5';
  ctx.beginPath(); ctx.arc(16, 16, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe8d0';
  ctx.beginPath(); ctx.arc(16, 16, 2, 0, Math.PI * 2); ctx.fill();
  return new THREE.CanvasTexture(c);
}

// ==================== INIT ====================

export function initCakeScene(container, onCountdownDone) {
  container.innerHTML = '';
  clock = new THREE.Clock();
  sakuraTex = createSakuraTexture(0.93);
  blueSakuraTex = createSakuraTexture(0.57);

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#040410');
  scene.fog = new THREE.Fog('#040410', 8, 24);

  const asp = container.clientWidth / container.clientHeight;
  camera = new THREE.PerspectiveCamera(50, asp, 0.1, 50);
  camera.position.set(0, 1.0, 8);
  camera.lookAt(0, 0.5, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  container.appendChild(renderer.domElement);

  // Lighting — warm pink + cool blue
  scene.add(new THREE.AmbientLight('#1a1828', 3.5));
  const pinkLight = new THREE.PointLight('#ffb3c6', 20, 12); pinkLight.position.set(0, 3, 3); scene.add(pinkLight);
  const warm = new THREE.PointLight('#f5d0d8', 12, 8); warm.position.set(-2, 1, 2); scene.add(warm);
  const blue = new THREE.PointLight('#8899ee', 14, 15); blue.position.set(3, 0.5, -3); scene.add(blue);
  const silver = new THREE.PointLight('#eef0ff', 8, 10); silver.position.set(0, -0.2, -4); scene.add(silver);

  cakeGroup = new THREE.Group(); scene.add(cakeGroup);
  orbitGroup = new THREE.Group(); scene.add(orbitGroup);
  orbitGroup.visible = false;

  buildStarfield();
  buildCountdownParticles();

  cakeData.phase = 'countdown';
  countdownPhase = 0; countdownTimer = 0;

  let animId;
  function animate() {
    updateAll(clock.getElapsedTime(), onCountdownDone);
    renderer.render(scene, camera);
    animId = requestAnimationFrame(animate);
  }
  animId = requestAnimationFrame(animate);

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);
  return { onResize, animId };
}

// ==================== STARFIELD ====================

function buildStarfield() {
  const n = 1500, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (Math.random() - 0.5) * 35; p[i * 3 + 1] = (Math.random() - 0.5) * 25; p[i * 3 + 2] = -9 - Math.random() * 16;
    const cl = new THREE.Color().setHSL(0.57 + Math.random() * 0.1, 0.25, 0.5 + Math.random() * 0.5);
    c[i * 3] = cl.r; c[i * 3 + 1] = cl.g; c[i * 3 + 2] = cl.b;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  starfield = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.035, vertexColors: true, blending: ADD, depthWrite: false, transparent: true, opacity: 0.55, sizeAttenuation: true }));
  starfield.name = 'stars'; scene.add(starfield);
}

// ==================== COUNTDOWN ====================

function buildCountdownParticles() {
  const n = 5000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 12; pos[i * 3 + 1] = (Math.random() - 0.5) * 12; pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    const cl = new THREE.Color().setHSL(0.93 + Math.random() * 0.05, 0.7, 0.5 + Math.random() * 0.5);
    col[i * 3] = cl.r; col[i * 3 + 1] = cl.g; col[i * 3 + 2] = cl.b;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  countdownPts = new THREE.Points(g, new THREE.PointsMaterial({
    size: 0.06, vertexColors: true, blending: ADD, depthWrite: false,
    transparent: true, opacity: 0.9, sizeAttenuation: true, map: sakuraTex,
  }));
  countdownPts.name = 'countdown'; scene.add(countdownPts);
}

function getNumberPositions(num) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 180;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.font = 'bold 130px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(num), 64, 90);
  const data = ctx.getImageData(0, 0, 128, 180);
  const pts = [];
  for (let y = 0; y < 180; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      if (data.data[(y * 128 + x) * 4] > 100) {
        pts.push((x - 64) / 64 * 2.5, (90 - y) / 90 * 3.5, (Math.random() - 0.5) * 0.3);
      }
    }
  }
  return pts;
}

function showCountdownNumber(num) {
  if (!countdownPts) return;
  const target = getNumberPositions(num);
  const arr = countdownPts.geometry.attributes.position.array;
  const colArr = countdownPts.geometry.attributes.color.array;
  for (let i = 0; i < arr.length; i += 3) {
    const ti = Math.floor(i / 3) % (target.length / 3);
    const tIdx = ti * 3;
    if (tIdx + 2 < target.length) {
      arr[i] = target[tIdx] + (Math.random() - 0.5) * 0.12;
      arr[i + 1] = target[tIdx + 1] + (Math.random() - 0.5) * 0.12;
      arr[i + 2] = target[tIdx + 2];
    } else {
      arr[i] = (Math.random() - 0.5) * 8;
      arr[i + 1] = (Math.random() - 0.5) * 8;
      arr[i + 2] = (Math.random() - 0.5) * 5;
    }
    const cl = new THREE.Color().setHSL(0.93, 0.8, 0.5 + Math.random() * 0.5);
    colArr[i] = cl.r; colArr[i + 1] = cl.g; colArr[i + 2] = cl.b;
  }
  countdownPts.geometry.attributes.position.needsUpdate = true;
  countdownPts.geometry.attributes.color.needsUpdate = true;
  countdownPts.material.opacity = 0.9;
  countdownPts.visible = true;
}

function scatterCountdown() {
  if (!countdownPts) return;
  const arr = countdownPts.geometry.attributes.position.array;
  for (let i = 0; i < arr.length; i += 3) {
    arr[i] += (Math.random() - 0.5) * 2;
    arr[i + 1] += (Math.random() - 0.5) * 2;
    arr[i + 2] += (Math.random() - 0.5) * 2;
  }
  countdownPts.geometry.attributes.position.needsUpdate = true;
  countdownPts.material.opacity = Math.max(0, countdownPts.material.opacity - 0.03);
}

// ==================== BUILD CAKE ====================

function buildCake() {
  const allP = [], allC = [];
  function pc(h, s, l) { const c = new THREE.Color().setHSL(h + Math.random() * 0.02, s + Math.random() * 0.08, l + Math.random() * 0.12); return [c.r, c.g, c.b]; }

  // ---- 3-tier cake body (pink → silver gradient) ----
  const tiers = [
    { r: 1.10, h: 0.50, y0: 0.00, count: 18000, hue: 0.93 },
    { r: 0.88, h: 0.50, y0: 0.50, count: 15000, hue: 0.92 },
    { r: 0.66, h: 0.50, y0: 1.00, count: 13000, hue: 0.90 },
  ];
  tiers.forEach(t => {
    for (let i = 0; i < t.count; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * t.r;
      allP.push(Math.cos(a) * r, t.y0 + Math.random() * t.h, Math.sin(a) * r);
      allC.push(...pc(t.hue, 0.25, 0.68));
    }
  });

  // Frosting swirls (silver-white)
  [{ r: 1.08, y: 0.50, n: 6000 }, { r: 0.86, y: 1.00, n: 5000 }, { r: 0.64, y: 1.50, n: 4000 }].forEach(rim => {
    for (let i = 0; i < rim.n; i++) {
      const a = Math.random() * Math.PI * 2;
      const wave = Math.sin(a * 14) * 0.04 + (Math.random() - 0.5) * 0.05;
      allP.push(Math.cos(a) * (rim.r + wave), rim.y + (Math.random() - 0.5) * 0.06, Math.sin(a) * (rim.r + wave));
      allC.push(...pc(0.08, 0.03, 0.92));
    }
  });

  // Cream drips
  for (let i = 0; i < 2500; i++) {
    const td = tiers[Math.floor(Math.random() * 3)];
    const a = Math.random() * Math.PI * 2;
    allP.push(Math.cos(a) * (td.r - 0.01), td.y0 + Math.random() * td.h, Math.sin(a) * (td.r - 0.01));
    allC.push(0.98, 0.92, 0.88);
  }

  // Top platform + rosettes
  const topY = 1.52;
  for (let i = 0; i < 4000; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.62;
    allP.push(Math.cos(a) * r, topY + (Math.random() - 0.5) * 0.015, Math.sin(a) * r);
    allC.push(...pc(0.10, 0.08, 0.90));
  }
  for (let k = 0; k < 8; k++) {
    const ka = (k / 8) * Math.PI * 2, kx = Math.cos(ka) * 0.45, kz = Math.sin(ka) * 0.45;
    for (let i = 0; i < 200; i++) {
      const sa = Math.random() * Math.PI * 2;
      allP.push(kx + Math.cos(sa) * Math.random() * 0.09, topY + 0.01 + Math.random() * 0.04, kz + Math.sin(sa) * Math.random() * 0.09);
      allC.push(...pc(0.94, 0.3, 0.80));
    }
  }

  // Candles
  const spots = [[0, 0], [0.26, 0.20], [-0.23, 0.23], [0.05, -0.26], [-0.13, -0.14]];
  const flameStarts = [], flameCounts = [];
  spots.forEach(([cx, cz]) => {
    for (let i = 0; i < 220; i++) {
      const a = Math.random() * Math.PI * 2;
      allP.push(cx + Math.cos(a) * Math.random() * 0.022, topY + 0.02 + Math.random() * 0.28, cz + Math.sin(a) * Math.random() * 0.022);
      allC.push(0.97, 0.93, 0.85);
    }
    flameStarts.push(allP.length / 3);
    let fc = 0;
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * Math.PI * 2;
      allP.push(cx + Math.cos(a) * Math.random() * 0.04, topY + 0.32 + Math.random() * 0.16, cz + Math.sin(a) * Math.random() * 0.04);
      allC.push(...pc(0.10, 0.9, 0.5));
      fc++;
    }
    flameCounts.push(fc);
  });

  cakeBasePos = new Float32Array(allP); cakeBaseCol = new Float32Array(allC);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(allP), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(allC), 3));
  cakePts = new THREE.Points(g, new THREE.PointsMaterial({
    size: P, vertexColors: true, blending: ADD, depthWrite: false,
    transparent: true, opacity: 0.88, sizeAttenuation: true, map: sakuraTex,
  }));
  cakePts.name = 'cake'; cakePts.userData = { flameStarts, flameCounts };
  cakeGroup.add(cakePts);

  buildSheep(topY + 0.35);
  loadPhotoTarget();
}

// ==================== 懒羊羊 SHEEP ====================

function buildSheep(baseY) {
  const sP = [], sC = [];
  const sy = baseY + 0.05;

  // 懒羊羊 colors: warm yellow/cream body, brown details
  const yellowCream = [0.96, 0.88, 0.70]; // warm yellow
  const lightYellow = [0.98, 0.93, 0.78];
  const brown = [0.55, 0.35, 0.20];
  const darkBrown = [0.25, 0.15, 0.08];
  const pink = [0.95, 0.65, 0.70];
  const white = [0.99, 0.98, 0.95];
  const bellColor = [0.90, 0.82, 0.35]; // gold bell

  // Chubby body (wider, more like 懒羊羊's round shape)
  for (let i = 0; i < 3500; i++) {
    const a = Math.random() * Math.PI * 2;
    const rx = 0.24, ry = 0.20;
    const jitter = 0.75 + Math.random() * 0.5;
    sP.push(Math.cos(a) * rx * jitter, sy + Math.sin(a) * ry * jitter + 0.03, -0.18);
    sC.push(...(Math.random() > 0.3 ? yellowCream : lightYellow));
  }

  // Large round droopy head
  for (let i = 0; i < 1000; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.11 + Math.random() * 0.02;
    sP.push(Math.cos(a) * r, sy + 0.20 + Math.sin(a) * r * 0.90, -0.18 + 0.26);
    sC.push(...yellowCream);
  }

  // Iconic swirl/fur tuft on top (懒羊羊's signature swirl)
  for (let i = 0; i < 350; i++) {
    const t = (i / 350) * Math.PI * 2 * 2.5; // spiral
    const r = t * 0.015;
    const h = t * 0.018;
    sP.push(Math.cos(t) * r, sy + 0.32 + h, -0.18 + 0.26 + Math.sin(t) * r);
    sC.push(...brown);
  }
  // Fluff around swirl
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * Math.PI * 2;
    sP.push(Math.cos(a) * 0.05, sy + 0.30 + (Math.random() - 0.5) * 0.05, -0.18 + 0.26 + Math.sin(a) * 0.05);
    sC.push(...brown);
  }

  // Droopy ears (懒羊羊 has droopy oval ears)
  [[-0.10, 0.18], [0.10, 0.18]].forEach(([ex, ey]) => {
    for (let i = 0; i < 180; i++) {
      const yOff = -Math.random() * 0.10; // droop down
      sP.push(ex + (Math.random() - 0.5) * 0.04, sy + ey + yOff + Math.random() * 0.02, -0.18 + 0.27);
      sC.push(...(Math.random() > 0.5 ? yellowCream : [0.88, 0.68, 0.50]));
    }
  });

  // Sleepy small eyes (horizontal lines)
  [[-0.04, 0.22], [0.04, 0.22]].forEach(([ex, ey]) => {
    for (let i = 0; i < 35; i++) {
      sP.push(ex + (Math.random() - 0.5) * 0.04, sy + ey + (Math.random() - 0.5) * 0.005, -0.18 + 0.36);
      sC.push(...darkBrown);
    }
  });

  // Pink nose (round)
  for (let i = 0; i < 40; i++) {
    sP.push((Math.random() - 0.5) * 0.025, sy + 0.19 + (Math.random() - 0.5) * 0.015, -0.18 + 0.35);
    sC.push(...pink);
  }

  // Mouth (small curved line below nose)
  for (let i = 0; i < 25; i++) {
    const mx = (i / 25 - 0.5) * 0.04;
    sP.push(mx, sy + 0.17 - Math.abs(mx) * 0.15, -0.18 + 0.35);
    sC.push(...darkBrown);
  }

  // Bell collar
  for (let i = 0; i < 200; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.14;
    sP.push(Math.cos(a) * r, sy + 0.08 + (Math.random() - 0.5) * 0.02, -0.18 + 0.02 + Math.sin(a) * r * 0.5);
    sC.push(...bellColor);
  }
  // Bell clapper
  for (let i = 0; i < 30; i++) {
    sP.push((Math.random() - 0.5) * 0.02, sy + 0.06 + Math.random() * 0.02, -0.18 + 0.02);
    sC.push(...darkBrown);
  }

  // Short stubby legs
  [[-0.12, 0.06], [0.12, 0.06], [-0.09, -0.08], [0.09, -0.08]].forEach(([lx, lz]) => {
    for (let i = 0; i < 150; i++) {
      sP.push(lx + (Math.random() - 0.5) * 0.04, sy - 0.14 + Math.random() * 0.08, -0.18 + lz + (Math.random() - 0.5) * 0.04);
      sC.push(...yellowCream);
    }
    // Hooves
    for (let i = 0; i < 25; i++) {
      sP.push(lx + (Math.random() - 0.5) * 0.03, sy - 0.18 + Math.random() * 0.02, -0.18 + lz + (Math.random() - 0.5) * 0.03);
      sC.push(...darkBrown);
    }
  });

  // Pink cheeks (blush circles)
  [[-0.06, 0.20], [0.06, 0.20]].forEach(([ex, ey]) => {
    for (let i = 0; i < 25; i++) {
      const a = Math.random() * Math.PI * 2;
      sP.push(ex + Math.cos(a) * 0.02, sy + ey + Math.sin(a) * 0.015, -0.18 + 0.35);
      sC.push(1.0, 0.80, 0.78);
    }
  });
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sP), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sC), 3));
  sheepPts = new THREE.Points(g, new THREE.PointsMaterial({
    size: P * 0.55, vertexColors: true, blending: ADD, depthWrite: false,
    transparent: true, opacity: 0.9, sizeAttenuation: true, map: sakuraTex,
  }));
  sheepPts.name = 'sheep'; cakeGroup.add(sheepPts);
}

// ==================== ORBITAL RINGS (蓝银渐变) ====================

function buildOrbitRings() {
  const defs = [
    { r: 1.7, tilt: 0.35, n: 800, sp: 0.35, w: 0.08 },
    { r: 2.2, tilt: -0.45, n: 700, sp: -0.42, w: 0.10 },
    { r: 1.5, tilt: 0.60, n: 600, sp: 0.50, w: 0.06 },
    { r: 2.6, tilt: -0.30, n: 600, sp: -0.28, w: 0.12 },
    { r: 3.0, tilt: 0.20, n: 500, sp: 0.22, w: 0.14 },
    { r: 1.9, tilt: -0.55, n: 500, sp: -0.48, w: 0.09 },
  ];
  defs.forEach(d => {
    const pos = [], col = [];
    for (let i = 0; i < d.n; i++) {
      const a = (i / d.n) * Math.PI * 2;
      const r = d.r + (Math.random() - 0.5) * d.w;
      pos.push(Math.cos(a) * r, (Math.random() - 0.5) * 0.35, Math.sin(a) * r);
      const t = Math.random();
      const c = new THREE.Color().setHSL(0.56 + t * 0.06, 0.25 + Math.random() * 0.15, 0.65 + Math.random() * 0.35);
      col.push(c.r, c.g, c.b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    const ring = new THREE.Points(g, new THREE.PointsMaterial({
      size: 0.035, vertexColors: true, blending: ADD, depthWrite: false,
      transparent: true, opacity: 0.72, sizeAttenuation: true, map: blueSakuraTex,
    }));
    ring.userData = { tilt: d.tilt, speed: d.sp, radius: d.r };
    ring.rotation.x = d.tilt;
    orbitGroup.add(ring);
  });
}

// ==================== PHOTO ====================

function loadPhotoTarget() {
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => processPhoto(img);
  img.onerror = () => buildHeartTarget();
  img.src = 'assets/photos/photo1%20(1).jpg';
  setTimeout(() => { if (!cakeData.photoReady) buildHeartTarget(); }, 3000);
}

function processPhoto(img) {
  const sz = 180, step = 3;
  const cvs = document.createElement('canvas'); cvs.width = sz; cvs.height = sz;
  const ctx = cvs.getContext('2d');
  const scl = Math.min(sz / img.width, sz / img.height);
  ctx.drawImage(img, (sz - img.width * scl) / 2, (sz - img.height * scl) / 2, img.width * scl, img.height * scl);
  const data = ctx.getImageData(0, 0, sz, sz);
  const pp = [], cc = [];
  for (let y = 0; y < sz; y += step) {
    for (let x = 0; x < sz; x += step) {
      const idx = (y * sz + x) * 4;
      if (data.data[idx + 3] < 25) continue;
      pp.push((x / sz - 0.5) * 5, (0.5 - y / sz) * 5, (Math.random() - 0.5) * 0.5);
      cc.push(data.data[idx] / 255, data.data[idx + 1] / 255, data.data[idx + 2] / 255);
    }
  }
  photoPos = new Float32Array(pp); photoCol = new Float32Array(cc);
  cakeData.photoReady = true;
}

function buildHeartTarget() {
  const pp = [], cc = [];
  for (let i = 0; i < 10000; i++) {
    const t = (i / 10000) * Math.PI * 2;
    const sx = 16 * Math.pow(Math.sin(t), 3), sy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pp.push((sx / 16 * 3) + (Math.random() - 0.5) * 0.5, (sy / 16 * 3) + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.7);
    cc.push(0.90 + Math.random() * 0.1, 0.35 + Math.random() * 0.25, 0.45 + Math.random() * 0.35);
  }
  photoPos = new Float32Array(pp); photoCol = new Float32Array(cc);
  cakeData.photoReady = true;
}

// ==================== UPDATE ====================

function updateAll(t, onDone) {
  // Countdown
  if (cakeData.phase === 'countdown') {
    countdownTimer += 0.016;
    if (countdownPhase < 3) {
      const num = 3 - countdownPhase, lt = countdownTimer % 1.1;
      if (lt < 0.05) showCountdownNumber(num);
      if (lt > 0.68 && lt < 0.73) scatterCountdown();
      if (countdownTimer > 1.1) { countdownTimer = 0; countdownPhase++;
        if (countdownPhase >= 3) {
          countdownPts.visible = false; countdownPts.material.opacity = 0;
          buildCake(); buildOrbitRings();
          orbitGroup.visible = true; cakeData.phase = 'cake';
          if (onDone) onDone();
        }
      }
    }
  }

  // Morph
  if (isMorphing && cakePts) {
    morphProgress += (morphTarget - morphProgress) * 0.015;
    if (Math.abs(morphProgress - morphTarget) < 0.002) { morphProgress = morphTarget; isMorphing = false; }
    applyMorph();
  }

  // Shimmer
  if (cakeData.phase === 'cake' && cakePts && !isMorphing) shimmer(cakePts, t, 0.002);
  if (sheepPts) {
    sheepPts.position.y = Math.sin(t * 1.5) * 0.02;
    sheepPts.rotation.z = Math.sin(t * 2) * 0.05;
  }

  // Orbit rings
  orbitGroup.children.forEach(r => {
    r.rotation.z += r.userData.speed * 0.003;
    r.rotation.x = r.userData.tilt + Math.sin(t * 0.5) * 0.04;
  });
  orbitGroup.rotation.y += 0.0018;

  // Starfield
  if (starfield) { starfield.rotation.y += 0.0004; starfield.rotation.x += 0.0002; }

  // Scatter recovery
  if (scatterPhase && !isMorphing && cakePts) recoverScatter();

  // Fade countdown remnants
  if (countdownPts && cakeData.phase !== 'countdown' && countdownPts.visible) {
    const arr = countdownPts.geometry.attributes.position.array;
    for (let i = 0; i < arr.length; i += 3) { arr[i + 1] += 0.01; }
    countdownPts.geometry.attributes.position.needsUpdate = true;
    countdownPts.material.opacity = Math.max(0, countdownPts.material.opacity - 0.002);
    if (countdownPts.material.opacity <= 0) countdownPts.visible = false;
  }
}

function shimmer(pts, t, amt) {
  const arr = pts.geometry.attributes.position.array;
  for (let i = 1; i < Math.min(arr.length, 8000); i += 3) arr[i] += Math.sin(t * 7 + i * 0.1) * amt;
  pts.geometry.attributes.position.needsUpdate = true;
}

// ==================== MORPH ====================

function applyMorph() {
  if (!cakePts || !photoPos || !cakeBasePos) return;
  const arr = cakePts.geometry.attributes.position.array;
  const colArr = cakePts.geometry.attributes.color.array;
  const n = Math.min(cakeBasePos.length / 3, photoPos.length / 3);
  const e = ease(morphProgress);
  for (let i = 0; i < n; i++) {
    const ci = i * 3, ti = i * 3;
    arr[ci] = cakeBasePos[ci] + (photoPos[ti] - cakeBasePos[ci]) * e;
    arr[ci + 1] = cakeBasePos[ci + 1] + (photoPos[ti + 1] - cakeBasePos[ci + 1]) * e;
    arr[ci + 2] = cakeBasePos[ci + 2] + (photoPos[ti + 2] - cakeBasePos[ci + 2]) * e;
    if (photoCol && ti + 2 < photoCol.length) {
      colArr[ci] = cakeBaseCol[ci] + (photoCol[ti] - cakeBaseCol[ci]) * e;
      colArr[ci + 1] = cakeBaseCol[ci + 1] + (photoCol[ti + 1] - cakeBaseCol[ci + 1]) * e;
      colArr[ci + 2] = cakeBaseCol[ci + 2] + (photoCol[ti + 2] - cakeBaseCol[ci + 2]) * e;
    }
  }
  cakePts.geometry.attributes.position.needsUpdate = true;
  cakePts.geometry.attributes.color.needsUpdate = true;
  if (sheepPts) sheepPts.material.opacity = (1 - e) * 0.9;
  orbitGroup.children.forEach(r => { r.material.opacity = (1 - e) * 0.72; });
}
function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

// ==================== GESTURE ACTIONS ====================

export function applyGestureRotation(dx, dy) {
  if (isMorphing || cakeData.phase !== 'cake') return;
  if (cakeGroup) { cakeGroup.rotation.y += (dx || 0) * 4; cakeGroup.rotation.x = THREE.MathUtils.clamp(cakeGroup.rotation.x + (dy || 0) * 2.5, -0.5, 0.5); }
  orbitGroup.rotation.y += (dx || 0) * 2;
}
export function applyGestureZoom(s) {
  if (isMorphing || cakeData.phase !== 'cake') return;
  const sc = THREE.MathUtils.clamp(s, 0.5, 2.0);
  cakeGroup.scale.setScalar(sc); orbitGroup.scale.setScalar(sc);
}
export function triggerSparkleBurst() {
  if (isMorphing || !cakePts) return;
  scatterPhase = true;
  const arr = cakePts.geometry.attributes.position.array;
  for (let i = 0; i < arr.length; i += 3) {
    const fx = (Math.random() - 0.5) * 0.06, fy = Math.random() * 0.05 + 0.02, fz = (Math.random() - 0.5) * 0.06;
    arr[i] += fx; arr[i + 1] += fy; arr[i + 2] += fz;
  }
  cakePts.geometry.attributes.position.needsUpdate = true;
}
function recoverScatter() {
  if (!cakePts || !cakeBasePos) return;
  const arr = cakePts.geometry.attributes.position.array; let ok = true;
  for (let i = 0; i < arr.length; i += 3) {
    const dx = cakeBasePos[i] - arr[i], dy = cakeBasePos[i + 1] - arr[i + 1], dz = cakeBasePos[i + 2] - arr[i + 2];
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.005) { ok = false; arr[i] += dx * 0.08; arr[i + 1] += dy * 0.08; arr[i + 2] += dz * 0.08; }
  }
  cakePts.geometry.attributes.position.needsUpdate = true;
  if (ok) scatterPhase = false;
}
export function updateSparkleBursts() {}

let candleBlown = false;
export function blowOutAllCandles() {
  if (candleBlown || !cakePts) return;
  candleBlown = true; cakeData.candlesBlown = true;
  const ud = cakePts.userData;
  if (ud && ud.flameCounts) {
    const arr = cakePts.geometry.attributes.position.array;
    ud.flameCounts.forEach((fc, i) => {
      setTimeout(() => {
        for (let j = 0; j < fc; j++) {
          const idx = (ud.flameStarts[i] + j) * 3;
          if (idx + 1 < arr.length) arr[idx + 1] -= 0.5 + Math.random();
        }
        cakePts.geometry.attributes.position.needsUpdate = true;
      }, i * 100);
    });
  }
  triggerSparkleBurst();
  setTimeout(() => { if (cakeData.photoReady) { scatterPhase = false; morphTarget = 1; isMorphing = true; } }, 1600);
}

export function cleanUpScene(h) {
  window.removeEventListener('resize', h?.onResize);
  if (h?.animId) cancelAnimationFrame(h.animId);
  renderer?.dispose();
}
