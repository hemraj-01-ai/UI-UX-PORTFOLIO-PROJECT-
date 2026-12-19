import { useEffect, useRef } from 'react';
import { THEMES, type ThemeId } from '../data/portfolioData';

interface AmbientBackdropProps {
  themeId: ThemeId;
}

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

function hexToRgb(hex: string): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

export function AmbientBackdrop({ themeId }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeId>(themeId);

  themeRef.current = themeId;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const haloEl = haloRef.current;
    const progressEl = progressRef.current;
    const canvas = canvasRef.current;

    // Scroll progress bar
    const updateScroll = () => {
      if (!progressEl) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressEl.style.transform = `scaleX(${ratio})`;
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    // Pointer tracking (zero React re-renders!)
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let curX = targetX;
    let curY = targetY;
    let pointerActive = false;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      pointerActive = true;

      // Update spotlight card coordinates when hovering any .spotlight-card
      const el = (e.target as HTMLElement | null)?.closest?.(
        '.spotlight-card'
      ) as HTMLElement | null;
      if (el) {
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        el.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);

    if (prefersReduced || !canvas) {
      return () => {
        window.removeEventListener('scroll', updateScroll);
        window.removeEventListener('resize', updateScroll);
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const NODE_COUNT = 34;
    const nodes: NodeParticle[] = Array.from({ length: NODE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.1 + Math.random() * 1.4,
      alpha: 0.16 + Math.random() * 0.24,
    }));

    let rafId = 0;
    let stopped = false;

    const tick = () => {
      if (stopped) return;
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;

      if (haloEl) {
        haloEl.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }

      // Skip painting particle layer while user is at the very top hero WebGL canvas
      if (window.scrollY > window.innerHeight * 0.45) {
        const theme = THEMES[themeRef.current];
        const rgb = hexToRgb(theme.particleColor);
        const linkBase = theme.isLight ? 0.08 : 0.095;
        const dotBoost = theme.isLight ? 0.85 : 1;

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          // Subtle pointer attraction/ripple for tactile feel
          if (pointerActive) {
            const dx = curX - n.x;
            const dy = curY - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 400 && distSq < 36000) {
              const force = (1 - distSq / 36000) * 0.012;
              n.x -= dx * force;
              n.y -= dy * force;
            }
          }

          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;

          ctx.fillStyle = `rgba(${rgb}, ${n.alpha * dotBoost})`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const d = Math.hypot(dx, dy);
            if (d < 135) {
              const opacity = (1 - d / 135) * linkBase;
              ctx.strokeStyle = `rgba(${rgb}, ${opacity})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          // Delicate line connecting nearby particles to pointer cursor
          if (pointerActive) {
            const pd = Math.hypot(n.x - curX, n.y - curY);
            if (pd < 155) {
              const opacity = (1 - pd / 155) * (theme.isLight ? 0.16 : 0.22);
              ctx.strokeStyle = `rgba(${rgb}, ${opacity})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(curX, curY);
              ctx.stroke();
            }
          }
        }
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="scroll-progress-bar"
        style={{ transform: 'scaleX(0)' }}
      />
      <div ref={haloRef} aria-hidden="true" className="pointer-halo" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />
    </>
  );
}
