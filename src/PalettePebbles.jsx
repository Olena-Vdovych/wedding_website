import React, { useEffect, useRef, useState } from 'react';
import { tr } from './i18n';

// Палітра дрескоду у вигляді морських камінців (як на пляжі в Katwijk).
// Поява: камінці по черзі «викочуються» на місце, по кожному пробігає відблиск.
// Дотик / наведення: камінець підстрибує, по ньому знову біжить блиск, а від нього розходиться коло, як на воді.
// Форма кожного камінця трохи інша — щоб виглядали природно, а не як однакові кружечки.
const SHAPES = [
    '48% 52% 45% 55% / 55% 50% 50% 45%',
    '55% 45% 52% 48% / 48% 56% 44% 52%',
    '46% 54% 50% 50% / 52% 46% 54% 48%',
    '52% 48% 56% 44% / 50% 52% 48% 50%',
    '50% 50% 46% 54% / 46% 54% 50% 50%',
];

function Pebble({ color, index, shown, lang }) {
    const [tapKey, setTapKey] = useState(0); // нове значення перезапускає анімацію дотику

    return (
        <button
            type="button"
            onClick={() => setTapKey((k) => k + 1)}
            className={`pebble-item group ${shown ? 'is-in' : ''}`}
            style={{ '--c': color.hex, '--i': index }}
        >
            {tapKey > 0 && <span key={`r${tapKey}`} className="pebble-ripple" aria-hidden="true" />}
            <span key={`p${tapKey}`} className={`pebble ${tapKey > 0 ? 'is-tapped' : ''}`} style={{ borderRadius: SHAPES[index % SHAPES.length] }} aria-hidden="true" />
            <span className="text-[10px] sm:text-xs tracking-tight text-gray-600 text-center leading-tight max-w-[4.5rem] sm:max-w-none mt-2">
                {tr(lang, color.name)}
            </span>
        </button>
    );
}

export default function PalettePebbles({ colors, lang = 'ua' }) {
    const ref = useRef(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setShown(true);
            return undefined;
        }
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    io.disconnect();
                }
            },
            { threshold: 0.5 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        // items-start: камінці на одній лінії, навіть коли назва займає два рядки («Димчастий беж»)
        <div ref={ref} className="flex justify-center items-start gap-2.5 sm:gap-5 md:gap-7 flex-nowrap pt-2 max-w-full px-1">
            {colors.map((color, index) => (
                <Pebble key={color.hex} color={color} index={index} shown={shown} lang={lang} />
            ))}
        </div>
    );
}
