/* fireworks2d.js — Rockets → Shards → Form Text */
let cBg, cTxt, ctxBg, ctxTxt, rockets = [], shards = [], targets = [], fidelity = 3, counter = 0, textWidth, fontSize, running = false;
const text = '生日快乐 聪聪';

function lerp(a, b, t) { return Math.abs(b - a) > 0.1 ? a + t * (b - a) : b }

class Shard {
  constructor(x, y, hue) {
    this.x = x; this.y = y; this.hue = hue; this.lightness = 50; this.size = 15 + Math.random() * 10;
    const a = Math.random() * 2 * Math.PI, speed = 1 + Math.random() * 6;
    this.xSpeed = Math.cos(a) * speed; this.ySpeed = Math.sin(a) * speed;
    this.target = getTarget(); this.ttl = 100; this.timer = 0;
  }
  draw() { ctxBg.fillStyle = `hsl(${this.hue}, 100%, ${this.lightness}%)`; ctxBg.beginPath(); ctxBg.arc(this.x, this.y, this.size, 0, 2 * Math.PI); ctxBg.fill() }
  update() {
    if (this.target) {
      const dx = this.target.x - this.x, dy = this.target.y - this.y, dist = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx);
      const tx = Math.cos(a) * 5, ty = Math.sin(a) * 5; this.size = lerp(this.size, 1.5, .05);
      if (dist < 5) { this.lightness = lerp(this.lightness, 100, .01); this.xSpeed = this.ySpeed = 0; this.x = lerp(this.x, this.target.x + fidelity / 2, .05); this.y = lerp(this.y, this.target.y + fidelity / 2, .05); this.timer += 1 }
      else if (dist < 10) { this.lightness = lerp(this.lightness, 100, .01); this.xSpeed = lerp(this.xSpeed, tx, .1); this.ySpeed = lerp(this.ySpeed, ty, .1); this.timer += 1 }
      else { this.xSpeed = lerp(this.xSpeed, tx, .02); this.ySpeed = lerp(this.ySpeed, ty, .02) }
    } else { this.ySpeed += .05; this.size = lerp(this.size, 1, .05); if (this.y > cBg.height) shards.forEach((s, i) => { if (s === this) shards.splice(i, 1) }) }
    this.x += this.xSpeed; this.y += this.ySpeed;
  }
}

class Rocket {
  constructor() { const qw = cBg.width / 4; this.x = qw + Math.random() * (cBg.width - qw); this.y = cBg.height - 15; this.angle = Math.random() * Math.PI / 4 - Math.PI / 6; this.blastSpeed = 6 + Math.random() * 7; this.xSpeed = Math.sin(this.angle) * this.blastSpeed; this.ySpeed = -Math.cos(this.angle) * this.blastSpeed; this.hue = Math.floor(Math.random() * 360) }
  draw() { ctxBg.save(); ctxBg.translate(this.x, this.y); ctxBg.rotate(Math.atan2(this.ySpeed, this.xSpeed) + Math.PI / 2); ctxBg.fillStyle = `hsl(${this.hue}, 100%, 50%)`; ctxBg.fillRect(0, 0, 5, 15); ctxBg.restore() }
  update() { this.x += this.xSpeed; this.y += this.ySpeed; this.ySpeed += .1 }
  explode() { for (let i = 0; i < 70; i++) shards.push(new Shard(this.x, this.y, this.hue)) }
}

function getTarget() { if (targets.length > 0) { const idx = Math.floor(Math.random() * targets.length); let { x, y } = targets[idx]; targets.splice(idx, 1); x += cBg.width / 2 - textWidth / 2; y += cBg.height / 2 - fontSize / 2; return { x, y } } }

export function initFireworks() {
  cBg = document.getElementById('fw-canvas-bg'); cTxt = document.getElementById('fw-canvas-text');
  ctxBg = cBg.getContext('2d'); ctxTxt = cTxt.getContext('2d');
  fontSize = 200;
  cBg.width = cTxt.width = window.innerWidth; cBg.height = cTxt.height = window.innerHeight;

  // Generate text targets
  const c1 = document.createElement('canvas');
  const ctx1 = c1.getContext('2d');
  textWidth = 999999;
  while (textWidth > window.innerWidth) { ctx1.font = `900 ${fontSize--}px "Noto Serif SC","Microsoft YaHei",Arial`; textWidth = ctx1.measureText(text).width }
  c1.width = textWidth; c1.height = fontSize * 1.5;
  ctx1.font = `900 ${fontSize}px "Noto Serif SC","Microsoft YaHei",Arial`; ctx1.fillText(text, 0, fontSize);
  const imgData = ctx1.getImageData(0, 0, c1.width, c1.height);
  for (let i = 0; i < imgData.data.length; i += 4) {
    if (imgData.data[i + 3] && (i / 4) % fidelity === 0) {
      targets.push({ x: Math.floor(i / 4) % imgData.width, y: Math.floor(i / 4 / imgData.width) });
    }
  }
  ctxTxt.fillStyle = '#FFF'; ctxTxt.shadowColor = '#FFF'; ctxTxt.shadowBlur = 25;

  cBg.style.display = 'block'; cTxt.style.display = 'block';
}

export function startFireworks() {
  if (running) return; running = true;
  if (!cBg) initFireworks();
  (function loop() {
    if (!running) { ctxBg.clearRect(0, 0, cBg.width, cBg.height); ctxTxt.clearRect(0, 0, cTxt.width, cTxt.height); return }
    ctxBg.fillStyle = "rgba(0, 0, 0, .1)"; ctxBg.fillRect(0, 0, cBg.width, cBg.height);
    counter += 1;
    if (counter % 15 === 0) rockets.push(new Rocket());
    rockets.forEach((r, i) => { r.draw(); r.update(); if (r.ySpeed > 0) { r.explode(); rockets.splice(i, 1) } });
    shards.forEach((s, i) => { s.draw(); s.update(); if (s.timer >= s.ttl || s.lightness >= 99) { ctxTxt.fillRect(s.target.x, s.target.y, fidelity + 1, fidelity + 1); shards.splice(i, 1) } });
    requestAnimationFrame(loop);
  })();
}

export function stopFireworks() { running = false }
