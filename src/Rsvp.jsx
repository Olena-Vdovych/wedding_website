import React, { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import ContactLinks from './ContactLinks';
import CalendarButton from './CalendarButton';
import Confetti from './Confetti';
import Butterfly from './Butterfly';
import { formatDeadline, isDeadlinePassed } from './Dates';
import { getGuestName, getSeats, getKids, getGuestId } from './Guest';
import { RSVP_KIDS_ENTRY } from './config';

// Відповідь гостя зберігається на його пристрої: коли він знову відкриває своє посилання,
// бачить, що вже відповів, і може змінити відповідь. Кожна зміна — нова відповідь у Google Form;
// таблиця показує найновішу для кожного #id і що змінилося (див. README, «Repeat replies»).
const replyKey = (guestId) => `rsvp-reply-${guestId || 'no-id'}`;
const loadReply = (guestId) => {
    try {
        const saved = JSON.parse(window.localStorage.getItem(replyKey(guestId)) || 'null');
        return saved && saved.at && saved.attending ? saved : null;
    } catch {
        return null; // приватний режим або зіпсовані дані — просто показуємо форму
    }
};
const saveReply = (guestId, reply) => {
    try {
        window.localStorage.setItem(replyKey(guestId), JSON.stringify(reply));
    } catch {
        // localStorage недоступний — нічого страшного, форма працює і без цього
    }
};
const DATE_LOCALE = { ua: 'uk-UA', nl: 'nl-NL', de: 'de-DE', en: 'en-GB' };
const formatReplyDate = (iso, lang) =>
    new Intl.DateTimeFormat(DATE_LOCALE[lang] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

const translations = {
    ua: {
        title: "Підтвердження присутності",
        subtitle: (date) => `Будь ласка, дайте відповідь до ${date}`,
        nameLabel: "Ваше імʼя та прізвище (головний гість)",
        namePlaceholder: "напр. Тарас Шевченко",
        attendingLabel: "Чи зможете ви бути з нами?",
        attendingYes: "Так, із задоволенням!",
        attendingNo: "Ні, на жаль, не можу",
        adultsLabel: "Загальна кількість дорослих",
        guestNameLabel: "Імʼя та прізвище супроводжуючого гостя",
        guestNamePlaceholder: "напр. Олена Шевченко",
        childFreeNote: "Ми дуже любимо маленьких гостей, але вирішили зробити наше весілля святом лише для дорослих, тому просимо вас прийти без дітей. Дякуємо за розуміння! Якщо у вас особлива ситуація, будь ласка, напишіть або зателефонуйте нам — ми обовʼязково все обговоримо 🤍",
        childFreeContact: "Звʼязатися з нами:",
        kidsNote: "Ваших діток ми теж щиро чекаємо! Будь ласка, вкажіть нижче, хто з дітей буде з вами, щоб ми все для них підготували 🤍",
        kidsLabel: "Кількість дітей",
        kidsMinus: "Зменшити кількість дітей",
        kidsPlus: "Збільшити кількість дітей",
        kidNameLabel: "Імʼя дитини",
        kidNamePlaceholder: "напр. Софійка",
        kidAgeLabel: "Вік, років",
        closedTitle: "Прийом відповідей завершено",
        closedText: "Якщо ви ще не встигли відповісти або у вас змінились плани, будь ласка, напишіть або зателефонуйте нам:",
        adultsMinus: "Зменшити кількість дорослих",
        adultsPlus: "Збільшити кількість дорослих",
        dietLabelFull: "Обмеження в харчуванні, алергії або особливі побажання (необовʼязково)",
        dietLabelParty: "Особливі побажання щодо напоїв або алергії (необовʼязково)",
        dietPlaceholder: "напр. вегетаріанство, алергія на горіхи, веган...",
        submitBtn: "Надіслати",
        sendingBtn: "Надсилання...",
        successTitle: "Дякуємо!",
        successYes: "Вашу відповідь збережено. Ми вже рахуємо дні до зустрічі з вами 🤍",
        successNo: "Вашу відповідь збережено. Шкода, що не вийде, і дякуємо, що повідомили 🤍",
        calendarBtn: "Додати в календар",
        repliedTitle: "Ви вже відповіли",
        repliedOn: (date) => `Ваша відповідь від ${date}:`,
        repliedAdults: (n) => `Дорослих: ${n}`,
        repliedKids: "Діти",
        repliedWishes: "Побажання / алергії",
        repliedNote: "Якщо щось змінилося (плани, кількість гостей, алергії), просто змініть відповідь. Ми побачимо найновішу.",
        changeBtn: "Змінити відповідь",
        changingNote: "Ви змінюєте свою відповідь. Ми збережемо нову, а попередню залишимо для порівняння.",
        successUpdated: "Вашу відповідь оновлено. Дякуємо, що повідомили про зміни 🤍",
        errorMsg: "Не вдалося надіслати відповідь. Перевірте інтернет і спробуйте ще раз або напишіть нам:"
    },
    nl: {
        title: "Aanwezigheid bevestigen",
        subtitle: (date) => `Laat het ons uiterlijk ${date} weten`,
        nameLabel: "Volledige naam (Hoofdgast)",
        namePlaceholder: "bijv. Jan de Vries",
        attendingLabel: "Ben je erbij?",
        attendingYes: "Ja, ik ben erbij!",
        attendingNo: "Nee, ik kan helaas niet",
        adultsLabel: "Totaal aantal volwassenen",
        guestNameLabel: "Naam extra volwassene",
        guestNamePlaceholder: "bijv. Anna de Vries",
        childFreeNote: "Wij zijn dol op de kleintjes, maar hebben ervoor gekozen om onze bruiloft een feest voor alleen volwassenen te maken. Daarom vragen we je om zonder kinderen te komen. Bedankt voor je begrip! Heb je een bijzondere situatie? Stuur of bel ons gerust, dan bespreken we het zeker samen 🤍",
        childFreeContact: "Contact:",
        kidsNote: "Je kinderen zijn ook van harte welkom! Laat hieronder weten welke kinderen er meekomen, dan zorgen wij dat alles voor ze klaarstaat 🤍",
        kidsLabel: "Aantal kinderen",
        kidsMinus: "Minder kinderen",
        kidsPlus: "Meer kinderen",
        kidNameLabel: "Naam van het kind",
        kidNamePlaceholder: "bijv. Sophie",
        kidAgeLabel: "Leeftijd (jaar)",
        closedTitle: "Aanmelden is gesloten",
        closedText: "Heb je nog niet gereageerd of zijn je plannen veranderd? Stuur of bel ons gerust:",
        adultsMinus: "Minder volwassenen",
        adultsPlus: "Meer volwassenen",
        dietLabelFull: "Dieetwensen, allergieën of speciale verzoeken (optioneel)",
        dietLabelParty: "Speciale drankwensen of allergieën (optioneel)",
        dietPlaceholder: "bijv. vegetarisch, glutenvrij, nootallergie...",
        submitBtn: "Versturen",
        sendingBtn: "Versturen...",
        successTitle: "Bedankt!",
        successYes: "Je reactie is verzonden. We tellen de dagen af tot we je zien 🤍",
        successNo: "Je reactie is verzonden. Jammer dat het niet lukt, en bedankt dat je het laat weten 🤍",
        calendarBtn: "Zet in je agenda",
        repliedTitle: "Je hebt al gereageerd",
        repliedOn: (date) => `Je reactie van ${date}:`,
        repliedAdults: (n) => `Volwassenen: ${n}`,
        repliedKids: "Kinderen",
        repliedWishes: "Wensen / allergieën",
        repliedNote: "Is er iets veranderd (plannen, aantal gasten, allergieën)? Pas je reactie gewoon aan. Wij zien dan de nieuwste.",
        changeBtn: "Reactie aanpassen",
        changingNote: "Je past je reactie aan. We bewaren de nieuwe en houden de vorige erbij om te vergelijken.",
        successUpdated: "Je reactie is bijgewerkt. Bedankt dat je de wijziging laat weten 🤍",
        errorMsg: "Je reactie kon niet worden verzonden. Controleer je internetverbinding en probeer het opnieuw, of neem contact met ons op:"
    },
    de: {
        title: "Anwesenheit bestätigen",
        subtitle: (date) => `Bitte antwortet bis zum ${date}`,
        nameLabel: "Vollständiger Name (Hauptgast)",
        namePlaceholder: "z. B. Max Mustermann",
        attendingLabel: "Seid ihr dabei?",
        attendingYes: "Ja, ich bin dabei!",
        attendingNo: "Nein, ich kann leider nicht",
        adultsLabel: "Gesamtzahl der Erwachsenen",
        guestNameLabel: "Name des begleitenden Gastes",
        guestNamePlaceholder: "z. B. Erika Mustermann",
        childFreeNote: "Wir lieben die Kleinen, haben uns aber entschieden, unsere Hochzeit nur für Erwachsene zu feiern, und bitten euch deshalb, ohne Kinder zu kommen. Danke für euer Verständnis! Habt ihr eine besondere Situation? Schreibt oder ruft uns einfach an – wir besprechen alles gern mit euch 🤍",
        childFreeContact: "Kontakt:",
        kidsNote: "Eure Kinder sind bei uns natürlich herzlich willkommen! Bitte gebt unten an, welche Kinder mitkommen, damit wir alles für sie vorbereiten können 🤍",
        kidsLabel: "Anzahl der Kinder",
        kidsMinus: "Weniger Kinder",
        kidsPlus: "Mehr Kinder",
        kidNameLabel: "Name des Kindes",
        kidNamePlaceholder: "z. B. Sophie",
        kidAgeLabel: "Alter (Jahre)",
        closedTitle: "Die Anmeldung ist geschlossen",
        closedText: "Habt ihr noch nicht geantwortet oder haben sich eure Pläne geändert? Schreibt oder ruft uns einfach an:",
        adultsMinus: "Weniger Erwachsene",
        adultsPlus: "Mehr Erwachsene",
        dietLabelFull: "Unverträglichkeiten, Allergien oder besondere Wünsche (optional)",
        dietLabelParty: "Besondere Getränkewünsche oder Allergien (optional)",
        dietPlaceholder: "z. B. vegetarisch, glutenfrei, Nussallergie...",
        submitBtn: "Absenden",
        sendingBtn: "Wird gesendet...",
        successTitle: "Danke!",
        successYes: "Eure Antwort wurde gesendet. Wir zählen schon die Tage, bis wir euch sehen 🤍",
        successNo: "Eure Antwort wurde gesendet. Schade, dass es nicht klappt, und danke, dass ihr Bescheid gebt 🤍",
        calendarBtn: "In Kalender eintragen",
        repliedTitle: "Ihr habt schon geantwortet",
        repliedOn: (date) => `Eure Antwort vom ${date}:`,
        repliedAdults: (n) => `Erwachsene: ${n}`,
        repliedKids: "Kinder",
        repliedWishes: "Wünsche / Allergien",
        repliedNote: "Hat sich etwas geändert (Pläne, Anzahl der Gäste, Allergien)? Ändert eure Antwort einfach. Wir sehen dann die neueste.",
        changeBtn: "Antwort ändern",
        changingNote: "Ihr ändert eure Antwort. Wir speichern die neue und behalten die vorherige zum Vergleich.",
        successUpdated: "Eure Antwort wurde aktualisiert. Danke, dass ihr uns Bescheid gebt 🤍",
        errorMsg: "Die Antwort konnte nicht gesendet werden. Prüft eure Internetverbindung und versucht es noch einmal oder meldet euch bei uns:"
    },
    en: {
        title: "Will you join us?",
        subtitle: (date) => `Please let us know by ${date}`,
        nameLabel: "Your full name (main guest)",
        namePlaceholder: "e.g. John Smith",
        attendingLabel: "Will you be there?",
        attendingYes: "Yes, I'll be there!",
        attendingNo: "Sadly, I can't make it",
        adultsLabel: "Total number of adults",
        guestNameLabel: "Name of the guest coming with you",
        guestNamePlaceholder: "e.g. Emma Smith",
        childFreeNote: "We love little ones, but we've decided to make our wedding an adults-only celebration, so we kindly ask you to come without children. Thank you for understanding! If your situation is a special one, just send us a message or give us a call and we'll talk it through 🤍",
        childFreeContact: "Get in touch:",
        kidsNote: "Your little ones are warmly invited too! Please let us know below which children are coming, so we can have everything ready for them 🤍",
        kidsLabel: "Number of children",
        kidsMinus: "Fewer children",
        kidsPlus: "More children",
        kidNameLabel: "Child's name",
        kidNamePlaceholder: "e.g. Sophie",
        kidAgeLabel: "Age (years)",
        closedTitle: "RSVPs are now closed",
        closedText: "Haven't replied yet or have your plans changed? Just send us a message or give us a call:",
        adultsMinus: "Fewer adults",
        adultsPlus: "More adults",
        dietLabelFull: "Dietary needs, allergies or special requests (optional)",
        dietLabelParty: "Drink preferences or allergies (optional)",
        dietPlaceholder: "e.g. vegetarian, gluten-free, nut allergy...",
        submitBtn: "Send",
        sendingBtn: "Sending...",
        successTitle: "Thank you!",
        successYes: "Your reply has been sent. We're already counting the days until we see you 🤍",
        successNo: "Your reply has been sent. We're sorry you can't make it, and thank you for letting us know 🤍",
        calendarBtn: "Add to calendar",
        repliedTitle: "You've already replied",
        repliedOn: (date) => `Your reply from ${date}:`,
        repliedAdults: (n) => `Adults: ${n}`,
        repliedKids: "Children",
        repliedWishes: "Wishes / allergies",
        repliedNote: "Has something changed (plans, number of guests, allergies)? Just change your reply. We'll see the newest one.",
        changeBtn: "Change my reply",
        changingNote: "You're changing your reply. We'll save the new one and keep the previous one to compare.",
        successUpdated: "Your reply has been updated. Thank you for letting us know about the change 🤍",
        errorMsg: "Your reply couldn't be sent. Please check your internet connection and try again, or get in touch with us:"
    }
};

export default function Rsvp({ lang = 'ua' }) {
    const t = translations[lang] || translations.ua;

    const searchParams = new URLSearchParams(window.location.search);
    const isPartyOnly = searchParams.get('type') === 'party';
    // Скільки дорослих запрошено за цим посиланням (?seats=2); без параметра — 1, і лічильника у формі немає
    const seats = getSeats();
    // Скільки дітей запрошено за цим посиланням (?kids=2); без параметра — 0, і гість бачить прохання прийти без дітей
    const kidsInvited = getKids();
    // Номер гостя з таблиці (?id=g001) — щоб таблиця знайшла саме його відповідь
    const guestId = getGuestId();

    const [formData, setFormData] = useState({
        mainName: getGuestName(),
        attending: 'yes',
        // Лічильник дорослих одразу на кількості запрошених (?seats=2 → 2), щоб пара не відповіла
        // випадково лише за одного. Хто приходить сам, зменшує кількість кнопкою «–».
        adultsCount: seats,
        additionalAdults: Array.from({ length: seats - 1 }, () => ''),
        // Діти: за замовчуванням — усі запрошені діти; гість може зменшити кількість
        kids: Array.from({ length: kidsInvited }, () => ({ name: '', age: '' })),
        dietary: ''
    });

    // Попередня відповідь з цього пристрою (якщо гість уже відповідав) і чи він зараз її змінює
    const [previous, setPrevious] = useState(() => loadReply(guestId));
    const [editing, setEditing] = useState(false);
    const [wasUpdate, setWasUpdate] = useState(false);

    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const successRef = useRef(null);

    // Після надсилання картка подяки менша за форму — показуємо її в центрі екрана
    useEffect(() => {
        if (!submitted || !successRef.current) return;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        successRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }, [submitted]);

    // «Змінити відповідь»: відкриваємо форму з попередніми даними (у межах того, що дозволяє посилання)
    const startEditing = () => {
        const adultsCount = Math.min(seats, Math.max(1, Number(previous.adultsCount) || 1));
        const additionalAdults = (previous.additionalAdults || []).slice(0, adultsCount - 1);
        while (additionalAdults.length < adultsCount - 1) additionalAdults.push('');
        const kids = (previous.kids || []).slice(0, kidsInvited).map(kid => ({ name: kid.name || '', age: kid.age ?? '' }));
        setFormData({
            mainName: previous.mainName || formData.mainName,
            attending: previous.attending === 'no' ? 'no' : 'yes',
            adultsCount,
            additionalAdults,
            kids: previous.attending === 'no' ? Array.from({ length: kidsInvited }, () => ({ name: '', age: '' })) : kids,
            dietary: previous.dietary || ''
        });
        setEditing(true);
    };

    const handleAdultsCountChange = (count) => {
        const newCount = Math.min(seats, Math.max(1, count));
        const currentAdditional = [...formData.additionalAdults];

        if (newCount - 1 > currentAdditional.length) {
            while (currentAdditional.length < newCount - 1) {
                currentAdditional.push('');
            }
        } else {
            currentAdditional.length = newCount - 1;
        }

        setFormData({
            ...formData,
            adultsCount: newCount,
            additionalAdults: currentAdditional
        });
    };

    const handleKidsCountChange = (count) => {
        const newCount = Math.min(kidsInvited, Math.max(0, count));
        const kids = formData.kids.slice(0, newCount);
        while (kids.length < newCount) kids.push({ name: '', age: '' });
        setFormData({ ...formData, kids });
    };

    const handleKidChange = (index, field, value) => {
        const kids = formData.kids.map((kid, i) => (i === index ? { ...kid, [field]: value } : kid));
        setFormData({ ...formData, kids });
    };

    const handleAdditionalAdultChange = (index, value) => {
        const updated = [...formData.additionalAdults];
        updated[index] = value;
        setFormData({ ...formData, additionalAdults: updated });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(false);

        const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLScWInPJ5435Cg5H7uzOitjAsuyI5u5Mn_EbZ3GRUFqaAb-uag/formResponse";

        const isAttending = formData.attending === 'yes';

        // Супроводжуючих додаємо лише тоді, коли гість відповів «Так»
        const allAdultsNames = [
            formData.mainName.trim(),
            ...(isAttending ? formData.additionalAdults.map(name => name.trim()).filter(name => name !== '') : [])
        ].join(', ');

        // Позначка в таблиці: денний/вечірній гість (?type=party) і мова сайту, напр. "[Evening · NL] Anna de Vries"
        // Якщо в посиланні є ?id=g001, додаємо «#g001» — за ним таблиця гостей знаходить відповідь: "[Day · UA · #g001] …"
        // Зміна відповіді з того самого пристрою позначається «update»: "[Day · UA · update · #g001] …"
        // (#id лишається в кінці — таблиця шукає саме «#g001]»)
        const isUpdate = Boolean(previous);
        const guestTag = `[${isPartyOnly ? 'Evening' : 'Day'} · ${lang.toUpperCase()}${isUpdate ? ' · update' : ''}${guestId ? ` · #${guestId}` : ''}]`;

        // Діти (лише для посилань з ?kids=N і лише при відповіді «Так»): "Софійка (5), Марко (3)"
        const kids = isAttending ? formData.kids.filter(kid => kid.name.trim() !== '') : [];
        const kidsText = kids.map(kid => `${kid.name.trim()}${kid.age !== '' ? ` (${kid.age})` : ''}`).join(', ');
        const dietary = formData.dietary.trim();
        // Поки окремого питання «Діти» у формі немає (RSVP_KIDS_ENTRY порожній), дописуємо дітей до побажань
        const notes = kidsText && !RSVP_KIDS_ENTRY ? [dietary, `Children: ${kidsText}`].filter(Boolean).join(' · ') : dietary;

        const formPayload = new URLSearchParams();
        formPayload.append("entry.280550367", `${guestTag} ${allAdultsNames}`);
        formPayload.append("entry.1728895548", isAttending ? 'Yes' : 'No');
        formPayload.append("entry.655186030", isAttending ? formData.adultsCount : 0);
        // Поле "діти" у Google Form: кількість дітей (0, якщо дітей за посиланням не запрошено)
        formPayload.append("entry.1289813742", String(kids.length));
        formPayload.append("entry.15760116", notes || 'None');
        if (RSVP_KIDS_ENTRY && kidsText) formPayload.append(RSVP_KIDS_ENTRY, kidsText);

        try {
            await fetch(GOOGLE_FORM_URL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formPayload
            });
            const reply = { ...formData, kids: isAttending ? kids : [], at: new Date().toISOString() };
            saveReply(guestId, reply);
            setPrevious(reply);
            setWasUpdate(isUpdate);
            setEditing(false);
            setSubmitted(true);
        } catch (error) {
            console.error("Error submitting RSVP:", error);
            setError(true);
        } finally {
            setLoading(false);
        }
    };

    if (isDeadlinePassed()) {
        return (
            <section id="rsvp" className="max-w-2xl mx-auto px-6 py-12">
                <div className="bg-white rounded-2xl border border-[#CBD5CC]/60 p-6 md:p-10 shadow-sm text-center space-y-4">
                    <h2 className="text-2xl md:text-3xl font-serif text-[#2C352B]">{t.closedTitle}</h2>
                    <p className="text-sm text-[#2C352B]/80 leading-relaxed">{t.closedText}</p>
                    <p className="text-sm text-[#2C352B]">
                        <ContactLinks lang={lang} />
                    </p>
                </div>
            </section>
        );
    }

    if (submitted) {
        const saidYes = formData.attending === 'yes';
        return (
            <section id="rsvp" className="max-w-2xl mx-auto px-6 py-12">
                {/* Конфеті лише для «Так» */}
                {saidYes && <Confetti />}
                <div
                    ref={successRef}
                    role="status"
                    className="bg-white rounded-2xl border border-[#CBD5CC] shadow-md text-center px-6 py-10 space-y-4 animate-[scaleUpElegant_0.9s_cubic-bezier(0.25,1,0.5,1)_both]"
                >
                    <h3 className="font-script text-6xl text-[#2C352B] leading-tight">{t.successTitle}</h3>
                    <p className="font-serif italic text-lg md:text-xl text-[#556652] max-w-md mx-auto leading-relaxed">
                        {wasUpdate ? t.successUpdated : saidYes ? t.successYes : t.successNo}
                    </p>
                    {saidYes && (
                        <div className="flex justify-center pt-2">
                            <CalendarButton lang={lang} label={t.calendarBtn} isPartyOnly={isPartyOnly} />
                        </div>
                    )}
                </div>
            </section>
        );
    }

    // Гість уже відповідав з цього пристрою: показуємо його відповідь і кнопку «Змінити відповідь»
    if (previous && !editing) {
        const cameYes = previous.attending === 'yes';
        const prevKids = (previous.kids || []).filter(kid => kid.name && kid.name.trim() !== '');
        const prevAdults = [previous.mainName, ...(cameYes ? previous.additionalAdults || [] : [])]
            .map(name => (name || '').trim()).filter(Boolean);
        return (
            <section id="rsvp" className="max-w-2xl mx-auto px-6 py-12">
                <div className="bg-white rounded-2xl border border-[#CBD5CC]/60 p-6 md:p-10 shadow-sm space-y-5 text-center">
                    <div className="flex justify-center -mt-2">
                        <Butterfly size={34} />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-serif text-[#2C352B]">{t.repliedTitle}</h2>
                    <div className="text-sm text-[#2C352B] bg-[#F4F6F4] border border-[#CBD5CC]/60 rounded-lg px-4 py-3 space-y-1 text-left">
                        <p className="text-xs text-[#2C352B]/75">{t.repliedOn(formatReplyDate(previous.at, lang))}</p>
                        <p className="font-medium">{cameYes ? t.attendingYes : t.attendingNo}</p>
                        {prevAdults.length > 0 && <p>{prevAdults.join(', ')}</p>}
                        {cameYes && seats > 1 && <p>{t.repliedAdults(previous.adultsCount)}</p>}
                        {cameYes && prevKids.length > 0 && (
                            <p>{t.repliedKids}: {prevKids.map(kid => `${kid.name.trim()}${kid.age !== '' && kid.age != null ? ` (${kid.age})` : ''}`).join(', ')}</p>
                        )}
                        {cameYes && previous.dietary && previous.dietary.trim() && (
                            <p>{t.repliedWishes}: {previous.dietary.trim()}</p>
                        )}
                    </div>
                    <p className="text-xs text-[#556652] leading-relaxed">{t.repliedNote}</p>
                    <button
                        type="button"
                        onClick={startEditing}
                        className="w-full py-3 bg-[#556652] text-white rounded-lg text-xs font-medium uppercase tracking-wider hover:bg-[#445242] transition shadow-md"
                    >
                        {t.changeBtn}
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section id="rsvp" className="max-w-2xl mx-auto px-6 py-12">
            <div className="bg-white rounded-2xl border border-[#CBD5CC]/60 p-6 md:p-10 shadow-sm space-y-6">
                <div className="text-center space-y-2">
                    {/* Метелик-провідник №3: прилітає до форми */}
                    <div className="flex justify-center -mt-2">
                        <Butterfly size={34} />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-serif text-[#2C352B]">
                        {t.title}
                    </h2>
                    <p className="text-xs text-[#2C352B]/75">{t.subtitle(formatDeadline(lang))}</p>
                    {editing && (
                        <p className="text-xs text-[#2C352B] bg-[#FBF6EA] border border-[#D4B26F]/60 rounded-lg px-4 py-2">{t.changingNote}</p>
                    )}
                    <div className="text-xs text-[#556652] leading-relaxed bg-[#F4F6F4] border border-[#CBD5CC]/60 rounded-lg px-4 py-3 mt-3 space-y-2">
                        {/* Для запрошених з дітьми (?kids=N) — тепле запрошення замість прохання прийти без дітей */}
                        <p className="italic">{kidsInvited > 0 ? t.kidsNote : t.childFreeNote}</p>
                        <p className="not-italic text-[#2C352B]">
                            {t.childFreeContact} <ContactLinks lang={lang} />
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Main Guest Name */}
                    <div>
                        <label htmlFor="rsvp-name" className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                            {t.nameLabel} *
                        </label>
                        <input
                            id="rsvp-name"
                            type="text"
                            required
                            autoComplete="name"
                            placeholder={t.namePlaceholder}
                            value={formData.mainName}
                            onChange={(e) => setFormData({ ...formData, mainName: e.target.value })}
                            className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#CBD5CC] focus:outline-none focus:ring-1 focus:ring-[#556652]"
                        />
                    </div>

                    {/* Attendance */}
                    <div>
                        <span id="rsvp-attending-label" className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                            {t.attendingLabel} *
                        </span>
                        <div role="group" aria-labelledby="rsvp-attending-label" className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, attending: 'yes' })}
                                aria-pressed={formData.attending === 'yes'}
                                className={`py-2.5 px-4 text-xs font-medium rounded-lg border transition ${formData.attending === 'yes'
                                        ? 'bg-[#556652] text-white border-[#556652]'
                                        : 'bg-white text-gray-600 border-[#CBD5CC] hover:bg-gray-50'
                                    }`}
                            >
                                {t.attendingYes}
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, attending: 'no' })}
                                aria-pressed={formData.attending === 'no'}
                                className={`py-2.5 px-4 text-xs font-medium rounded-lg border transition ${formData.attending === 'no'
                                        ? 'bg-[#2C352B] text-white border-[#2C352B]'
                                        : 'bg-white text-gray-600 border-[#CBD5CC] hover:bg-gray-50'
                                    }`}
                            >
                                {t.attendingNo}
                            </button>
                        </div>
                    </div>

                    {/* Additional fields if attending */}
                    {formData.attending === 'yes' && (
                        <>
                            {/* Кількість дорослих — лише коли за посиланням запрошено більше однієї людини (?seats=2…) */}
                            {seats > 1 && (
                            <div>
                                <span id="rsvp-adults-label" className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                                    {t.adultsLabel} *
                                </span>
                                <div role="group" aria-labelledby="rsvp-adults-label" className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => handleAdultsCountChange(formData.adultsCount - 1)}
                                        aria-label={t.adultsMinus}
                                        disabled={formData.adultsCount <= 1}
                                        className="w-10 h-10 rounded-lg border border-[#CBD5CC] bg-white text-[#2C352B] flex items-center justify-center text-lg font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                    >
                                        –
                                    </button>
                                    <span aria-live="polite" className="w-8 text-center text-base font-semibold text-[#2C352B]">
                                        {formData.adultsCount}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleAdultsCountChange(formData.adultsCount + 1)}
                                        aria-label={t.adultsPlus}
                                        disabled={formData.adultsCount >= seats}
                                        className="w-10 h-10 rounded-lg border border-[#CBD5CC] bg-white text-[#2C352B] flex items-center justify-center text-lg font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                            )}

                            {/* Additional Adults Names */}
                            {formData.additionalAdults.map((guestName, index) => (
                                <div key={index} className="pl-4 border-l-2 border-[#556652]/40 space-y-2">
                                    <label htmlFor={`rsvp-guest-${index}`} className="block text-xs font-medium uppercase tracking-wider text-[#2C352B]">
                                        {t.guestNameLabel} #{index + 2} *
                                    </label>
                                    <input
                                        id={`rsvp-guest-${index}`}
                                        type="text"
                                        required
                                        placeholder={t.guestNamePlaceholder}
                                        value={guestName}
                                        onChange={(e) => handleAdditionalAdultChange(index, e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#CBD5CC] focus:outline-none focus:ring-1 focus:ring-[#556652]"
                                    />
                                </div>
                            ))}

                            {/* Діти — лише коли за посиланням запрошено дітей (?kids=N) */}
                            {kidsInvited > 0 && (
                                <div className="space-y-3">
                                    <span id="rsvp-kids-label" className="block text-xs font-medium uppercase tracking-wider text-[#2C352B]">
                                        {t.kidsLabel}
                                    </span>
                                    <div role="group" aria-labelledby="rsvp-kids-label" className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() => handleKidsCountChange(formData.kids.length - 1)}
                                            aria-label={t.kidsMinus}
                                            disabled={formData.kids.length <= 0}
                                            className="w-10 h-10 rounded-lg border border-[#CBD5CC] bg-white text-[#2C352B] flex items-center justify-center text-lg font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                        >
                                            –
                                        </button>
                                        <span aria-live="polite" className="w-8 text-center text-base font-semibold text-[#2C352B]">
                                            {formData.kids.length}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleKidsCountChange(formData.kids.length + 1)}
                                            aria-label={t.kidsPlus}
                                            disabled={formData.kids.length >= kidsInvited}
                                            className="w-10 h-10 rounded-lg border border-[#CBD5CC] bg-white text-[#2C352B] flex items-center justify-center text-lg font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                                        >
                                            +
                                        </button>
                                    </div>
                                    {formData.kids.map((kid, index) => (
                                        <div key={index} className="pl-4 border-l-2 border-[#D4B26F]/70 grid grid-cols-[1fr_6.5rem] gap-3">
                                            <div>
                                                <label htmlFor={`rsvp-kid-${index}`} className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                                                    {t.kidNameLabel} #{index + 1} *
                                                </label>
                                                <input
                                                    id={`rsvp-kid-${index}`}
                                                    type="text"
                                                    required
                                                    maxLength={60}
                                                    placeholder={t.kidNamePlaceholder}
                                                    value={kid.name}
                                                    onChange={(e) => handleKidChange(index, 'name', e.target.value)}
                                                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#CBD5CC] focus:outline-none focus:ring-1 focus:ring-[#556652]"
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor={`rsvp-kid-age-${index}`} className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                                                    {t.kidAgeLabel} *
                                                </label>
                                                <input
                                                    id={`rsvp-kid-age-${index}`}
                                                    type="number"
                                                    inputMode="numeric"
                                                    required
                                                    min={0}
                                                    max={17}
                                                    value={kid.age}
                                                    onChange={(e) => handleKidChange(index, 'age', e.target.value)}
                                                    className="w-full px-4 py-2.5 text-sm rounded-lg border border-[#CBD5CC] focus:outline-none focus:ring-1 focus:ring-[#556652]"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Dietary / Wishes */}
                            <div>
                                <label htmlFor="rsvp-diet" className="block text-xs font-medium uppercase tracking-wider text-[#2C352B] mb-2">
                                    {isPartyOnly ? t.dietLabelParty : t.dietLabelFull}
                                </label>
                                <textarea
                                    id="rsvp-diet"
                                    rows={2}
                                    placeholder={t.dietPlaceholder}
                                    value={formData.dietary}
                                    onChange={(e) => setFormData({ ...formData, dietary: e.target.value })}
                                    className="w-full px-4 py-2 text-xs rounded-lg border border-[#CBD5CC] focus:outline-none focus:ring-1 focus:ring-[#556652]"
                                ></textarea>
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 bg-[#556652] text-white rounded-lg text-xs font-medium uppercase tracking-wider hover:bg-[#445242] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <Send size={14} />
                        {loading ? t.sendingBtn : t.submitBtn}
                    </button>

                    {/* Помилка надсилання — мовою гостя, одразу під кнопкою */}
                    {error && (
                        <p role="alert" className="text-sm text-[#8A3B2E] bg-[#FBF1EE] border border-[#E8C5BC] rounded-lg px-4 py-3 leading-relaxed">
                            {t.errorMsg} <ContactLinks lang={lang} />
                        </p>
                    )}
                </form>
            </div>
        </section>
    );
}