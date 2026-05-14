/* cake3d.js — 3D Particle Cake */
import * as THREE from 'three';

let sc, cam, rdr, cakeGrp, orbGrp, cakePts, sheepPts, starPts;
let cakeBP, cakeBC, scatPhase = false;
const P = .022, ADD = THREE.AdditiveBlending;
let sakTex, blueTex;

function mkTex(h) { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; const cx = cv.getContext('2d'); for (let i = 0; i < 5; i++) { cx.save(); cx.translate(16, 16); cx.rotate(i * Math.PI * 2 / 5); cx.fillStyle = `hsl(${h * 360},65%,78%)`; cx.beginPath(); cx.ellipse(0, -8, 3.5, 8.5, .05, 0, Math.PI * 2); cx.fill(); cx.restore() } cx.fillStyle = '#fff8f5'; cx.beginPath(); cx.arc(16, 16, 3, 0, Math.PI * 2); cx.fill(); cx.fillStyle = '#ffe8d0'; cx.beginPath(); cx.arc(16, 16, 1.8, 0, Math.PI * 2); cx.fill(); return new THREE.CanvasTexture(cv) }

export function initCake(ct) {
  ct.innerHTML = ''; sakTex = mkTex(.93); blueTex = mkTex(.57);
  sc = new THREE.Scene(); sc.background = new THREE.Color('#050510'); sc.fog = new THREE.Fog('#050510', 8, 26);
  cam = new THREE.PerspectiveCamera(50, ct.clientWidth / ct.clientHeight, .1, 50); cam.position.set(0, 1, 5.0); cam.lookAt(0, .5, 0);
  rdr = new THREE.WebGLRenderer({ antialias: true, alpha: true }); rdr.setSize(ct.clientWidth, ct.clientHeight); rdr.setPixelRatio(Math.min(devicePixelRatio, 2)); rdr.toneMapping = THREE.ACESFilmicToneMapping; rdr.toneMappingExposure = 1.3; ct.appendChild(rdr.domElement);
  sc.add(new THREE.AmbientLight('#1a1828', 4.5));
  [['#ffb3c6', 24, 0, 3, 3], ['#f5d0d8', 14, -2, 1.5, 2], ['#8899ee', 16, 3, .5, -3], ['#eef0ff', 10, 0, -.2, -4]].forEach(a => { const l = new THREE.PointLight(a[0], a[1]); l.position.set(a[2], a[3], a[4]); sc.add(l) });
  cakeGrp = new THREE.Group(); sc.add(cakeGrp); orbGrp = new THREE.Group(); sc.add(orbGrp);

  // Stars
  const n = 2500, sp = new Float32Array(n * 3), sc2 = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { sp[i * 3] = (Math.random() - .5) * 44; sp[i * 3 + 1] = (Math.random() - .5) * 32; sp[i * 3 + 2] = -10 - Math.random() * 20; const cl = new THREE.Color().setHSL(.57 + Math.random() * .1, .25, .5 + Math.random() * .5); sc2[i * 3] = cl.r; sc2[i * 3 + 1] = cl.g; sc2[i * 3 + 2] = cl.b }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc2, 3));
  starPts = new THREE.Points(sg, new THREE.PointsMaterial({ size: .035, vertexColors: true, blending: ADD, depthWrite: false, transparent: true, opacity: .55, sizeAttenuation: true })); sc.add(starPts);

  buildCake(); buildOrbits();

  let id; function anim() { update(); rdr.render(sc, cam); id = requestAnimationFrame(anim) } id = requestAnimationFrame(anim);
  const rs = () => { cam.aspect = ct.clientWidth / ct.clientHeight; cam.updateProjectionMatrix(); rdr.setSize(ct.clientWidth, ct.clientHeight) }; window.addEventListener('resize', rs);
  return { rs, id };
}

function buildCake() {
  const ap = [], ac = [], pc = (h, s, l) => { const c = new THREE.Color().setHSL(h + Math.random() * .02, s + Math.random() * .06, l + Math.random() * .1); return [c.r, c.g, c.b] };
  const tiers = [{ r: 1.10, h: .50, y0: .00, n: 15000, hc: .93 }, { r: .88, h: .50, y0: .50, n: 13000, hc: .92 }, { r: .66, h: .50, y0: 1.00, n: 11000, hc: .90 }]; tiers.forEach(t => { for (let i = 0; i < t.n; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * t.r; ap.push(Math.cos(a) * r, t.y0 + Math.random() * t.h, Math.sin(a) * r); ac.push(...pc(t.hc, .22, .7)) } });
  [{ r: 1.08, y: .50, n: 5000 }, { r: .86, y: 1.00, n: 4200 }, { r: .64, y: 1.50, n: 3500 }].forEach(rim => { for (let i = 0; i < rim.n; i++) { const a = Math.random() * Math.PI * 2, w = Math.sin(a * 14) * .04 + (Math.random() - .5) * .05; ap.push(Math.cos(a) * (rim.r + w), rim.y + (Math.random() - .5) * .06, Math.sin(a) * (rim.r + w)); ac.push(...pc(.08, .03, .92)) } });
  for (let i = 0; i < 2000; i++) { const td = tiers[Math.floor(Math.random() * 3)], a = Math.random() * Math.PI * 2; ap.push(Math.cos(a) * (td.r - .01), td.y0 + Math.random() * td.h, Math.sin(a) * (td.r - .01)); ac.push(.98, .92, .88) }
  const tY = 1.52; for (let i = 0; i < 3500; i++) { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * .62; ap.push(Math.cos(a) * r, tY + (Math.random() - .5) * .015, Math.sin(a) * r); ac.push(...pc(.10, .08, .90)) } for (let k = 0; k < 8; k++) { const ka = (k / 8) * Math.PI * 2, kx = Math.cos(ka) * .45, kz = Math.sin(ka) * .45; for (let i = 0; i < 180; i++) { const sa = Math.random() * Math.PI * 2; ap.push(kx + Math.cos(sa) * Math.random() * .09, tY + .01 + Math.random() * .04, kz + Math.sin(sa) * Math.random() * .09); ac.push(...pc(.94, .28, .78)) } }
  const sp = [[0, 0], [.26, .20], [-.23, .23], [.05, -.26], [-.13, -.14]], fS = [], fC = []; sp.forEach(([cx, cz]) => { for (let i = 0; i < 200; i++) { const a = Math.random() * Math.PI * 2; ap.push(cx + Math.cos(a) * Math.random() * .022, tY + .02 + Math.random() * .28, cz + Math.sin(a) * Math.random() * .022); ac.push(.97, .93, .85) } fS.push(ap.length / 3); let fc = 0; for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI * 2; ap.push(cx + Math.cos(a) * Math.random() * .04, tY + .32 + Math.random() * .16, cz + Math.sin(a) * Math.random() * .04); ac.push(...pc(.10, .9, .5)) } fC.push(fc) });
  cakeBP = new Float32Array(ap); cakeBC = new Float32Array(ac); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ap), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ac), 3));
  cakePts = new THREE.Points(g, new THREE.PointsMaterial({ size: P, vertexColors: true, blending: ADD, depthWrite: false, transparent: true, opacity: .88, sizeAttenuation: true, map: sakTex })); cakePts.userData = { fS, fC }; cakeGrp.add(cakePts);
  buildSheep(tY + .35);
}

function buildSheep(bY) { const sp = [], sc = [], sy = bY + .05, Y = [.96, .88, .70], LY = [.98, .93, .78], BN = [.55, .35, .20], DB = [.25, .15, .08], PK = [.95, .65, .70], GL = [.90, .82, .35]; for (let i = 0; i < 3000; i++) { const a = Math.random() * Math.PI * 2, j = .75 + Math.random() * .5; sp.push(Math.cos(a) * .24 * j, sy + Math.sin(a) * .20 * j + .03, -.18); sc.push(...(Math.random() > .3 ? Y : LY)) } for (let i = 0; i < 800; i++) { const a = Math.random() * Math.PI * 2, r = .11 + Math.random() * .02; sp.push(Math.cos(a) * r, sy + .20 + Math.sin(a) * r * .90, -.18 + .26); sc.push(...Y) } for (let i = 0; i < 300; i++) { const t = (i / 300) * Math.PI * 2 * 2.5, r = t * .015; sp.push(Math.cos(t) * r, sy + .32 + t * .018, -.18 + .26 + Math.sin(t) * r); sc.push(...BN) } for (let i = 0; i < 130; i++) { const a = Math.random() * Math.PI * 2; sp.push(Math.cos(a) * .05, sy + .30 + (Math.random() - .5) * .05, -.18 + .26 + Math.sin(a) * .05); sc.push(...BN) } [[-.10, .18], [.10, .18]].forEach(([ex, ey]) => { for (let i = 0; i < 150; i++) { sp.push(ex + (Math.random() - .5) * .04, sy + ey - Math.random() * .10 + Math.random() * .02, -.18 + .27); sc.push(...(Math.random() > .5 ? Y : [.88, .68, .50])) } }); [[-.04, .22], [.04, .22]].forEach(([ex, ey]) => { for (let i = 0; i < 30; i++) { sp.push(ex + (Math.random() - .5) * .04, sy + ey + (Math.random() - .5) * .005, -.18 + .36); sc.push(...DB) } }); for (let i = 0; i < 35; i++) { sp.push((Math.random() - .5) * .025, sy + .19 + (Math.random() - .5) * .015, -.18 + .35); sc.push(...PK) } for (let i = 0; i < 22; i++) { const mx = (i / 22 - .5) * .04; sp.push(mx, sy + .17 - Math.abs(mx) * .15, -.18 + .35); sc.push(...DB) } for (let i = 0; i < 180; i++) { const a = Math.random() * Math.PI * 2; sp.push(Math.cos(a) * .14, sy + .08 + (Math.random() - .5) * .02, -.18 + .02 + Math.sin(a) * .14 * .5); sc.push(...GL) } for (let i = 0; i < 25; i++) { sp.push((Math.random() - .5) * .02, sy + .06 + Math.random() * .02, -.18 + .02); sc.push(...DB) } [[-.12, .06], [.12, .06], [-.09, -.08], [.09, -.08]].forEach(([lx, lz]) => { for (let i = 0; i < 130; i++) { sp.push(lx + (Math.random() - .5) * .04, sy - .14 + Math.random() * .08, -.18 + lz + (Math.random() - .5) * .04); sc.push(...Y) } for (let i = 0; i < 22; i++) { sp.push(lx + (Math.random() - .5) * .03, sy - .18 + Math.random() * .02, -.18 + lz + (Math.random() - .5) * .03); sc.push(...DB) } }); [[-.06, .20], [.06, .20]].forEach(([ex, ey]) => { for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2; sp.push(ex + Math.cos(a) * .02, sy + ey + Math.sin(a) * .015, -.18 + .35); sc.push(1, .80, .78) } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sp), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sc), 3)); sheepPts = new THREE.Points(g, new THREE.PointsMaterial({ size: P * .55, vertexColors: true, blending: ADD, depthWrite: false, transparent: true, opacity: .9, sizeAttenuation: true, map: sakTex })); cakeGrp.add(sheepPts) }

function buildOrbits() { [{ r: 1.7, t: .35, n: 600, s: .35 }, { r: 2.2, t: -.45, n: 550, s: -.42 }, { r: 1.5, t: .60, n: 480, s: .50 }, { r: 2.6, t: -.30, n: 480, s: -.28 }, { r: 3.0, t: .20, n: 400, s: .22 }, { r: 1.9, t: -.55, n: 450, s: -.48 }].forEach(d => { const p = [], c = []; for (let i = 0; i < d.n; i++) { const a = (i / d.n) * Math.PI * 2, r = d.r + (Math.random() - .5) * .1; p.push(Math.cos(a) * r, (Math.random() - .5) * .3, Math.sin(a) * r); const cl = new THREE.Color().setHSL(.56 + Math.random() * .06, .22 + Math.random() * .15, .65 + Math.random() * .35); c.push(cl.r, cl.g, cl.b) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); const rng = new THREE.Points(g, new THREE.PointsMaterial({ size: .035, vertexColors: true, blending: ADD, depthWrite: false, transparent: true, opacity: .72, sizeAttenuation: true, map: blueTex })); rng.userData = { tilt: d.t, speed: d.s }; rng.rotation.x = d.t; orbGrp.add(rng) }) }

function update() {
  const t = performance.now() * .001;
  orbGrp.children.forEach(r => { r.rotation.z += r.userData.speed * .003; r.rotation.x = r.userData.tilt + Math.sin(t * .5) * .04 }); orbGrp.rotation.y += .0018;
  if (starPts) { starPts.rotation.y += .0004; starPts.rotation.x += .0002 }
  if (sheepPts) { sheepPts.position.y = Math.sin(t * 1.5) * .02; sheepPts.rotation.z = Math.sin(t * 2) * .05 }
  if (scatPhase && cakePts && cakeBP) recScat();
}

// Gesture
export function rot(dx, dy) { cakeGrp.rotation.y += (dx || 0) * 4; cakeGrp.rotation.x = THREE.MathUtils.clamp(cakeGrp.rotation.x + (dy || 0) * 2.5, -.5, .5); orbGrp.rotation.y += (dx || 0) * 2 }
export function zoom(s) { const sc2 = THREE.MathUtils.clamp(s, .5, 2); cakeGrp.scale.setScalar(sc2); orbGrp.scale.setScalar(sc2) }
export function burst() { scatPhase = true; const arr = cakePts.geometry.attributes.position.array; for (let i = 0; i < arr.length; i += 3) { arr[i] += (Math.random() - .5) * .08; arr[i + 1] += Math.random() * .06 + .03; arr[i + 2] += (Math.random() - .5) * .08 } cakePts.geometry.attributes.position.needsUpdate = true }
function recScat() { const arr = cakePts.geometry.attributes.position.array; let ok = true; for (let i = 0; i < arr.length; i += 3) { const dx = cakeBP[i] - arr[i], dy = cakeBP[i + 1] - arr[i + 1], dz = cakeBP[i + 2] - arr[i + 2]; if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > .005) { ok = false; arr[i] += dx * .08; arr[i + 1] += dy * .08; arr[i + 2] += dz * .08 } } cakePts.geometry.attributes.position.needsUpdate = true; if (ok) scatPhase = false }

export function blowCandles() {
  const ud = cakePts.userData;
  // Kill flames gently
  if (ud && ud.fC) { const arr = cakePts.geometry.attributes.position.array; ud.fC.forEach((fc, i) => { setTimeout(() => { for (let j = 0; j < fc; j++) { const idx = (ud.fS[i] + j) * 3; if (idx + 1 < arr.length) arr[idx + 1] -= .4 + Math.random() * .4 } cakePts.geometry.attributes.position.needsUpdate = true }, i * 120) }) }

  // Wave 1: gentle push outward
  const arr = cakePts.geometry.attributes.position.array;
  for (let i = 0; i < arr.length; i += 3) {
    const dx = arr[i], dy = arr[i + 1], dz = arr[i + 2], dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + .01;
    arr[i] += dx / dist * (.4 + Math.random() * .5);
    arr[i + 1] += dy / dist * (.3 + Math.random() * .4) + .2;
    arr[i + 2] += dz / dist * (.3 + Math.random() * .5);
  }
  cakePts.geometry.attributes.position.needsUpdate = true;

  // Wave 2: stronger push after delay
  setTimeout(() => {
    const a2 = cakePts.geometry.attributes.position.array;
    for (let i = 0; i < a2.length; i += 3) {
      const dx = a2[i], dy = a2[i + 1], dz = a2[i + 2], dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + .01;
      a2[i] += dx / dist * (.8 + Math.random());
      a2[i + 1] += dy / dist * (.7 + Math.random()) + .4;
      a2[i + 2] += dz / dist * (.7 + Math.random());
    }
    cakePts.geometry.attributes.position.needsUpdate = true;
  }, 400);

  // Wave 3: final drift
  setTimeout(() => {
    const a3 = cakePts.geometry.attributes.position.array;
    for (let i = 0; i < a3.length; i += 3) {
      a3[i] += (Math.random() - .5) * .4;
      a3[i + 1] += Math.random() * .3;
      a3[i + 2] += (Math.random() - .5) * .4;
    }
    cakePts.geometry.attributes.position.needsUpdate = true;
  }, 900);

  scatPhase = false;
}

export function getCakePts() { return cakePts }
export function fadeCake(v) { if (cakePts) cakePts.material.opacity = v; if (sheepPts) sheepPts.material.opacity = v; orbGrp.children.forEach(r => { r.material.opacity = v * .72 / .88 }) }
export function cleanCake(h) { window.removeEventListener('resize', h?.rs); if (h?.id) cancelAnimationFrame(h.id); rdr?.dispose() }
