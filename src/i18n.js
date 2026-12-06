// Мови сайту і їх визначення.
// Коди: 'ua' (українська), 'nl' (нідерландська), 'de' (німецька), 'en' (англійська).

export const LANGS = ['ua', 'nl', 'de', 'en'];

// Код для атрибута <html lang> і для Google Maps (hl=)
export const HTML_LANG = { ua: 'uk', nl: 'nl', de: 'de', en: 'en' };

const STORAGE_KEY = 'wedding-lang';

// Вибір тексту за мовою: tr(lang, { ua: '…', nl: '…', de: '…', en: '…' }).
// Якщо перекладу немає — показуємо англійську, а за її відсутності українську.
export const tr = (lang, variants) => variants[lang] ?? variants.en ?? variants.ua;

// Перетворює код мови браузера/посилання на мову сайту або null, якщо такої немає.
const fromCode = (code) => {
    const c = String(code || '').toLowerCase();
    if (c === 'ua' || c.startsWith('uk') || c.startsWith('ru')) return 'ua';
    if (c.startsWith('nl')) return 'nl';
    if (c.startsWith('de')) return 'de';
    if (c.startsWith('en')) return 'en';
    return null;
};

// Порядок визначення мови:
// 1) параметр посилання ?lang=en|nl|de|ua (для персональних посилань);
// 2) мова, яку гість уже обрав вручну раніше (зберігається в браузері);
// 3) перша відома мова зі списку мов браузера (uk/ru → UA, nl → NL, de → DE, en → EN);
// 4) усі інші мови → англійська.
export const detectLang = () => {
    try {
        const fromUrl = fromCode(new URLSearchParams(window.location.search).get('lang'));
        if (fromUrl) return fromUrl;

        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (LANGS.includes(saved)) return saved;
    } catch {
        // localStorage може бути недоступний (приватний режим) — просто йдемо далі
    }

    const browserLangs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const code of browserLangs) {
        const lang = fromCode(code);
        if (lang) return lang;
    }
    return 'en';
};

// Запамʼятовує мову, яку гість обрав кнопкою UA / NL / DE / EN
export const saveLang = (lang) => {
    try {
        window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        // не критично, якщо не вдалося зберегти
    }
};
