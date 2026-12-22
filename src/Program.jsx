import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { Heart, Clock, GlassWater, Camera, Utensils, Users, Cake, Music, Sparkles } from "lucide-react";
import { tr } from "./i18n";
import { useScrollFrame } from "./useParallax";

// Програма дня. phase — частина доби: від неї залежать небо за пунктом і колір тексту,
// щоб він добре читався і на світлому, і на нічному тлі.
// (Липень, Katwijk: сонце сідає близько 22:00, тож «ніч» починається після першого танцю.)
const getItems = (lang) => [
    {
      time: "13:30",
      phase: "day",
      title: tr(lang, { ua: "Збір гостей на терасі", nl: "Ontvangst van gasten", de: "Empfang der Gäste", en: "Welcome drinks on the terrace" }),
      icon: GlassWater,
      forPartyOnly: false
    },
    {
      time: "14:00",
      phase: "day",
      title: tr(lang, { ua: "Весільна церемонія на піску", nl: "Huwelijksceremonie op het strand", de: "Hochzeitszeremonie am Strand", en: "Wedding ceremony on the beach" }),
      icon: Heart,
      forPartyOnly: false
    },
    {
      time: "15:00",
      phase: "day",
      title: tr(lang, { ua: "Привітання, спільні фото й аперитив", nl: "Felicitaties, foto's & borrel", de: "Glückwünsche, Fotos & Umtrunk", en: "Congratulations, photos & drinks" }),
      icon: Camera,
      forPartyOnly: false
    },
    {
      time: "17:30",
      phase: "day",
      title: tr(lang, { ua: "Святковий Beach BBQ", nl: "Feestelijke strand-BBQ", de: "Festliches Strand-BBQ", en: "Festive beach BBQ" }),
      icon: Utensils,
      forPartyOnly: false
    },
    {
      time: "19:30",
      phase: "golden",
      title: tr(lang, { ua: "Збір вечірніх гостей", nl: "Ontvangst avondgasten", de: "Empfang der Abendgäste", en: "Evening guests arrive" }),
      icon: Users,
      forPartyOnly: true
    },
    {
      time: "20:00",
      phase: "golden",
      title: tr(lang, { ua: "Розрізання весільного торта", nl: "Aansnijden van de bruidstaart", de: "Anschnitt der Hochzeitstorte", en: "Cutting the wedding cake" }),
      icon: Cake,
      forPartyOnly: true
    },
    {
      time: "20:30",
      phase: "sunset",
      title: tr(lang, { ua: "Перший танець і вечірка", nl: "Openingsdans & feest", de: "Eröffnungstanz & Party", en: "First dance & party" }),
      icon: Music,
      forPartyOnly: true
    },
    {
      time: "23:10",
      phase: "night",
      approx: true,
      title: tr(lang, { ua: "20 хвилин hardstyle для Денніса", nl: "20 minuten hardstyle voor Dennis", de: "20 Minuten Hardstyle für Dennis", en: "20 minutes of hardstyle for Dennis" }),
      note: tr(lang, {
        ua: "Спеціально для Денніса: наприкінці вечірки 20 хвилин hardstyle. Приєднуйтесь або перепочиньте з напоєм, вибір за вами.",
        nl: "Speciaal voor Dennis: aan het eind van het feest 20 minuten hardstyle. Doe mee of neem even een pauze, jullie kiezen.",
        de: "Extra für Dennis: Am Ende der Party gibt es 20 Minuten Hardstyle. Tanzt mit oder gönnt euch eine kleine Pause, ihr entscheidet.",
        en: "Especially for Dennis: at the end of the party, 20 minutes of hardstyle. Join in on the dance floor or take a little break with a drink, it's up to you.",
      }),
      icon: Music,
      forPartyOnly: true
    },
    {
      time: "23:45",
      phase: "night",
      approx: true,
      title: tr(lang, { ua: "Спільний танець двох родин", nl: "Gezamenlijke dans van de twee families", de: "Gemeinsamer Tanz der beiden Familien", en: "A dance for both families" }),
      note: tr(lang, {
        ua: "За українською весільною традицією всі разом танцюємо спільний танець як символ обʼєднання двох родин і різних країн.",
        nl: "Volgens de Oekraïense huwelijkstraditie dansen we allemaal samen een gezamenlijke dans, als symbool van de verbinding tussen twee families en verschillende landen.",
        de: "Nach ukrainischer Hochzeitstradition tanzen wir alle zusammen einen gemeinsamen Tanz als Symbol für die Verbindung zweier Familien und verschiedener Länder.",
        en: "Following a Ukrainian wedding tradition, we all dance one dance together, as a symbol of two families and different countries coming together.",
      }),
      icon: Sparkles,
      forPartyOnly: true
    },
    {
      time: "00:00",
      phase: "night",
      title: tr(lang, { ua: "Завершення святкування", nl: "Afsluiting van het feest", de: "Abschluss der Feier", en: "End of the celebration" }),
      icon: Clock,
      forPartyOnly: true
    }
  ];

// Кольори неба посередині пунктів кожної фази
const SKY = {
  day: "#E6EFF1",
  golden: "#F7E6C6",
  sunset: "#F2C49C",
  night: "#26304D",
};

const NIGHT_BOTTOM = "#1D2540";

// Зорі: детермінований «шум» — однакове небо в усіх гостей. [x %, y %, розмір px]
const STARS = Array.from({ length: 46 }, (_, i) => {
  const rnd = (n) => {
    const v = Math.sin(n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  return [rnd(i + 1) * 100, rnd(i + 101) * 100, 1 + rnd(i + 201) * 1.6];
});
// Поруч із розкладом зорі лише збоку, щоб крапки не потрапляли на літери:
// посередині (колонка тексту) їх немає, ближче до країв — тільки на широких екранах
const SIDE_STARS = STARS.filter(([x]) => x < 30 || x > 74);
const isWideOnly = (x) => x > 4 && x < 95;

// Градієнт будуємо за справжнім положенням пунктів: висота розкладу залежить від мови,
// ширини екрана й типу гостя (вечірнім показуємо програму з 19:30).
function measureSky(section) {
  const box = section.getBoundingClientRect();
  if (!box.height) return null;
  // ScrollReveal трохи зменшує блок до появи: ділимо на масштаб, щоб мати справжні пікселі
  const k = section.offsetHeight / box.height;
  const rows = [...section.querySelectorAll("[data-phase]")].map((el) => {
    const r = el.getBoundingClientRect();
    return { phase: el.dataset.phase, top: (r.top - box.top) * k, bottom: (r.bottom - box.top) * k };
  });
  const lastLight = rows.filter((r) => r.phase !== "night").pop();
  const firstNight = rows.find((r) => r.phase === "night");
  const dusk = lastLight.bottom; // тут починається сутінкова пауза між пунктами
  const gap = firstNight.top - dusk;
  const stops = [
    ["rgba(247,248,246,0)", 0],
    ...rows.filter((r) => r.phase !== "night").map((r) => [SKY[r.phase], (r.top + r.bottom) / 2]),
    ["#EDB08F", dusk + gap * 0.15],
    ["#C98F92", dusk + gap * 0.42],
    ["#76698C", dusk + gap * 0.68],
    [SKY.night, dusk + gap * 0.95],
    [NIGHT_BOTTOM, section.offsetHeight],
  ];
  return {
    gradient: `linear-gradient(to bottom, ${stops.map(([c, y]) => `${c} ${Math.round(y)}px`).join(", ")})`,
    nightTop: Math.round(dusk + gap * 0.6),
    nightTextBottom: Math.round(rows[rows.length - 1].bottom + 12),
    sunsetY: Math.round(dusk + gap * 0.36),
  };
}

export default function Program({ lang = "ua", title, isPartyOnly = false }) {
  const sectionRef = useRef(null);
  const sunRef = useRef(null);
  const starsRef = useRef(null);
  const [sky, setSky] = useState(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const measure = () => {
      const next = measureSky(section);
      if (next) setSky((prev) => (prev && prev.gradient === next.gradient ? prev : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    return () => ro.disconnect();
  }, [lang, isPartyOnly]);

  // Сонце супроводжує гостя під час прокрутки, поволі опускається і сідає між першим танцем і ніччю.
  // Без анімацій (prefers-reduced-motion) воно просто стоїть на своєму місці заходу.
  const sunsetY = sky ? sky.sunsetY : 0;
  const nightTop = sky ? sky.nightTop : 0;
  const onFrame = useCallback(
    (section) => {
      if (!sunsetY || !sunRef.current || !starsRef.current) return;
      const vh = window.innerHeight;
      const top = section.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, (vh * 0.75 - top) / sunsetY)); // 0 — блок зʼявився, 1 — захід
      const y = Math.min(sunsetY, Math.max(56, -top + vh * (0.16 + 0.44 * p)));
      sunRef.current.style.translate = `0 ${(y - sunsetY).toFixed(1)}px`;
      sunRef.current.style.setProperty("--set", Math.max(0, (y / sunsetY - 0.6) / 0.4).toFixed(3));
      // Зорі засвічуються, коли нічна частина заходить на екран
      starsRef.current.style.opacity = Math.min(1, Math.max(0, (vh * 0.8 - top - nightTop) / (vh * 0.45))).toFixed(2);
    },
    [sunsetY, nightTop]
  );
  useScrollFrame(sectionRef, onFrame);

  const items = getItems(lang).filter((item) => (isPartyOnly ? item.forPartyOnly : true));
  const firstNight = items.findIndex((item) => item.phase === "night");

  return (
    <div className="relative">
    <section
      id="program"
      ref={sectionRef}
      className="day-sky relative overflow-hidden pt-20 pb-72"
      style={sky ? { backgroundImage: sky.gradient } : undefined}
    >
      {/* Небо: сонце, зорі, місяць і нічне море (суто декоративне) */}
      {sky && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div ref={sunRef} className="day-sun" style={{ top: sunsetY }} />
          <div ref={starsRef} className="absolute inset-0">
            <div className="absolute inset-x-0" style={{ top: nightTop, height: Math.max(0, sky.nightTextBottom - nightTop) }}>
              {SIDE_STARS.map(([x, y, size], i) => (
                <i
                  key={i}
                  className={`day-star ${isWideOnly(x) ? "hidden md:block" : ""}`}
                  style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
                />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-32" style={{ top: sky.nightTextBottom }}>
              {STARS.slice(0, 26).map(([x, y, size], i) => (
                <i key={i} className="day-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }} />
              ))}
            </div>
          </div>
          <div className="day-moon" />
          <div className="day-sea">
            <svg viewBox="0 0 1200 150" preserveAspectRatio="none">
              <path d="M0,40 C100,25 200,25 300,40 S500,55 600,40 S800,25 900,40 S1100,55 1200,40 L1200,150 L0,150Z" fill="#38486A" />
              <path d="M0,75 C50,62 100,62 150,75 S250,88 300,75 S400,62 450,75 S550,88 600,75 S700,62 750,75 S850,88 900,75 S1000,62 1050,75 S1150,88 1200,75 L1200,150 L0,150Z" fill="#5F7890" />
              <path d="M0,112 C100,100 200,100 300,112 S500,124 600,112 S800,100 900,112 S1100,124 1200,112 L1200,151 L0,151Z" fill="#F7F8F6" />
            </svg>
            <div className="day-glitter" />
          </div>
        </div>
      )}

      <div className="relative max-w-xl mx-auto px-6">
        <h2 className="text-3xl font-serif text-center text-[#2C352B] mb-12 flex justify-center items-center gap-3">
          <Clock size={24} className="text-[#556652]" /> {title}
        </h2>
        <p className="text-center text-xs text-gray-600 font-light -mt-8 mb-12">
          {tr(lang, {
            ua: "Орієнтовний розклад, час може трохи змінитися.",
            nl: "Indicatief programma, tijden kunnen iets verschuiven.",
            de: "Voraussichtlicher Ablauf, die Zeiten können sich leicht verschieben.",
            en: "Approximate schedule, times may shift a little.",
          })}
        </p>

        <div className="relative ml-6 md:ml-32 space-y-10">
          <div className="absolute top-0 left-0 w-[2px] h-full bg-gradient-to-b from-[#8A9A86] via-[#C9A35A] to-[#E9CF94]/30" />

          {items.map((item, index) => {
            const IconComponent = item.icon;
            const night = item.phase === "night";
            return (
              <div
                key={item.time}
                data-phase={item.phase}
                className={`relative pl-8 md:pl-10 group ${index === firstNight ? "day-dusk-gap" : ""}`}
              >
                <div
                  className={`absolute -left-[15px] top-0.5 p-1.5 border rounded-full shadow-xs transition-all duration-300 group-hover:scale-125 ${
                    night
                      ? "bg-[#26304D] border-[#E9CF94] text-[#E9CF94] group-hover:bg-[#E9CF94] group-hover:text-[#26304D]"
                      : "bg-[#F7F8F6] border-[#8A9A86] text-[#556652] group-hover:bg-[#8A9A86] group-hover:text-white"
                  }`}
                >
                  <IconComponent size={16} />
                </div>

                <time
                  className={`block md:absolute md:-left-28 md:top-1 text-sm font-mono tracking-wider font-semibold mb-1 md:mb-0 md:text-right md:w-20 ${
                    night ? "text-[#E9CF94]" : "text-[#374336]"
                  }`}
                >
                  {item.approx ? `~${item.time}` : item.time}
                </time>

                <h3 className={`text-lg font-serif group-hover:translate-x-1 transition-transform ${night ? "text-[#FBF7EC]" : "text-[#2C352B]"}`}>
                  {item.title}
                </h3>
                {item.note && (
                  <p className={`text-xs md:text-sm font-light leading-relaxed mt-1 ${night ? "text-[#DDE2EC]" : "text-gray-600"}`}>{item.note}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
    {/* Мʼякий перехід від піни до тла сторінки */}
    <div className="absolute top-full left-0 right-0 h-24 pointer-events-none bg-gradient-to-b from-[#F7F8F6] to-[#F7F8F6]/0" aria-hidden="true" />
    </div>
  );
}
