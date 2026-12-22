import React, { useEffect, useRef, useState } from "react";
import { tr } from "./i18n";

// Справжній автомобільний маршрут Львів → Лейден (OpenStreetMap / OSRM, ≈1 767 км) через Краків, Вроцлав, Дрезден, Франкфурт і Дюссельдорф —
// так, як Олена справді їхала; спрощений до 96 точок і переведений у координати SVG 600×260 (схід праворуч, північ угорі).
const ROUTE_D =
  "M540,180.6L532.7,177.3L524.8,177.8L519.8,176L508.5,177.5L506.6,176.5L503.8,171.6L498.3,169.8L494.4,170.8L483.1,169.8L477.2,171.2L471.4,170.3L463.7,172.1L461.9,174L448.8,175L444.1,173.6L438,174.6L436.2,170.9L430.8,170.8L426.8,168.5L422.5,168.4L420.7,166.3L415.7,164.3L406.3,163.9L405.1,160.8L400.6,157L391.5,155.2L382.3,146.7L376,143.9L366.7,133.4L359.7,134.5L351.5,130.3L344.1,128.4L334,122.4L319.8,128.6L315.8,126.6L303.4,128L299.9,127.3L293.5,129.3L289,128.6L285.7,132.4L278.4,133L271.7,135.7L270,138.4L261.9,142.7L258.6,141.4L253.6,141.7L246.7,138.7L238.5,140.6L232.4,140.1L229.3,137.8L225.6,137.2L215,140L208.2,138.3L207.1,135.9L204.5,134.6L198.3,134.6L196.7,136.7L193.8,137.5L189.7,140.8L185.1,141.6L175.4,146.5L172.7,146.3L170.7,149.1L166.5,150.5L163.3,157L162,166.4L163.6,168.2L163.1,169.9L160.2,169.3L155.9,172.1L152.5,166.6L151.6,161.6L147.8,158.6L144.6,158.2L143.7,156.6L140.9,156.8L138.6,153.9L133.2,151.6L127.7,146.6L126.9,140.9L122.7,137.5L120.2,127.6L116.4,127.3L118.2,121.6L116.7,118.9L117.7,114.3L111.9,106.2L102.1,101.3L95.4,95.7L89.1,95.7L81.4,93.7L66.3,93.6L65.1,92L60,91.2L60.2,90";

const START = [540, 180.6]; // Львів
const END = [60.2, 90]; // Лейден

// Міста на маршруті: x, y — точка; lx, ly — підпис
const CITIES = [
  { x: 439.5, y: 172, lx: 439, ly: 196, name: { ua: "Краків", nl: "Krakau", de: "Krakau", en: "Kraków" } },
  { x: 368.3, y: 131, lx: 384, ly: 121, name: { ua: "Вроцлав", nl: "Wrocław", de: "Breslau", en: "Wrocław" } },
  { x: 162.9, y: 170, lx: 163, ly: 194, name: { ua: "Франкфурт", nl: "Frankfurt", de: "Frankfurt", en: "Frankfurt" } },
  { x: 116.3, y: 126.3, lx: 160, ly: 121, name: { ua: "Дюссельдорф", nl: "Düsseldorf", de: "Düsseldorf", en: "Düsseldorf" } },
];

const COUNTRIES = [
  { x: 548, y: 236, name: { ua: "Україна", nl: "Oekraïne", de: "Ukraine", en: "Ukraine" } },
  { x: 425, y: 226, name: { ua: "Польща", nl: "Polen", de: "Polen", en: "Poland" } },
  { x: 262, y: 222, name: { ua: "Німеччина", nl: "Duitsland", de: "Deutschland", en: "Germany" } },
  { x: 72, y: 146, size: 10.5, spacing: 1, name: { ua: "Нідерланди", nl: "Nederland", de: "Niederlande", en: "Netherlands" } },
];

// Фонові крапки: детермінований «шум», щоб малюнок був однаковим у всіх гостей
const DOTS = (() => {
  const out = [];
  for (let y = 10; y < 260; y += 14) {
    for (let x = 10; x < 600; x += 14) {
      const n = Math.sin(x * 0.031) * Math.cos(y * 0.043) + Math.sin((x + y) * 0.017);
      if (n > -0.6) out.push([x, y, (0.16 + (0.16 * (n + 0.6)) / 2.6).toFixed(2)]);
    }
  }
  return out;
})();

const DURATION = 4200; // мс — скільки «їде» авто

export default function RouteMap({ lang = "ua" }) {
  const wrapRef = useRef(null);
  const routeRef = useRef(null);
  const carRef = useRef(null);
  const [done, setDone] = useState(false);
  const [butterfly, setButterfly] = useState("away"); // away → flying → landed

  // Коли авто доїхало — прилітає метелик
  useEffect(() => {
    if (!done) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setButterfly("landed");
      return;
    }
    const a = setTimeout(() => setButterfly("flying"), 500);
    const b = setTimeout(() => setButterfly("landed"), 2400);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [done]);

  useEffect(() => {
    const path = routeRef.current;
    const car = carRef.current;
    if (!path || !car) return;
    const L = path.getTotalLength();
    let raf = 0;

    const draw = (p) => {
      path.style.strokeDasharray = `${L}`;
      path.style.strokeDashoffset = `${L * (1 - p)}`;
      const at = path.getPointAtLength(L * p);
      const ahead = path.getPointAtLength(Math.min(L, L * p + 2));
      const dx = ahead.x - at.x;
      const dy = ahead.y - at.y;
      const a = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Авто намальоване «носом» праворуч; коли їде ліворуч — віддзеркалюємо, щоб не було догори колесами
      const turn = dx < 0 ? `rotate(${a + 180}) scale(-1 1)` : `rotate(${a})`;
      car.setAttribute("transform", `translate(${at.x} ${at.y}) ${turn}`);
    };

    const play = () => {
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        draw(1);
        setDone(true);
        return;
      }
      const t0 = performance.now();
      const step = (now) => {
        const lin = Math.min(1, (now - t0) / DURATION);
        const p = lin < 0.5 ? 2 * lin * lin : 1 - Math.pow(-2 * lin + 2, 2) / 2; // плавний старт і фініш
        draw(p);
        if (lin < 1) raf = requestAnimationFrame(step);
        else setDone(true);
      };
      raf = requestAnimationFrame(step);
    };

    draw(0);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.45 }
    );
    io.observe(wrapRef.current);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const lviv = tr(lang, { ua: "Львів", nl: "Lviv", de: "Lwiw", en: "Lviv" });

  return (
    <figure ref={wrapRef} className="mt-10 mb-2 bg-[#FAFBF9]/90 rounded-3xl border border-[#E2E8E1] shadow-xs px-1 pt-6 pb-5 md:px-6">
      <p className="font-script text-4xl md:text-5xl text-[#2C352B] leading-tight not-italic">
        {tr(lang, { ua: "Наш шлях", nl: "Onze weg", de: "Unser Weg", en: "Our journey" })}
      </p>
      <p className="font-serif italic text-[#556652] text-lg">
        {tr(lang, { ua: "від Львова до моря", nl: "van Lviv naar de zee", de: "von Lwiw bis ans Meer", en: "from Lviv to the sea" })}
      </p>

      <svg
        viewBox="15 40 580 215"
        className="w-full h-auto mt-2"
        role="img"
        aria-label={tr(lang, {
          ua: "Мапа: маршрут автомобілем зі Львова до Лейдена через Польщу та Німеччину (Франкфурт, Дюссельдорф), близько 1 770 км",
          nl: "Kaart: autoroute van Lviv naar Leiden via Polen en Duitsland, ongeveer 1.770 km",
          de: "Karte: Autoroute von Lwiw nach Leiden über Polen und Deutschland, etwa 1.770 km",
          en: "Map: driving route from Lviv to Leiden through Poland and Germany, about 1,770 km",
        })}
      >
        <defs>
          <radialGradient id="rm-fade" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="rm-mask">
            <rect width="600" height="260" fill="url(#rm-fade)" />
          </mask>
        </defs>

        <g mask="url(#rm-mask)">
          {DOTS.map(([x, y, o]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="#8A9A86" opacity={o} />
          ))}
        </g>

        {COUNTRIES.map((c) => (
          <text key={c.name.en} x={c.x} y={c.y} textAnchor="middle" fill="#8A9A86" fontSize={c.size || 13} letterSpacing={c.spacing || 2.5} style={{ textTransform: "uppercase" }}>
            {tr(lang, c.name)}
          </text>
        ))}

        {/* Пунктир-підказка і «намальована» золота дорога */}
        <path d={ROUTE_D} fill="none" stroke="#C5A059" strokeOpacity="0.25" strokeWidth="1.6" strokeDasharray="3 6" strokeLinejoin="round" />
        <path ref={routeRef} d={ROUTE_D} fill="none" stroke="#C5A059" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        {CITIES.map((c) => (
          <g key={c.name.en}>
            <circle cx={c.x} cy={c.y} r="3.2" fill="#FAFBF9" stroke="#8A9A86" strokeWidth="1.5" />
            <text x={c.lx} y={c.ly} textAnchor="middle" fill="#556652" fontSize="18" className="font-serif italic">
              {tr(lang, c.name)}
            </text>
          </g>
        ))}

        {/* Старт: Львів */}
        <circle cx={START[0]} cy={START[1]} r="10" fill="none" stroke="#8A9A86" className="route-ring" />
        <circle cx={START[0]} cy={START[1]} r="6" fill="#556652" />
        <text x={START[0]} y={START[1] + 30} textAnchor="middle" fill="#2C352B" fontSize="23" className="font-serif italic">{lviv}</text>

        {/* Фініш: Лейден */}
        <circle cx={END[0]} cy={END[1]} r="10" fill="none" stroke="#C5A059" className="route-ring" style={{ animationDelay: "1.2s" }} />
        <circle cx={END[0]} cy={END[1]} r="6" fill="#C5A059" />
        <text x={END[0]} y={END[1] + 30} textAnchor="middle" fill="#2C352B" fontSize="23" className="font-serif italic">Leiden</text>
        <path
          d="M0,-4 C-4,-12 -16,-8 -12,2 L0,12 L12,2 C16,-8 4,-12 0,-4Z"
          fill="#D4B26F"
          transform={`translate(${END[0]} ${END[1] - 28})`}
          className={`transition-opacity duration-700 ${done ? "opacity-100" : "opacity-0"}`}
        />

        {/* Метелик-провідник №2: прилітає до Лейдена, коли авто доїхало */}
        <g transform={`translate(${END[0] + 16} ${END[1] - 48}) scale(1.15)`} aria-hidden="true">
          <g className={`bfly-guide bfly-svg bfly-${butterfly}`}>
            <g className="bfly-wing-l">
              <path d="M12 11.5C10.5 6.5 5.5 3 3.2 5.2C1.4 7 3.6 11.4 12 12.2Z" fill="#D4B26F" />
              <path d="M12 12.2C8 12.4 5.2 14.6 6.4 17.4C7.4 19.6 10.6 17.8 12 13.6Z" fill="#8A9A86" />
            </g>
            <g className="bfly-wing-r">
              <path d="M12 11.5C13.5 6.5 18.5 3 20.8 5.2C22.6 7 20.4 11.4 12 12.2Z" fill="#D4B26F" />
              <path d="M12 12.2C16 12.4 18.8 14.6 17.6 17.4C16.6 19.6 13.4 17.8 12 13.6Z" fill="#8A9A86" />
            </g>
            <path d="M12 8.6V17.2" stroke="#374336" strokeWidth="1.3" strokeLinecap="round" />
          </g>
        </g>

        {/* Авто, що їде маршрутом (носом праворуч у власних координатах) */}
        <g ref={carRef} className={`transition-opacity duration-500 ${done ? "opacity-0" : "opacity-100"}`}>
          <g transform="translate(-11 -14)">
            <path d="M2 11.5 L4.5 6.5 Q5.2 5 7 5 H14 Q15.6 5 16.6 6.2 L19.5 9.6 L21 10.2 Q22.5 10.8 22.5 12.4 V14 Q22.5 15 21.5 15 H1.5 Q0.5 15 0.5 14 V12.6 Q0.5 11.6 2 11.5Z" fill="#556652" />
            <path d="M6 10 L7.6 6.8 H11.2 V10Z M12.6 10 V6.8 H14.4 L17.2 10Z" fill="#E8EEE6" />
            <circle cx="6" cy="15.2" r="2.4" fill="#2C352B" />
            <circle cx="17" cy="15.2" r="2.4" fill="#2C352B" />
            <circle cx="6" cy="15.2" r="0.9" fill="#D4B26F" />
            <circle cx="17" cy="15.2" r="0.9" fill="#D4B26F" />
          </g>
        </g>
      </svg>

      {/* Цифри зʼявляються, коли авто доїхало */}
      <div className={`flex justify-center gap-8 md:gap-12 mt-1 transition-all duration-700 ${done ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
        {[
          { n: tr(lang, { ua: "1 770", nl: "1.770", de: "1.770", en: "1,770" }), l: "km" },
          { n: "4", l: tr(lang, { ua: "країни", nl: "landen", de: "Länder", en: "countries" }) },
          { n: "1", l: tr(lang, { ua: "любов", nl: "liefde", de: "Liebe", en: "love" }) },
        ].map((s) => (
          <div key={s.l} className="text-center">
            <b className="block font-serif font-normal text-3xl text-[#2C352B] leading-none not-italic">{s.n}</b>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[#556652] not-italic">{s.l === "km" ? tr(lang, { ua: "км", nl: "km", de: "km", en: "km" }) : s.l}</span>
          </div>
        ))}
      </div>

      <figcaption className="mt-4 text-sm text-gray-600 font-light not-italic">
        {tr(lang, {
          ua: "Саме цією дорогою Олена приїхала автівкою до Нідерландів 🚗",
          nl: "Precies deze weg reed Olena met de auto naar Nederland 🚗",
          de: "Genau diese Strecke ist Olena mit dem Auto in die Niederlande gefahren 🚗",
          en: "The very road Olena drove to reach the Netherlands 🚗",
        })}
      </figcaption>
    </figure>
  );
}
