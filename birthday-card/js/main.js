/* main.js — Particle 321 → 3D Cake → Fireworks Text */
import { initCake, rot, zoom, burst, blowCandles, fadeCake, cleanCake } from './cake3d.js';
import { initCountdown } from './countdown.js';
import { initFireworks, startFireworks } from './fireworks2d.js';

const cdOverlay = document.getElementById('countdown-overlay');
const cakeCt = document.getElementById('cake-container');
const cakeUI = document.getElementById('cake-ui');
const hint = document.getElementById('hint');
const bdayMsg = document.getElementById('birthday-msg');
const musicBtn = document.getElementById('music-btn');
const restartBtn = document.getElementById('restart-btn');
const bgMusic = document.getElementById('bg-music');

let phase = 'countdown', cakeH = null, cakeScl = 1;

// Music
let musicOn = false;
function toggleMusic() {
  if (!bgMusic) return;
  if (musicOn) { bgMusic.pause(); musicOn = false; musicBtn.textContent = '🎵'; }
  else { bgMusic.play().then(() => { musicOn = true; musicBtn.textContent = '🔊'; }).catch(() => {}); }
}
musicBtn.addEventListener('click', toggleMusic);
restartBtn.addEventListener('click', () => location.reload());

// Auto-play music on first click
document.addEventListener('click', () => { if (!musicOn) toggleMusic(); }, { once: true });

// ==================== PHASE 1: PARTICLE COUNTDOWN ====================
cdOverlay.style.display = 'block';
cakeCt.style.display = 'none';
cakeUI.style.display = 'none';

initCountdown(cdOverlay, () => {
  // Countdown done → show cake
  cdOverlay.style.display = 'none';
  startCakePhase();
});

// ==================== PHASE 2: CAKE ====================
function startCakePhase() {
  phase = 'cake';
  cakeCt.style.display = 'block';
  cakeUI.style.display = 'block';
  cakeH = initCake(cakeCt);

  let prevX = .5, prevY = .5, down = false;
  cakeCt.addEventListener('mousemove', e => {
    const r = cakeCt.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const dx = px - prevX, dy = py - prevY; prevX = px; prevY = py;
    if (phase === 'cake') {
      if (e.shiftKey) burst();
      else if (!down) rot(dx, dy);
    }
  });
  cakeCt.addEventListener('mousedown', () => { down = true; });
  cakeCt.addEventListener('mouseup', () => { down = false; });
  cakeCt.addEventListener('wheel', e => {
    e.preventDefault(); cakeScl += e.deltaY > 0 ? -.05 : .05;
    cakeScl = Math.max(.5, Math.min(2, cakeScl)); zoom(cakeScl);
  });
  cakeCt.addEventListener('touchmove', e => {
    e.preventDefault();
    const r = cakeCt.getBoundingClientRect();
    const px = (e.touches[0].clientX - r.left) / r.width, py = (e.touches[0].clientY - r.top) / r.height;
    rot(px - prevX, py - prevY); prevX = px; prevY = py;
  }, { passive: false });

  document.addEventListener('keydown', e => {
    if (phase !== 'cake') return;
    switch (e.key.toLowerCase()) {
      case 'arrowleft': rot(-.05, 0); break; case 'arrowright': rot(.05, 0); break;
      case 'arrowup': rot(0, -.05); break; case 'arrowdown': rot(0, .05); break;
      case 's': burst(); break; case 'b': startBlowPhase(); break;
    }
  });
}

// ==================== PHASE 3: BLOW → TRANSITION → FIREWORKS ====================
function startBlowPhase() {
  if (phase !== 'cake') return;
  phase = 'blown';
  hint.textContent = '✨ 蜡烛熄灭...';

  // Blow candles + explode cake
  blowCandles();

  // Transition: slow fade out over ~3 seconds
  let opacity = .88;
  const fadeCakeOut = setInterval(() => {
    opacity -= .008;
    fadeCake(Math.max(0, opacity));
    if (opacity <= 0) { clearInterval(fadeCakeOut); cakeCt.style.display = 'none'; }
  }, 40);

  // Show firework canvases after explosion settles
  setTimeout(() => {
    initFireworks();
    setTimeout(() => {
      hint.textContent = '💫 烟花为你绽放...';
      startFireworks();
      setTimeout(() => {
        bdayMsg.classList.remove('hidden');
        bdayMsg.style.opacity = '1';
        cakeUI.style.display = 'none';
      }, 2000);
    }, 800);
  }, 2500);
}
