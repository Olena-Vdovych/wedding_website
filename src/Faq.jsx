import React from 'react';
import { ChevronDown } from 'lucide-react';
import ContactLinks from './ContactLinks';
import { formatDeadline, formatPhotoShareFrom, isPhotoShareOpen } from './Dates';
import { PHOTO_UPLOAD_URL } from './config';
import { getKids } from './Guest';

const translations = {
    ua: {
        title: 'Часті питання',
        items: [
            {
                id: 'dress',
                q: 'Що вдягнути?',
                a: 'Стиль — Beach Boho Chic. Церемонія буде на піску, тому підбори краще залишити вдома: обирайте легкі тканини й зручне взуття. Білий, айворі та світло-кремові відтінки залишаємо нареченій. Увечері біля моря прохолодніше, тож візьміть светр чи шаль.',
                aParty: 'Стиль — Beach Boho Chic: легкі тканини й зручне взуття, у якому приємно танцювати весь вечір. Білий, айворі та світло-кремові відтінки залишаємо нареченій. Увечері біля моря прохолодніше, тож візьміть светр чи шаль.',
            },
            {
                id: 'schedule',
                q: 'О котрій починається і коли закінчується свято?',
                a: 'Збір гостей о 13:30 на терасі, церемонія на пляжі о 14:00. Далі привітання, фото й аперитив, а о 17:30 святкове барбекю в ресторані на пляжі. О 19:30 до нас приєднаються вечірні гості, потім торт, перший танець і вечірка. Наприкінці вечора ми всі разом вийдемо на один танець, а о 00:00 свято завершується. Розклад орієнтовний: час і деякі пункти ще можуть змінитися.',
                aParty:
                    'Вечірні гості збираються о 19:30, о 20:00 розрізання торта, о 20:30 перший танець і вечірка. Наприкінці вечора ми всі разом виходимо на один танець, завершення о 00:00. Розклад орієнтовний: час і деякі пункти ще можуть змінитися.',
            },
            {
                id: 'dance',
                q: "Що таке спільний танець двох родин?",
                a: "Це українська весільна традиція: наприкінці вечора, приблизно о 23:45, обидві родини разом виходять на танцмайданчик, бо відтепер ми одна сімʼя. Вчити нічого не треба, і вміти танцювати не обовʼязково.\n1. Hey Jude (The Beatles): стаємо у велике коло, беремося за руки або обіймаємося за плечі, погойдуємося й разом співаємо «на-на-на».\n2. «Родина» (пісня братів Яремчуків): залишаємося в колі, беремося за руки й спокійно йдемо по колу під музику.\nХочете просто подивитися? Так теж можна.",
            },
            { id: 'travel', q: 'Як дістатися та де заночувати?', a: 'Усе потрібне — у розділі «Як дістатися та де зупинитися» вище.' },
            {
                id: 'kids',
                q: 'Чи можна прийти з дітьми?',
                a: 'Ми вирішили зробити це весілля святом лише для дорослих, дякуємо за розуміння. Якщо у вас особлива ситуація, будь ласка, напишіть або зателефонуйте нам:',
                aKids: 'Так! За вашим запрошенням діти теж запрошені. Будь ласка, вкажіть їхні імена та вік у формі RSVP нижче, щоб ми все для них підготували.',
                contact: true,
            },
            { id: 'food', q: 'Я вегетаріанець або маю алергію. Що робити?', a: 'Напишіть про це в полі з побажаннями у формі RSVP, і ми це врахуємо.' },
            { id: 'gifts', q: 'Що подарувати?', a: 'Ваша присутність — найкращий подарунок. Якщо захочете нас привітати, ми будемо вдячні за внесок у конверті.' },
            { id: 'photos', q: 'Куди завантажити фото з весілля?', a: 'Скануйте QR-код у розділі «Поділіться фото» або натисніть кнопку «Завантажити фото». Ми дуже хочемо побачити свято вашими очима.', aSoon: 'QR-код до нашого спільного альбому з\'явиться тут, на сайті, {photosFrom}, а в день весілля стоятиме на кожному столі. Ми дуже хочемо побачити свято вашими очима.' },
            { id: 'weather', q: 'Яка буде погода і що взяти з собою?', a: 'Це узбережжя Північного моря, тому погода й вітер можуть змінитися за годину. Візьміть легку куртку чи светр, сонцезахисні окуляри й крем. Якщо буде дощ, церемонія пройде всередині, у ресторані павільйону, тож свято відбудеться за будь-якої погоди.', aParty: 'Це узбережжя Північного моря, тому погода й вітер можуть змінитися за годину. Візьміть легку куртку чи светр, сонцезахисні окуляри й крем.' },
            {
                id: 'change',
                q: 'Мої плани змінились. Що робити?',
                a: 'Відповідь можна змінити самостійно: відкрийте своє персональне посилання ще раз і натисніть «Змінити відповідь» у формі RSVP. Ми побачимо найновішу. Будь ласка, зробіть це до {deadline}. Якщо є питання або плани змінилися вже після цієї дати, напишіть або зателефонуйте:',
                contact: true,
            },
        ],
    },
    nl: {
        title: 'Veelgestelde vragen',
        items: [
            {
                id: 'dress',
                q: 'Wat trek ik aan?',
                a: 'Stijl: Beach Boho Chic. De ceremonie vindt plaats op het zand, dus laat de hakken thuis en kies voor luchtige stoffen en comfortabele schoenen. Wit, ivoor en lichte crèmetinten laten we graag aan de bruid. ’s Avonds is het aan zee frisser, neem dus een vest of sjaal mee.',
                aParty: 'Stijl: Beach Boho Chic. Kies luchtige stoffen en comfortabele schoenen waarop je de hele avond kunt dansen. Wit, ivoor en lichte crèmetinten laten we graag aan de bruid. ’s Avonds is het aan zee frisser, neem dus een vest of sjaal mee.',
            },
            {
                id: 'schedule',
                q: 'Hoe laat begint en eindigt het feest?',
                a: 'Ontvangst om 13:30 op het terras, ceremonie op het strand om 14:00. Daarna felicitaties, foto’s en borrel, en om 17:30 een feestelijke BBQ in het strandrestaurant. Om 19:30 sluiten de avondgasten aan, daarna volgen de taart, de openingsdans en het feest. Aan het eind van de avond dansen we met z’n allen één dans en om 00:00 eindigt het feest. Het programma is indicatief: tijden en sommige onderdelen kunnen nog wijzigen.',
                aParty:
                    'Avondgasten worden om 19:30 verwacht, om 20:00 wordt de bruidstaart aangesneden en om 20:30 volgen de openingsdans en het feest. Aan het eind van de avond dansen we met z’n allen één dans, einde om 00:00. Het programma is indicatief: tijden en sommige onderdelen kunnen nog wijzigen.',
            },
            {
                id: 'dance',
                q: "Wat is de gezamenlijke dans van de twee families?",
                a: "Het is een Oekraïense bruiloftstraditie: aan het eind van de avond, rond 23:45, komen beide families samen op de dansvloer, omdat we vanaf nu één familie zijn. Je hoeft niets te oefenen en je hoeft niet te kunnen dansen.\n1. Hey Jude (The Beatles): we maken een grote kring, hand in hand of met de armen om elkaars schouders, wiegen rustig mee en zingen samen “na-na-na”.\n2. Rodyna (“Familie”, een Oekraïens lied van de broers Yaremchuk): we blijven in de kring en lopen hand in hand rustig rond op de muziek. Volg gewoon de Oekraïense gasten.\nLiever kijken? Dat mag natuurlijk ook.",
            },
            { id: 'travel', q: 'Hoe kom ik er en waar kan ik slapen?', a: 'Alles staat in het onderdeel “Route & overnachten” hierboven.' },
            {
                id: 'kids',
                q: 'Mogen er kinderen mee?',
                a: 'We hebben ervoor gekozen om van deze bruiloft een feest voor volwassenen te maken, bedankt voor je begrip. Heb je een bijzondere situatie? Stuur of bel ons gerust:',
                aKids: 'Ja! Je kinderen zijn ook uitgenodigd. Vul hun namen en leeftijden in het RSVP-formulier hieronder in, dan zorgen wij dat alles voor ze klaarstaat.',
                contact: true,
            },
            { id: 'food', q: 'Ik ben vegetariër of heb een allergie. Wat nu?', a: 'Vul het in bij het veld voor wensen in het RSVP-formulier, dan houden we er rekening mee.' },
            { id: 'gifts', q: 'Wat kan ik cadeau doen?', a: 'Jullie aanwezigheid is het mooiste cadeau. Willen jullie ons toch iets geven, dan stellen we een bijdrage in een enveloppe erg op prijs.' },
            { id: 'photos', q: 'Waar kan ik foto’s van de bruiloft uploaden?', a: 'Scan de QR-code bij “Deel je foto’s” of klik op de knop “Foto’s uploaden”. We zien het feest graag door jullie ogen.', aSoon: 'De QR-code voor ons gedeelde album verschijnt hier op de website op {photosFrom} en staat op de bruiloft op elke tafel. We zien het feest graag door jullie ogen.' },
            { id: 'weather', q: 'Hoe wordt het weer en wat neem ik mee?', a: 'Dit is de Noordzeekust, dus weer en wind kunnen binnen een uur omslaan. Neem een lichte jas of vest, een zonnebril en zonnebrand mee. Regent het, dan vindt de ceremonie binnen in het restaurant van het paviljoen plaats, dus het feest gaat bij elk weer door.', aParty: 'Dit is de Noordzeekust, dus weer en wind kunnen binnen een uur omslaan. Neem een lichte jas of vest, een zonnebril en zonnebrand mee.' },
            {
                id: 'change',
                q: 'Mijn plannen zijn veranderd. Wat nu?',
                a: 'Je kunt je reactie zelf aanpassen: open je persoonlijke link opnieuw en klik in het RSVP-formulier op “Reactie aanpassen”. Wij zien dan de nieuwste. Doe dit graag uiterlijk {deadline}. Vragen of iets veranderd na die datum? Stuur of bel ons dan:',
                contact: true,
            },
        ],
    },
    de: {
        title: 'Häufige Fragen',
        items: [
            {
                id: 'dress',
                q: 'Was ziehe ich an?',
                a: 'Stil: Beach Boho Chic. Die Zeremonie findet im Sand statt, lasst also die hohen Schuhe zu Hause und wählt luftige Stoffe und bequeme Schuhe. Weiß, Ivory und helle Cremetöne überlassen wir der Braut. Abends ist es am Meer kühler, nehmt deshalb eine Strickjacke oder einen Schal mit.',
                aParty: 'Stil: Beach Boho Chic. Wählt luftige Stoffe und bequeme Schuhe, in denen ihr den ganzen Abend tanzen könnt. Weiß, Ivory und helle Cremetöne überlassen wir der Braut. Abends ist es am Meer kühler, nehmt deshalb eine Strickjacke oder einen Schal mit.',
            },
            {
                id: 'schedule',
                q: 'Wann beginnt und endet die Feier?',
                a: 'Empfang um 13:30 auf der Terrasse, Zeremonie am Strand um 14:00. Danach Glückwünsche, Fotos und ein Umtrunk, um 17:30 folgt ein festliches BBQ im Strandrestaurant. Um 19:30 stoßen die Abendgäste dazu, danach folgen Torte, Eröffnungstanz und Party. Am Ende des Abends tanzen wir alle zusammen einen Tanz, um 00:00 endet die Feier. Der Ablauf ist vorläufig: Zeiten und einzelne Programmpunkte können sich noch ändern.',
                aParty:
                    'Die Abendgäste werden um 19:30 erwartet, um 20:00 wird die Hochzeitstorte angeschnitten, um 20:30 folgen Eröffnungstanz und Party. Am Ende des Abends tanzen wir alle zusammen einen Tanz, Ende um 00:00. Der Ablauf ist vorläufig: Zeiten und einzelne Programmpunkte können sich noch ändern.',
            },
            {
                id: 'dance',
                q: "Was ist der gemeinsame Tanz der beiden Familien?",
                a: "Das ist eine ukrainische Hochzeitstradition: Am Ende des Abends, gegen 23:45, kommen beide Familien zusammen auf die Tanzfläche, weil wir von nun an eine Familie sind. Ihr müsst nichts üben und auch nicht tanzen können.\n1. Hey Jude (The Beatles): Wir bilden einen großen Kreis, Hand in Hand oder Arm in Arm, wiegen uns zur Musik und singen zusammen „na-na-na“.\n2. Rodyna („Familie“, ein ukrainisches Lied der Brüder Yaremchuk): Wir bleiben im Kreis und gehen Hand in Hand ruhig zur Musik herum. Folgt einfach den ukrainischen Gästen.\nIhr möchtet lieber zuschauen? Auch das ist völlig in Ordnung.",
            },
            { id: 'travel', q: 'Wie komme ich hin und wo kann ich übernachten?', a: 'Alles Wichtige steht oben unter „Anreise & Übernachtung“.' },
            {
                id: 'kids',
                q: 'Dürfen Kinder mitkommen?',
                a: 'Wir haben uns entschieden, unsere Hochzeit nur für Erwachsene zu feiern, danke für euer Verständnis. Habt ihr eine besondere Situation? Schreibt oder ruft uns einfach an:',
                aKids: 'Ja! Eure Kinder sind ebenfalls eingeladen. Tragt bitte ihre Namen und ihr Alter unten im RSVP-Formular ein, damit wir alles für sie vorbereiten können.',
                contact: true,
            },
            { id: 'food', q: 'Ich bin Vegetarier oder habe eine Allergie. Was tun?', a: 'Tragt es im Wunschfeld des RSVP-Formulars ein, wir berücksichtigen es gern.' },
            { id: 'gifts', q: 'Was kann ich schenken?', a: 'Eure Anwesenheit ist das schönste Geschenk. Wenn ihr uns trotzdem etwas schenken möchtet, freuen wir uns über einen Beitrag im Umschlag.' },
            { id: 'photos', q: 'Wo kann ich Fotos von der Hochzeit hochladen?', a: 'Scannt den QR-Code im Bereich „Teilt eure Fotos“ oder klickt auf „Fotos hochladen“. Wir sehen das Fest gern durch eure Augen.', aSoon: 'Der QR-Code für unser gemeinsames Album erscheint am {photosFrom} hier auf der Website und steht bei der Hochzeit auf jedem Tisch. Wir sehen das Fest gern durch eure Augen.' },
            { id: 'weather', q: 'Wie wird das Wetter und was nehme ich mit?', a: 'Das ist die Nordseeküste, Wetter und Wind können sich innerhalb einer Stunde ändern. Nehmt eine leichte Jacke oder Strickjacke, Sonnenbrille und Sonnencreme mit. Bei Regen findet die Zeremonie drinnen im Restaurant des Pavillons statt, gefeiert wird also bei jedem Wetter.', aParty: 'Das ist die Nordseeküste, Wetter und Wind können sich innerhalb einer Stunde ändern. Nehmt eine leichte Jacke oder Strickjacke, Sonnenbrille und Sonnencreme mit.' },
            {
                id: 'change',
                q: 'Meine Pläne haben sich geändert. Was nun?',
                a: 'Ihr könnt eure Antwort selbst ändern: Öffnet euren persönlichen Link noch einmal und klickt im RSVP-Formular auf „Antwort ändern“. Wir sehen dann die neueste. Bitte bis zum {deadline}. Bei Fragen oder Änderungen nach diesem Datum schreibt oder ruft uns an:',
                contact: true,
            },
        ],
    },
    en: {
        title: 'Questions & answers',
        items: [
            {
                id: 'dress',
                q: 'What should I wear?',
                a: "The style is Beach Boho Chic. The ceremony is on the sand, so it's best to leave your high heels at home: choose light fabrics and comfortable shoes. White, ivory and light cream shades are for the bride. Evenings by the sea get cooler, so bring a jumper or a shawl.",
                aParty: "The style is Beach Boho Chic: light fabrics and comfortable shoes you can dance in all evening. White, ivory and light cream shades are for the bride. Evenings by the sea get cooler, so bring a jumper or a shawl.",
            },
            {
                id: 'schedule',
                q: 'When does the celebration start and end?',
                a: "Guests arrive at 13:30 on the terrace, and the ceremony on the beach starts at 14:00. Then congratulations, photos and drinks, and at 17:30 a festive BBQ in the beach restaurant. At 19:30 our evening guests join us, followed by the cake, the first dance and the party. At the end of the evening we all dance one dance together, and at 00:00 the celebration ends. The schedule is provisional: times and some items may still change.",
                aParty:
                    "Evening guests arrive at 19:30. At 20:00 we cut the wedding cake, and at 20:30 the first dance opens the party. At the end of the evening we all dance one dance together, and the celebration ends at 00:00. The schedule is provisional: times and some items may still change.",
            },
            {
                id: 'dance',
                q: "What is the dance for both families?",
                a: "It's a Ukrainian wedding tradition: at the end of the evening, around 23:45, both families come together on the dance floor, because from now on we are one family. There is nothing to practise, and you don't need to know how to dance.\n1. Hey Jude (The Beatles): we form a big circle, holding hands or with our arms around each other's shoulders, sway along and sing “na-na-na” together.\n2. Rodyna (“Family”, a Ukrainian song by the Yaremchuk brothers): we stay in the circle and walk round slowly to the music, hand in hand. Just follow the Ukrainian guests.\nWould you rather watch? That's fine too.",
            },
            { id: 'travel', q: 'How do I get there and where can I stay?', a: 'Everything you need is in the “Getting there & where to stay” section above.' },
            {
                id: 'kids',
                q: 'Can I bring my children?',
                a: "We've decided to make our wedding an adults-only celebration, thank you for understanding. If your situation is a special one, just send us a message or give us a call:",
                aKids: 'Yes! Your children are invited too. Please add their names and ages in the RSVP form below, so we can have everything ready for them.',
                contact: true,
            },
            { id: 'food', q: "I'm vegetarian or have an allergy. What should I do?", a: "Just mention it in the wishes field of the RSVP form and we'll take care of it." },
            { id: 'gifts', q: 'What can I give as a gift?', a: 'Having you with us is the best gift. If you would still like to give us something, a contribution in an envelope would mean a lot to us.' },
            { id: 'photos', q: 'Where can I upload photos from the wedding?', a: 'Scan the QR code in the “Share your photos” section or tap “Upload photos”. We would love to see the day through your eyes.', aSoon: 'The QR code for our shared album will appear here on the website on {photosFrom}, and on the day you will find it on every table. We would love to see the day through your eyes.' },
            { id: 'weather', q: 'What will the weather be like and what should I bring?', a: "This is the North Sea coast, so the weather and wind can change within an hour. Bring a light jacket or a jumper, sunglasses and sunscreen. If it rains, the ceremony will move inside to the pavilion's restaurant, so the celebration goes ahead whatever the weather.", aParty: "This is the North Sea coast, so the weather and wind can change within an hour. Bring a light jacket or a jumper, sunglasses and sunscreen." },
            {
                id: 'change',
                q: 'My plans have changed. What now?',
                a: 'You can change your reply yourself: open your personal link again and tap “Change my reply” in the RSVP form. We’ll see the newest one. Please do this by {deadline}. Questions, or something changed after that date? Just send us a message or give us a call:',
                contact: true,
            },
        ],
    },
};

export default function Faq({ lang = 'ua', isPartyOnly = false }) {
    const t = translations[lang] || translations.ua;
    const deadline = formatDeadline(lang);

    // Питання про фото показуємо лише коли налаштовано альбом (PHOTO_UPLOAD_URL у config.js).
    // До PHOTO_SHARE_FROM відповідь каже, коли з'явиться QR-код (aSoon).
    const photosOpen = isPhotoShareOpen();
    // Посилання з дітьми (?kids=N): замість «лише для дорослих» — «діти теж запрошені», без контактів
    const kidsInvited = getKids() > 0;
    const items = t.items.filter((item) => item.id !== 'photos' || PHOTO_UPLOAD_URL);

    return (
        <section id="faq" className="max-w-2xl mx-auto px-6 py-16" aria-labelledby="faq-title">
            <h2 id="faq-title" className="text-3xl font-serif text-[#2C352B] text-center mb-8">
                {t.title}
            </h2>

            <div className="space-y-3">
                {items.map((item) => {
                    const forKids = kidsInvited && item.aKids;
                    const base = forKids
                        ? item.aKids
                        : item.aSoon && !photosOpen
                          ? item.aSoon
                          : isPartyOnly && item.aParty
                            ? item.aParty
                            : item.a;
                    const answer = base.replace('{deadline}', deadline).replace('{photosFrom}', formatPhotoShareFrom(lang));
                    // «\n» у відповіді починає новий абзац
                    const [firstLine, ...moreLines] = answer.split('\n');
                    return (
                        <details
                            key={item.id}
                            className="group bg-white/80 rounded-2xl border border-[#E2E8E1] shadow-xs open:shadow-md transition-shadow"
                        >
                            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 text-sm font-medium text-[#2C352B] [&::-webkit-details-marker]:hidden">
                                {item.q}
                                <ChevronDown
                                    size={18}
                                    className="text-[#556652] shrink-0 transition-transform group-open:rotate-180"
                                    aria-hidden="true"
                                />
                            </summary>
                            <div className="px-5 pb-4 text-sm text-gray-600 font-light leading-relaxed">
                                {firstLine}
                                {moreLines.map((line) => (
                                    <p key={line} className="mt-2.5">
                                        {line}
                                    </p>
                                ))}
                                {item.contact && !forKids && (
                                    <>
                                        {' '}
                                        <ContactLinks lang={lang} className="text-[#2C352B]" />
                                    </>
                                )}
                            </div>
                        </details>
                    );
                })}
            </div>
        </section>
    );
}