// Starfall Catch — a tiny browser game built from one prompt.
// One prompt: "catch falling stars, dodge bombs, 60 seconds, score as you go."
// No libraries, no assets, no network. Open index.html and play.

const canvas = document.getElementById('field');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const livesEl = document.getElementById('lives');
const bannerEl = document.getElementById('banner');
const startBtn = document.getElementById('startBtn');

const GROUND = H - 26;
const GAME_SECONDS = 60;

const basket = { x: W / 2, w: 92, h: 16, speed: 9, targetX: W / 2 };
let items = [];
let sparks = [];
let score = 0;
let lives = 3;
let timeLeft = GAME_SECONDS;
let running = false;
let over = false;
let spawnTimer = 0;
let elapsed = 0;
let lastTick = 0;
let best = 0;

try {
  best = Number(localStorage.getItem('starfall-best') || 0) || 0;
} catch (e) {
  best = 0;
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pickKind() {
  const roll = Math.random();
  if (roll < 0.62) return 'star';
  if (roll < 0.82) return 'bomb';
  return 'gold';
}

function spawnItem() {
  const kind = pickKind();
  const size = kind === 'gold' ? 13 : kind === 'bomb' ? 15 : 12;
  items.push({
    kind,
    x: rand(24, W - 24),
    y: -24,
    vy: rand(2.1, 3.4) + elapsed * 0.012,
    size,
    spin: rand(0, Math.PI * 2),
    spinSpeed: rand(-0.06, 0.06),
  });
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(1, 4.5);
    sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 22 + Math.floor(rand(0, 10)),
      color,
    });
  }
}

function drawStar(cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.35);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBomb(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin);
  ctx.fillStyle = '#23232e';
  ctx.beginPath();
  ctx.arc(0, 0, item.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f5d76e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -item.size);
  ctx.quadraticCurveTo(8, -item.size - 10, 14, -item.size - 6);
  ctx.stroke();
  ctx.fillStyle = '#ff5a5a';
  ctx.beginPath();
  ctx.arc(14, -item.size - 6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBasket() {
  const x = basket.x - basket.w / 2;
  const y = GROUND - basket.h;
  ctx.fillStyle = '#7c5cff';
  ctx.beginPath();
  ctx.roundRect(x, y, basket.w, basket.h, 8);
  ctx.fill();
  ctx.fillStyle = '#b7a6ff';
  ctx.fillRect(x + 8, y + 4, basket.w - 16, 3);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CATCH', W / 2, y - 8);
}

function drawSky() {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#12082e');
  grad.addColorStop(0.6, '#1d1145');
  grad.addColorStop(1, '#2c1a5e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 26; i++) {
    const sx = (i * 137) % W;
    const sy = (i * 89) % 300;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, GROUND, W, H - GROUND);
}

function caught(item) {
  const top = GROUND - basket.h;
  return (
    item.y + item.size >= top &&
    item.y <= GROUND + 6 &&
    Math.abs(item.x - basket.x) <= basket.w / 2 + item.size * 0.4
  );
}

function applyCatch(item) {
  if (item.kind === 'star') {
    score += 10;
    burst(item.x, item.y, '#ffd94d', 10);
  } else if (item.kind === 'gold') {
    score += 25;
    burst(item.x, item.y, '#ffb347', 16);
  } else {
    lives -= 1;
    burst(item.x, item.y, '#ff5a5a', 18);
    if (lives <= 0) endGame('Boom! The bombs got you.');
  }
}

function endGame(message) {
  running = false;
  over = true;
  if (score > best) {
    best = score;
    try {
      localStorage.setItem('starfall-best', String(best));
    } catch (e) {
      /* best score stays in memory only */
    }
  }
  bannerEl.textContent = message + '  Score: ' + score + '  ·  Best: ' + best;
  bannerEl.hidden = false;
  startBtn.textContent = 'Play again';
}

function tick(now) {
  requestAnimationFrame(tick);
  if (!running) return;
  const dt = Math.min(50, now - (lastTick || now));
  lastTick = now;
  elapsed += dt / 1000;

  const whole = GAME_SECONDS - Math.floor(elapsed);
  if (whole !== timeLeft) {
    timeLeft = Math.max(0, whole);
    timeEl.textContent = String(timeLeft).padStart(2, '0');
    if (timeLeft <= 0) {
      endGame("Time! You caught the sky.");
      return;
    }
  }

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnItem();
    spawnTimer = Math.max(280, 720 - elapsed * 6);
  }

  basket.x += (basket.targetX - basket.x) * 0.35;
  basket.x = Math.max(basket.w / 2, Math.min(W - basket.w / 2, basket.x));

  for (const item of items) {
    item.y += item.vy;
    item.spin += item.spinSpeed;
  }
  for (const spark of sparks) {
    spark.x += spark.vx;
    spark.y += spark.vy;
    spark.vy += 0.12;
    spark.life -= 1;
  }
  sparks = sparks.filter((s) => s.life > 0);

  const kept = [];
  for (const item of items) {
    if (caught(item)) {
      applyCatch(item);
      if (!running) break;
    } else if (item.y - item.size <= H) {
      kept.push(item);
    } else if (item.kind === 'star' || item.kind === 'gold') {
      score = Math.max(0, score - 2);
    }
  }
  items = kept;

  scoreEl.textContent = String(score);
  livesEl.textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));

  drawSky();
  for (const item of items) {
    if (item.kind === 'bomb') drawBomb(item);
    else drawStar(item.x, item.y, item.size, item.kind === 'gold' ? '#ffb347' : '#ffd94d');
  }
  for (const spark of sparks) {
    ctx.globalAlpha = Math.max(0, spark.life / 30);
    ctx.fillStyle = spark.color;
    ctx.fillRect(spark.x - 2, spark.y - 2, 4, 4);
  }
  ctx.globalAlpha = 1;
  drawBasket();
}

function reset() {
  items = [];
  sparks = [];
  score = 0;
  lives = 3;
  elapsed = 0;
  timeLeft = GAME_SECONDS;
  lastTick = 0;
  spawnTimer = 0;
  basket.x = W / 2;
  basket.targetX = W / 2;
  scoreEl.textContent = '0';
  timeEl.textContent = String(GAME_SECONDS);
  livesEl.textContent = '♥♥♥';
  bannerEl.hidden = true;
  startBtn.textContent = 'Pause';
}

function startGame() {
  if (running) {
    running = false;
    startBtn.textContent = 'Resume';
    return;
  }
  if (over) reset();
  over = false;
  running = true;
  bannerEl.hidden = true;
  startBtn.textContent = 'Pause';
  lastTick = performance.now();
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  basket.targetX = ((event.clientX - rect.left) / rect.width) * W;
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') basket.targetX = Math.max(basket.w / 2, basket.targetX - 42);
  if (event.key === 'ArrowRight') basket.targetX = Math.min(W - basket.w / 2, basket.targetX + 42);
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    startGame();
  }
});

startBtn.addEventListener('click', startGame);

// Hiding the tab pauses the run, so the 60-second clock never ticks away
// while the player cannot see the field.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) startGame();
});
drawSky();
drawBasket();
requestAnimationFrame(tick);
