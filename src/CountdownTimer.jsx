import React, { useState, useEffect } from 'react';

const timerTranslations = {
    ua: { days: 'Днів', hours: 'Годин', minutes: 'Хвилин', seconds: 'Секунд' },
    nl: { days: 'Dagen', hours: 'Uren', minutes: 'Minuten', seconds: 'Seconden' },
    de: { days: 'Tage', hours: 'Stunden', minutes: 'Minuten', seconds: 'Sekunden' },
    en: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' }
};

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

    const timerItems = [
        { label: t.days, value: timeLeft.days },
        { label: t.hours, value: timeLeft.hours },
        { label: t.minutes, value: timeLeft.minutes },
        { label: t.seconds, value: timeLeft.seconds }
    ];

    return (
        <div className="py-6 flex justify-center items-center gap-3 md:gap-6">
            {timerItems.map((item, index) => (
                <div key={index} className="flex flex-col items-center">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-white/90 backdrop-blur-sm rounded-2xl border border-[#CBD5CC] flex items-center justify-center shadow-sm">
                        <span className="text-xl md:text-2xl font-serif text-[#556652] font-semibold">
                            {String(item.value || 0).padStart(2, '0')}
                        </span>
                    </div>
                    <span className="text-[10px] md:text-xs uppercase tracking-widest text-[#2C352B]/70 mt-2 font-medium">
                        {item.label}
                    </span>
                </div>
            ))}
        </div>
    );
}