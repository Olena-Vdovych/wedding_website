import React, { useState, useEffect } from 'react';
import WeddingSite from './WeddingSite';
import Mail from './Mail';
import { detectLang, saveLang, HTML_LANG } from './i18n';

function App() {
  const [isOpened, setIsOpened] = useState(false);
  
  // 1. Автоматичне визначення мови: ?lang= у посиланні → раніше обрана гостем → мови браузера
  //    (uk/ru → UA, nl → NL, de → DE, en → EN) → для всіх інших англійська. Деталі в i18n.js
  const [lang, setLang] = useState(detectLang);

  // Ручний вибір мови запамʼятовуємо, щоб після перезавантаження сторінка лишалась тією ж мовою
  const chooseLang = (code) => {
    setLang(code);
    saveLang(code);
  };

  // Оновлюємо атрибут lang у <html> при зміні мови (для доступності та браузерів)
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#F7F8F6]">
      
      {/* 2. МЕНЮ ПЕРЕМИКАННЯ МОВИ (z-[60]: над конвертом, у якого z-50) */}
      <div
        role="group"
        aria-label="Language / Мова / Taal / Sprache"
        className="fixed top-4 right-4 z-[60] bg-white/80 backdrop-blur-md px-2 py-1.5 rounded-full shadow-xs border border-[#CBD5CC] flex gap-1 text-xs font-medium"
      >
        {[
          { code: 'ua', label: 'UA', name: 'Українська', htmlLang: 'uk' },
          { code: 'nl', label: 'NL', name: 'Nederlands', htmlLang: 'nl' },
          { code: 'de', label: 'DE', name: 'Deutsch', htmlLang: 'de' },
          { code: 'en', label: 'EN', name: 'English', htmlLang: 'en' },
        ].map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => chooseLang(item.code)}
            aria-pressed={lang === item.code}
            aria-label={item.name}
            lang={item.htmlLang}
            className={`px-2.5 py-1 rounded-full transition-all duration-300 ${
              lang === item.code
                ? 'bg-[#556652] text-white shadow-xs font-semibold'
                : 'text-[#2C352B] hover:bg-[#E2E8E1]/50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Логіка відображення */}
      {!isOpened ? (
        <Mail lang={lang} onOpen={() => setIsOpened(true)} />
      ) : (
        <WeddingSite lang={lang} />
      )}
    </div>
  );
}

export default App;