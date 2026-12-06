import { useEffect, useRef } from "react";

// Святкові пелюстки й золоте конфеті на весь екран (~4 с). Нічого не блокує: pointer-events: none.
// Для гостей з prefers-reduced-motion нічого не показуємо.
const COLORS = ["#D4B26F", "#E6C98A", "#EFDCD3", "#F6EDE8", "#8A9A86", "#FFFFFF", "#C2B29F"];

export default function Confetti() {
  const ref = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = ref.current;
    if (reduced || !canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = w < 640 ? 110 : 170;
    const parts = Array.from({ length: count }, (_, k) => {
      const petal = k % 3 !== 0;
      return {
        x: w / 2 + (Math.random() - 0.5) * w * 0.3,
        y: h * 0.62,
        vx: (Math.random() - 0.5) * (w < 640 ? 10 : 16),
        vy: -(8 + Math.random() * 11),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        s: petal ? 5 + Math.random() * 5 : 3 + Math.random() * 3,
        c: COLORS[k % COLORS.length],
        petal,
        sway: Math.random() * Math.PI * 2,
      };
    });

    let raf = 0;
    const t0 = performance.now();
    const loop = (now) => {
      const age = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      const alpha = Math.max(0, 1 - Math.max(0, age - 3) / 1.2);
      for (const p of parts) {
        p.vy += 0.24;
        p.vx *= 0.985;
        if (p.vy > 2.4) p.vy *= 0.9; // пелюстки повільно опускаються
        p.sway += 0.08;
        p.x += p.vx + Math.sin(p.sway) * (p.petal ? 0.9 : 0.3);
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.c;
        if (p.petal) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.6);
        }
        ctx.restore();
      }
      if (age < 4.3) raf = requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-screen h-screen pointer-events-none z-[70]" />;
}
