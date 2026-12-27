import { useEffect, useRef } from 'react';

export type TankMood = 'sunlit' | 'azure' | 'moonlight';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface BurstBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface PlanktonParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

const MOOD_COLORS: Record<TankMood, { ripple: string; glow: string; bubble: string; dust: string }> = {
  sunlit: {
    ripple: '125, 232, 255',
    glow: '72, 210, 245',
    bubble: '215, 250, 255',
    dust: '175, 240, 255',
  },
  azure: {
    ripple: '86, 188, 255',
    glow: '46, 168, 255',
    bubble: '210, 240, 255',
    dust: '145, 212, 255',
  },
  moonlight: {
    ripple: '142, 178, 255',
    glow: '104, 146, 255',
    bubble: '214, 228, 255',
    dust: '165, 192, 255',
  },
};

interface UnderwaterEffectsCanvasProps {
  mood: TankMood;
}

export function UnderwaterEffectsCanvas({ mood }: UnderwaterEffectsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<TankMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Seed ambient drifting plankton/water micro-particles
    const particleCount = Math.min(54, Math.max(24, Math.floor((width * height) / 32000)));
    const particles: PlanktonParticle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.08 - Math.random() * 0.16,
      alpha: 0.12 + Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
    }));

    const ripples: Ripple[] = [];
    const bubbles: BurstBubble[] = [];

    const pointer = { x: width * 0.5, y: height * 0.35, targetX: width * 0.5, targetY: height * 0.35, active: false };

    const spawnRipple = (x: number, y: number, maxRadius = 115) => {
      if (ripples.length > 10) ripples.shift();
      ripples.push({ x, y, radius: 6, maxRadius, alpha: 0.52 });
    };

    const spawnBubbleBurst = (x: number, y: number, count = 8) => {
      for (let i = 0; i < count; i++) {
        if (bubbles.length > 65) bubbles.shift();
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
        const speed = 0.7 + Math.random() * 1.9;
        bubbles.push({
          x: x + (Math.random() - 0.5) * 14,
          y: y + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed * 0.65,
          vy: Math.sin(angle) * speed - 0.7,
          r: 2 + Math.random() * 4.2,
          alpha: 0.78,
          life: 0,
          maxLife: 48 + Math.random() * 34,
        });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        pointer.targetX = e.clientX;
        pointer.targetY = e.clientY;
        pointer.active = true;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest('button, a, article, [role="button"]'));
      spawnRipple(e.clientX, e.clientY, isInteractive ? 95 : 130);
      if (isInteractive) {
        spawnBubbleBurst(e.clientX, e.clientY, 10);
      } else {
        spawnBubbleBurst(e.clientX, e.clientY, 4);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    let rafId = 0;
    let frame = 0;

    const tick = () => {
      frame += 1;
      const colors = MOOD_COLORS[moodRef.current];
      ctx.clearRect(0, 0, width, height);

      // 1. Cursor soft underwater sunlight glow
      if (pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.1;
        pointer.y += (pointer.targetY - pointer.y) * 0.1;
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          210
        );
        grad.addColorStop(0, `rgba(${colors.glow}, 0.16)`);
        grad.addColorStop(0.45, `rgba(${colors.glow}, 0.05)`);
        grad.addColorStop(1, `rgba(${colors.glow}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 210, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Drifting water micro-particles (plankton dust)
      for (const p of particles) {
        p.x += p.vx + Math.sin(frame * 0.01 + p.phase) * 0.12;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const twinkle = 0.72 + Math.sin(frame * 0.025 + p.phase) * 0.28;
        ctx.fillStyle = `rgba(${colors.dust}, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Expanding concentric water ripples on click/tap
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.065 + 1.1;
        r.alpha *= 0.94;
        if (r.alpha < 0.018 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${colors.ripple}, ${r.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (r.radius > 16) {
          ctx.strokeStyle = `rgba(${colors.ripple}, ${(r.alpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius * 0.68, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Rising bubble bursts on interaction
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.life += 1;
        b.x += b.vx + Math.sin(b.life * 0.16 + i) * 0.35;
        b.y += b.vy;
        b.vx *= 0.96;
        b.vy -= 0.015;
        const progress = b.life / b.maxLife;
        const fade = progress < 0.15 ? progress / 0.15 : 1 - (progress - 0.15) / 0.85;
        const currentAlpha = Math.max(0, b.alpha * fade);

        if (b.life >= b.maxLife || currentAlpha <= 0.01) {
          bubbles.splice(i, 1);
          continue;
        }

        ctx.strokeStyle = `rgba(${colors.bubble}, ${currentAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(${colors.bubble}, ${(currentAlpha * 0.42).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.32, Math.max(0.7, b.r * 0.28), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none"
    />
  );
}
