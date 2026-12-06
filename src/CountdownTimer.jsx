import React, { useState, useEffect } from 'react';

// Підписи з правильними формами множини для кожної мови.
// Категорії Intl.PluralRules: one (1), few (2–4 в укр.), many (5–20 в укр.), other (решта).
const timerTranslations = {
    ua: {
        locale: 'uk',
        days: { one: 'День', few: 'Дні', many: 'Днів', other: 'Дня' },
        hours: { one: 'Година', few: 'Години', many: 'Годин', other: 'Години' },
        minutes: { one: 'Хвилина', few: 'Хвилини', many: 'Хвилин', other: 'Хвилини' },
        seconds: { one: 'Секунда', few: 'Секунди', many: 'Секунд', other: 'Секунди' },
    },
    nl: {
        locale: 'nl',
        days: { one: 'Dag', other: 'Dagen' },
        hours: { one: 'Uur', other: 'Uur' },
        minutes: { one: 'Minuut', other: 'Minuten' },
        seconds: { one: 'Seconde', other: 'Seconden' },
    },
    de: {
        locale: 'de',
        days: { one: 'Tag', other: 'Tage' },
        hours: { one: 'Stunde', other: 'Stunden' },
        minutes: { one: 'Minute', other: 'Minuten' },
        seconds: { one: 'Sekunde', other: 'Sekunden' },
    },
    en: {
        locale: 'en',
        days: { one: 'Day', other: 'Days' },
        hours: { one: 'Hour', other: 'Hours' },
        minutes: { one: 'Minute', other: 'Minutes' },
        seconds: { one: 'Second', other: 'Seconds' },
    },
};

// Обирає форму слова для числа n: 1 година, 2 години, 5 годин…
const pluralLabel = (forms, locale, n) => forms[new Intl.PluralRules(locale).select(n)] ?? forms.other;

// targetDate — момент у форматі ISO з часовим поясом (напр. EVENT.ceremonyUtc з config.js).
// Без поясу браузер рахував би час за місцевим часом гостя і помилявся б на 1+ годину.
export default function CountdownTimer({ lang = 'ua', targetDate }) {
    const t = timerTranslations[lang] || timerTranslations.ua;

    const calculateTimeLeft = () => {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [targetDate]);

    const timerItems = ['days', 'hours', 'minutes', 'seconds'].map((unit) => {
        const value = timeLeft[unit] || 0;
        return { label: pluralLabel(t[unit], t.locale, value), value };
    });

    return (
        <div className="py-6 flex justify-center items-start gap-2.5 md:gap-5">
            {timerItems.map((item, index) => {
                const display = String(item.value).padStart(2, '0');
                return (
                    <div key={index} className="flex flex-col items-center">
                        {/* Картка, що «перегортається»: при зміні числа span монтується заново (key) і програє анімацію */}
                        <div className="cd-card w-[4.25rem] h-20 md:w-20 md:h-24 rounded-xl flex items-center justify-center">
                            <span key={display} className="cd-digit text-[2rem] md:text-[2.6rem] font-serif text-[#2C352B] leading-none tabular-nums">
                                {display}
                            </span>
                        </div>
                        <span className="text-[10px] md:text-xs uppercase tracking-widest text-[#2C352B]/70 mt-2.5 font-medium">
                            {item.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}