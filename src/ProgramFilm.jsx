import React, { useEffect, useRef, useState } from "react";
import { tr } from "./i18n";
import { getProgramItems } from "./programItems";
import { createFilm } from "./filmShader";
import Program from "./Program";

// Програма як короткий фільм: живе море на весь екран, моменти дня змінюються по одному.
// Час доби (T) для кожного пункту: 0 — день, 1 — золота година, 2 — захід, 3 — ніч.
const HOUR = { "13:30": 0, "14:00": 0.2, "15:00": 0.45, "17:30": 0.8, "19:30": 1.15, "20:00": 1.45, "20:30": 1.95, "23:10": 3, "23:45": 3.2, "00:00": 3.5 };
const PARTY = { "23:10": 1, "23:45": 0.45 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const at = (list, pos) => {
  const i = Math.min(list.length - 1, Math.floor(pos));
  const next = list[Math.min(list.length - 1, i + 1)];
  return list[i] + (next - list[i]) * (pos - i);
};

// Гірлянда: лампочки на двох провислих дротах (координати 0…100 × 0…30)
const BULBS = [[0, 4, 52, 9, 13], [48, 9, 100, 3, 12]].flatMap(([x0, y0, x1, y1, n]) =>
  Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + 22 * k * (1 - k)];
  })
);

// Весільна арка на піску: деревʼяні стовпи, легка тканина й квіти на кутах
const FLOWERS = [
  [17, 22, 8], [28, 16, 6.5], [10, 32, 6], [38, 20, 5.5], [20, 35, 6.5], [13, 45, 5], [48, 17, 4.5], [22, 47, 4.5], [28, 28, 5],
  [92, 24, 6.5], [83, 18, 5], [97, 35, 5], [88, 33, 4.5], [95, 45, 4],
];
function Arch() {
  return (
    <svg viewBox="0 0 110 130" className="film-arch">
      <path d="M16 126 V20 M94 126 V20 M6 21 H104" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M56 20 C46 46 28 50 24 72 C21 92 24 110 18 126 H34 C38 104 32 88 40 68 C46 52 58 44 60 20Z" fill="var(--drape)" opacity=".88" />
      <path d="M54 20 C62 42 80 42 86 60 C90 72 88 84 92 96 C82 84 84 70 76 60 C66 48 54 42 50 20Z" fill="var(--drape)" opacity=".7" />
      {FLOWERS.map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x + r} cy={y + r * 0.4} rx={r} ry={r * 0.36} fill="var(--leaf)" transform={`rotate(${i * 67} ${x} ${y})`} />
          <ellipse cx={x - r} cy={y} rx={r} ry={r * 0.32} fill="var(--leaf)" transform={`rotate(${i * 41} ${x} ${y})`} />
          <circle cx={x} cy={y} r={r * 0.72} fill={i % 3 ? "var(--petal)" : "var(--petal2)"} />
          <circle cx={x} cy={y} r={r * 0.36} fill={i % 3 ? "var(--petal2)" : "var(--petal)"} opacity=".6" />
        </g>
      ))}
    </svg>
  );
}

export default function ProgramFilm(props) {
  const { lang = "ua", title, isPartyOnly = false } = props;
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [plain, setPlain] = useState(
    () => typeof window === "undefined" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
  const items = getProgramItems(lang).filter((item) => (isPartyOnly ? item.forPartyOnly : true));

  useEffect(() => {
    if (plain) return undefined;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    let film = createFilm(canvas);
    if (!film) {
      setPlain(true); // старий телефон без WebGL — звичайний розклад
      return undefined;
    }
    const moments = [...section.querySelectorAll(".film-moment")];
    const dots = [...section.querySelectorAll(".film-dot")];
    const hours = moments.map((m) => HOUR[m.dataset.time]);
    const party = moments.map((m) => PARTY[m.dataset.time] || 0);
    let quality = Math.min(1.25, Math.max(0.75, (window.devicePixelRatio || 1) * 0.5));
    let raf = 0;
    let visible = false;
    let last = 0;
    let slow = 0;
    const resize = () => film && film.resize(quality);

    const frame = (now) => {
      raf = visible ? requestAnimationFrame(frame) : 0;
      const gap = now - last;
      if (gap < 30 || !film) return; // ~30 кадрів/с вистачає для хвиль і береже батарею
      last = now;
      // Телефон не встигає — зменшуємо роздільність картинки, а не плавність
      slow = gap > 55 && gap < 500 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12 && quality > 0.4) {
        quality *= 0.75;
        slow = 0;
        resize();
      }
      const box = section.getBoundingClientRect();
      const pos = clamp(-box.top / Math.max(1, box.height - window.innerHeight)) * (moments.length - 1);
      const T = at(hours, pos);
      film.draw((now / 1000) % 3600, T, at(party, pos));
      moments.forEach((m, i) => {
        const d = pos - i;
        const o = clamp(1.7 - Math.abs(d) * 3.5);
        m.style.opacity = o.toFixed(3);
        m.style.visibility = o > 0 ? "visible" : "hidden";
        m.style.transform = `translateY(${(-d * 70).toFixed(1)}px) scale(${(1 - Math.abs(d) * 0.08).toFixed(3)})`;
      });
      dots.forEach((dot, i) => dot.classList.toggle("is-on", Math.round(pos) === i));
      section.style.setProperty("--lights", clamp((T - 0.95) / 0.6).toFixed(3));
      section.style.setProperty("--dark", clamp((T - 2) / 0.9).toFixed(3));
      section.classList.toggle("film-light-text", T > 1.7);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(section);
    // iPhone може забрати відеопамʼять у вкладки у фоні: після повернення малюємо знову
    const onLost = (e) => {
      e.preventDefault();
      film = null;
    };
    const onRestored = () => {
      film = createFilm(canvas);
      resize();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (film) film.dispose();
    };
  }, [plain, lang, isPartyOnly]);

  if (plain) return <Program {...props} />;

  return (
    <div className="relative">
      <section id="program" ref={sectionRef} className="film" style={{ height: `${items.length * 52 + 60}vh` }}>
        <div className="film-stage">
          <canvas ref={canvasRef} aria-hidden="true" />

          <svg className="film-lights" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 4 Q26 17.5 52 9 Q74 17 100 3" fill="none" stroke="#2C2A33" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="film-bulbs" aria-hidden="true">
            {BULBS.map(([x, y], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${(y / 30) * 100}%`, animationDelay: `${(i * 0.37) % 3}s` }} />
            ))}
          </div>
          <div aria-hidden="true"><Arch /></div>

          <h2 className="film-title">{title}</h2>
          <div className="film-dots" aria-hidden="true">
            {items.map((item) => <i key={item.time} className="film-dot" />)}
          </div>

          <ol className="film-moments">
            {items.map((item) => (
              <li key={item.time} className="film-moment" data-time={item.time} data-phase={item.phase}>
                <time>{item.approx ? `~${item.time}` : item.time}</time>
                <h3>{item.title}</h3>
                {item.note && <p>{item.note}</p>}
              </li>
            ))}
          </ol>

          <svg className="film-foam" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0,28 C100,12 200,12 300,28 S500,44 600,28 S800,12 900,28 S1100,44 1200,28 L1200,61 L0,61Z" fill="#F7F8F6" />
          </svg>
        </div>
      </section>
      <p className="film-note">
        {tr(lang, {
          ua: "Орієнтовний розклад, час може трохи змінитися.",
          nl: "Indicatief programma, tijden kunnen iets verschuiven.",
          de: "Voraussichtlicher Ablauf, die Zeiten können sich leicht verschieben.",
          en: "Approximate schedule, times may shift a little.",
        })}
      </p>
      {/* Увесь розклад одним поглядом — для тих, кому потрібен лише час */}
      <details className="film-list">
        <summary>{tr(lang, { ua: "Увесь розклад списком", nl: "Hele programma als lijst", de: "Ganzes Programm als Liste", en: "Full schedule as a list" })}</summary>
        <ul>
          {items.map((item) => (
            <li key={item.time}>
              <b>{item.approx ? `~${item.time}` : item.time}</b> <span>{item.title}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
