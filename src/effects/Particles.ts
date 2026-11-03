// ============================================
// Particle & Screen Effects
// ============================================

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: 'spark' | 'confetti' | 'glow';
}

const particles: Particle[] = [];
let animFrame: number | null = null;

const MERGE_COLORS = [
  '#FF6B6B', '#FECA57', '#48DBFB', '#FF9FF3',
  '#54A0FF', '#5F27CD', '#01A3A4', '#F368E0',
];

const CONFETTI_COLORS = [
  '#FF6B6B', '#FECA57', '#48DBFB', '#FF9FF3',
  '#54A0FF', '#00D2D3', '#F368E0', '#1DD1A1',
  '#FD7272', '#D6A2E8',
];

export function spawnMergeParticles(x: number, y: number, value: number) {
  const count = Math.min(8 + Math.floor(Math.log2(value)) * 3, 30);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 2 + Math.random() * 4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      maxLife: 0.6 + Math.random() * 0.4,
      size: 3 + Math.random() * 4,
      color: MERGE_COLORS[Math.floor(Math.random() * MERGE_COLORS.length)],
      type: 'spark',
    });
  }
  startLoop();
}

export function spawnConfetti(containerWidth: number, containerHeight: number) {
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: containerWidth / 2 + (Math.random() - 0.5) * 200,
      y: containerHeight * 0.3,
      vx: (Math.random() - 0.5) * 10,
      vy: -5 - Math.random() * 8,
      life: 1,
      maxLife: 2 + Math.random(),
      size: 4 + Math.random() * 6,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      type: 'confetti',
    });
  }
  startLoop();
}

export function spawnComboParticles(x: number, y: number, comboCount: number) {
  const count = comboCount * 5;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 3;
    particles.push({
      x: x + (Math.random() - 0.5) * 40,
      y: y + (Math.random() - 0.5) * 40,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      life: 1,
      maxLife: 0.8 + Math.random() * 0.5,
      size: 2 + Math.random() * 3,
      color: `hsl(${50 + comboCount * 30}, 100%, 60%)`,
      type: 'glow',
    });
  }
  startLoop();
}

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;

export function setParticleCanvas(c: HTMLCanvasElement) {
  canvas = c;
  ctx = c.getContext('2d');
}

function startLoop() {
  if (animFrame) return;
  const loop = () => {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1 / 60 / p.maxLife;

      if (p.type === 'confetti') {
        p.vy += 0.3; // gravity
      } else {
        p.vx *= 0.96;
        p.vy *= 0.96;
      }

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.life;
      
      if (p.type === 'glow') {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2);
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 10);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;

    if (particles.length > 0) {
      animFrame = requestAnimationFrame(loop);
    } else {
      animFrame = null;
    }
  };
  animFrame = requestAnimationFrame(loop);
}

// Screen shake
let shakeContainer: HTMLElement | null = null;

export function setShakeContainer(el: HTMLElement) {
  shakeContainer = el;
}

export function triggerScreenShake(intensity: number = 5) {
  if (!shakeContainer) return;
  const el = shakeContainer;
  let frame = 0;
  const maxFrames = 8;
  const shake = () => {
    if (frame >= maxFrames) {
      el.style.transform = 'translate(0, 0)';
      return;
    }
    const dx = (Math.random() - 0.5) * intensity * (1 - frame / maxFrames);
    const dy = (Math.random() - 0.5) * intensity * (1 - frame / maxFrames);
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    frame++;
    requestAnimationFrame(shake);
  };
  requestAnimationFrame(shake);
}
