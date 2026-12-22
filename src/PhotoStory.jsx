import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { tr } from './i18n';
import { useScrollFrame } from './useParallax';
import { ButterflyShape } from './Butterfly';
import photo1 from './assets/story-1.webp';
import photo2 from './assets/story-2.webp';
import photo3 from './assets/story-3.webp';
import photo4 from './assets/story-4.webp';
import photo5 from './assets/story-5.webp';

// Історія у фото: арки по черзі ліворуч/праворуч, між ними золота пунктирна «стежка»
// (продовження маршруту Львів → Leiden з мапи над цим блоком).
// Оригінали фото лежать у src/assets (1.first walk.jpg …), на сайті — стиснені story-1…5.webp.
// pos — яку частину фото показувати в арці (object-position), щоб обличчя були в кадрі.
const MOMENTS = [
    {
        src: photo1,
        pos: '50% 60%',
        date: { ua: 'Вересень 2023', nl: 'September 2023', de: 'September 2023', en: 'September 2023' },
        title: {
            ua: 'Перша прогулянка · Scheveningen',
            nl: 'Onze eerste wandeling · Scheveningen',
            de: 'Unser erster Spaziergang · Scheveningen',
            en: 'Our first walk · Scheveningen',
        },
        text: {
            ua: 'Нічний пляж, вогні узбережжя і розмова, яка не хотіла закінчуватись.',
            nl: 'Een strand bij nacht, de lichtjes van de boulevard en een gesprek dat maar niet wilde eindigen.',
            de: 'Ein Strand bei Nacht, die Lichter der Promenade und ein Gespräch, das nicht enden wollte.',
            en: 'A beach at night, the lights of the boulevard and a conversation that never wanted to end.',
        },
    },
    {
        src: photo2,
        pos: '58% 50%',
        date: { ua: 'Грудень 2023', nl: 'December 2023', de: 'Dezember 2023', en: 'December 2023' },
        title: {
            ua: 'Перша подорож · Кельн',
            nl: 'Eerste reis samen · Keulen',
            de: 'Erste gemeinsame Reise · Köln',
            en: 'First trip together · Cologne',
        },
        text: {
            ua: 'Різдвяна казка, глінтвейн і перше спільне «а поїхали!»',
            nl: 'Een kerstsprookje, glühwein en ons allereerste ‘kom, we gaan!’',
            de: 'Ein Weihnachtsmärchen, Glühwein und unser erstes gemeinsames „Lass uns fahren!“',
            en: 'A Christmas fairy tale, mulled wine and our very first “let’s go!”',
        },
    },
    {
        src: photo3,
        pos: '58% 50%',
        date: { ua: 'Жовтень 2024', nl: 'Oktober 2024', de: 'Oktober 2024', en: 'October 2024' },
        title: { ua: 'Родос', nl: 'Rhodos', de: 'Rhodos', en: 'Rhodes' },
        text: {
            ua: 'Бірюзове море, жовтневе сонце і час лише для нас двох.',
            nl: 'Een turquoise zee, oktoberzon en tijd voor ons tweeën.',
            de: 'Türkisblaues Meer, Oktobersonne und Zeit nur für uns zwei.',
            en: 'A turquoise sea, October sun and time just for the two of us.',
        },
    },
    {
        src: photo4,
        pos: '45% 50%',
        date: { ua: 'Лютий 2025', nl: 'Februari 2025', de: 'Februar 2025', en: 'February 2025' },
        title: { ua: 'Рим', nl: 'Rome', de: 'Rom', en: 'Rome' },
        text: {
            ua: 'Вічне місто — і відчуття, що ми теж назавжди.',
            nl: 'De Eeuwige Stad — en het gevoel dat wij ook voor altijd zijn.',
            de: 'Die Ewige Stadt — und das Gefühl, dass auch wir für immer sind.',
            en: 'The Eternal City — and the feeling that we’re forever too.',
        },
    },
    {
        src: photo5,
        pos: '50% 40%',
        date: { ua: 'Березень 2026', nl: 'Maart 2026', de: 'März 2026', en: 'March 2026' },
        title: {
            ua: 'Пропозиція · Україна',
            nl: 'Het aanzoek · Oekraïne',
            de: 'Der Antrag · Ukraine',
            en: 'The proposal · Ukraine',
        },
        text: {
            ua: 'Він став на одне коліно — і я сказала «так» 💍',
            nl: 'Hij ging op één knie — en ik zei ‘ja’ 💍',
            de: 'Er ging auf ein Knie — und ich sagte „Ja“ 💍',
            en: 'He got down on one knee — and I said “yes” 💍',
        },
    },
];

const SAMPLE_STEP = 4; // px

const TEXT = {
    intro: {
        ua: 'Кілька кадрів нашої історії',
        nl: 'Een paar momenten uit ons verhaal',
        de: 'Ein paar Momente aus unserer Geschichte',
        en: 'A few moments from our story',
    },
    names: { ua: 'Денніс & Олена', nl: 'Dennis & Olena', de: 'Dennis & Olena', en: 'Dennis & Olena' },
    next: {
        ua: 'А наступну главу ми напишемо разом із вами 🤍',
        nl: 'En het volgende hoofdstuk schrijven we samen met jullie 🤍',
        de: 'Und das nächste Kapitel schreiben wir gemeinsam mit euch 🤍',
        en: 'And the next chapter we’ll write together with you 🤍',
    },
};

// Пунктир «2 6», обрізаний на довжині len: решта стежки — один довгий пропуск.
// Так дешевше для телефона, ніж маска на весь блок.
const TRAIL_END = 99999;
const dashUpTo = (len) => `${'2 6 '.repeat(Math.max(0, Math.floor(len / 8)))}0 ${TRAIL_END}`;

// Поява елемента, коли він доходить до екрана (один раз)
function useReveal() {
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
            { threshold: 0.3 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return [ref, shown];
}

function Moment({ moment, index, lang, archRef }) {
    const [ref, shown] = useReveal();
    const even = index % 2 === 1; // парні кадри — арка праворуч, текст вирівняний праворуч
    const title = tr(lang, moment.title);

    return (
        <li
            ref={ref}
            className={`story-item relative flex items-center gap-4 md:gap-8 ${even ? 'flex-row-reverse text-right' : 'text-left'} ${shown ? 'is-in' : ''}`}
        >
            <div ref={archRef} className={`story-arch ${even ? 'story-arch-r' : ''}`}>
                <div className="story-photo">
                <img
                    src={moment.src}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                    width="208"
                    height="264"
                    style={{ objectPosition: moment.pos }}
                    className="w-full h-full object-cover"
                />
                </div>
            </div>
            <div className="story-text min-w-0">
                <p className="text-[11px] tracking-[0.25em] uppercase font-semibold text-[#7A5F2C]">{tr(lang, moment.date)}</p>
                <h3 className="font-serif text-xl md:text-2xl text-[#2C352B] leading-tight mt-0.5">{title}</h3>
                <p className="font-serif text-[15.5px] md:text-lg text-gray-600 leading-snug mt-1.5">{tr(lang, moment.text)}</p>
            </div>
        </li>
    );
}

export default function PhotoStory({ lang = 'ua' }) {
    const listRef = useRef(null);
    const archRefs = useRef([]);
    const [path, setPath] = useState('');
    const trailRef = useRef(null);
    const flyRef = useRef(null);
    const samples = useRef([]); // точки стежки [x, y] через кожні SAMPLE_STEP px
    const [endRef, endShown] = useReveal();
    const [firstName, secondName] = tr(lang, TEXT.names).split(' & ');

    // Пунктирна стежка через центри арок; перераховується при зміні розміру (поворот телефона, мова)
    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return undefined;
        const draw = () => {
            const box = list.getBoundingClientRect();
            const pts = archRefs.current.filter(Boolean).map((el) => {
                const r = el.getBoundingClientRect();
                return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
            });
            if (pts.length < 2) return;
            let d = `M${pts[0][0]},${pts[0][1]}`;
            for (let i = 1; i < pts.length; i++) {
                const [x0, y0] = pts[i - 1];
                const [x1, y1] = pts[i];
                const my = (y0 + y1) / 2;
                d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
            }
            setPath(d);
        };
        draw();
        if (typeof ResizeObserver === 'undefined') return undefined;
        const ro = new ResizeObserver(draw);
        ro.observe(list);
        return () => ro.disconnect();
    }, [lang]);

    // Точки рахуємо один раз після зміни стежки, щоб не міряти SVG на кожному кадрі
    useLayoutEffect(() => {
        const trail = trailRef.current;
        if (!trail || !path) return;
        const total = trail.getTotalLength();
        const pts = [];
        for (let l = 0; l <= total; l += SAMPLE_STEP) {
            const p = trail.getPointAtLength(l);
            pts.push([p.x, p.y]);
        }
        samples.current = pts;
        window.dispatchEvent(new Event('scroll')); // перемалювати під поточну прокрутку
    }, [path]);

    // Прокрутка: стежка домальовується до 62% висоти екрана, метелик летить на її кінці,
    // а кожне фото зсувається у своїй арці до ±8% висоти
    const onFrame = useCallback((list) => {
        const vh = window.innerHeight;
        const top = list.getBoundingClientRect().top;

        const pts = samples.current;
        if (pts.length > 1 && trailRef.current && flyRef.current) {
            const targetY = vh * 0.62 - top;
            let i = pts.findIndex((p) => p[1] > targetY);
            if (i === -1) i = pts.length - 1;
            trailRef.current.style.strokeDasharray = dashUpTo(i * SAMPLE_STEP);
            const [x, y] = pts[i];
            const [px, py] = pts[Math.max(0, i - 1)];
            const [nx, ny] = pts[Math.min(pts.length - 1, i + 1)];
            const angle = (Math.atan2(ny - py, nx - px) * 180) / Math.PI + 90;
            flyRef.current.setAttribute('transform', `translate(${x} ${y}) rotate(${angle.toFixed(1)}) translate(-13 -13) scale(1.1)`);
            flyRef.current.classList.toggle('is-on', i > 0 && i < pts.length - 1);
        }

        archRefs.current.filter(Boolean).forEach((arch) => {
            const r = arch.getBoundingClientRect();
            const p = Math.min(1, Math.max(-1, (r.top + r.height / 2 - vh / 2) / (vh / 2)));
            arch.firstElementChild.style.translate = `0 ${(-p * r.height * 0.08).toFixed(1)}px`;
        });
    }, []);
    useScrollFrame(listRef, onFrame);

    return (
        <div className="pt-4">
            <p className="font-serif italic text-[#556652] text-lg mb-8">{tr(lang, TEXT.intro)}</p>

            <ol ref={listRef} className="relative space-y-10 md:space-y-14 text-left list-none p-0 m-0">
                {/* Стежка лежить під арками (aria-hidden — суто декоративна) */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible" aria-hidden="true">
                    <path d={path} fill="none" stroke="#C9A35A" strokeWidth="1.2" strokeDasharray="2 6" strokeLinecap="round" opacity="0.25" />
                    <path ref={trailRef} d={path} fill="none" stroke="#C9A35A" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
                    <g ref={flyRef} className="trail-fly">
                        <ButterflyShape />
                    </g>
                </svg>
                {MOMENTS.map((moment, i) => (
                    <Moment
                        key={moment.src}
                        moment={moment}
                        index={i}
                        lang={lang}
                        archRef={(el) => {
                            archRefs.current[i] = el;
                        }}
                    />
                ))}
            </ol>

            {/* Фінальний кадр: наступна глава — весілля */}
            <div ref={endRef} className={`story-end mt-12 ${endShown ? 'is-in' : ''}`}>
                <p className="font-script text-5xl text-[#2C352B] leading-tight">
                    {firstName} <span className="names-amp">&amp;</span> {secondName}
                </p>
                <p className="text-[11px] tracking-[0.25em] uppercase font-semibold text-[#7A5F2C] mt-2">10.07.2027 · Katwijk aan Zee</p>
                <p className="font-serif text-lg text-gray-600 mt-2">{tr(lang, TEXT.next)}</p>
            </div>
        </div>
    );
}
