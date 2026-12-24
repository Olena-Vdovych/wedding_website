import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { tr } from "./i18n";
import { getProgramItems } from "./programItems";
import { createFilm } from "./filmShader";
import StillSea from "./StillSea";

// Програма дня на одному екрані: увесь розклад видно одразу, а за ним живе море.
// Коли блок зʼявляється, день сам проходить від полудня до ночі; дотик до пункту показує його годину.
// Без анімацій (prefers-reduced-motion) або без WebGL розклад той самий, але море нерухоме (StillSea.jsx).
// Час доби (T): 0 — день, 1 — золота година, 2 — захід, 3 — ніч.
const HOUR = { "13:30": 0, "14:00": 0.2, "15:00": 0.45, "17:30": 0.8, "19:30": 1.15, "20:00": 1.45, "20:30": 2.12, "23:10": 3, "23:45": 3.2, "00:00": 3.5 };
// Час змінили, а тут його ще немає: беремо небо за фазою пункту
const PHASE = { day: 0.2, golden: 1.1, sunset: 2, night: 3 };
const hourOf = (item) => HOUR[item.time] ?? PHASE[item.phase];
const PARTY = { "23:10": 1, "23:45": 0.45 };
const STEP_MS = 1500; // скільки триває один пункт, поки день іде сам
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Гірлянди засвічуються, а арка й розклад темнішають разом із небом
const skyVars = (T) => ({ "--lights": clamp((T - 0.95) / 0.6).toFixed(3), "--dark": clamp((T - 2) / 0.9).toFixed(3) });
const isDark = (T) => T > 1.7;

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

export default function ProgramFilm({ lang = "ua", title, isPartyOnly = false }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const target = useRef(0); // пункт, до якого йде небо
  const auto = useRef(true); // день іде сам, доки гість не торкнувся розкладу
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(
    () => typeof window === "undefined" || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
  );
  const items = getProgramItems(lang).filter((item) => (isPartyOnly ? item.forPartyOnly : true));

  const choose = (i) => {
    auto.current = false;
    target.current = i;
    setActive(i);
  };

  useEffect(() => {
    if (still) return undefined;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    let film = createFilm(canvas);
    if (!film) {
      setStill(true); // старий телефон без WebGL — море на картинці
      return undefined;
    }
    const moments = getProgramItems("en").filter((item) => (isPartyOnly ? item.forPartyOnly : true));
    let quality = Math.min(1.25, Math.max(0.75, (window.devicePixelRatio || 1) * 0.5));
    let raf = 0;
    let visible = false;
    let last = 0;
    let slow = 0;
    let played = 0;
    let T = hourOf(moments[target.current]);
    let party = 0;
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
      const dt = Math.min(gap, 100);
      if (auto.current) {
        const box = section.getBoundingClientRect();
        const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
        if (seen > window.innerHeight * 0.55) played += dt;
        const i = Math.min(moments.length - 1, Math.floor(played / STEP_MS));
        if (i !== target.current) {
          target.current = i;
          setActive(i);
        }
      }
      const moment = moments[target.current];
      const k = 1 - Math.exp(-dt / 650);
      T += (hourOf(moment) - T) * k;
      party += ((PARTY[moment.time] || 0) - party) * k;
      film.draw((now / 1000) % 3600, T, party < 0.01 ? 0 : party);
      Object.entries(skyVars(T)).forEach(([name, value]) => section.style.setProperty(name, value));
      section.classList.toggle("film-dark", isDark(T));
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
  }, [still, isPartyOnly]);

  const phase = items[active].phase;
  const stillT = PHASE[phase];

  return (
    <div className="relative">
      <section
        id="program"
        ref={sectionRef}
        className={still && isDark(stillT) ? "film film-dark" : "film"}
        style={still ? skyVars(stillT) : undefined}
      >
        {still ? <StillSea phase={phase} /> : <canvas ref={canvasRef} aria-hidden="true" />}
        <div className="film-sky-edge" aria-hidden="true" />
        <div aria-hidden="true">
          <svg className="film-lights" viewBox="0 0 100 30" preserveAspectRatio="none">
            <path d="M0 4 Q26 17.5 52 9 Q74 17 100 3" fill="none" stroke="#2C352B" strokeOpacity=".45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="film-bulbs">
            {BULBS.map(([x, y], i) => (
              <i key={i} style={{ left: `${x}%`, top: `${(y / 30) * 100}%` }} />
            ))}
          </div>
          <Arch />
        </div>

        <div className="film-content">
          <h2>{title}</h2>
          <p className="film-hint">
            {tr(lang, {
              ua: "Торкніться часу, щоб побачити цю годину. Розклад орієнтовний: час і деякі пункти ще можуть змінитися.",
              nl: "Tik op een tijd om dat moment te zien. Het programma is indicatief: tijden en sommige onderdelen kunnen nog wijzigen.",
              de: "Tippt auf eine Uhrzeit, um den Moment zu sehen. Der Ablauf ist vorläufig: Zeiten und einzelne Programmpunkte können sich noch ändern.",
              en: "Tap a time to see that moment. The schedule is provisional: times and some items may still change.",
            })}
          </p>
          <ol className="film-panel">
            {items.map((item, i) => {
              const IconComponent = item.icon;
              const on = i === active;
              return (
                <li key={item.time} data-phase={item.phase} className={on ? "is-on" : ""}>
                  <button type="button" onClick={() => choose(i)} aria-pressed={on}>
                    <IconComponent size={17} aria-hidden="true" />
                    <time>{item.approx ? `~${item.time}` : item.time}</time>
                    <span>{item.title}</span>
                    {item.note && <ChevronDown size={16} aria-hidden="true" className="film-more" />}
                  </button>
                  {item.note && (
                    <div className="film-extra">
                      <p>{item.note}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <svg className="film-foam" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,28 C100,12 200,12 300,28 S500,44 600,28 S800,12 900,28 S1100,44 1200,28 L1200,61 L0,61Z" fill="#F7F8F6" />
        </svg>
      </section>
      <div className="absolute top-full left-0 right-0 h-24 pointer-events-none bg-gradient-to-b from-[#F7F8F6] to-[#F7F8F6]/0" aria-hidden="true" />
    </div>
  );
}
