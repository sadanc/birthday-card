/* countdown.js — Canvas 2D Particle Countdown */
let cv, ctx, particles = [], targets = [], running = false, onDone = null;
let W, H;

function lerp(a, b, t) { return a + (b - a) * t }

class Particle {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.tx = x; this.ty = y; // target
    this.size = 1.2 + Math.random() * 2;
    this.hue = 340 + Math.random() * 20; // pink range
  }
  draw(ctx) {
    ctx.fillStyle = `hsl(${this.hue}, 85%, ${60 + Math.random() * 35}%)`;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
    // Glow
    ctx.fillStyle = `hsla(${this.hue}, 80%, 75%, 0.2)`;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2); ctx.fill();
  }
  update() {
    this.x = lerp(this.x, this.tx, 0.08);
    this.y = lerp(this.y, this.ty, 0.08);
  }
}

function getTextTargets(text) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const cx = c.getContext('2d');
  cx.fillStyle = '#fff';
  cx.font = `bold ${H * 0.7}px "Dancing Script","Noto Serif SC",Arial`;
  cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(text, W / 2, H / 2);
  const data = cx.getImageData(0, 0, W, H);
  const pts = [];
  const step = 3; // sample every 3rd pixel
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const idx = (y * W + x) * 4;
      if (data.data[idx] > 80) {
        pts.push({ x, y });
      }
    }
  }
  return pts;
}

export function initCountdown(container, callback) {
  onDone = callback;
  cv = document.createElement('canvas');
  cv.style.cssText = 'position:fixed;inset:0;z-index:20;background:#050510';
  container.appendChild(cv);
  ctx = cv.getContext('2d');
  W = cv.width = window.innerWidth;
  H = cv.height = window.innerHeight;
  window.addEventListener('resize', () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; });

  // Create initial particles scattered across screen
  for (let i = 0; i < 10000; i++) {
    const p = new Particle(Math.random() * W, Math.random() * H);
    p.tx = Math.random() * W; p.ty = Math.random() * H;
    particles.push(p);
  }

  running = true;
  runCountdown(0);
}

function runCountdown(idx) {
  const nums = ['3', '2', '1'];
  if (idx >= nums.length) {
    // Final scatter + fade
    scatterAll();
    setTimeout(() => {
      let opacity = 1;
      const fi = setInterval(() => {
        opacity -= .05;
        cv.style.opacity = opacity;
        if (opacity <= 0) { clearInterval(fi); cv.remove(); running = false; if (onDone) onDone(); }
      }, 40);
    }, 800);
    return;
  }

  // Set targets to current number
  targets = getTextTargets(nums[idx]);
  assignTargets();

  // After 1.5s, scatter
  setTimeout(() => {
    scatterAll();
    setTimeout(() => runCountdown(idx + 1), 600);
  }, 1500);
}

function assignTargets() {
  // Assign each particle a target from the text shape
  for (let i = 0; i < particles.length; i++) {
    const t = targets[i % targets.length];
    particles[i].tx = t.x + (Math.random() - .5) * 4;
    particles[i].ty = t.y + (Math.random() - .5) * 4;
  }
}

function scatterAll() {
  for (let i = 0; i < particles.length; i++) {
    // Gentle outward drift instead of full screen scatter
    const cx = W / 2, cy = H / 2;
    const dx = particles[i].x - cx, dy = particles[i].y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy) + 1;
    particles[i].tx = particles[i].x + (dx / dist) * (80 + Math.random() * 200) + (Math.random() - .5) * 100;
    particles[i].ty = particles[i].y + (dy / dist) * (60 + Math.random() * 150) + (Math.random() - .5) * 80;
  }
}

// Animation loop - always continues
(function loop() {
  if (running && ctx) {
    ctx.fillStyle = 'rgba(5, 5, 16, 0.25)';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw(ctx);
    }
  }
  requestAnimationFrame(loop);
})();
