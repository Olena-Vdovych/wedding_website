import { RSVP_DEADLINE, PHOTO_UPLOAD_URL, PHOTO_SHARE_FROM } from './config';

// Форматує дедлайн мовою гостя: «1 червня 2027 року», «1 juni 2027», «1. Juni 2027», «1 June 2027»
export const formatDeadline = (lang) => {
    const date = new Date(`${RSVP_DEADLINE}T12:00:00`);
    const options = { day: 'numeric', month: 'long', year: 'numeric' };

    if (lang === 'ua') {
        const parts = new Intl.DateTimeFormat('uk-UA', options).formatToParts(date);
        const get = (type) => parts.find((p) => p.type === type).value;
        return `${get('day')} ${get('month')} ${get('year')} року`;
    }
    const locale = { de: 'de-DE', nl: 'nl-NL', en: 'en-GB' }[lang] || 'en-GB';
    return new Intl.DateTimeFormat(locale, options).format(date);
};

// true, коли дедлайн минув (кінець дня за локальним часом гостя)
export const isDeadlinePassed = () => new Date() > new Date(`${RSVP_DEADLINE}T23:59:59`);

// Розділ з QR-кодом для фото: true, коли альбом налаштовано і настав PHOTO_SHARE_FROM
// (або в адресі є ?photos=preview — щоб перевірити розділ заздалегідь).
export const isPhotoShareOpen = () => {
    if (!PHOTO_UPLOAD_URL) return false;
    if (new URLSearchParams(window.location.search).get('photos') === 'preview') return true;
    return new Date() >= new Date(`${PHOTO_SHARE_FROM}T00:00:00`);
};

// «3 липня», «3 juli», «3. Juli», «3 July» — коли з'явиться QR-код (для FAQ)
export const formatPhotoShareFrom = (lang) => {
    const date = new Date(`${PHOTO_SHARE_FROM}T12:00:00`);
    const locale = { ua: 'uk-UA', de: 'de-DE', nl: 'nl-NL', en: 'en-GB' }[lang] || 'uk-UA';
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(date);
};
