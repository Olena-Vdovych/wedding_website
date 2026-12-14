import React from 'react';
import { MessageCircle } from 'lucide-react';
import { CONTACTS } from './config';
import { tr } from './i18n';
import { getGuestName } from './Guest';

// Перше повідомлення, яке вже буде написане в чаті WhatsApp (мовою гостя) — гостю лишиться натиснути «Надіслати».
// n — імʼя адресата (українською в кличному відмінку: «Олено», «Деннісе»).
const WHATSAPP_TEXT = {
    ua: (n) => `Привіт, ${n}! Маю питання щодо весілля 🤍`,
    nl: (n) => `Hoi ${n}! Ik heb een vraag over de bruiloft 🤍`,
    de: (n) => `Hallo ${n}! Ich habe eine Frage zur Hochzeit 🤍`,
    en: (n) => `Hi ${n}! I have a question about the wedding 🤍`,
};

// Якщо гість прийшов за персональним посиланням (?guest=…), підписуємо повідомлення його імʼям,
// щоб одразу було видно, хто пише (номер гостя може бути не збережений у телефоні).
const whatsappHref = (contact, lang) => {
    const addressee = contact.greet?.[lang] ?? tr(lang, contact.name);
    const guest = getGuestName();
    const text = tr(lang, WHATSAPP_TEXT)(addressee) + (guest ? `\n\n— ${guest}` : '');
    return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
};

// Клікабельні номери телефонів (контакти беруться з config.js).
// Кожен номер — окремим рядком з підписом мовою гостя; біля номера з WhatsApp — кнопка чату.
// Лише <span>-и (display: block), бо компонент стоїть усередині <p>.
export default function ContactLinks({ lang = 'ua', className = '' }) {
    const contacts = CONTACTS.filter((c) => !c.onlyLangs || c.onlyLangs.includes(lang));

    return (
        <span className={`block mt-1.5 space-y-2 not-italic ${className}`}>
            {contacts.map((contact) => {
                const note = contact.note && (contact.note[lang] ?? contact.note.en);
                return (
                    <span key={contact.tel} className="block">
                        <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                            <a
                                href={`tel:${contact.tel}`}
                                className="inline-block py-1.5 -my-1.5 font-medium underline underline-offset-2 whitespace-nowrap"
                            >
                                {tr(lang, contact.name)} · {contact.display}
                            </a>
                            {contact.whatsapp && (
                                <a
                                    href={whatsappHref(contact, lang)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`WhatsApp: ${tr(lang, contact.name)} ${contact.display}`}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 text-[#17663A] border border-[#25D366]/40 px-2.5 py-1 text-[11px] font-semibold no-underline hover:bg-[#25D366]/25 transition-colors"
                                >
                                    <MessageCircle size={12} aria-hidden="true" />
                                    WhatsApp
                                </a>
                            )}
                        </span>
                        {note && <span className="block text-[11px] opacity-75 leading-snug">{note}</span>}
                    </span>
                );
            })}
        </span>
    );
}
