import React, { useEffect, useRef, useState } from "react";

// Сам малюнок метелика (24×24): тут і на золотій стежці у PhotoStory
export function ButterflyShape() {
  return (
    <>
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
    </>
  );
}

// Метелик-провідник: коли гість догортає до блоку, метелик «прилітає» (знизу зліва, з поворотом),
// сідає і далі лише повільно змахує крильми. Чисто декоративний (aria-hidden), кліків не перехоплює.
// delay — пауза в мс після появи на екрані (напр., щоб спершу проявились імена).
export default function Butterfly({ size = 36, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [state, setState] = useState("away"); // away → flying → landed

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setState("landed");
      return;
    }
    const timers = [];
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        timers.push(setTimeout(() => setState("flying"), delay));
        timers.push(setTimeout(() => setState("landed"), delay + 1900));
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [delay]);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`bfly-guide bfly-${state} pointer-events-none inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className="overflow-visible drop-shadow-sm">
        <ButterflyShape />
      </svg>
    </span>
  );
}
