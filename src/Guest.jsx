// Персональні посилання: https://сайт/?guest=Марія  або  ?guest=Ivan+Petrenko
// Імʼя пишемо в називному відмінку: воно підставляється у форму RSVP і в підпис повідомлення WhatsApp.
export const getGuestName = () => {
    const raw = new URLSearchParams(window.location.search).get('guest') || '';
    return raw.trim().slice(0, 80);
};

// Скільки дорослих ми запрошуємо за цим посиланням: ?seats=2 → гість може вказати 1 або 2 особи.
// Без параметра (або з неправильним значенням) — 1 місце: лічильника у формі немає зовсім.
export const MAX_SEATS = 10;
export const getSeats = () => {
    const n = parseInt(new URLSearchParams(window.location.search).get('seats') || '', 10);
    return Number.isFinite(n) ? Math.min(MAX_SEATS, Math.max(1, n)) : 1;
};

// Скільки дітей ми запрошуємо за цим посиланням: ?kids=2 → у формі зʼявляється блок «Діти» (0…2).
// Без параметра — 0: гість бачить звичайне прохання прийти без дітей.
export const MAX_KIDS = 6;
export const getKids = () => {
    const n = parseInt(new URLSearchParams(window.location.search).get('kids') || '', 10);
    return Number.isFinite(n) ? Math.min(MAX_KIDS, Math.max(0, n)) : 0;
};

// Номер гостя з нашої таблиці: ?id=g001. Потрапляє у відповідь як «#g001», щоб таблиця
// сама знайшла відповідь цього гостя. Пропускаємо лише латиницю, цифри та «-» (до 12 знаків).
export const getGuestId = () => {
    const raw = (new URLSearchParams(window.location.search).get('id') || '').trim();
    return /^[A-Za-z0-9-]{1,12}$/.test(raw) ? raw.toLowerCase() : '';
};
