import React, { useRef } from "react";
import {
  Heart,
  Calendar,
  MapPin,
  Shirt,
  Clock,
  GlassWater,
  Camera,
  Utensils,
  Users,
  Cake,
  Gift,
  Music,
  Sparkles,
  Sun,
  Waves,
  Car,
  Mail,
  ChevronDown
} from "lucide-react";
import couplePhoto from "./assets/couple.webp";
import ScrollReveal from "./ScrollReveal";
import Rsvp from "./Rsvp";
import Travel from "./Travel";
import Faq from "./Faq";
import PhotoShare from "./PhotoShare";
import CalendarButton from "./CalendarButton";
import SiteNav from "./SiteNav";
import CountdownTimer from "./CountdownTimer";
import RouteMap from "./RouteMap";
import PhotoStory from "./PhotoStory";
import PalettePebbles from "./PalettePebbles";
import Butterfly from "./Butterfly";
import { useScrollFrame, moveByDepth } from "./useParallax";
import { isDeadlinePassed } from "./Dates";
import { EVENT } from "./config";
import { tr, HTML_LANG } from "./i18n";

const translations = {
  ua: {
    names: "Денніс & Олена",
    scrollDown: "Прокрутіть вниз",
    rsvpBtn: "Підтвердити присутність",
    date: "10 липня 2027",
    location: "Katwijk aan Zee, Нідерланди",
    storyTitle: "Як усе починалося",
    storyText:
      "Часом доля обирає найнесподіваніші маршрути, щоб зʼєднати серця українки та нідерландця. Ми знайшли один в одному свій дім. І для нас немає більшої радості, ніж зібрати найрідніших людей на солоному узбережжі Північного моря, щоб разом розпочати нову главу нашого життя.",
    programTitle: "Програма дня",
    locationTitle: "Де все відбуватиметься",
    venueName: "Пляжний павільйон «Surf en Beach»",
    venueAddress: "Boulevard Zeezijde 9, Katwijk aan Zee, Нідерланди",
    parkingTitle: "Паркування",
    parkingText:
      "Рекомендований підземний паркінг прямо біля пляжу: Parkeergarage Boulevard Zeezijde. Звідти до павільйону всього кілька хвилин пішки.",
    googleMapsBtn: "Відкрити в Google Maps",
    calendarBtn: "Додати в календар",
    dressCodeTitle: "Дрес-код і палітра",
    dressCodeTextParty:
      "Стиль: Beach Boho Chic. Свято на пляжному павільйоні біля моря: обирайте легкі тканини та зручне взуття, у якому приємно танцювати. Увечері біля моря прохолодно, тож прихопіть светр чи шаль.",
    parkingMapBtn: "Паркінг на карті",
    dressCodeText:
      "Стиль: Beach Boho Chic. Оскільки церемонія буде прямо на піску, залиште підбори вдома! Обирайте легкі тканини та зручне взуття.",
  },
  nl: {
    names: "Dennis & Olena",
    scrollDown: "Scroll naar beneden",
    rsvpBtn: "Laat weten of je komt",
    date: "10 juli 2027",
    location: "Katwijk aan Zee, Nederland",
    storyTitle: "Hoe het allemaal begon",
    storyText:
      "Soms kiest het lot de meest onverwachte wegen om de harten van een Oekraïense en een Nederlander te verbinden. We hebben ons thuis in elkaar gevonden. Er is voor ons geen groter geluk dan onze dierbaarsten te verzamelen aan de kust van de Noordzee om samen aan dit nieuwe hoofdstuk van ons leven te beginnen.",
    programTitle: "Dagprogramma",
    locationTitle: "Locatie & Parkeren",
    venueName: "Strandpaviljoen «Surf en Beach»",
    venueAddress: "Boulevard Zeezijde 9, Katwijk aan Zee, Nederland",
    parkingTitle: "Parkeergelegenheid",
    parkingText:
      "We raden aan om te parkeren in 'Parkeergarage Boulevard Zeezijde', die direct aan het strand ligt. Vanaf daar is het slechts een paar minuten lopen naar het paviljoen.",
    googleMapsBtn: "Open in Google Maps",
    calendarBtn: "Zet in je agenda",
    dressCodeTitle: "Dresscode & Palet",
    dressCodeTextParty:
      "Stijl: Beach Boho Chic. Het feest is in een strandpaviljoen aan zee: kies voor luchtige stoffen en comfortabele schoenen waarop je kunt dansen. ’s Avonds is het aan zee fris, neem dus een vest of sjaal mee.",
    parkingMapBtn: "Parkeergarage op de kaart",
    dressCodeText:
      "Stijl: Beach Boho Chic. Omdat de ceremonie direct op het strand plaatsvindt, laat de hakken thuis! Kies voor luchtige stoffen en comfortabele schoenen.",
  },
  de: {
    names: "Dennis & Olena",
    scrollDown: "Nach unten scrollen",
    rsvpBtn: "Zu- oder absagen",
    date: "10. Juli 2027",
    location: "Katwijk aan Zee, Niederlande",
    storyTitle: "Wie alles begann",
    storyText:
      "Manchmal wählt das Schicksal die unerwartetsten Wege, um die Herzen einer Ukrainerin und eines Niederländers zu verbinden. Wir haben ineinander unser Zuhause gefunden. Es gibt für uns kein größeres Glück, als unsere Liebsten an der Nordseeküste zu versammeln, um gemeinsam dieses neue Kapitel unseres Lebens zu beginnen.",
    programTitle: "Tagesprogramm",
    locationTitle: "Ort & Parken",
    venueName: "Strandpavillon «Surf en Beach»",
    venueAddress: "Boulevard Zeezijde 9, Katwijk aan Zee, Niederlande",
    parkingTitle: "Parkmöglichkeiten",
    parkingText:
      "Wir empfehlen das Parken im Parkhaus 'Parkeergarage Boulevard Zeezijde' direkt am Strand. Von dort sind es nur wenige Gehminuten zum Pavillon.",
    googleMapsBtn: "In Google Maps öffnen",
    calendarBtn: "In Kalender eintragen",
    dressCodeTitle: "Dresscode & Palette",
    dressCodeTextParty:
      "Stil: Beach Boho Chic. Gefeiert wird in einem Strandpavillon am Meer: Wählt luftige Stoffe und bequeme Schuhe, in denen ihr tanzen könnt. Abends wird es am Meer frisch, nehmt also eine Strickjacke oder einen Schal mit.",
    parkingMapBtn: "Parkhaus auf der Karte",
    dressCodeText:
      "Stil: Beach Boho Chic. Da die Zeremonie direkt am Strand stattfindet, lasst die Stöckelschuhe bitte zu Hause! Wählt luftige Stoffe und bequeme Schuhe.",
  },
  en: {
    names: "Dennis & Olena",
    scrollDown: "Scroll down",
    rsvpBtn: "Let us know if you’re coming",
    date: "10 July 2027",
    location: "Katwijk aan Zee, the Netherlands",
    storyTitle: "How it all began",
    storyText:
      "Sometimes fate chooses the most unexpected paths to bring together the hearts of a Ukrainian woman and a Dutchman. We found our home in each other. And there is no greater joy for us than gathering our dearest people on the salty North Sea coast to begin a new chapter of our lives together.",
    programTitle: "The Day's Programme",
    locationTitle: "Venue & Parking",
    venueName: "Beach pavilion «Surf en Beach»",
    venueAddress: "Boulevard Zeezijde 9, Katwijk aan Zee, the Netherlands",
    parkingTitle: "Parking",
    parkingText:
      "We recommend the underground car park right by the beach: Parkeergarage Boulevard Zeezijde. From there it's just a few minutes' walk to the pavilion.",
    googleMapsBtn: "Open in Google Maps",
    calendarBtn: "Add to calendar",
    dressCodeTitle: "Dress code & Palette",
    dressCodeTextParty:
      "Style: Beach Boho Chic. The party is at a beach pavilion by the sea, so choose light fabrics and comfortable shoes you can dance in. Evenings by the sea get chilly, so bring a jumper or a shawl.",
    parkingMapBtn: "Car park on the map",
    dressCodeText:
      "Style: Beach Boho Chic. The ceremony takes place right on the sand, so please leave your high heels at home! Choose light fabrics and comfortable shoes.",
  }
};

// Палітра дрес-коду: назва кожною мовою + клас кольору фону
const colors = [
  { name: { ua: "Шавлієвий", nl: "Saliegroen", de: "Salbeigrün", en: "Sage Green" }, hex: "#8A9A86" },
  { name: { ua: "Пісочний", nl: "Zandbeige", de: "Sandbeige", en: "Sand Beige" }, hex: "#D8C2A8" },
  { name: { ua: "Оливковий", nl: "Zacht olijf", de: "Sanftes Oliv", en: "Soft Olive" }, hex: "#71826D" },
  { name: { ua: "Льняний", nl: "Warm linnen", de: "Warmes Leinen", en: "Warm Linen" }, hex: "#E2D8C9" },
  { name: { ua: "Димчастий беж", nl: "Stoffig beige", de: "Staubbeige", en: "Dusty Beige" }, hex: "#C2B29F" }
];

export default function WeddingSite({ lang = "ua" }) {
  const t = translations[lang] || translations.ua;
  const searchParams = new URLSearchParams(window.location.search);
  const isPartyOnly = searchParams.get('type') === 'party';

  // Глибина першого екрана: імена, фото й море рухаються з різною швидкістю під час прокрутки
  const heroRef = useRef(null);
  useScrollFrame(heroRef, moveByDepth);

  const scrollToId = (id) => {
    const next = document.getElementById(id);
    if (!next) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    next.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#F7F8F6] text-[#2C352B] font-sans antialiased selection:bg-[#8A9A86] selection:text-white relative clip-x">

      {/* ПЛАВАЮЧА НАВІГАЦІЯ: меню розділів і кнопка «Нагору» */}
      <SiteNav lang={lang} />

      {/* Мʼякі бохо-плями з плавним мерехтінням вздовж усього сайту */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
        <div className="absolute top-[-5%] left-[-5%] w-96 h-96 bg-[#D8C2A8]/30 rounded-full blur-3xl" />
        <div className="absolute top-[35%] right-[-10%] w-[30rem] h-[30rem] bg-[#8A9A86]/20 rounded-full blur-3xl" />
        <div className="absolute top-[70%] left-[-10%] w-[28rem] h-[28rem] bg-[#D4B26F]/15 rounded-full blur-3xl" />
      </div>

      {/* HERO SECTION */}
      <header ref={heroRef} className="relative min-h-screen flex flex-col md:flex-row items-center justify-center px-4 md:px-12 max-w-6xl mx-auto pt-16 md:pt-12 pb-48 md:pb-52 gap-7 md:gap-4 z-10">

        {/* Тло на всю ширину екрана: шавлієве вгорі, теплий пісок унизу, біля моря */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-screen -z-10 bg-gradient-to-b from-[#E2E8E1]/40 via-[#F7F8F6]/0 to-[#EDE4D3]/80 pointer-events-none" aria-hidden="true" />

        {/* Падаючі пелюстки: лише 2 і повільні, бо внизу вже рухаються хвилі */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          {[...Array(2)].map((_, i) => {
            const randomLeft = [12, 80][i];
            const randomDelay = i * 7;
            const randomDuration = 14 + (i % 2) * 4;
            const petalShape = i % 2 === 0 ? "rounded-[100%_0_60%_30%]" : "rounded-[50%_0_50%_0]";

            return (
              <div
                key={i}
                className={`absolute top-[-10%] bg-[#8A9A86]/35 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.4)] backdrop-blur-[0.5px] ${petalShape}`}
                style={{
                  left: `${randomLeft}%`,
                  width: `${(i % 3) * 4 + 12}px`,
                  height: `${(i % 3) * 6 + 18}px`,
                  transform: `rotate(${(i * 35) % 90}deg)`,
                  animation: `fall ${randomDuration}s linear infinite`,
                  animationDelay: `${randomDelay}s`,
                }}
              />
            );
          })}
        </div>

        {/* На телефоні імена нижчим шаром (z-0): під час прокрутки вони м'яко заходять за фото */}
        <div data-depth="0.22" className="relative space-y-3 md:space-y-6 text-center md:text-left md:flex-1 flex flex-col items-center md:items-start z-0 md:z-20 md:-mr-12 lg:-mr-16">
          {/* Метелик-провідник №1: прилітає до імен */}
          <Butterfly size={40} delay={2200} className="absolute top-0 left-4 md:left-40 md:-top-4" />
          <div className="flex items-center gap-2 text-[#8A9A86] opacity-0 animate-[fadeInElegant_1.5s_cubic-bezier(0.25,1,0.5,1)_0.2s_both]">
            <Sparkles size={18} className="opacity-70" />
            <div>
              <Heart size={28} strokeWidth={1.2} fill="currentColor" />
            </div>
            <Sparkles size={18} className="opacity-70" />
          </div>

          {/* Імена каліграфією (font-script). aria-label — щоб екранні читачі читали імена з пробілами.
              px/py у спанах — запас для розчерків літер, які інакше обрізав би overflow-hidden анімації */}
          <h1
            aria-label={t.names}
            className="text-5xl min-[400px]:text-6xl md:text-[3.5rem] lg:text-[5.25rem] xl:text-8xl font-script font-normal text-[#2C352B] leading-none drop-shadow-sm flex flex-wrap items-baseline justify-center md:justify-start gap-x-1"
          >
            {t.names.split(" ").map((word, wordIdx) => (
              <span key={wordIdx} aria-hidden="true" className="inline-block overflow-hidden px-1.5 pt-3 pb-4">
                <span
                  className={`inline-block opacity-0 animate-[slideUpElegant_1.8s_cubic-bezier(0.25,1,0.5,1)_both] ${word === "&" ? "names-amp" : ""}`}
                  style={{ animationDelay: `${0.4 + wordIdx * 0.3}s` }}
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <div className="flex items-center gap-3 my-2 opacity-0 animate-[fadeInElegant_2s_cubic-bezier(0.25,1,0.5,1)_both]" style={{ animationDelay: "1.2s" }}>
            <span className="h-[1px] w-12 bg-[#8A9A86]/60"></span>
            <span className="text-xs uppercase tracking-widest text-[#556652] font-serif italic">Beach Boho Wedding</span>
            <span className="h-[1px] w-12 bg-[#8A9A86]/60"></span>
          </div>

          <div
            className="flex flex-col items-center md:items-start gap-2.5 text-xs md:text-sm tracking-widest uppercase text-gray-600 font-medium opacity-0 animate-[fadeInElegant_2s_cubic-bezier(0.25,1,0.5,1)_both]"
            style={{ animationDelay: "1.5s" }}
          >
            <p className="flex items-center gap-2.5 bg-white/60 px-3.5 py-1.5 rounded-full border border-[#CBD5CC]/40 backdrop-blur-xs shadow-xs hover:scale-105 transition-transform">
              <Calendar size={16} className="text-[#556652]" /> {t.date}
            </p>
            <p className="flex items-center gap-2.5 bg-white/60 px-3.5 py-1.5 rounded-full border border-[#CBD5CC]/40 backdrop-blur-xs shadow-xs hover:scale-105 transition-transform">
              <MapPin size={16} className="text-[#556652]" /> {t.location}
            </p>
          </div>

          {/* RSVP одразу на першому екрані: форма в самому кінці довгої сторінки */}
          {!isDeadlinePassed() && (
            <button
              type="button"
              onClick={() => scrollToId('rsvp')}
              className="inline-flex items-center gap-2 bg-[#556652] text-white px-6 py-3 rounded-full text-sm font-medium shadow-md hover:bg-[#475644] transition-colors opacity-0 animate-[fadeInElegant_2s_cubic-bezier(0.25,1,0.5,1)_1.8s_both]"
            >
              <Mail size={16} aria-hidden="true" /> {t.rsvpBtn}
            </button>
          )}
        </div>

        {/* ФОТО ЗАЛИШЕНО У ПОЧАТКОВОМУ ПРИБЛИЖЕНОМУ МАСШТАБІ */}
        <div
          className="md:flex-1 w-full max-w-[340px] md:max-w-[420px] lg:max-w-[460px] z-10 flex justify-center opacity-0 animate-[scaleUpElegant_2.2s_cubic-bezier(0.25,1,0.5,1)_both]"
          style={{ animationDelay: "0.6s" }}
        >
          {/* Аркова рамка (бохо): заокруглений верх, мʼякі нижні кути */}
          <div className="relative w-full aspect-[3/4] rounded-t-[999px] rounded-b-2xl overflow-hidden shadow-2xl border-[8px] md:border-[12px] border-white bg-white group transform transition-all duration-700 hover:scale-[1.02]">
            {/* Фото рухається всередині рамки повільніше за неї: ефект вікна. Запас країв дає scale-125 */}
            <div data-depth="0.05" className="w-full h-full">
            <img
              src={couplePhoto}
              alt={tr(lang, { ua: 'Фото: Денніс і Олена', nl: 'Foto van Dennis en Olena', de: 'Foto von Dennis und Olena', en: 'Photo of Dennis and Olena' })}
              className="w-full h-full object-cover object-center scale-125 md:scale-125 transform transition-transform duration-1000 group-hover:scale-130"
            />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C352B]/30 via-transparent to-transparent pointer-events-none"></div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollToId('story')}
          className="absolute bottom-32 md:bottom-40 left-1/2 -translate-x-1/2 z-20 text-[11px] uppercase tracking-widest text-[#556652] flex flex-col items-center gap-1 font-medium"
        >
          <span>{t.scrollDown}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </button>

        {/* МОРЕ: три шари хвиль на всю ширину екрана; передній шар — колір сторінки, тож море «впадає» в сайт.
            sticky: на телефоні море видно одразу внизу екрана, фото «виринає» з-за нього,
            а біля кінця блоку дальні шари (data-depth) піднімаються, як приплив */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-screen flex flex-col justify-end pointer-events-none z-10" aria-hidden="true">
        {/* Мʼякий перехід від піни до тла сторінки, без видимої межі */}
        <div className="absolute top-full left-0 right-0 h-24 bg-gradient-to-b from-[#F7F8F6] to-[#F7F8F6]/0" />
        <div className="hero-waves sticky bottom-0 w-full h-28 md:h-36">
          <div data-depth="-0.16" className="hero-wave-layer">
          <svg className="hero-wave hero-wave-1" viewBox="0 0 1200 150" preserveAspectRatio="none">
            <path d="M0,60 C100,35 200,35 300,60 S500,85 600,60 S800,35 900,60 S1100,85 1200,60 L1200,150 L0,150Z" fill="#A9BFC2" />
          </svg>
          </div>
          <div data-depth="-0.08" className="hero-wave-layer">
          <svg className="hero-wave hero-wave-2" viewBox="0 0 1200 150" preserveAspectRatio="none">
            <path d="M0,85 C50,70 100,70 150,85 S250,100 300,85 S400,70 450,85 S550,100 600,85 S700,70 750,85 S850,100 900,85 S1000,70 1050,85 S1150,100 1200,85 L1200,150 L0,150Z" fill="#8FAAAE" />
          </svg>
          </div>
          <svg className="hero-wave hero-wave-3" viewBox="0 0 1200 150" preserveAspectRatio="none">
            <path d="M0,112 C100,100 200,100 300,112 S500,124 600,112 S800,100 900,112 S1100,124 1200,112 L1200,152 L0,152Z" fill="#F7F8F6" />
            <path d="M0,112 C100,100 200,100 300,112 S500,124 600,112 S800,100 900,112 S1100,124 1200,112" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          </svg>
        </div>
        </div>
      </header>

      {/* Основний вміст (landmark main — для екранних читачів) */}
      <main>
      {/* OUR STORY — ПЛАВНЕ ПРОЯВЛЕННЯ ТА ВИПЛИВАННЯ */}
      <ScrollReveal>
        <section id="story" className="max-w-2xl mx-auto px-6 py-20 text-center space-y-6 relative">
          <div className="relative inline-block">
            <div className="p-3 rounded-full bg-[#E2E8E1]/60 text-[#556652] mb-2 shadow-xs">
              <Heart size={20} strokeWidth={1.5} />
            </div>
            <Sparkles size={16} className="absolute -top-1 -right-2 text-[#D4B26F]" />
          </div>

          <h2 className="text-3xl font-serif text-[#2C352B] tracking-wide">{t.storyTitle}</h2>

          <p className="text-gray-600 leading-relaxed font-light md:text-lg italic px-4">
            {/* Лапки за правилами кожної мови: «…» UA, “…” NL/EN, „…“ DE */}
            {tr(lang, { ua: "«", nl: "“", de: "„", en: "“" })}{t.storyText}{tr(lang, { ua: "»", nl: "”", de: "“", en: "”" })}
          </p>

          {/* Мапа: справжній маршрут авто Львів → Лейден */}
          <RouteMap lang={lang} />

          {/* Історія у фото: 5 кадрів від Scheveningen до пропозиції */}
          <PhotoStory lang={lang} />

          <div className="flex justify-center items-center gap-2 text-[#D8C2A8] pt-2">
            <Waves size={24} />
          </div>
        </section>
      </ScrollReveal>

      {/* PROGRAM (TIMELINE) */}
      <ScrollReveal>
        <section id="program" className="bg-white/70 backdrop-blur-md py-20 border-y border-[#E2E8E1] relative shadow-xs">
          <div className="max-w-xl mx-auto px-6">
            <h2 className="text-3xl font-serif text-center text-[#2C352B] mb-12 flex justify-center items-center gap-3">
              <Clock size={24} className="text-[#556652]" /> {t.programTitle}
            </h2>
            <p className="text-center text-xs text-gray-600 font-light -mt-8 mb-12">
              {tr(lang, {
                ua: "Орієнтовний розклад, час може трохи змінитися.",
                nl: "Indicatief programma, tijden kunnen iets verschuiven.",
                de: "Voraussichtlicher Ablauf, die Zeiten können sich leicht verschieben.",
                en: "Approximate schedule, times may shift a little.",
              })}
            </p>

            <div className="relative border-l-2 border-[#CBD5CC] ml-6 md:ml-32 space-y-10">
              <div className="absolute top-0 -left-[2px] w-[2px] h-full bg-gradient-to-b from-[#8A9A86] via-[#D8C2A8] to-transparent" />

              {[
                {
                  time: "13:30",
                  title: tr(lang, { ua: "Збір гостей на терасі", nl: "Ontvangst van gasten", de: "Empfang der Gäste", en: "Welcome drinks on the terrace" }),
                  icon: GlassWater,
                  forPartyOnly: false
                },
                {
                  time: "14:00",
                  title: tr(lang, { ua: "Весільна церемонія на піску", nl: "Huwelijksceremonie op het strand", de: "Hochzeitszeremonie am Strand", en: "Wedding ceremony on the beach" }),
                  icon: Heart,
                  forPartyOnly: false
                },
                {
                  time: "15:00",
                  title: tr(lang, { ua: "Привітання, спільні фото й аперитив", nl: "Felicitaties, foto's & borrel", de: "Glückwünsche, Fotos & Umtrunk", en: "Congratulations, photos & drinks" }),
                  icon: Camera,
                  forPartyOnly: false
                },
                {
                  time: "17:30",
                  title: tr(lang, { ua: "Святковий Beach BBQ", nl: "Feestelijke strand-BBQ", de: "Festliches Strand-BBQ", en: "Festive beach BBQ" }),
                  icon: Utensils,
                  forPartyOnly: false
                },
                {
                  time: "19:30",
                  title: tr(lang, { ua: "Збір вечірніх гостей", nl: "Ontvangst avondgasten", de: "Empfang der Abendgäste", en: "Evening guests arrive" }),
                  icon: Users,
                  forPartyOnly: true
                },
                {
                  time: "20:00",
                  title: tr(lang, { ua: "Розрізання весільного торта", nl: "Aansnijden van de bruidstaart", de: "Anschnitt der Hochzeitstorte", en: "Cutting the wedding cake" }),
                  icon: Cake,
                  forPartyOnly: true
                },
                {
                  time: "20:30",
                  title: tr(lang, { ua: "Перший танець і вечірка", nl: "Openingsdans & feest", de: "Eröffnungstanz & Party", en: "First dance & party" }),
                  icon: Music,
                  forPartyOnly: true
                },
                {
                  time: "23:10",
                  approx: true,
                  title: tr(lang, { ua: "20 хвилин hardstyle для Денніса", nl: "20 minuten hardstyle voor Dennis", de: "20 Minuten Hardstyle für Dennis", en: "20 minutes of hardstyle for Dennis" }),
                  note: tr(lang, {
                    ua: "Спеціально для Денніса: наприкінці вечірки 20 хвилин hardstyle. Приєднуйтесь або перепочиньте з напоєм, вибір за вами.",
                    nl: "Speciaal voor Dennis: aan het eind van het feest 20 minuten hardstyle. Doe mee of neem even een pauze, jullie kiezen.",
                    de: "Extra für Dennis: Am Ende der Party gibt es 20 Minuten Hardstyle. Tanzt mit oder gönnt euch eine kleine Pause, ihr entscheidet.",
                    en: "Especially for Dennis: at the end of the party, 20 minutes of hardstyle. Join in on the dance floor or take a little break with a drink, it's up to you.",
                  }),
                  icon: Music,
                  forPartyOnly: true
                },
                {
                  time: "23:45",
                  approx: true,
                  title: tr(lang, { ua: "Спільний танець двох родин", nl: "Gezamenlijke dans van de twee families", de: "Gemeinsamer Tanz der beiden Familien", en: "A dance for both families" }),
                  note: tr(lang, {
                    ua: "За українською весільною традицією всі разом танцюємо спільний танець як символ обʼєднання двох родин і різних країн.",
                    nl: "Volgens de Oekraïense huwelijkstraditie dansen we allemaal samen een gezamenlijke dans, als symbool van de verbinding tussen twee families en verschillende landen.",
                    de: "Nach ukrainischer Hochzeitstradition tanzen wir alle zusammen einen gemeinsamen Tanz als Symbol für die Verbindung zweier Familien und verschiedener Länder.",
                    en: "Following a Ukrainian wedding tradition, we all dance one dance together, as a symbol of two families and different countries coming together.",
                  }),
                  icon: Sparkles,
                  forPartyOnly: true
                },
                {
                  time: "00:00",
                  title: tr(lang, { ua: "Завершення святкування", nl: "Afsluiting van het feest", de: "Abschluss der Feier", en: "End of the celebration" }),
                  icon: Clock,
                  forPartyOnly: true
                }
              ]
                .filter(item => isPartyOnly ? item.forPartyOnly : true)
                .map((item, index) => {
                  const IconComponent = item.icon;
                  return (
                    <div key={index} className="relative pl-8 md:pl-10 group">
                      <div className="absolute -left-[17px] top-0.5 bg-[#F7F8F6] p-1.5 border border-[#8A9A86] rounded-full text-[#556652] shadow-xs transition-all duration-300 group-hover:scale-125 group-hover:bg-[#8A9A86] group-hover:text-white group-hover:shadow-md">
                        <IconComponent size={16} />
                      </div>

                      <time className="block md:absolute md:-left-28 md:top-1 text-sm font-mono tracking-wider font-semibold text-[#556652] mb-1 md:mb-0 md:text-right md:w-20 group-hover:text-[#2C352B] transition-colors">
                        {item.approx ? `~${item.time}` : item.time}
                      </time>

                      <h3 className="text-lg font-serif text-[#2C352B] group-hover:translate-x-1 transition-transform">
                        {item.title}
                      </h3>
                      {item.note && (
                        <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed mt-1">
                          {item.note}
                        </p>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* VENUE & MAP SECTION */}
      <ScrollReveal>
        <section id="venue" className="max-w-5xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-center md:text-left">
              <h2 className="text-3xl font-serif text-[#2C352B] flex items-center justify-center md:justify-start gap-2">
                <Sun size={24} className="text-[#D4B26F]" />
                {t.locationTitle}
              </h2>

              <div className="space-y-2">
                <h3 className="text-xl font-serif text-[#556652] font-semibold">
                  {t.venueName}
                </h3>
                <p className="text-gray-600 font-light">{t.venueAddress}</p>
              </div>

              <div className="p-5 bg-white/80 rounded-2xl border border-[#E2E8E1] shadow-xs space-y-2 text-left backdrop-blur-xs hover:shadow-md transition-shadow group">
                <h4 className="text-sm font-medium tracking-wide text-[#2C352B] uppercase flex items-center gap-2">
                  <Car size={18} className="text-[#556652] group-hover:scale-110 transition-transform" />
                  {t.parkingTitle}
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed font-light group-hover:text-gray-800 transition-colors">
                  {t.parkingText}
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=Parkeergarage+Boulevard+Zeezijde+Katwijk&hl=${HTML_LANG[lang]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 py-2 -my-1 text-xs font-medium text-[#556652] underline underline-offset-2"
                >
                  <MapPin size={12} aria-hidden="true" /> {t.parkingMapBtn}
                </a>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=Strandpaviljoen+Surf+en+Beach+Katwijk&hl=${HTML_LANG[lang]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white text-[#2C352B] border border-[#CBD5CC] px-5 py-3 rounded-full text-xs font-medium uppercase tracking-wider hover:bg-[#F4F6F4] hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 shadow-xs"
                >
                  <MapPin size={14} className="text-[#556652]" />
                  {t.googleMapsBtn}
                </a>

                <CalendarButton lang={lang} label={t.calendarBtn} isPartyOnly={isPartyOnly} />
              </div>
            </div>

            <div className="w-full aspect-video md:aspect-square rounded-2xl overflow-hidden shadow-lg border-4 border-white hover:shadow-2xl transition-shadow">
              <iframe
                title={tr(lang, { ua: 'Карта: Surf en Beach, Katwijk aan Zee', nl: 'Kaart: Surf en Beach, Katwijk aan Zee', de: 'Karte: Surf en Beach, Katwijk aan Zee', en: 'Map: Surf en Beach, Katwijk aan Zee' })}
                src={`https://www.google.com/maps?q=Strandpaviljoen+Surf+en+Beach+Katwijk&output=embed&hl=${HTML_LANG[lang]}`}
                className="w-full h-full border-0 grayscale-[15%] contrast-[95%]"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* TRAVEL & STAY */}
      <ScrollReveal>
        <Travel lang={lang} />
      </ScrollReveal>

      {/* DRESS CODE */}
      <ScrollReveal>
        <section id="dresscode" className="max-w-3xl mx-auto px-6 py-20 text-center space-y-8">
          <h2 className="text-3xl font-serif text-[#2C352B] flex justify-center items-center gap-3">
            <Shirt size={24} className="text-[#556652]" /> {t.dressCodeTitle}
          </h2>

          <p className="text-gray-600 leading-relaxed font-light max-w-xl mx-auto">
            {isPartyOnly ? t.dressCodeTextParty : t.dressCodeText}
          </p>

          {/* Палітра кольорів */}
          <PalettePebbles colors={colors} lang={lang} />

          {/* Прохання від нареченої з оновленою тонкою акцентною лінією */}
          <div className="mt-10 p-6 bg-white/90 rounded-2xl border border-[#E2E8E1] max-w-lg mx-auto shadow-xs relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8A9A86]" />
            <p className="text-sm text-[#2C352B] font-normal leading-relaxed text-center">
              {tr(lang, {
                ua: "Прохання від нареченої: будь ласка, залишіть білий, айворі (Ivory) та світло-кремові відтінки виключно для головної героїні свята 🤍",
                nl: "Verzoek van de bruid: laat wit, ivoor en lichte crèmetinten alsjeblieft exclusief voor de bruid 🤍",
                de: "Wunsch der Braut: Bitte überlasst Weiß, Ivory und helle Cremetöne ausschließlich der Braut 🤍",
                en: "A little wish from the bride: please leave white, ivory and light cream shades for the bride only 🤍",
              })}
            </p>
          </div>
        </section>
      </ScrollReveal>

      {/* COUNTDOWN TIMER */}
      <ScrollReveal>
        <section className="text-center py-12 relative">
          <div className="max-w-xl mx-auto px-6 py-8 bg-white/60 rounded-3xl border border-[#E2E8E1] backdrop-blur-xs shadow-xs hover:shadow-md transition-shadow">
            {/* Той самий порядок і шрифт імен, що й у героблоці та на конверті */}
            <h2 className="font-script text-5xl text-[#2C352B] leading-tight">
              {t.names.split(" & ")[0]} <span className="names-amp">&amp;</span> {t.names.split(" & ")[1]}
            </h2>
            <p className="text-xs text-gray-600 tracking-widest uppercase mt-2">10.07.2027 • Beach Wedding</p>
            <div className="mt-6">
              <CountdownTimer lang={lang} targetDate={isPartyOnly ? EVENT.partyStartUtc : EVENT.ceremonyUtc} />
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* GIFTS SECTION */}
      <ScrollReveal>
        <section className="max-w-xl mx-auto px-6 py-12 text-center space-y-4">

          {/* Подвійна бохо-іконка: Подарунок та Конверт */}
          <div className="flex justify-center items-center gap-3">
            <div className="w-12 h-12 bg-[#E2E8E1]/70 border border-[#CBD5CC] rounded-full flex items-center justify-center text-[#556652] shadow-xs hover:rotate-12 hover:scale-110 transition-transform duration-300">
              <Gift size={22} strokeWidth={1.8} />
            </div>
            <div className="w-10 h-10 bg-white border border-[#CBD5CC] rounded-full flex items-center justify-center text-[#8A9A86] shadow-xs hover:-rotate-12 hover:scale-110 transition-transform duration-300">
              <Mail size={18} strokeWidth={1.8} />
            </div>
          </div>

          <h2 className="text-2xl font-serif text-[#2C352B]">
            {tr(lang, { ua: 'Побажання щодо подарунків', nl: 'Cadeautip', de: 'Geschenkwunsch', en: 'Gifts' })}
          </h2>

          {/* Текст без стандартного кольорового емодзі 💌 */}
          <p className="text-xs md:text-sm text-gray-600 font-light leading-relaxed max-w-lg mx-auto">
            {tr(lang, {
              ua: 'Ваша присутність — це найбільший подарунок для нас! Якщо ви бажаєте привітати нас подарунком, ми будемо щиро вдячні за внесок у конверті в наш сімейний бюджет та майбутні подорожі.',
              nl: 'Jullie aanwezigheid op onze bruiloft is voor ons het mooiste cadeau! Mochten jullie ons toch een cadeau willen geven, dan stellen wij een bijdrage in een enveloppe voor onze toekomst erg op prijs.',
              de: 'Eure Anwesenheit ist für uns das größte Geschenk! Wenn ihr uns dennoch eine Freude machen möchtet, freuen wir uns über einen Beitrag in einem Umschlag für unsere gemeinsame Zukunft.',
              en: 'Having you with us is the greatest gift of all! If you would still like to give us something, a contribution in an envelope towards our future together would mean a lot to us.',
            })}
          </p>
        </section>
      </ScrollReveal>

      {/* PHOTO SHARING (QR) — з'являється автоматично з PHOTO_SHARE_FROM (config.js) */}
      <ScrollReveal>
        <PhotoShare lang={lang} />
      </ScrollReveal>

      {/* FAQ */}
      <ScrollReveal>
        <Faq lang={lang} isPartyOnly={isPartyOnly} />
      </ScrollReveal>

      {/* RSVP FORM */}
      <ScrollReveal>
        <Rsvp lang={lang} />
      </ScrollReveal>

      </main>

      {/* FOOTER */}
      <footer className="text-center py-8 text-xs text-gray-500 border-t border-gray-200/60 relative z-10 flex flex-col items-center gap-2">
        <div className="flex gap-2 text-[#8A9A86] opacity-60">
          <Sparkles size={12} />
          <Heart size={12} fill="currentColor" />
          <Sparkles size={12} />
        </div>
        <p>
          {tr(lang, {
            ua: "© 2027 • Створено з ♥ Деннісом та Оленою",
            nl: "© 2027 • Met ♥ gemaakt door Dennis & Olena",
            de: "© 2027 • Mit ♥ gemacht von Dennis & Olena",
            en: "© 2027 • Made with ♥ by Dennis & Olena",
          })}
        </p>
      </footer>
    </div>
  );
}