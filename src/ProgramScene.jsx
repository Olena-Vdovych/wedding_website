import React, { useCallback, useRef } from "react";
import { Clock } from "lucide-react";
import { tr } from "./i18n";
import { useScrollFrame } from "./useParallax";
import { getProgramItems } from "./programItems";

// «Жива сцена»: небо й море стоять на весь екран, а розклад пропливає над ними.
// Час доби бере пункт, що зараз посередині екрана: 0 — день, 1 — золота година, 2 — захід, 3 — ніч.
const LEVEL = { day: 0, golden: 1, sunset: 2, night: 3 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const STARS = Array.from({ length: 40 }, (_, i) => {
  const rnd = (n) => {
    const v = Math.sin(n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  return [rnd(i + 1) * 100, rnd(i + 101) * 68, 1.2 + rnd(i + 201) * 1.8];
});

function paintScene(section) {
  const mid = window.innerHeight * 0.55;
  const rows = [...section.querySelectorAll("[data-phase]")].map((el) => {
    const r = el.getBoundingClientRect();
    return [r.top + r.height / 2, LEVEL[el.dataset.phase]];
  });
  // Плавний перехід між сусідніми пунктами
  let t = rows[0][1];
  for (let i = 0; i < rows.length; i++) {
    const [y, level] = rows[i];
    if (y > mid) {
      if (i > 0) {
        const [y0, l0] = rows[i - 1];
        t = l0 + (level - l0) * clamp((mid - y0) / (y - y0));
      }
      break;
    }
    t = level;
  }
  // Сонце рухається рівномірно за прокруткою і сідає рівно тоді, коли починається ніч
  const nightRow = rows.findIndex(([, l]) => l === 3);
  const start = rows[0][0];
  const end = (rows[nightRow - 1][0] + rows[nightRow][0]) / 2;
  const sun = clamp((mid - start) / (end - start));
  const moon = clamp((mid - end) / (rows[rows.length - 1][0] - end));
  const set = (name, v) => section.style.setProperty(name, v.toFixed(3));
  set("--golden", clamp(t));
  set("--sunset", clamp(t - 1));
  // Ніч настає лише після того, як сонце торкнулося обрію
  const night = clamp((t - 2.42) / 0.5);
  set("--night", night);
  set("--moonlight", clamp((night - 0.6) / 0.4));
  set("--sun", sun);
  set("--moon", moon);
}

export default function ProgramScene({ lang = "ua", title, isPartyOnly = false }) {
  const ref = useRef(null);
  const onFrame = useCallback(paintScene, []);
  useScrollFrame(ref, onFrame);
  const items = getProgramItems(lang).filter((item) => (isPartyOnly ? item.forPartyOnly : true));
  const firstNight = items.findIndex((item) => item.phase === "night");

  return (
    <div className="relative">
      <div className="absolute bottom-full left-0 right-0 h-20 pointer-events-none bg-gradient-to-t from-[#F7F8F6] to-[#F7F8F6]/0" aria-hidden="true" />
      <section id="program" ref={ref} className="scene relative">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="scene-stage">
          <div className="scene-sky scene-day" />
          <div className="scene-sky scene-golden" />
          <div className="scene-sky scene-sunset" />
          <div className="scene-sky scene-night">
            {STARS.map(([x, y, size], i) => (
              <i key={i} className="day-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />
            ))}
          </div>
          <div className="scene-sun" />
          <div className="scene-moon" />
          <div className="scene-sea">
            <div className="scene-water" />
            <div className="scene-water scene-water-golden" />
            <div className="scene-water scene-water-sunset" />
            <div className="scene-water scene-water-night" />
            <div className="scene-path scene-path-sun" />
            <div className="scene-path scene-path-moon" />
            <svg viewBox="0 0 1200 150" preserveAspectRatio="none">
              <path d="M0,112 C100,100 200,100 300,112 S500,124 600,112 S800,100 900,112 S1100,124 1200,112 L1200,151 L0,151Z" fill="#F7F8F6" />
            </svg>
          </div>
        </div>
        </div>

        <div className="scene-content relative max-w-xl mx-auto px-5">
          <h2 className="text-3xl font-serif text-center text-[#2C352B] flex justify-center items-center gap-3">
            <Clock size={24} className="text-[#556652]" /> {title}
          </h2>
          <p className="text-center text-xs text-gray-600 font-light mt-3">
            {tr(lang, {
              ua: "Орієнтовний розклад, час може трохи змінитися.",
              nl: "Indicatief programma, tijden kunnen iets verschuiven.",
              de: "Voraussichtlicher Ablauf, die Zeiten können sich leicht verschieben.",
              en: "Approximate schedule, times may shift a little.",
            })}
          </p>

          <ol className="list-none p-0 m-0 mt-12">
            {items.map((item, i) => {
              const IconComponent = item.icon;
              return (
                <li key={item.time} data-phase={item.phase} className={`scene-item ${i % 2 ? "scene-item-r" : ""} ${i === firstNight ? "scene-dusk-gap" : ""}`}>
                  <span className="scene-icon">
                    <IconComponent size={18} />
                  </span>
                  <div className="min-w-0">
                    <time className="block font-serif text-2xl leading-none text-[#7A5F2C]">{item.approx ? `~${item.time}` : item.time}</time>
                    <h3 className="text-lg font-serif text-[#2C352B] leading-snug mt-1">{item.title}</h3>
                    {item.note && <p className="text-xs md:text-sm text-[#4B5563] leading-relaxed mt-1.5">{item.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <div className="absolute top-full left-0 right-0 h-24 pointer-events-none bg-gradient-to-b from-[#F7F8F6] to-[#F7F8F6]/0" aria-hidden="true" />
    </div>
  );
}
