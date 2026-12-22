import React, { useEffect, useRef, useState } from "react";
import { playEnvelopeSound, stopEnvelopeSound } from "./envelopeSound";
import { getGuestName } from "./Guest";

// Кроки відкриття (класи на .ev додаються по черзі):
// crack — сургуч тріскається → open — клапан відкривається → flapback — клапан ховається за картку →
// pull — картка виїжджає рівно вгору → out — конверт тихо зникає, картка наближається →
// reveal — обкладинка листівки відкривається вгору, всередині фото і побажання.
const STEPS = ["crack", "open", "flapback", "pull", "out", "reveal"];
const TIMING = [0, 380, 950, 1150, 2550, 3500]; // мс від дотику — як у затвердженому мокапі
const LEAVE_AT = 6900; // сайт відкривається сам, коли гість встиг прочитати листівку
const REDUCED_TIMING = [0, 60, 120, 180, 240, 300];
const REDUCED_LEAVE_AT = 2600;

// Розмір конверта в «точках» макета; на екрані масштабується під телефон/ноутбук
const BASE_W = 280;
const CARD_H = 178;
const OUT_SCALE = 1.12;

// Детермінований «випадковий» шум — щоб краї сургучу були нерівні, але однакові щоразу
const rnd = (x) => {
  const s = Math.sin(x * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
// Нерівна «крапля» воску навколо центру
const blob = (cx, cy, r, seed, n = 20) => {
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r + (rnd(seed + i) - 0.5) * 5.5;
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(p[n - 1], p[0]).join(",")}`;
  for (let i = 0; i < n; i++) d += ` Q${p[i].join(",")} ${mid(p[i], p[(i + 1) % n]).join(",")}`;
  return `${d}Z`;
};
const SEAL_OUTER = blob(35, 35, 31, 10);
const SEAL_INNER = blob(35, 35, 23, 16, 16);
const HEART = "M35 39 C31.3 36.2 30.5 33.9 31.7 32.5 C32.9 31.2 34.4 31.7 35 32.9 C35.6 31.7 37.1 31.2 38.3 32.5 C39.5 33.9 38.7 36.2 35 39Z";

// Сургучна печатка з монограмою D♡O (малюється двічі: верхня половинка — на клапані, нижня — на конверті)
function Seal({ id }) {
  return (
    <svg viewBox="0 0 70 70" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#F1D79E" />
          <stop offset=".5" stopColor="#C9A35A" />
          <stop offset="1" stopColor="#8C6B2C" />
        </radialGradient>
        <radialGradient id={`${id}i`} cx="60%" cy="65%" r="70%">
          <stop offset="0" stopColor="#F1D79E" stopOpacity="0" />
          <stop offset="1" stopColor="#8C6B2C" stopOpacity=".55" />
        </radialGradient>
      </defs>
      <path d={SEAL_OUTER} fill={`url(#${id}w)`} />
      <path d={SEAL_OUTER} fill="none" stroke="#8C6B2C" strokeOpacity=".45" strokeWidth=".8" />
      <path d={SEAL_INNER} fill={`url(#${id}i)`} stroke="#8C6B2C" strokeOpacity=".5" />
      <circle cx="35" cy="35" r="20" fill="none" stroke="#F1D79E" strokeOpacity=".5" strokeWidth=".7" strokeDasharray="1.5 2.2" />
      {/* Монограма: світлий відблиск зміщений на 0.7 — ефект тиснення */}
      {[
        { dx: 0.7, fill: "#fff", op: 0.35 },
        { dx: 0, fill: "#5A4517", op: 0.85 },
      ].map(({ dx, fill, op }) => (
        <g key={fill} transform={`translate(${dx} ${dx})`} fill={fill} fillOpacity={op}>
          <text x="24.6" y="40" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600" fontSize="15">D</text>
          <path d={HEART} transform="translate(35 35.6) scale(.85) translate(-35 -35.6)" />
          <text x="45.6" y="40" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontWeight="600" fontSize="15">O</text>
        </g>
      ))}
      <ellipse cx="25" cy="21" rx="9" ry="4.5" fill="#fff" opacity=".28" transform="rotate(-30 25 21)" />
    </svg>
  );
}

const TEXT = {
  ua: {
    invitation: "Запрошення на весілля",
    names: "Денніс & Олена",
    date: "10 липня 2027",
    clickText: "Торкніться, щоб відкрити",
    insideTitle: "Чекаємо на вас!",
    insideText: "щоб разом відсвяткувати наш особливий день 🤍",
  },
  nl: {
    invitation: "Uitnodiging voor onze bruiloft",
    names: "Dennis & Olena",
    date: "10 juli 2027",
    clickText: "Tik om te openen",
    insideTitle: "We kijken naar jullie uit!",
    insideText: "om samen onze bijzondere dag te vieren 🤍",
  },
  de: {
    invitation: "Einladung zur Hochzeit",
    names: "Dennis & Olena",
    date: "10. Juli 2027",
    clickText: "Zum Öffnen tippen",
    insideTitle: "Wir freuen uns auf euch!",
    insideText: "um gemeinsam unseren besonderen Tag zu feiern 🤍",
  },
  en: {
    invitation: "Wedding invitation",
    names: "Dennis & Olena",
    date: "10 July 2027",
    clickText: "Tap to open",
    insideTitle: "We can't wait to see you!",
    insideText: "and to celebrate our special day together 🤍",
  },
};

// Розмір напису з імʼям (px макета): короткі імена більші, довгі («Леся, Тетяна та Роман Глод») — у два рядки
const guestFontSize = (name) => {
  const n = name.length;
  if (n <= 12) return 30;
  if (n <= 18) return 29;
  if (n <= 24) return 24;
  if (n <= 44) return 21;
  return 14;
};

// Масштаб конверта: щоб відкрита листівка (обкладинка + сторінка) повністю вміщалась на екрані
function getScale() {
  if (typeof window === "undefined") return 1.2;
  const byWidth = (window.innerWidth - 32) / (BASE_W * OUT_SCALE);
  const byHeight = (window.innerHeight - 70) / (CARD_H * OUT_SCALE * 2 + 16);
  return Math.max(0.85, Math.min(byWidth, byHeight, 1.7));
}

function MailScreen({ onOpen, lang = "ua" }) {
  const [step, setStep] = useState(0); // скільки кроків зі STEPS уже відбулося
  const [leaving, setLeaving] = useState(false);
  const [scale, setScale] = useState(getScale);
  const timers = useRef([]);
  const left = useRef(false);

  const t = TEXT[lang] || TEXT.ua;
  const [firstName, secondName] = t.names.split(" & ");
  const isOpen = step > 0;
  const guest = getGuestName(); // ?guest=… — як написано в таблиці, без відмінювання

  useEffect(() => {
    const onResize = () => setScale(getScale());
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      timers.current.forEach(clearTimeout);
      stopEnvelopeSound();
    };
  }, []);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const leave = () => {
    if (left.current) return; // захист від подвійного виклику (автотаймер + дотик)
    left.current = true;
    setLeaving(true);
    later(onOpen, 600);
  };

  const handleOpen = () => {
    if (isOpen) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    playEnvelopeSound(reduced);
    (reduced ? REDUCED_TIMING : TIMING).forEach((ms, i) => later(() => setStep(i + 1), ms));
    later(leave, reduced ? REDUCED_LEAVE_AT : LEAVE_AT);
  };

  // Дотик до вже відкритої листівки — одразу на сайт, не чекаючи таймера
  const handleTap = () => (step >= STEPS.length ? leave() : handleOpen());

  const stepClasses = STEPS.slice(0, step).join(" ");

  return (
    <div
      onClick={handleTap}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#F4F6F4] overflow-hidden select-none transition-opacity duration-500 ${
        leaving ? "opacity-0" : "opacity-100"
      } ${isOpen ? "cursor-default" : ""}`}
    >
      {/* Легкий фоновий паттерн із зеленим відтінком */}
      <div className="absolute inset-0 bg-[radial-gradient(#CBD5CC_1px,transparent_1px)] [background-size:24px_24px] opacity-50 pointer-events-none" />

      {/* Масштаб окремо від самого конверта — щоб не змішувати з transform-анімаціями всередині */}
      <div style={{ transform: `scale(${scale})` }} className="relative">
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleTap();
            }
          }}
          aria-label={`${guest ? `${guest}. ` : ""}${t.invitation}: ${t.names}, ${t.date}. ${t.clickText}`}
          className={`ev ${stepClasses}`}
        >
          {/* Задня стінка з візерунком підкладки */}
          <div className="ev-part ev-back" />

          {/* ЛИСТІВКА: сторінка всередині + обкладинка, що відкривається вгору */}
          <div className="ev-card" aria-hidden={!isOpen}>
            <div className="ev-side ev-inside">
              <div className="ev-gold" />
              <div className="flex items-center gap-3 px-4">
                <div className="ev-photo" />
                <div className="text-left">
                  <p className="ev-in-title">{t.insideTitle}</p>
                  <p className="ev-in-text">{t.insideText}</p>
                </div>
              </div>
            </div>
            <div className="ev-cover">
              <div className="ev-side ev-cover-front">
                <div className="ev-gold" />
                <small className="ev-inv">{t.invitation}</small>
                <p className="ev-names" aria-hidden="true">
                  {firstName} <span className="names-amp">&amp;</span> {secondName}
                </p>
                <div className="ev-line" />
                <p className="ev-date">{t.date}</p>
              </div>
              {/* Внутрішній бік обкладинки (видно, коли листівка відкрита) */}
              <div className="ev-side ev-cover-back">
                <div className="ev-gold" />
                <p className="ev-mono">
                  D <span className="text-[#C9A35A]">♡</span> O
                </p>
                <p className="ev-date mt-1">10 · 07 · 2027</p>
              </div>
            </div>
          </div>

          {/* Передні кишені конверта */}
          <div className="ev-part ev-pocket">
            <div className="ev-w"><div className="ev-s ev-paper ev-l" /></div>
            <div className="ev-w"><div className="ev-s ev-paper ev-r" /></div>
            <div className="ev-w"><div className="ev-s ev-paper ev-b" /></div>
            {guest && (
              <p className="ev-guest" style={{ fontSize: guestFontSize(guest) }} aria-hidden="true">
                {/* У Great Vibes велика кирилична «І» намальована з крапкою; латинська I — без неї */}
                {guest.replace(/І/g, "I")}
              </p>
            )}
          </div>

          {/* Тінь від клапана */}
          <div className="ev-part ev-fshadow"><div /></div>

          {/* Верхній клапан у 3D + верхня половинка сургучу */}
          <div className="ev-part ev-flap">
            <div className="ev-face ev-paper ev-front" />
            <div className="ev-face ev-rear" />
            <div className="ev-onflap ev-seal ev-seal-top ev-seal-shadow">
              <Seal id="evSealT" />
            </div>
          </div>

          {/* Нижня половинка сургучу з лінією розлому */}
          <div className="ev-part ev-seal ev-seal-bot ev-seal-shadow">
            <Seal id="evSealB" />
            <svg className="ev-crackline" viewBox="0 0 70 70" aria-hidden="true">
              <polyline points="2,34 17,39 29,32 39,40 50,31 68,36" fill="none" stroke="#3b2c10" strokeOpacity=".55" strokeWidth="1.1" />
            </svg>
          </div>
        </div>
      </div>

      {/* МЕТЕЛИК: вилітає з конверта і сідає у верхньому куті */}
      <div className={`ev-bfly pointer-events-none ${step >= 2 ? "is-out" : ""}`} aria-hidden="true">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="drop-shadow-md overflow-visible">
          <g className="bfly-wing-l">
            <path d="M12 11.5C10.5 6.5 5.5 3 3.2 5.2C1.4 7 3.6 11.4 12 12.2Z" fill="#D4B26F" />
            <path d="M12 12.2C8 12.4 5.2 14.6 6.4 17.4C7.4 19.6 10.6 17.8 12 13.6Z" fill="#8A9A86" />
          </g>
          <g className="bfly-wing-r">
            <path d="M12 11.5C13.5 6.5 18.5 3 20.8 5.2C22.6 7 20.4 11.4 12 12.2Z" fill="#D4B26F" />
            <path d="M12 12.2C16 12.4 18.8 14.6 17.6 17.4C16.6 19.6 13.4 17.8 12 13.6Z" fill="#8A9A86" />
          </g>
          <path d="M12 8.6V17.2" stroke="#374336" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M12 8.8C11.6 6.8 10.8 5.6 9.6 5M12 8.8C12.4 6.8 13.2 5.6 14.4 5" stroke="#374336" strokeWidth="0.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* ПІДКАЗКА: повільне «дихання» замість миготіння */}
      <p
        className={`absolute bottom-10 left-0 right-0 text-center text-xs uppercase tracking-[0.25em] text-[#556652] transition-opacity duration-500 ${
          isOpen ? "opacity-0" : "animate-breathe"
        }`}
      >
        {t.clickText}
      </p>
    </div>
  );
}

export default MailScreen;
