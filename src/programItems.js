import { Heart, Clock, GlassWater, Camera, Utensils, Users, Cake, Music, Sparkles } from "lucide-react";
import { tr } from "./i18n";
import { DancingCouple } from "./DancingCouple";

// Програма дня. phase — частина доби: від неї залежать небо за пунктом і колір тексту,
// щоб він добре читався і на світлому, і на нічному тлі.
// (Липень, Katwijk: сонце сідає близько 22:00, тож «ніч» починається після спільного танцю.)
export const getProgramItems = (lang) => [
    {
      time: "13:30",
      phase: "day",
      title: tr(lang, { ua: "Збір гостей на терасі", nl: "Ontvangst van de gasten op het terras", de: "Empfang der Gäste auf der Terrasse", en: "Welcome drinks on the terrace" }),
      icon: GlassWater,
      forPartyOnly: false
    },
    {
      time: "14:00",
      phase: "day",
      title: tr(lang, { ua: "Весільна церемонія на піску", nl: "Huwelijksceremonie op het strand", de: "Hochzeitszeremonie am Strand", en: "Wedding ceremony on the beach" }),
      icon: Heart,
      forPartyOnly: false
    },
    {
      time: "15:00",
      phase: "day",
      title: tr(lang, { ua: "Привітання, спільні фото й аперитив", nl: "Felicitaties, foto's & borrel", de: "Glückwünsche, Fotos & Umtrunk", en: "Congratulations, photos & drinks" }),
      icon: Camera,
      forPartyOnly: false
    },
    {
      time: "17:30",
      phase: "day",
      title: tr(lang, { ua: "Святкове барбекю в ресторані на пляжі", nl: "Feestelijke BBQ in het strandrestaurant", de: "Festliches BBQ im Strandrestaurant", en: "Festive BBQ in the beach restaurant" }),
      icon: Utensils,
      forPartyOnly: false
    },
    {
      time: "19:30",
      phase: "golden",
      title: tr(lang, { ua: "Збір вечірніх гостей", nl: "Ontvangst avondgasten", de: "Empfang der Abendgäste", en: "Evening guests arrive" }),
      icon: Users,
      forPartyOnly: true
    },
    {
      time: "20:00",
      phase: "golden",
      title: tr(lang, { ua: "Розрізання весільного торта", nl: "Aansnijden van de bruidstaart", de: "Anschnitt der Hochzeitstorte", en: "Cutting the wedding cake" }),
      icon: Cake,
      forPartyOnly: true
    },
    {
      time: "20:30",
      phase: "sunset",
      title: tr(lang, { ua: "Перший танець і вечірка", nl: "Openingsdans & feest", de: "Eröffnungstanz & Party", en: "First dance & party" }),
      icon: DancingCouple,
      forPartyOnly: true
    },
    {
      time: "21:30",
      phase: "sunset",
      approx: true,
      title: tr(lang, { ua: "Спільний танець двох родин", nl: "Gezamenlijke dans van de twee families", de: "Gemeinsamer Tanz der beiden Familien", en: "A dance for both families" }),
      note: tr(lang, {
        ua: "За українською весільною традицією ми всі разом виходимо на один танець як символ обʼєднання двох родин і різних країн.",
        nl: "Naar Oekraïense bruiloftstraditie dansen we met z'n allen één dans, als symbool van de verbinding tussen twee families en verschillende landen.",
        de: "Nach ukrainischer Hochzeitstradition tanzen wir alle zusammen einen Tanz, als Symbol für die Verbindung zweier Familien und verschiedener Länder.",
        en: "Following a Ukrainian wedding tradition, we all dance one dance together, as a symbol of two families and different countries coming together.",
      }),
      icon: Sparkles,
      forPartyOnly: true
    },
    {
      time: "23:35",
      phase: "night",
      approx: true,
      title: tr(lang, { ua: "20 хвилин hardstyle для Денніса", nl: "20 minuten hardstyle voor Dennis", de: "20 Minuten Hardstyle für Dennis", en: "20 minutes of hardstyle for Dennis" }),
      note: tr(lang, {
        ua: "Спеціально для Денніса: наприкінці вечірки 20 хвилин hardstyle. Приєднуйтесь або перепочиньте з напоєм, вибір за вами.",
        nl: "Speciaal voor Dennis: aan het eind van het feest 20 minuten hardstyle. Dans mee of neem even pauze, de keuze is aan jullie.",
        de: "Extra für Dennis: Am Ende der Party gibt es 20 Minuten Hardstyle. Tanzt mit oder gönnt euch eine kleine Pause, ihr entscheidet.",
        en: "Especially for Dennis: at the end of the party, 20 minutes of hardstyle. Join in on the dance floor or take a little break with a drink, it's up to you.",
      }),
      icon: Music,
      forPartyOnly: true
    },
    {
      time: "00:00",
      phase: "night",
      title: tr(lang, { ua: "Завершення святкування", nl: "Afsluiting van het feest", de: "Abschluss der Feier", en: "End of the celebration" }),
      icon: Clock,
      forPartyOnly: true
    }
  ];
