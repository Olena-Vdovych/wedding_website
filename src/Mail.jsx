import React, { useState } from "react";
import { getGuestName } from "./Guest";

function MailScreen({ onOpen, lang = "ua" }) {
  const [isOpen, setIsOpen] = useState(false);

  const text = {
    ua: {
      invitation: "Запрошення на весілля",
      names: "Денніс & Олена",
      date: "10 липня 2027",
      clickText: "Торкніться, щоб відкрити",
      forGuest: "Для",
    },
    nl: {
      invitation: "Uitnodiging voor onze bruiloft",
      names: "Dennis & Olena",
      date: "10 juli 2027",
      clickText: "Tik om te openen",
      forGuest: "Voor",
    },
    de: {
      invitation: "Einladung zur Hochzeit",
      names: "Dennis & Olena",
      date: "10. Juli 2027",
      clickText: "Zum Öffnen tippen",
      forGuest: "Für",
    },
    en: {
      invitation: "Wedding invitation",
      names: "Dennis & Olena",
      date: "10 July 2027",
      clickText: "Tap to open",
      forGuest: "For",
    },
  };

  const t = text[lang] || text.ua;
  const guestName = getGuestName();

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
    // Для тих, хто вимкнув анімації в системі, не чекаємо довго
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => {
      onOpen();
    }, reducedMotion ? 400 : 3200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4F6F4] p-4 overflow-hidden select-none">
      {/* Легкий фоновий паттерн із зеленим відтінком */}
      <div className="absolute inset-0 bg-[radial-gradient(#CBD5CC_1px,transparent_1px)] [background-size:24px_24px] opacity-50 pointer-events-none" />

      {/* Головний контейнер конверта */}
      <div
        onClick={handleOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpen();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`${t.invitation}: ${t.names}, ${t.date}. ${t.clickText}`}
        className="relative w-full max-w-md aspect-[4/3] cursor-pointer group rounded-xl"
      >
        {/* ЛЕТЯЧИЙ МЕТЕЛИК */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-40 transition-all duration-[2200ms] ease-out pointer-events-none ${
            isOpen
              ? "-top-36 opacity-100 scale-125"
              : "top-1/2 -translate-y-1/2 opacity-0 scale-75"
          }`}
        >
          <svg
            width="60"
            height="60"
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-md animate-pulse"
          >
            {/* Великі верхні крила (золото), менші нижні (шавлія), тільце й вусики — як на превʼю */}
            <path d="M12 11.5C10.5 6.5 5.5 3 3.2 5.2C1.4 7 3.6 11.4 12 12.2Z" fill="#D4B26F" />
            <path d="M12 11.5C13.5 6.5 18.5 3 20.8 5.2C22.6 7 20.4 11.4 12 12.2Z" fill="#D4B26F" />
            <path d="M12 12.2C8 12.4 5.2 14.6 6.4 17.4C7.4 19.6 10.6 17.8 12 13.6Z" fill="#8A9A86" />
            <path d="M12 12.2C16 12.4 18.8 14.6 17.6 17.4C16.6 19.6 13.4 17.8 12 13.6Z" fill="#8A9A86" />
            <path d="M12 8.6V17.2" stroke="#374336" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M12 8.8C11.6 6.8 10.8 5.6 9.6 5M12 8.8C12.4 6.8 13.2 5.6 14.4 5" stroke="#374336" strokeWidth="0.8" strokeLinecap="round" />
          </svg>
        </div>

        {/* ДНО КОНВЕРТА (Темно-шавлієвий) */}
        <div className="absolute inset-0 bg-[#839380] rounded-xl shadow-xl border border-[#758472]" />

        {/* КАРТКА ЗАПРОШЕННЯ */}
        <div
          className={`absolute inset-x-5 bottom-3 top-3 bg-[#FAFBF9] rounded-lg p-6 flex flex-col justify-center items-center text-center shadow-md border border-[#E2E8E1] transition-all duration-[1800ms] ease-in-out delay-300 z-10 ${
            isOpen ? "-translate-y-28 scale-105 z-30 shadow-2xl" : "translate-y-0"
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#556652] font-semibold mb-1">
            {t.invitation}
          </span>
          <h1 aria-label={t.names} className="text-4xl md:text-5xl font-script text-[#2C352B] my-1 font-normal leading-tight">
            {t.names.split(" & ")[0]} <span className="names-amp">&amp;</span> {t.names.split(" & ")[1]}
          </h1>
          <div className="w-12 h-[1px] bg-[#8A9A86] my-2 opacity-60" />
          <p className="text-xs tracking-widest text-gray-600 font-light uppercase">
            {t.date}
          </p>
          {guestName && (
            <p className="mt-3 text-sm font-serif italic text-[#556652]">
              {t.forGuest}: {guestName}
            </p>
          )}
        </div>

        {/* БІЧНІ ТА НИЖНІЙ КЛАПАНИ */}
        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-xl">
          <svg className="w-full h-full block" viewBox="0 0 100 100" preserveAspectRatio="none">
            {/* Лівий */}
            <polygon points="0,0 0,100 50,50" fill="#99A895" />
            {/* Правий */}
            <polygon points="100,0 100,100 50,50" fill="#99A895" />
            {/* Нижній */}
            <polygon points="0,100 100,100 50,49.5" fill="#8CA087" />
          </svg>
        </div>

        {/* ВЕРХНІЙ КЛАПАН */}
        <div
          className={`absolute inset-0 z-20 origin-top transition-all duration-[1200ms] ease-in-out pointer-events-none overflow-hidden rounded-t-xl ${
            isOpen ? "opacity-0 scale-y-0" : "opacity-100 scale-y-100"
          }`}
        >
          <svg className="w-full h-full block" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon points="0,0 100,0 50,50.5" fill="#A8B7A4" />
          </svg>
        </div>

        {/* СУРГУЧНА ПЕЧАТКА (Золото чудово контрастує із зеленим) */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 transition-all duration-500 ease-out ${
            isOpen
              ? "opacity-0 scale-50 pointer-events-none"
              : "opacity-100 scale-100 group-hover:scale-110"
          }`}
        >
          <div className="w-16 h-16 bg-gradient-to-br from-[#D4B26F] via-[#C5A059] to-[#9A7B3E] rounded-full flex items-center justify-center shadow-lg border-2 border-[#F0E6D2]/60 relative select-none">
            <div className="absolute inset-1.5 rounded-full border border-dashed border-[#7A602B]/40" />

            <span className="font-serif text-lg font-bold tracking-tighter text-[#4A3B18] drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)] pt-0.5">
              D&O
            </span>
          </div>
        </div>
      </div>

      {/* ПІДКАЗКА */}
      <div
        className={`absolute bottom-12 transition-opacity duration-700 text-center ${
          isOpen ? "opacity-0" : "opacity-100"
        }`}
      >
        <p className="text-xs uppercase tracking-[0.25em] text-[#556652] animate-pulse">
          {t.clickText}
        </p>
      </div>
    </div>
  );
}

export default MailScreen;