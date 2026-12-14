import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, List, ChevronUp } from 'lucide-react';
import { isPhotoShareOpen } from './Dates';

// id секцій мають збігатися з id у WeddingSite / Travel / Faq / PhotoShare / Rsvp
const translations = {
    ua: {
        menu: 'Розділи сайту',
        top: 'Нагору',
        sections: {
            program: 'Програма',
            venue: 'Локація',
            travel: 'Як дістатися',
            dresscode: 'Дрес-код',
            photos: 'Фото',
            faq: 'Питання',
            rsvp: 'RSVP',
        },
    },
    nl: {
        menu: 'Onderdelen',
        top: 'Naar boven',
        sections: {
            program: 'Programma',
            venue: 'Locatie',
            travel: 'Route',
            dresscode: 'Dresscode',
            photos: 'Foto’s',
            faq: 'Vragen',
            rsvp: 'RSVP',
        },
    },
    de: {
        menu: 'Bereiche',
        top: 'Nach oben',
        sections: {
            program: 'Programm',
            venue: 'Ort',
            travel: 'Anreise',
            dresscode: 'Dresscode',
            photos: 'Fotos',
            faq: 'Fragen',
            rsvp: 'RSVP',
        },
    },
    en: {
        menu: 'Sections',
        top: 'Back to top',
        sections: {
            program: 'Programme',
            venue: 'Venue',
            travel: 'Getting there',
            dresscode: 'Dress code',
            photos: 'Photos',
            faq: 'FAQ',
            rsvp: 'RSVP',
        },
    },
};

const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function SiteNav({ lang = 'ua' }) {
    const t = translations[lang] || translations.ua;
    const [visible, setVisible] = useState(false);
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef(null);

    // Показуємо кнопки лише після прокручування першого екрана
    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 400);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Закриваємо меню кліком поза ним або клавішею Escape
    useEffect(() => {
        if (!open) return undefined;
        const onClick = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const behavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

    const goTo = (id) => {
        const el = document.getElementById(id);
        setOpen(false);
        if (!el) return;
        el.scrollIntoView({ behavior: behavior(), block: 'start' });
        // Для користувачів клавіатури та екранних читачів переносимо фокус на розділ
        el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
    };

    const goTop = () => {
        window.scrollTo({ top: 0, behavior: behavior() });
        setOpen(false);
    };

    const ids = ['program', 'venue', 'travel', 'dresscode', ...(isPhotoShareOpen() ? ['photos'] : []), 'faq', 'rsvp'];

    const buttonClass =
        'w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-[#CBD5CC] shadow-md flex items-center justify-center text-[#556652] hover:bg-white hover:-translate-y-0.5 transition-all duration-300';

    return (
        <div
            className={`transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            aria-hidden={!visible}
        >
            {/* Меню розділів (ліворуч унизу) */}
            <div
                ref={wrapperRef}
                className="fixed left-4 z-40 bottom-[calc(1rem+env(safe-area-inset-bottom))]"
            >
                {open && (
                    <ul
                        id="site-nav-menu"
                        className="absolute bottom-full mb-3 left-0 min-w-44 bg-white rounded-2xl border border-[#CBD5CC] shadow-lg overflow-hidden py-1"
                    >
                        {ids.map((id) => (
                            <li key={id}>
                                <button
                                    type="button"
                                    onClick={() => goTo(id)}
                                    className={`block w-full text-left px-4 py-2.5 text-sm hover:bg-[#F4F6F4] transition-colors ${id === 'rsvp' ? 'font-semibold text-[#556652]' : 'text-[#2C352B]'
                                        }`}
                                >
                                    {t.sections[id]}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <button
                    type="button"
                    onClick={() => setOpen((value) => !value)}
                    aria-label={t.menu}
                    aria-expanded={open}
                    aria-controls="site-nav-menu"
                    tabIndex={visible ? 0 : -1}
                    className={buttonClass}
                >
                    {open ? <ChevronUp size={20} aria-hidden="true" /> : <List size={20} aria-hidden="true" />}
                </button>
            </div>

            {/* Нагору (праворуч унизу) */}
            <button
                type="button"
                onClick={goTop}
                aria-label={t.top}
                tabIndex={visible ? 0 : -1}
                className={`fixed right-4 z-40 bottom-[calc(1rem+env(safe-area-inset-bottom))] ${buttonClass}`}
            >
                <ArrowUp size={20} aria-hidden="true" />
            </button>
        </div>
    );
}