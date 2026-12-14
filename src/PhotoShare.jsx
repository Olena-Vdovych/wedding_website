import React from 'react';
import { Camera } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PHOTO_UPLOAD_URL } from './config';
import { isPhotoShareOpen } from './Dates';

const translations = {
    ua: {
        title: 'Поділіться фото',
        text: 'Зробили гарні кадри на святі? Скануйте QR-код камерою телефона або натисніть кнопку й додайте фото до нашого спільного альбому. Ми дуже хочемо побачити свято вашими очима.',
        button: 'Завантажити фото',
        qrLabel: 'QR-код для завантаження фото до спільного альбому',
        steps: [
            'Відкрийте альбом: скануйте QR-код або натисніть кнопку.',
            'Увійдіть в акаунт Google (без нього альбом можна лише переглядати).',
            'Натисніть значок «Додати фото» і виберіть фото та відео.',
        ],
        tip: 'Додавати можна і під час свята, і після нього. Немає акаунта Google? Надішліть фото нам у WhatsApp.',
    },
    nl: {
        title: 'Deel je foto’s',
        text: 'Mooie foto’s gemaakt tijdens het feest? Scan de QR-code met je telefoon of klik op de knop en voeg je foto’s toe aan ons gedeelde album. We zien het feest graag door jullie ogen.',
        button: 'Foto’s uploaden',
        qrLabel: 'QR-code om foto’s te uploaden naar het gedeelde album',
        steps: [
            'Open het album: scan de QR-code of klik op de knop.',
            'Log in met je Google-account (zonder account kun je het album alleen bekijken).',
            'Tik op het pictogram “Foto’s toevoegen” en kies je foto’s en video’s.',
        ],
        tip: 'Toevoegen kan tijdens het feest en ook daarna. Geen Google-account? Stuur je foto’s dan via WhatsApp naar ons.',
    },
    de: {
        title: 'Teilt eure Fotos',
        text: 'Schöne Fotos auf der Feier gemacht? Scannt den QR-Code mit dem Handy oder klickt auf den Button und fügt eure Fotos unserem gemeinsamen Album hinzu. Wir sehen das Fest gern durch eure Augen.',
        button: 'Fotos hochladen',
        qrLabel: 'QR-Code zum Hochladen von Fotos in das gemeinsame Album',
        steps: [
            'Öffnet das Album: QR-Code scannen oder auf den Button klicken.',
            'Meldet euch mit eurem Google-Konto an (ohne Konto könnt ihr das Album nur ansehen).',
            'Tippt auf das Symbol „Fotos hinzufügen“ und wählt eure Fotos und Videos aus.',
        ],
        tip: 'Hinzufügen geht während der Feier und auch danach. Kein Google-Konto? Schickt uns eure Fotos einfach per WhatsApp.',
    },
    en: {
        title: 'Share your photos',
        text: 'Took some lovely shots at the party? Scan the QR code with your phone camera or tap the button and add your photos to our shared album. We would love to see the day through your eyes.',
        button: 'Upload photos',
        qrLabel: 'QR code for uploading photos to the shared album',
        steps: [
            'Open the album: scan the QR code or tap the button.',
            'Sign in with your Google account (without one you can only view the album).',
            'Tap the “Add photos” icon and choose your photos and videos.',
        ],
        tip: 'You can add them during the party and afterwards too. No Google account? Just send us your photos on WhatsApp.',
    },
};

export default function PhotoShare({ lang = 'ua' }) {
    // Розділ з'являється автоматично з PHOTO_SHARE_FROM (config.js), якщо вказано PHOTO_UPLOAD_URL
    if (!isPhotoShareOpen()) return null;

    const t = translations[lang] || translations.ua;

    return (
        <section id="photos" className="max-w-xl mx-auto px-6 py-12 text-center space-y-5" aria-labelledby="photos-title">
            <div className="w-12 h-12 bg-[#E2E8E1]/70 border border-[#CBD5CC] rounded-full flex items-center justify-center text-[#556652] shadow-xs mx-auto">
                <Camera size={22} strokeWidth={1.8} aria-hidden="true" />
            </div>

            <h3 id="photos-title" className="text-2xl font-serif text-[#2C352B]">
                {t.title}
            </h3>
            <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed max-w-lg mx-auto">{t.text}</p>

            <div className="inline-block p-3 bg-white rounded-2xl border border-[#CBD5CC] shadow-sm">
                <QRCodeSVG
                    value={PHOTO_UPLOAD_URL}
                    size={176}
                    level="M"
                    marginSize={1}
                    fgColor="#2C352B"
                    bgColor="#FFFFFF"
                    title={t.qrLabel}
                />
            </div>

            <div>
                <a
                    href={PHOTO_UPLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#556652] text-white px-5 py-3 rounded-full text-xs font-medium uppercase tracking-wider hover:bg-[#435241] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 shadow-md"
                >
                    <Camera size={14} aria-hidden="true" />
                    {t.button}
                </a>
            </div>

            <ol className="max-w-sm mx-auto text-left space-y-2 text-xs md:text-sm text-gray-600 font-light leading-relaxed">
                {t.steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                        <span
                            className="shrink-0 w-5 h-5 rounded-full bg-[#E2E8E1] text-[#556652] text-[11px] font-medium flex items-center justify-center mt-0.5"
                            aria-hidden="true"
                        >
                            {i + 1}
                        </span>
                        <span>{step}</span>
                    </li>
                ))}
            </ol>
            <p className="text-xs text-gray-500 font-light leading-relaxed max-w-sm mx-auto">{t.tip}</p>
        </section>
    );
}