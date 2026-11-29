/**
 * CarbonLedger — Living Forest Animation
 * Renders an HTML5 Canvas scene that responds to the user's carbon health.
 */

let canvas, ctx;
let animationFrameId;
let healthScore = 1; // 0 to 1, where 1 is perfectly healthy
let currentStreak = 0;
let time = 0;

// Elements
let trees = [];
let farTrees = [];
let tufts = [];
let particles = [];
let clouds = [];
let lastWidth = 0;
let lastHeight = 0;
let width = 0;
let height = 0;

let resizeObserver;

/** [struggling, thriving] colour pairs, blended by health score. */
const PALETTE = {
  skyTop: ['#b9b4a8', '#9fd3e6'],
  skyBottom: ['#e6ddcc', '#eaf6ea'],
  hillFar: ['#b3a58c', '#a8d0b0'],
  hillNear: ['#9d8663', '#7bb68a'],
  farTree: ['#8f7a58', '#5c9a72'],
  ground: ['#8a6236', '#4c9a5b'],
  groundShade: ['#6f4c29', '#38804a'],
  leafDark: ['#8a4b17', '#1d5c3a'],
  leafLight: ['#b86b1f', '#2f7d4c'],
  particle: ['#c9761b', '#6fbf73'],
};

export function initForest(canvasElement, initialHealth = 1, streak = 0) {
  // Stop any previous animation loop
  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = null;

  canvas = canvasElement;
  ctx = canvas.getContext('2d');
  healthScore = initialHealth;
  currentStreak = streak;

  // Reset so resize() doesn't skip sizing a brand-new canvas
  lastWidth = 0;
  lastHeight = 0;

  // Size the canvas synchronously BEFORE generating the scene
  resize();

  if (resizeObserver) resizeObserver.disconnect();
  resizeObserver = new ResizeObserver((entries) => {
    for (let entry of entries) {
      if (entry.contentRect.width > 0 && resize() && prefersStill()) animate();
    }
  });
  resizeObserver.observe(canvas.parentElement);

  animate();
}

export function updateForestHealth(newHealth, immediate = false) {
  // Smoothly transition health or snap if immediate
  if (immediate) {
    healthScore = newHealth;
  } else {
    const transition = setInterval(() => {
      const diff = newHealth - healthScore;
      if (Math.abs(diff) < 0.01) {
        healthScore = newHealth;
        clearInterval(transition);
      } else {
        healthScore += diff * 0.1;
      }
    }, 50);
  }
}

function prefersStill() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** @returns {boolean} true when the canvas was resized */
function resize() {
  const rect = canvas.parentElement.getBoundingClientRect();
  // Ignore tiny changes, e.g. from mobile toolbars during scroll
  if (
    lastWidth !== 0 &&
    Math.abs(lastWidth - rect.width) < 5 &&
    Math.abs(lastHeight - rect.height) < 5
  ) {
    return false;
  }
  lastWidth = rect.width;
  lastHeight = rect.height;
  width = rect.width;
  height = rect.height;

  const ratio = window.devicePixelRatio || 1;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  generateScene();
  return true;
}

function generateScene() {
  // 3 to 7 trees per phone-width of forest, depending on health
  const density = Math.max(1, width / 420);
  const numTrees = Math.round(Math.floor(3 + healthScore * 4) * density);
  const size = Math.max(0.9, Math.min(1.3, height / 230));

  trees = Array.from({ length: numTrees }, (_, i) => ({
    x:
      width * 0.07 +
      ((width * 0.86) / Math.max(1, numTrees - 1)) * i +
      (Math.random() * 20 - 10),
    scale: (0.65 + Math.random() * 0.5) * size,
    swayOffset: Math.random() * Math.PI * 2,
    swaySpeed: 0.015 + Math.random() * 0.015,
    type: Math.random() > 0.5 ? 'pine' : 'oak',
  }));

  farTrees = Array.from({ length: Math.ceil(width / 22) }, (_, i) => ({
    x: i * 22 + Math.random() * 12,
    h: 14 + Math.random() * 22,
  }));

  tufts = Array.from({ length: Math.ceil(width / 30) }, () => ({
    x: Math.random() * width,
    depth: 8 + Math.random() * 24,
  }));

  clouds = Array.from({ length: Math.round(3 * density) }, () => ({
    x: Math.random() * width,
    y: 22 + Math.random() * 50,
    scale: 0.5 + Math.random() * 0.6,
    speed: 0.08 + Math.random() * 0.15,
  }));

  particles = Array.from({ length: Math.round(14 * density) }, () => ({
    ...newParticle(),
    y: Math.random() * height,
  }));
}

function newParticle() {
  return {
    x: Math.random() * width,
    y: -Math.random() * height * 0.5,
    vx: (Math.random() - 0.5) * 0.6,
    vy: 0.4 + Math.random() * 0.8,
    size: 2 + Math.random() * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.06,
  };
}

function lerpColor(c1, c2, t) {
  const channel = (c, i) => parseInt(c.substring(i, i + 2), 16);
  const [r, g, b] = [1, 3, 5].map((i) =>
    Math.round(channel(c1, i) + (channel(c2, i) - channel(c1, i)) * t)
  );
  return `rgb(${r}, ${g}, ${b})`;
}

function tone(name) {
  return lerpColor(PALETTE[name][0], PALETTE[name][1], healthScore);
}

/** Height of the foreground ground curve at x. */
function groundY(x) {
  const t = Math.min(1, Math.max(0, x / width));
  return (
    (1 - t) ** 2 * (height - 40) +
    2 * t * (1 - t) * (height - 60) +
    t ** 2 * (height - 30)
  );
}

function fillCircle(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function fillTriangle(apexY, baseY, halfWidth) {
  ctx.beginPath();
  ctx.moveTo(0, apexY);
  ctx.lineTo(halfWidth, baseY);
  ctx.lineTo(-halfWidth, baseY);
  ctx.fill();
}

function drawHill(color, base, amplitude, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, height);
  for (let x = 0; x <= width + 8; x += 8) {
    ctx.lineTo(x, base + Math.sin(x * 0.012 + phase) * amplitude);
  }
  ctx.lineTo(width, height);
  ctx.fill();
}

function drawSky() {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, tone('skyTop'));
  grad.addColorStop(1, tone('skyBottom'));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Sun fades in when healthy
  if (healthScore > 0.5) {
    ctx.save();
    ctx.globalAlpha = (healthScore - 0.5) * 2;
    ctx.fillStyle = 'rgba(255, 214, 110, 0.35)';
    fillCircle(width - 56, 52, 34 + Math.sin(time * 0.03) * 3);
    ctx.fillStyle = '#ffd470';
    fillCircle(width - 56, 52, 22);
    ctx.restore();
  }

  // Heavier clouds when struggling
  ctx.fillStyle = `rgba(255, 255, 255, ${0.65 + (1 - healthScore) * 0.2})`;
  clouds.forEach((c) => {
    c.x += c.speed;
    if (c.x > width + 80) c.x = -80;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(c.scale, c.scale);
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.arc(22, -9, 22, 0, Math.PI * 2);
    ctx.arc(46, 0, 16, 0, Math.PI * 2);
    ctx.rect(0, 0, 46, 16);
    ctx.fill();
    ctx.restore();
  });
}

function drawLandscape() {
  drawHill(tone('hillFar'), height - 100, 14, 0.6);

  ctx.fillStyle = tone('farTree');
  farTrees.forEach((t) => {
    ctx.save();
    ctx.translate(t.x, height - 70);
    fillTriangle(-t.h, 8, t.h * 0.36);
    ctx.restore();
  });

  drawHill(tone('hillNear'), height - 66, 8, 2.4);

  ctx.fillStyle = tone('ground');
  ctx.beginPath();
  ctx.moveTo(0, height - 40);
  ctx.quadraticCurveTo(width / 2, height - 60, width, height - 30);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();

  ctx.strokeStyle = tone('groundShade');
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  tufts.forEach((t) => {
    const y = groundY(t.x) + t.depth;
    ctx.moveTo(t.x - 3, y - 4);
    ctx.lineTo(t.x, y);
    ctx.lineTo(t.x + 3, y - 5);
  });
  ctx.stroke();
}

function drawTrees() {
  trees.forEach((tree) => {
    ctx.save();
    ctx.translate(tree.x, groundY(tree.x) + 4);

    // Soft shadow anchors the tree to the ground
    ctx.fillStyle = 'rgba(20, 40, 20, 0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22 * tree.scale, 4 * tree.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Less sway when struggling
    ctx.rotate(
      Math.sin(time * tree.swaySpeed + tree.swayOffset) * 0.035 * healthScore
    );
    ctx.scale(tree.scale, tree.scale);

    ctx.fillStyle = '#5b3a24';
    ctx.fillRect(-4, -48, 8, 48);

    if (tree.type === 'pine') {
      ctx.fillStyle = tone('leafDark');
      fillTriangle(-84, -22, 34);
      fillTriangle(-102, -48, 28);
      ctx.fillStyle = tone('leafLight');
      fillTriangle(-118, -74, 21);
    } else {
      ctx.fillStyle = tone('leafDark');
      fillCircle(-18, -54, 23);
      fillCircle(18, -54, 23);
      fillCircle(0, -74, 29);
      ctx.fillStyle = tone('leafLight');
      fillCircle(-7, -81, 17);
    }
    ctx.restore();
  });
}

function drawLeaves() {
  ctx.fillStyle = tone('particle');
  particles.forEach((p, i) => {
    p.x += p.vx + Math.sin(time * 0.02 + p.y * 0.02) * 0.5;
    p.y += p.vy * (2 - healthScore); // fall faster when struggling
    p.rot += p.rotSpeed;
    if (p.y > height) particles[i] = newParticle();

    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.7, p.rot, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Animals appear at streak milestones. */
function drawAnimals() {
  if (currentStreak >= 7 && healthScore > 0.3) {
    // Birds
    ctx.strokeStyle = '#27333b';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const bx = ((time * 0.8 + i * 34) % (width + 100)) - 50;
      const by = 46 + i * 9 + Math.sin(time * 0.04 + i) * 8;
      const flap = Math.sin(time * 0.15 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by - flap);
      ctx.quadraticCurveTo(bx - 3, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 5, bx + 8, by - flap);
      ctx.stroke();
    }
  }

  if (currentStreak >= 14 && healthScore > 0.4) {
    // Rabbit
    const rx = width * 0.3 + Math.sin(time * 0.012) * 40;
    const ry = groundY(rx) + 10 - Math.abs(Math.sin(time * 0.08)) * 8;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.fillStyle = '#f7f4ee';
    fillCircle(0, 0, 8);
    fillCircle(7, -5, 5.5);
    ctx.beginPath();
    ctx.ellipse(5, -13, 2, 6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(10, -12, 2, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#27333b';
    fillCircle(9, -6, 1);
    ctx.restore();
  }

  if (currentStreak >= 30 && healthScore > 0.5) {
    // Deer
    const dx = width * 0.7;
    ctx.save();
    ctx.translate(dx, groundY(dx) + 4);
    ctx.fillStyle = '#9a6436';
    ctx.beginPath();
    ctx.ellipse(0, -12, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    [-9, -4, 5, 9].forEach((x) => ctx.fillRect(x, -9, 2.5, 16));
    ctx.fillRect(-14, -28, 5, 16);
    ctx.beginPath();
    ctx.ellipse(-15, -29, 7, 4.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a2f1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, -32);
    ctx.lineTo(-11, -41);
    ctx.lineTo(-15, -46);
    ctx.moveTo(-12, -32);
    ctx.lineTo(-5, -39);
    ctx.lineTo(-7, -45);
    ctx.stroke();
    ctx.restore();
  }
}

function animate() {
  time += 1;
  ctx.clearRect(0, 0, width, height);

  drawSky();
  drawLandscape();
  drawTrees();
  drawLeaves();
  drawAnimals();

  // Dim to dusk in dark mode so the scene doesn't glare
  if (document.documentElement.getAttribute('data-theme') === 'dark') {
    ctx.fillStyle = 'rgba(10, 20, 38, 0.38)';
    ctx.fillRect(0, 0, width, height);
  }

  // With reduced motion, draw a single still frame
  if (!prefersStill()) animationFrameId = requestAnimationFrame(animate);
}

export function cleanupForest() {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
  canvas = null;
  ctx = null;
  lastWidth = 0;
  lastHeight = 0;
}
