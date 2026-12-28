import { useCallback, useEffect, useRef } from 'react';
import { createFireworkScene } from '@/lib/fireworks';

type Mode = 'preview' | 'festival' | 'finale' | 'live';
type Launch = (x?: number, y?: number, pair?: boolean) => void;

const greetings = ['CHÚC MỪNG NĂM MỚI', 'AN KHANG THỊNH VƯỢNG', 'CHÚC MỪNG NĂM MỚI 2027'];

function drawGreeting(canvas: HTMLCanvasElement, time: number) {
  const age = time % 6.5;
  if (age > 3) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const message = greetings[Math.floor(time / 6.5) % greetings.length];
  const size = Math.min(58, w * 1.22 / message.length, h * 0.08);
  ctx.save();
  ctx.globalAlpha = Math.min(1, age * 3, (3 - age) * 1.8);
  ctx.font = '900 ' + size + 'px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff2bf';
  ctx.shadowColor = '#ff8b32';
  ctx.shadowBlur = 12;
  const y = Math.max(89, h * 0.19) - 4 * age;
  const width = Math.min(ctx.measureText(message).width, w * 0.9);
  ctx.fillText(message, w / 2, y, width);
  // Gold sparks gather around the lettering and drift away as it fades.
  ctx.shadowBlur = 0;
  ctx.globalCompositeOperation = 'lighter';
  const opacity = ctx.globalAlpha;
  for (let i = 0; i < 86; i++) {
    const drift = Math.max(0, age - 1.65) + Math.max(0, 0.7 - age);
    const px = w/2 + Math.sin(i*39.2)*width*0.52*(1 + drift*0.15);
    const py = y - size*0.38 + Math.cos(i*13.4)*size*(0.6 + drift);
    ctx.globalAlpha = opacity * Math.sin(i + age*4)**4;
    ctx.fillRect(px, py, 1.6, 1.6);
  }
  ctx.restore();
}

export function useFireworkShow(active: boolean, mode: Mode, onAutoLaunch?: () => void) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const launchRef = useRef<Launch | null>(null);
  const launch = useCallback<Launch>((x, y, pair) => launchRef.current?.(x, y, pair), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!active || !canvas) return;
    const scene = createFireworkScene(canvas);
    if (!scene) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compact = () => canvas.clientWidth < canvas.clientHeight;
    const spacing = { preview: 2.25, festival: 1.85, finale: 0.66, live: 0.91 }[mode];
    let frame = 0, time = 0, next = spacing, previous = 0, beat = 0;
    let visible = false;
    let still = motion.matches;
    const opening = () => {
      scene.launch(time - 1.43, compact() ? 0.34 : 0.28, 0.39, 'peony');
      scene.launch(time - 1.14, compact() ? 0.67 : 0.7, compact() ? 0.56 : 0.41, 'mai');
    };
    opening();
    const paint = () => {
      scene.draw(time);
      if (mode === 'live') drawGreeting(canvas, time + (motion.matches ? 1 : 0));
    };
    const animate = (stamp: number) => {
      frame = 0;
      if (!visible || motion.matches || document.hidden) return;
      time += previous ? Math.min((stamp - previous) / 1000, 0.09) : 0;
      previous = stamp;
      if (time >= next) {
        const x = [0.5, 0.26, 0.73, 0.42, 0.68, 0.31][beat % 6];
        const y = compact() ? (beat % 2 ? 0.36 : 0.55) : 0.35 + Math.random() * 0.14;
        scene.launch(time, x, y);
        if ((mode === 'finale' || mode === 'live') && beat % 5 === 1) {
          scene.launch(time + 0.19, 1 - x, y + 0.09, 'rings');
        }
        beat++;
        next = time + spacing * (beat % 4 === 0 ? 1.4 : 0.88);
        onAutoLaunch?.();
      }
      paint();
      frame = requestAnimationFrame(animate);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!visible || document.hidden) return;
      if (motion.matches) {
        if (!still) opening();
        paint();
      } else frame = requestAnimationFrame(animate);
      still = motion.matches;
    };
    launchRef.current = (x, y, pair) => {
      const start = motion.matches ? time - 1.3 : time;
      scene.launch(start, x ?? (pair ? 0.3 : 0.28 + Math.random()*0.44), y ?? 0.4);
      if (pair) scene.launch(start + 0.18, 0.7, compact() ? 0.57 : 0.46);
      if (motion.matches) paint();
    };
    const resize = new ResizeObserver(() => {
      scene.resize();
      paint();
    });
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    resize.observe(canvas);
    viewport.observe(canvas);
    document.addEventListener('visibilitychange', resume);
    motion.addEventListener('change', resume);
    return () => {
      launchRef.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      viewport.disconnect();
      document.removeEventListener('visibilitychange', resume);
      motion.removeEventListener('change', resume);
    };
  }, [active, mode, onAutoLaunch]);

  return { canvasRef, launch };
}
