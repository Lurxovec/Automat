import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Armchair, Building2, KeyRound, LandPlot,
  Activity, ArrowDown, Award, ArrowLeft, ArrowRight, ArrowUp, Baby, Beer, BookOpen, Brain, Briefcase, Cake, Car, Castle, CalendarDays, Check, ChevronDown, ChevronRight, Clock, Clover, Coins,
  Dices, DoorOpen, Download, Dumbbell, Flame, Flower2, Footprints, Gavel, Gift, Glasses, Globe, GraduationCap, Hammer, Heart, HeartPulse, History, Home, Hourglass, Landmark, Laptop, Library, Map as MapIcon, Lightbulb, ListFilter, Lock,
  Medal, Menu, Mic, Network, PawPrint, Share2, Shield, Siren, Store, Trophy, Vibrate, Volume2, Vote, PartyPopper, Plane, Plus, RotateCcw, Scale, Search, Skull, ScrollText, Smile, Sparkles, Star, ThumbsUp, Ticket, TrendingUp, Users, Wallet, X, UserPlus,
} from 'lucide-react';

/* =====================================================================================
   1) DATOVÉ KONSTANTY
   ===================================================================================== */

const SAVE_KEY = 'zivotabeh-ulozena-hra';
const SAVE_VERSION = 6;
const COLLECTION_KEY = 'zivotabeh-sbirka';
const SETTINGS_KEY = 'zivotabeh-nastaveni';
const EVENT_CHANCE = 0.8;

const COLORS = {
  pozadi: '#0a0a0b', plocha: '#161618', plocha2: '#232327', linka: '#2a2a2e',
  text: '#fafafa', starsi: '#b4b4bb', tlumeny: '#8e8e97',
  zelena: '#4ade80', zelenaPlocha: '#12301f', zluta: '#facc15', cervena: '#ff7a73', cervenaPlocha: '#3a1a1a',
};

const FIRST_NAMES = {
  m: ['Jakub', 'Jan', 'Tomáš', 'Matěj', 'Vojtěch', 'Adam', 'Ondřej', 'Filip', 'David', 'Lukáš', 'Martin', 'Petr',
    'Štěpán', 'Marek', 'Daniel', 'Václav', 'Šimon', 'Dominik', 'Kryštof', 'Antonín', 'Jiří', 'Radek', 'Matyáš',
    'Josef', 'František', 'Michal', 'Pavel', 'Karel', 'Roman', 'Libor', 'Oldřich', 'Tadeáš', 'Šebestián', 'Hynek', 'Zdeněk'],
  f: ['Eliška', 'Tereza', 'Anna', 'Adéla', 'Karolína', 'Kristýna', 'Natálie', 'Lucie', 'Barbora', 'Veronika', 'Markéta',
    'Kateřina', 'Julie', 'Klára', 'Zuzana', 'Nela', 'Johana', 'Magdaléna', 'Viktorie', 'Šárka', 'Alžběta', 'Denisa', 'Ema', 'Hana',
    'Jana', 'Lenka', 'Petra', 'Monika', 'Ivana', 'Simona', 'Gabriela', 'Rozálie', 'Anežka', 'Berta', 'Libuše', 'Květa'],
};

const PARENT_NAMES = {
  m: ['Pavel', 'Zdeněk', 'Miroslav', 'Jaroslav', 'Milan', 'Roman', 'Libor', 'Stanislav', 'Aleš', 'Karel', 'Josef', 'Luboš', 'Vladimír', 'Michal'],
  f: ['Jana', 'Lenka', 'Ivana', 'Monika', 'Petra', 'Dana', 'Alena', 'Renata', 'Jitka', 'Šárka', 'Pavla', 'Michaela', 'Radka', 'Simona'],
};

// Dvojice příjmení: mužský a ženský tvar
const SURNAMES = [
  ['Novák', 'Nováková'], ['Svoboda', 'Svobodová'], ['Novotný', 'Novotná'], ['Dvořák', 'Dvořáková'], ['Černý', 'Černá'],
  ['Procházka', 'Procházková'], ['Kučera', 'Kučerová'], ['Veselý', 'Veselá'], ['Horák', 'Horáková'], ['Němec', 'Němcová'],
  ['Pokorný', 'Pokorná'], ['Pospíšil', 'Pospíšilová'], ['Hájek', 'Hájková'], ['Jelínek', 'Jelínková'], ['Růžička', 'Růžičková'],
  ['Beneš', 'Benešová'], ['Fiala', 'Fialová'], ['Sedláček', 'Sedláčková'], ['Zeman', 'Zemanová'], ['Kolář', 'Kolářová'],
  ['Vaněk', 'Vaňková'], ['Kratochvíl', 'Kratochvílová'], ['Nezval', 'Nezvalová'], ['Vomáčka', 'Vomáčková'], ['Skočdopole', 'Skočdopolová'],
];

// Město a jeho tvar po předložce („v Praze“)
const CITIES = [
  ['Praha', 'v Praze'], ['Brno', 'v Brně'], ['Ostrava', 'v Ostravě'], ['Plzeň', 'v Plzni'], ['Karlovy Vary', 'v Karlových Varech'],
  ['Sokolov', 'v Sokolově'], ['Liberec', 'v Liberci'], ['Olomouc', 'v Olomouci'], ['České Budějovice', 'v Českých Budějovicích'],
  ['Hradec Králové', 'v Hradci Králové'], ['Pardubice', 'v Pardubicích'], ['Zlín', 've Zlíně'], ['Ústí nad Labem', 'v Ústí nad Labem'],
  ['Jihlava', 'v Jihlavě'], ['Kladno', 'v Kladně'], ['Cheb', 'v Chebu'], ['Most', 'v Mostě'], ['Znojmo', 've Znojmě'],
  ['Luhačovice', 'v Luhačovicích'], ['Horní Dolní', 'v Horní Dolní'], ['Lhota pod Lesem', 've Lhotě pod Lesem'], ['Kozojedy', 'v Kozojedech'],
];

// Povolání rodičů: mužský tvar, ženský tvar, roční kapesné, které si rodina může dovolit
const PARENT_JOBS = [
  ['řidič tramvaje', 'řidička tramvaje', 1200], ['učitel', 'učitelka', 1400], ['zedník', 'malířka pokojů', 1300],
  ['programátor', 'programátorka', 3600], ['lékař', 'lékařka', 3800], ['kuchař', 'kuchařka', 1100], ['policista', 'policistka', 1700],
  ['účetní', 'účetní', 1800], ['prodavač', 'prodavačka', 900], ['úředník na katastru', 'úřednice na katastru', 1500],
  ['instalatér', 'kadeřnice', 1900], ['strojvedoucí', 'průvodčí', 1700], ['pivovarník', 'servírka', 1300],
  ['právník', 'právnička', 4200], ['nezaměstnaný', 'nezaměstnaná', 300], ['skladník', 'skladnice', 1000],
  ['zdravotní bratr', 'zdravotní sestra', 1600], ['truhlář', 'švadlena', 1300], ['obchodní zástupce', 'realitní makléřka', 2800],
];

const SKIN_TONES = ['#f8d6bd', '#f3c6a5', '#e8b48f', '#d59a72', '#a86f4c'];
const HAIR_COLORS = ['#2f2320', '#5a3825', '#8a5a33', '#c99a4b', '#e3c173', '#a5452a'];
const EYE_COLORS = ['#3b6ea5', '#4f7a4a', '#5b3b23', '#6b7280'];
const SHIRT_COLORS = ['#d7141a', '#1b8a4b', '#e3a008', '#7a3e9d', '#e2672f'];

/* --- Podoba --- look drží barvy i rysy; co ve starší uložené hře chybí, dopočítá se vždy stejně z barev */
const UCESY = {
  m: ['Na stranu', 'Rozcuch', 'Kudrny', 'Vyčesané', 'Delší', 'Ježek'],
  f: ['Dlouhé', 'Mikádo', 'Drdol', 'Vlny', 'Culík', 'Kudrny'],
};
const TVARE = ['Oválná', 'Kulatá', 'Hranatá', 'Srdcová'];
const VOUSY = ['Bez vousů', 'Strniště', 'Knír', 'Bradka', 'Plnovous'];
const OBLECENI = ['Tričko', 'Košile', 'Mikina', 'Svetr', 'Sako'];
const POZADI_HLAV = [['#4a5568', '#2b3240'], ['#5b4a63', '#33293a'], ['#46605a', '#273733'], ['#6a5444', '#3a2e26'], ['#4b5a75', '#29324a'], ['#5c5c66', '#33333b']];

function podoba(look) {
  let h = 7;
  const zdroj = `${look.skin}${look.hair}${look.eyes}${look.shirt}${look.style}${look.beard}`;
  for (let i = 0; i < zdroj.length; i += 1) h = (h * 31 + zdroj.charCodeAt(i)) % 99991;
  const z = (n, posun) => Math.floor(h / posun) % n;
  return {
    ...look, ucesNovy: look.ucesNovy ?? z(6, 1), tvar: look.tvar ?? z(4, 7), nos: look.nos ?? z(3, 29), oci: look.oci ?? z(3, 11), odev: look.odev ?? z(5, 13), vousy: look.vousy ?? (look.beard ? 1 + z(4, 17) : 0),
    bryle: look.bryle ?? z(6, 19) === 0, pihy: look.pihy ?? z(5, 23) === 0, pozadi: look.pozadi ?? z(POZADI_HLAV.length, 31),
  };
}
const nahodneRysy = () => ({ ucesNovy: rand(0, 5), tvar: rand(0, 3), nos: rand(0, 2), oci: rand(0, 2), odev: rand(0, 4), vousy: nahoda() < 0.5 ? rand(1, 4) : 0, bryle: nahoda() < 0.18, pihy: nahoda() < 0.2, pozadi: rand(0, POZADI_HLAV.length - 1) });

// Zesvětlí (k > 0) nebo ztmaví (k < 0) barvu ve tvaru #rrggbb
function odstin(hex, k) {
  const cil = k > 0 ? 255 : 0;
  return `#${[1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (cil - v) * Math.abs(k)).toString(16).padStart(2, '0'); }).join('')}`;
}


const STATS = [
  { key: 'stesti', label: 'Štěstí', icon: Smile },
  { key: 'zdravi', label: 'Zdraví', icon: HeartPulse },
  { key: 'inteligence', label: 'Inteligence', icon: Brain },
  { key: 'vzhled', label: 'Vzhled', icon: Sparkles },
];

const EFFECT_LABELS = {
  stesti: 'Štěstí', zdravi: 'Zdraví', inteligence: 'Inteligence', vzhled: 'Vzhled', prospech: 'Prospěch', vykon: 'Pracovní výkon',
  partner: 'Vztah s partnerem', dite: 'Vztah s dítětem', chovani: 'Chování', autoStav: 'Stav auta', domStav: 'Stav domu',
  otec: 'Vztah s tátou', matka: 'Vztah s mámou', kamarad: 'Přátelství', sourozenec: 'Vztah se sourozencem',
};

const EDUCATION_LABELS = {
  zadne: 'Bez vzdělání', zakladni: 'Základní', vyucen: 'Střední s výučním listem', maturita: 'Střední s maturitou', vysoka: 'Vysokoškolské',
};

const PROGRAMS = {
  gymnazium: { label: 'Gymnázium', years: 4, exam: 'maturita' },
  prumyslovka: { label: 'Průmyslovka', years: 4, exam: 'maturita' },
  obchodka: { label: 'Obchodní akademie', years: 4, exam: 'maturita' },
  zdravka: { label: 'Zdravotnická škola', years: 4, exam: 'maturita' },
  umelecka: { label: 'Umělecká škola', years: 4, exam: 'maturita' },
  uciliste: { label: 'Učiliště', years: 3, exam: 'vyucen' },
  kuchar: { label: 'Obor kuchař a číšník', years: 3, exam: 'vyucen' },
  elektro: { label: 'Obor elektrikář', years: 3, exam: 'vyucen' },
  auto: { label: 'Obor automechanik', years: 3, exam: 'vyucen' },
  stavba: { label: 'Obor truhlář a stavební řemesla', years: 3, exam: 'vyucen' },
  krasa: { label: 'Obor kadeřnictví', years: 3, exam: 'vyucen' },
  nastavba: { label: 'Maturitní nástavba', years: 2, exam: 'maturita' },
};

const FLAG_LABELS = {
  pes: 'Má psa z útulku', fotbal: 'Hraje fotbal', housle: 'Hraje na housle', sachy: 'Hraje šachy', skaut: 'Je ve skautu',
  koureni: 'Kouří', kapela: 'Hraje v kapele', ridicak: 'Má řidičák', tetovani: 'Má tetování', tanecni: 'Prošel si tanečními',
  brigada: 'Má za sebou první brigádu', volby: 'Byl u voleb', zastupitel: 'Sedí v zastupitelstvu', insolvence: 'Prošel si oddlužením', trestany: 'Má záznam v rejstříku', uprchlik: 'Hledá ho policie',
};

const ROLE_LABELS = {
  father: () => 'Otec',
  mother: () => 'Matka',
  znamy: (p) => titulZnameho(p),
  najemnik: (p) => (p.gender === 'm' ? 'Nájemník' : 'Nájemnice'),
  sibling: (p) => (p.gender === 'm' ? 'Bratr' : 'Sestra'),
  friend: (p) => (p.gender === 'm' ? 'Kamarád' : 'Kamarádka'),
  partner: (p) => (p.gender === 'm' ? 'Partner' : 'Partnerka'),
  ex: (p) => (p.gender === 'm' ? 'Bývalý partner' : 'Bývalá partnerka'),
  child: (p) => (p.gender === 'm' ? 'Syn' : 'Dcera'),
  grandchild: (p) => (p.gender === 'm' ? 'Vnuk' : 'Vnučka'),
};

const QUIET_YEARS = [
  { min: 1, max: 2, lines: ['Celý rok jsi {prospal|prospala}, {proslintal|proslintala} a občas {prořval|prořvala}. Rodiče vypadají o pět let starší.',
    'Objevil{|a} jsi vlastní nohy. Zábava na měsíce.', 'Naučil{|a} ses házet lžičku ze stolu. Máma se naučila ji zvedat.'] },
  { min: 3, max: 5, lines: ['Rok plný bábovek z písku. Většinu z nich jsi {snědl|snědla}.', 'Nakreslil{|a} jsi rodinu. Táta má na obrázku sedm prstů a je na to hrdý.',
    'Půl roku ses {ptal|ptala} „a proč?“. Odpověď byla nakonec vždycky „protože“.'] },
  { min: 6, max: 11, lines: ['Klidný rok. Vlastivěda, rohlík se šunkou a odpoledne venku až do tmy.', 'Naučil{|a} ses pískat na prsty. Sousedé to ocenili méně než ty.',
    'O prázdninách jsi {byl|byla} dva měsíce u babičky a {vrátil|vrátila} ses o tři kila těžší.'] },
  { min: 12, max: 14, lines: ['Rok, kdy ti bylo všechno trapné. Hlavně rodiče.', 'Zavřel{|a} ses v pokoji a {vyšel|vyšla} jen na jídlo.',
    'Vyrostl{|a} jsi o osm centimetrů. Kalhoty to nezvládly.'] },
  { min: 15, max: 18, lines: ['Rok utekl mezi autobusem, školou a kebabem u nádraží.', 'Skoro celý rok jsi {tvrdil|tvrdila}, že se začneš učit v pondělí.',
    'Přemýšlel{|a} jsi o smyslu života. Pak přišla zpráva, že odpadla matika, a bylo jasno.'] },
  { min: 19, max: 64, lines: ['Rok uběhl a ty nevíš jak. Složenky ano.', 'Klidný rok. Největší drama byla fronta na poště.',
    'V létě ti kvetly balkonové muškáty a v zimě zamrzla ostřikovací kapalina.', 'Rok jako každý jiný. Akorát máslo zase zdražilo.'] },
  { min: 65, max: 130, lines: ['Krmil{|a} jsi holuby a {komentoval|komentovala} dění z okna.', '{Obešel|Obešla} jsi tři slevové letáky a {ušetřil|ušetřila} jedenáct korun.',
    'U doktora v čekárně jsi {vyhrál|vyhrála} neoficiální soutěž o nejzajímavější diagnózu.'] },
];

const SCHOOL_ACTIONS = {
  studovat: {
    label: 'Pilně studovat', hint: 'Lepší prospěch a inteligence, méně zábavy', icon: BookOpen,
    outcomes: [
      { w: 3, text: 'Letos ses do učení opravdu {opřel|opřela}. Sešity máš tak úhledné, že si je půjčuje půlka třídy.', fx: { prospech: 14, inteligence: 4, stesti: -3 } },
      { w: 2, text: 'Učil{|a} ses po večerech. Učitelka tě dala za vzor, spolužáci ti dali přezdívku.', fx: { prospech: 12, inteligence: 5, stesti: -5 } },
      { w: 1, text: 'Zjistil{|a} jsi, že tě to vlastně baví. Nikomu to neříkej.', fx: { prospech: 13, inteligence: 5, stesti: 4 } },
    ],
  },
  bavit: {
    label: 'Bavit třídu', hint: 'Více štěstí, prospěch mírně utrpí', icon: PartyPopper,
    outcomes: [
      { w: 3, text: 'Stal{|a} se z tebe třídní {komik|komička}. Smál se i školník.', fx: { prospech: -5, stesti: 8, kamarad: 5 } },
      { w: 2, text: 'Parodie na zeměpisáře měla úspěch, dokud nestál za tebou.', fx: { prospech: -8, stesti: 4 } },
    ],
  },
  zaskolu: {
    label: 'Chodit za školu', hint: 'Zábava teď, následky později', icon: DoorOpen,
    outcomes: [
      { w: 3, text: 'Místo matematiky jsi {seděl|seděla} v parku s rohlíkem. Omluvenku jsi {podepsal|podepsala} skoro přesvědčivě.', fx: { prospech: -13, stesti: 8 } },
      { w: 2, text: 'V obchoďáku jsi {narazil|narazila} na třídní, která tam taky neměla být. Dohodli jste se na mlčení.', fx: { prospech: -9, stesti: 7 } },
      { w: 2, text: 'Neomluvené hodiny vyplavaly na povrch. Doma bylo dusno a důtka visí na lednici.', fx: { prospech: -15, stesti: -6, otec: -8, matka: -8 } },
    ],
  },
};

/* --- Vysoké školy --- */
const SKOLNE_DALKOVE = 28000;
const VS_PROGRAMS = {
  informatika: { label: 'Informatika', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 60, text: 'Fakulta informačních technologií. V testu je otázka, kolik žárovek je potřeba na výměnu programátora.' },
  prava: { label: 'Práva', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 68, text: 'Právnická fakulta. Uchazeči v oblecích si před aulou opakují paragrafy a měří se pohledem.' },
  medicina: { label: 'Medicína', years: 6, exam: 'vysoka', title: 'MUDr.', minInt: 76, text: 'Lékařská fakulta. Na jedno místo je sedm uchazečů a všichni už umí latinsky kostru.' },
  ekonomie: { label: 'Ekonomie', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 52, text: 'Vysoká škola ekonomická. Matematika, angličtina a otázka, proč zase zdražilo máslo.' },
  stavebnictvi: { label: 'Stavební inženýrství', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 55, text: 'Stavební fakulta. Deskriptivní geometrie je předmět, o kterém se starší ročníky baví jen šeptem.' },
  pedagogika: { label: 'Učitelství', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 42, text: 'Pedagogická fakulta. Přijímačky zahrnují didaktický test a zkoušku trpělivosti.' },
  filozofie: { label: 'Filozofie a žurnalistika', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 46, text: 'Filozofická fakulta. Porota se ptá, co jsi {četl|četla} naposledy, a návod k pračce se nepočítá.' },
  psychologie: { label: 'Psychologie', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 64, text: 'Katedra psychologie. Na otázku, proč sem chceš, se komise dívá významněji než jinde.' },
  veterina: { label: 'Veterinární lékařství', years: 6, exam: 'vysoka', title: 'MVDr.', minInt: 68, text: 'Veterinární univerzita. Na chodbě štěká buď uchazeč, nebo názorná pomůcka.' },
  farmacie: { label: 'Farmacie', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 62, text: 'Farmaceutická fakulta. Test z chemie voní po heřmánku.' },
  strojirenstvi: { label: 'Strojírenství', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 54, text: 'Strojní fakulta. Uchazeči si mezi sebou předávají ložisko a uznale mlčí.' },
  architektura: { label: 'Architektura', years: 6, exam: 'vysoka', title: 'Ing. arch.', minInt: 58, text: 'Fakulta architektury. Talentová zkouška: nakresli židli, na které se dá sedět.' },
  jazyky: { label: 'Cizí jazyky', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 48, text: 'Jazyková katedra. Porota se střídá ve čtyřech jazycích a jeden z nich si možná vymyslela.' },
  umeni: { label: 'Umění', years: 5, exam: 'vysoka', title: 'MgA.', minInt: 40, text: 'Akademie umění. Před tebou někdo hrál hodinu kámen. Vzali ho.' },
  zemedelstvi: { label: 'Zemědělství a lesnictví', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 42, text: 'Zemědělská univerzita. Poznávačka plodin začíná řepkou a končí taky řepkou.' },
  sport: { label: 'Tělesná výchova', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 36, text: 'Fakulta sportu. Přijímačky mají šplh, bazén a jednu větu o motivaci.' },
  doktorat: { label: 'Doktorské studium', years: 4, exam: 'vysoka', title: 'Ph.D.', minInt: 74, text: 'Školitel má kancelář plnou papírů a pod nimi prý stůl. „Téma si najděte, peníze nejsou,“ vítá tě.' },
};

const EDUCATION_RANK = { zadne: 0, zakladni: 1, vyucen: 2, maturita: 3, vysoka: 4 };

const STUDY_ACTIONS_VS = {
  studovat: {
    label: 'Ležet ve skriptech', hint: 'Lepší prospěch a inteligence, méně zábavy', icon: BookOpen,
    outcomes: [
      { w: 3, text: 'Semestr jsi {strávil|strávila} v knihovně. Paní knihovnice ti nosí čaj.', fx: { prospech: 15, inteligence: 3, stesti: -5 } },
      { w: 1, text: 'Vypracoval{|a} jsi otázky ke zkoušce tak dobře, že podle nich studuje celý ročník.', fx: { prospech: 17, inteligence: 4, stesti: 2 } },
    ],
  },
  bavit: {
    label: 'Užívat si studentský život', hint: 'Více štěstí, prospěch a peněženka utrpí', icon: PartyPopper,
    outcomes: [
      { w: 3, text: 'Studentský klub znáš líp než posluchárnu. Barman ti říká jménem.', fx: { prospech: -8, stesti: 10, zdravi: -3, penize: -4000, kamarad: 4 } },
      { w: 1, text: 'Na majálesu tě zvolili {králem|královnou}. Do životopisu se to nehodí, ale stejně to tam máš.', fx: { prospech: -6, stesti: 13, penize: -3000, vzhled: 2, kamaradNovy: true } },
    ],
  },
  zaskolu: {
    label: 'Vynechávat přednášky', hint: 'Klid teď, zkouškové později', icon: DoorOpen,
    outcomes: [
      { w: 3, text: 'Ranní přednášky jsi {prospal|prospala}. Profesor si myslí, že studuješ dálkově.', fx: { prospech: -13, stesti: 6, zdravi: 2 } },
      { w: 1, text: 'K profesorovi jsi {přišel|přišla} poprvé až na zkoušku a {spletl|spletla} sis ho se školníkem.', fx: { prospech: -18, stesti: -2 } },
    ],
  },
};

/* --- Trh práce ---
   plat = hrubá měsíční mzda při nástupu, zebricek = [mužský název, ženský název, násobek nástupního platu]
   odpovedi = [text, šance na přijetí v %] */
const JOBS = {
  kino: {
    brigada: true, minEdu: 'zadne', minInt: 0, plat: 9000, firma: 'Kino Světozor',
    zebricek: [['Brigádník v kině', 'Brigádnice v kině', 1], ['Vedoucí směny v kině', 'Vedoucí směny v kině', 1.3]],
    otazka: 'Host chce vrátit popcorn, protože je „moc hlučný“. Co uděláš?',
    odpovedi: [['S úsměvem mu nabídnu tišší nachos', 95], ['Popcorn sním před ním', 35], ['Pustím mu film bez zvuku', 60]],
  },
  kuryr: {
    brigada: true, minEdu: 'zadne', minInt: 0, plat: 11000, firma: 'Jídlo do pěti pater',
    zebricek: [['Kurýr na kole', 'Kurýrka na kole', 1], ['Hlavní kurýr', 'Hlavní kurýrka', 1.3]],
    otazka: 'Zákazník bydlí v pátém patře a výtah nejede. Jak to vyřešíš?',
    odpovedi: [['Poprosím ho, ať spustí košík na provaze', 45], ['Vyběhnu to, aspoň ušetřím za posilovnu', 95], ['Sním to v mezipatře', 10]],
  },
  pokladni: {
    minEdu: 'zadne', minInt: 0, plat: 28500, firma: 'Samoobsluha U Žirafy',
    zebricek: [['Pokladní', 'Pokladní', 1], ['Vedoucí pokladen', 'Vedoucí pokladen', 1.25], ['Vedoucí prodejny', 'Vedoucí prodejny', 1.7]],
    otazka: 'Ve frontě stojí dvacet lidí a paní vpředu hledá drobné. Co jí řekneš?',
    odpovedi: [['„Paní, my tady dneska taky končíme.“', 30], ['Začnu nahlas odpočítávat', 15], ['„V klidu, a kartičku máte?“', 92]],
  },
  skladnik: {
    minEdu: 'zakladni', minInt: 0, minZdravi: 40, plat: 32000, firma: 'Logistika D1',
    zebricek: [['Skladník', 'Skladnice', 1], ['Mistr směny', 'Mistrová směny', 1.3], ['Vedoucí skladu', 'Vedoucí skladu', 1.75]],
    otazka: 'Jak správně zvedneš třicetikilovou krabici?',
    odpovedi: [['Z podřepu, s rovnými zády', 93], ['Zavolám kolegu a budu radit', 50], ['Trhnutím a s výkřikem', 20]],
  },
  kuchar: {
    minEdu: 'vyucen', minInt: 0, plat: 34000, firma: 'Hostinec Na Růžku',
    zebricek: [['Kuchař', 'Kuchařka', 1], ['Zástupce šéfkuchaře', 'Zástupkyně šéfkuchaře', 1.3], ['Šéfkuchař', 'Šéfkuchařka', 1.8]],
    otazka: 'Kolik knedlíků patří ke svíčkové?',
    odpovedi: [['Jeden, kvůli kaloriím', 15], ['Šest a jeden přidat', 94], ['Podle toho, kolik jich zbylo od včera', 45]],
  },
  automechanik: {
    minEdu: 'vyucen', minInt: 20, plat: 39000, firma: 'Autoservis Bouchal',
    zebricek: [['Automechanik', 'Automechanička', 1], ['Diagnostik', 'Diagnostička', 1.3], ['Vedoucí servisu', 'Vedoucí servisu', 1.7]],
    otazka: 'Zákazník říká, že mu auto „dělá takový ten zvuk“. Jak postupuješ?',
    odpovedi: [['Poprosím ho, ať zvuk předvede, a pak auto projedu', 94], ['Zesílím rádio', 30], ['Vyměním rovnou motor', 25]],
  },
  instalater: {
    minEdu: 'vyucen', minInt: 20, plat: 45000, firma: 'Voda, topo, Vopička',
    zebricek: [['Instalatér', 'Instalatérka', 1], ['Samostatný instalatér', 'Samostatná instalatérka', 1.35], ['Mistr instalatér', 'Mistrová instalatérka', 1.9]],
    otazka: 'Kdy přijdeš k zákazníkovi, když ti v pondělí volá, že mu teče voda?',
    odpovedi: [['Ve čtvrtek. Možná.', 55], ['Hned, a řeknu mu, kde zavřít hlavní uzávěr', 95], ['Až doteče', 10]],
  },
  tramvajak: {
    minEdu: 'zakladni', minInt: 25, minAge: 21, flag: 'ridicak', plat: 44000, firma: 'Dopravní podnik',
    zebricek: [['Řidič tramvaje', 'Řidička tramvaje', 1], ['Instruktor řidičů', 'Instruktorka řidičů', 1.25], ['Dispečer dopravy', 'Dispečerka dopravy', 1.5]],
    otazka: 'Na zastávku dobíhá babička s taškou. Dveře se už zavírají.',
    odpovedi: [['Počkám a ještě pozdravím', 93], ['Cinknu a ujedu', 40], ['Jízdní řád nezná bratra', 55]],
  },
  urednik: {
    minEdu: 'maturita', minInt: 30, plat: 35000, firma: 'Městský úřad',
    zebricek: [['Úředník', 'Úřednice', 1], ['Vedoucí oddělení', 'Vedoucí oddělení', 1.4], ['Tajemník úřadu', 'Tajemnice úřadu', 2.1]],
    otazka: 'Občan přišel pět minut před koncem úředních hodin s třemi formuláři.',
    odpovedi: [['Zatáhnu roletku', 35], ['Pošlu ho pro kolek do jiné budovy', 50], ['Odbavím ho, formuláře nekoušou', 90]],
  },
  ucetni: {
    minEdu: 'maturita', minInt: 45, plat: 42000, firma: 'Účto Má dáti',
    zebricek: [['Účetní', 'Účetní', 1], ['Hlavní účetní', 'Hlavní účetní', 1.4], ['Finanční ředitel', 'Finanční ředitelka', 2.6]],
    otazka: 'Rozvaha nesedí o jednu korunu. Co s tím?',
    odpovedi: [['Doplatím ji ze svého', 45], ['Najdu ji, i kdyby to trvalo do rána', 95], ['Zaokrouhlím nahoru', 20]],
  },
  policista: {
    minEdu: 'maturita', minInt: 35, minZdravi: 60, plat: 47000, firma: 'Policie ČR',
    zebricek: [['Policista', 'Policistka', 1], ['Inspektor', 'Inspektorka', 1.3], ['Kriminalista', 'Kriminalistka', 1.6], ['Vedoucí obvodního oddělení', 'Vedoucí obvodního oddělení', 2.1]],
    otazka: 'Zastavíš auto a za volantem sedí tvůj bývalý učitel tělocviku. Jel o třicet víc.',
    odpovedi: [['Nechám ho udělat dvacet dřepů', 45], ['Dostane pokutu jako každý jiný', 94], ['Mávnu rukou, {měl|měla} jsem u něj jedničku', 15]],
  },
  vojak: {
    minEdu: 'vyucen', minInt: 20, minZdravi: 60, maxAge: 45, plat: 42000, firma: 'Armáda ČR',
    zebricek: [['Vojín', 'Vojínka', 1], ['Desátník', 'Desátnice', 1.15], ['Rotmistr', 'Rotmistryně', 1.4], ['Poručík', 'Poručice', 1.75], ['Kapitán', 'Kapitánka', 2.1], ['Plukovník', 'Plukovnice', 2.9], ['Generál', 'Generálka', 4]],
    otazka: 'Rotmistr ti ukáže zeď a řekne, ať ji přesuneš o metr doleva.',
    odpovedi: [['Provedu, a zeptám se do kdy', 94], ['Upozorním ho, že je nosná', 60], ['Přesunu rotmistra o metr doprava', 25]],
  },
  detektiv: {
    minEdu: 'vyucen', minInt: 50, plat: 52000, firma: 'vlastní praxe', praxe: 'policista', praxeText: 'Vyžaduje praxi u policie',
    zebricek: [['Soukromý detektiv', 'Soukromá detektivka', 1], ['Vyhledávaný detektiv', 'Vyhledávaná detektivka', 1.6], ['Legenda oboru', 'Legenda oboru', 2.6]],
    otazka: 'První klientka tvrdí, že její muž není její muž. Co uděláš?',
    odpovedi: [['Požádám o fotku obou mužů', 88], ['Zeptám se muže', 55], ['Nasadím si falešný knír', 70]],
  },
  trener: {
    minEdu: 'zakladni', minInt: 25, plat: 78000, firma: 'HC Kometa Horní Dolní', praxe: 'hokejista', praxeText: 'Vyžaduje hokejovou kariéru',
    zebricek: [['Asistent trenéra', 'Asistentka trenéra', 1], ['Hlavní trenér', 'Hlavní trenérka', 1.8], ['Trenér reprezentace', 'Trenérka reprezentace', 3]],
    otazka: 'Tým prohrává 0:4 a v kabině je ticho. Co řekneš?',
    odpovedi: [['Nic. Rozdám pomeranče', 72], ['Teď si sednu a budete mluvit vy', 88], ['Rozkopnu koš, ale opatrně', 60]],
  },
  havir: {
    minEdu: 'zakladni', minInt: 0, minZdravi: 60, plat: 56000, firma: 'Důl Naděje', mesto: ['prumysl'],
    zebricek: [['Horník', 'Hornice', 1], ['Předák směny', 'Předačka směny', 1.35], ['Důlní mistr', 'Důlní mistrová', 1.8]],
    otazka: 'Fáráš poprvé. Kolega ti podává helmu a svačinu. Co řekneš?',
    odpovedi: [['„Zdař Bůh!“ a jdu za ním', 94], ['Kde je tu výtah nahoru?', 40], ['Je v té svačině cibule?', 65]],
  },
  pruvodce: {
    minEdu: 'maturita', minInt: 40, plat: 39000, firma: 'Prohlídky S deštníkem', mesto: ['velkomesto'],
    zebricek: [['Průvodce městem', 'Průvodkyně městem', 1], ['Hlavní průvodce', 'Hlavní průvodkyně', 1.35], ['Majitel deštníku', 'Majitelka deštníku', 2]],
    otazka: 'Turista se ptá, kdo postavil ten nový panelák. Skupina čeká.',
    odpovedi: [['Vymyslím stavitele i jeho tragickou lásku', 82], ['Přiznám, že nevím, a zjistím to', 90], ['Karel IV.', 55]],
  },
  laznar: {
    minEdu: 'vyucen', minInt: 15, plat: 37000, firma: 'Lázně Třináctý pramen', mesto: ['lazne'],
    zebricek: [['Lázeňský masér', 'Lázeňská masérka', 1], ['Vedoucí procedur', 'Vedoucí procedur', 1.4], ['Ředitel lázní', 'Ředitelka lázní', 2.4]],
    otazka: 'Host usnul v bahenní lázni a chrápe. Další čeká.',
    odpovedi: [['Potichu přitopím a vzbudím ho čajem', 92], ['Přisypu bahno', 25], ['Nabídnu čekajícímu místo vedle', 60]],
  },
  traktorista: {
    minEdu: 'zakladni', minInt: 0, plat: 36000, firma: 'Družstvo Zelená lhota', mesto: ['vesnice'],
    zebricek: [['Traktorista', 'Traktoristka', 1], ['Vedoucí mechanizace', 'Vedoucí mechanizace', 1.35], ['Předseda družstva', 'Předsedkyně družstva', 2.3]],
    otazka: 'Za traktorem jede kolona třiceti aut a troubí. Co ty?',
    odpovedi: [['Na první louce uhnu a zamávám', 93], ['Zatroubím taky', 50], ['Zpomalím, ať vidí krajinu', 35]],
  },
  vinar: {
    minEdu: 'vyucen', minInt: 25, plat: 41000, firma: 'Sklep U Tří hroznů', mesto: ['Znojmo'],
    zebricek: [['Vinař', 'Vinařka', 1], ['Sklepmistr', 'Sklepmistrová', 1.5], ['Majitel vinařství', 'Majitelka vinařství', 2.6]],
    otazka: 'Zákaznice chce k rybě něco, co jí nepřekazí romantický večer.',
    odpovedi: [['Doporučím suchý veltlín', 93], ['Krabici růžového', 45], ['Pivo', 30]],
  },
  makler: {
    minEdu: 'maturita', minInt: 35, minVzhled: 45, plat: 43000, firma: 'Reality Snový domov',
    zebricek: [['Realitní makléř', 'Realitní makléřka', 1], ['Senior makléř', 'Senior makléřka', 1.6], ['Ředitel pobočky', 'Ředitelka pobočky', 2.5]],
    otazka: 'Jak popíšeš sklep bez oken o výměře 14 m²?',
    odpovedi: [['Sklep bez oken, 14 m²', 50], ['Útulný ateliér s intimní atmosférou', 92], ['Bunkr', 35]],
  },
  grafik: {
    minEdu: 'maturita', minInt: 40, plat: 41000, firma: 'Studio Větší logo',
    zebricek: [['Grafik', 'Grafička', 1], ['Senior grafik', 'Senior grafička', 1.4], ['Umělecký ředitel', 'Umělecká ředitelka', 2.1]],
    otazka: 'Klient chce logo „větší, ale zároveň menší“. Jak odpovíš?',
    odpovedi: [['Pošlu mu stejné logo pojmenované final_final2', 75], ['Doporučím mu očního', 20], ['Zeptám se, co má logo říkat, a ukážu dvě varianty', 95]],
  },
  programator: {
    minEdu: 'maturita', minInt: 70, obory: ['informatika'], obejit: 82, plat: 74000, firma: 'Bajt & syn',
    zebricek: [['Programátor', 'Programátorka', 1], ['Senior programátor', 'Senior programátorka', 1.5], ['Softwarový architekt', 'Softwarová architektka', 2], ['Technický ředitel', 'Technická ředitelka', 3]],
    otazka: 'Produkce spadla v pátek v 16:55. Co uděláš jako první?',
    odpovedi: [['Podívám se, co se naposledy nasadilo, a vrátím to', 95], ['Vypnu notifikace', 25], ['Zkusím to vypnout a zapnout', 60]],
  },
  ucitel: {
    minEdu: 'vysoka', minInt: 42, obory: ['pedagogika', 'sport', 'jazyky'], plat: 46000, firma: 'ZŠ Komenského',
    zebricek: [['Učitel', 'Učitelka', 1], ['Zástupce ředitele', 'Zástupkyně ředitele', 1.3], ['Ředitel školy', 'Ředitelka školy', 1.7]],
    otazka: 'Žák tvrdí, že úkol sežral pes. Pes sedí vedle něj a kroutí hlavou.',
    odpovedi: [['Pětka pro oba', 40], ['Úkol donese zítra a pes jako svědek', 93], ['Zavolám veterináře', 50]],
  },
  novinar: {
    minEdu: 'vysoka', minInt: 46, obory: ['filozofie'], plat: 43000, firma: 'Denní zrcadlo',
    zebricek: [['Redaktor', 'Redaktorka', 1], ['Reportér', 'Reportérka', 1.35], ['Šéfredaktor', 'Šéfredaktorka', 2.2]],
    otazka: 'Máš skvělou zprávu, ale jen z jednoho anonymního zdroje.',
    odpovedi: [['Vydám ji s otazníkem v titulku', 40], ['Přidám „ŠOK!“ a jdu na oběd', 25], ['Ověřím ji ještě z jiného zdroje', 95]],
  },
  stavar: {
    minEdu: 'vysoka', minInt: 55, obory: ['stavebnictvi'], plat: 57000, firma: 'Mosty a tunely',
    zebricek: [['Stavební inženýr', 'Stavební inženýrka', 1], ['Stavbyvedoucí', 'Stavbyvedoucí', 1.4], ['Ředitel výstavby', 'Ředitelka výstavby', 2.3]],
    otazka: 'Oprava dálnice má půlroční zpoždění. Co navrhneš?',
    odpovedi: [['Další omezení, ať to vypadá, že se pracuje', 45], ['Přeplánovat práce na noční směny', 94], ['Přejmenovat zpoždění na etapu', 60]],
  },
  analytik: {
    minEdu: 'vysoka', minInt: 55, obory: ['ekonomie'], plat: 60000, firma: 'Banka Jistota',
    zebricek: [['Finanční analytik', 'Finanční analytička', 1], ['Senior analytik', 'Senior analytička', 1.5], ['Ředitel divize', 'Ředitelka divize', 2.8]],
    otazka: 'Graf klesá. Jak to vysvětlíš vedení?',
    odpovedi: [['Otočím graf', 45], ['Řeknu proč a co s tím navrhuju', 95], ['„Záporný růst“', 65]],
  },
  manazer: {
    minEdu: 'vysoka', minInt: 58, plat: 66000, firma: 'Synergie Holding',
    zebricek: [['Projektový manažer', 'Projektová manažerka', 1], ['Vedoucí divize', 'Vedoucí divize', 1.7], ['Generální ředitel', 'Generální ředitelka', 4]],
    otazka: 'Kde se vidíte za pět let?',
    odpovedi: [['Na vaší židli', 60], ['Na pláži', 20], ['Povedu tým, který za sebou má tři hotové projekty', 94]],
  },
  pravnik: {
    minEdu: 'vysoka', minInt: 68, obory: ['prava'], plat: 64000, firma: 'Kancelář Paragraf a partneři',
    zebricek: [['Advokátní koncipient', 'Advokátní koncipientka', 1], ['Advokát', 'Advokátka', 1.8], ['Partner v kanceláři', 'Partnerka v kanceláři', 3.6]],
    otazka: 'Klient se tě ptá, jestli jeho případ vyhrajete.',
    odpovedi: [['„Stoprocentně!“', 30], ['„To záleží,“ a vysvětlím mu na čem', 95], ['Vystavím fakturu za dotaz', 65]],
  },
  lekar: {
    minEdu: 'vysoka', minInt: 74, obory: ['medicina'], plat: 72000, firma: 'Krajská nemocnice',
    zebricek: [['Lékař', 'Lékařka', 1], ['Lékař s atestací', 'Lékařka s atestací', 1.6], ['Primář', 'Primářka', 2.4]],
    otazka: 'Pacient si nemoc našel na internetu a trvá na tom, že má tropickou horečku z Berouna.',
    odpovedi: [['V klidu ho vyšetřím a vysvětlím mu nález', 95], ['Pošlu ho do Berouna', 35], ['Najdu si to na internetu taky', 25]],
  },
  /* --- Další brigády --- */
  hranolky: {
    brigada: true, minEdu: 'zadne', minInt: 0, plat: 9500, firma: 'Bistro Mastný papír',
    zebricek: [['Brigádník u fritézy', 'Brigádnice u fritézy', 1], ['Vedoucí fritézy', 'Vedoucí fritézy', 1.3]],
    otazka: 'Zákazník chce hranolky bez brambor. Co mu dáš?',
    odpovedi: [['Prázdný sáček a kečup', 70], ['Nabídnu mu smažený sýr', 95], ['Dlouhý pohled', 30]],
  },
  tabor: {
    brigada: true, minEdu: 'zadne', minInt: 0, plat: 10000, firma: 'Tábor Komáří louka',
    zebricek: [['Oddílový vedoucí', 'Oddílová vedoucí', 1], ['Hlavní vedoucí tábora', 'Hlavní vedoucí tábora', 1.4]],
    otazka: 'Ve dvě ráno klepe na stan malý Kuba, že slyšel medvěda.',
    odpovedi: [['Jdu se podívat, je to kuchař', 95], ['Řeknu mu, ať medvěda pozdravuje', 55], ['Zavřu stan', 20]],
  },
  plavcik: {
    brigada: true, minEdu: 'zadne', minInt: 0, minZdravi: 60, plat: 12000, firma: 'Koupaliště Žabinec',
    zebricek: [['Plavčík', 'Plavčice', 1], ['Hlavní plavčík', 'Hlavní plavčice', 1.35]],
    otazka: 'Pán v protějším rohu bazénu mává. Topí se, nebo zdraví?',
    odpovedi: [['Skočím pro něj hned', 92], ['Zamávám zpátky', 35], ['Písknu a počkám, co udělá', 60]],
  },
  /* --- Obchod a služby --- */
  obchodnik: {
    minEdu: 'maturita', minInt: 30, flag: 'ridicak', plat: 46000, firma: 'Vysavače Bouřka',
    zebricek: [['Obchodní zástupce', 'Obchodní zástupkyně', 1], ['Regionální obchodník', 'Regionální obchodnice', 1.45], ['Obchodní ředitel', 'Obchodní ředitelka', 2.6]],
    otazka: 'Paní ve dveřích říká, že už dva vysavače má. Co ty?',
    odpovedi: [['Zeptám se, jestli jsou spokojené', 90], ['Prodám jí třetí, na chalupu', 75], ['Vysypu jí na koberec hlínu', 25]],
  },
  recepcni: {
    minEdu: 'maturita', minInt: 25, plat: 33000, firma: 'Hotel U Zlaté sprchy',
    zebricek: [['Recepční', 'Recepční', 1], ['Vedoucí recepce', 'Vedoucí recepce', 1.35], ['Ředitel hotelu', 'Ředitelka hotelu', 2.4]],
    otazka: 'Host si stěžuje, že z okna nevidí moře. Hotel stojí v Pardubicích.',
    odpovedi: [['Nabídnu pokoj s výhledem na Labe', 94], ['Poradím mu silnější brýle', 30], ['Omluvím se za moře', 65]],
  },
  kadernik: {
    minEdu: 'vyucen', minInt: 0, plat: 32000, firma: 'Salon Střih a drb', kval: { skoly: ['krasa'], kurzy: ['krasa'] },
    zebricek: [['Kadeřník', 'Kadeřnice', 1], ['Stylista', 'Stylistka', 1.5], ['Majitel salonu', 'Majitelka salonu', 2.3]],
    otazka: 'Zákaznice ukazuje fotku herečky. Vlasů má třetinu.',
    odpovedi: [['Navrhnu střih, který jí vážně sedne', 94], ['Slíbím zázrak', 40], ['Ostříhám herečku', 15]],
  },
  /* --- Jídlo a pití --- */
  cisnik: {
    minEdu: 'zakladni', minInt: 0, plat: 30000, firma: 'Restaurace Na Statku',
    zebricek: [['Číšník', 'Servírka', 1], ['Vrchní', 'Vrchní', 1.4], ['Provozní restaurace', 'Provozní restaurace', 1.9]],
    otazka: 'Stůl dvanáct hlásí v polévce vlas. Kuchař je holohlavý.',
    odpovedi: [['Omluvím se a přinesu novou', 95], ['Přivedu kuchaře jako důkaz', 60], ['Vlas naúčtuju', 10]],
  },
  barista: {
    minEdu: 'zakladni', minInt: 10, plat: 33000, firma: 'Kavárna Druhý šálek', kval: { skoly: ['kuchar'], kurzy: ['barista'] },
    zebricek: [['Barista', 'Baristka', 1], ['Vedoucí kavárny', 'Vedoucí kavárny', 1.4], ['Mistr pražírny', 'Mistrová pražírny', 2]],
    otazka: 'Host si objedná „normální kafe“. Máte jich čtrnáct druhů.',
    odpovedi: [['Zeptám se, jestli s mlékem', 94], ['Přednáška o Etiopii', 35], ['Turka do hrnku po dědovi', 72]],
  },
  /* --- Řemesla --- */
  zednik: {
    minEdu: 'zakladni', minInt: 0, minZdravi: 50, plat: 41000, firma: 'Stavby Křivánek',
    zebricek: [['Zedník', 'Zednice', 1], ['Parťák na stavbě', 'Parťačka na stavbě', 1.35], ['Stavební mistr', 'Stavební mistrová', 1.8]],
    otazka: 'Zeď je křivá. Majitel přijde za hodinu.',
    odpovedi: [['Zbourám ji a postavím rovnou', 90], ['Zavěsím na ni křivý obraz', 45], ['Řeknu, že je křivý dům', 30]],
  },
  elektrikar: {
    minEdu: 'vyucen', minInt: 30, plat: 48000, firma: 'Elektro Jiskra', kval: { skoly: ['elektro', 'prumyslovka'], kurzy: ['elektro'] },
    zebricek: [['Elektrikář', 'Elektrikářka', 1], ['Revizní technik', 'Revizní technička', 1.45], ['Vedoucí montáží', 'Vedoucí montáží', 1.9]],
    otazka: 'Ze zdi trčí tři dráty a všechny jsou hnědé. Co uděláš?',
    odpovedi: [['Vypnu jistič a změřím je', 95], ['Olíznu prst', 5], ['Zeptám se majitele, který kope', 40]],
  },
  truhlar: {
    minEdu: 'vyucen', minInt: 15, plat: 38000, firma: 'Truhlářství Suk', kval: { skoly: ['stavba'], kurzy: ['truhlar'] },
    zebricek: [['Truhlář', 'Truhlářka', 1], ['Mistr truhlář', 'Mistrová truhlářka', 1.45], ['Restaurátor nábytku', 'Restaurátorka nábytku', 2.1]],
    otazka: 'Skříň je o dva centimetry větší než výklenek.',
    odpovedi: [['Zabrousím a dořežu na místě', 93], ['Zvětším výklenek kladivem', 40], ['Prodám skříň i s bytem', 20]],
  },
  svarec: {
    minEdu: 'zakladni', minInt: 10, minZdravi: 45, plat: 52000, firma: 'Ocelárna Pevný spoj', kval: { kurzy: ['svarec'] },
    zebricek: [['Svářeč', 'Svářečka', 1], ['Svářeč potrubí', 'Svářečka potrubí', 1.4], ['Svářečský inspektor', 'Svářečská inspektorka', 1.8]],
    otazka: 'Mistr chce svár, který vydrží sto let. Co se zeptáš?',
    odpovedi: [['Jaký materiál a jakou tloušťku', 95], ['Kdo to za sto let přijde zkontrolovat', 60], ['Jestli mám brýle vůbec potřebovat', 5]],
  },
  /* --- Doprava --- */
  kamion: {
    minEdu: 'zakladni', minInt: 10, minAge: 21, flag: 'ridicak', plat: 55000, firma: 'Transport Pomalu dál', kval: { kurzy: ['nakladak'] },
    zebricek: [['Řidič kamionu', 'Řidička kamionu', 1], ['Mezinárodní řidič', 'Mezinárodní řidička', 1.35], ['Vedoucí dopravy', 'Vedoucí dopravy', 1.7]],
    otazka: 'Navigace tě posílá pod most vysoký tři metry. Kamion má čtyři.',
    odpovedi: [['Zastavím a najdu objížďku', 96], ['Vypustím trochu pneumatiky', 35], ['Rozjedu se víc', 3]],
  },
  strojvedouci: {
    minEdu: 'maturita', minInt: 35, minAge: 20, minZdravi: 50, plat: 56000, firma: 'České dráhy opožděné',
    zebricek: [['Strojvedoucí', 'Strojvedoucí', 1], ['Strojvedoucí rychlíku', 'Strojvedoucí rychlíku', 1.3], ['Vedoucí depa', 'Vedoucí depa', 1.7]],
    otazka: 'Na trati stojí kráva a cestující mají přípoj.',
    odpovedi: [['Zastavím, zahoukám a ohlásím to', 95], ['Vystoupím a domluvím jí', 60], ['Vyhlásím výluku', 50]],
  },
  palubni: {
    minEdu: 'maturita', minInt: 30, minVzhled: 45, plat: 47000, firma: 'Aerolinky Racek', kval: { skoly: ['gymnazium', 'obchodka'], kurzy: ['anglictina'], obory: ['jazyky'] },
    zebricek: [['Palubní průvodčí', 'Palubní průvodčí', 1], ['Vedoucí kabiny', 'Vedoucí kabiny', 1.4], ['Instruktor posádek', 'Instruktorka posádek', 1.8]],
    otazka: 'Cestující chce otevřít okénko, protože je mu horko.',
    odpovedi: [['Přinesu vodu a pustím větrák', 96], ['Řeknu, že se zaseklo', 70], ['Podám mu kladívko', 2]],
  },
  pilot: {
    minEdu: 'maturita', minInt: 65, minAge: 21, minZdravi: 65, maxAge: 55, plat: 128000, firma: 'Aerolinky Racek', kval: { kurzy: ['pilot'] },
    zebricek: [['Druhý pilot', 'Druhá pilotka', 1], ['Kapitán letadla', 'Kapitánka letadla', 1.7], ['Šéfpilot', 'Šéfpilotka', 2.2]],
    otazka: 'Za okny je mlha a vedle tebe usnul kapitán.',
    odpovedi: [['Vzbudím ho a jedeme podle přístrojů', 95], ['Usnu taky, ať je to fér', 2], ['Pustím cestujícím film o plavbě', 40]],
  },
  /* --- Bezpečnost a úřady --- */
  hasic: {
    minEdu: 'vyucen', minInt: 15, minZdravi: 70, maxAge: 45, plat: 46000, firma: 'Hasičský záchranný sbor',
    zebricek: [['Hasič', 'Hasička', 1], ['Velitel družstva', 'Velitelka družstva', 1.4], ['Velitel stanice', 'Velitelka stanice', 2]],
    otazka: 'Kočka je na stromě a paní pod ním pláče.',
    odpovedi: [['Přistavím žebřík a vezmu si rukavice', 95], ['Stříknu do koruny', 15], ['Počkám, až dostane hlad', 60]],
  },
  straznik: {
    minEdu: 'maturita', minInt: 20, minZdravi: 45, plat: 38000, firma: 'Městská policie',
    zebricek: [['Strážník', 'Strážnice', 1], ['Velitel směny', 'Velitelka směny', 1.35], ['Ředitel městské policie', 'Ředitelka městské policie', 2.2]],
    otazka: 'Auto starosty stojí na trávníku.',
    odpovedi: [['Dostane lístek jako každý', 88], ['Posunu trávník', 40], ['Vyfotím si ho na památku', 55]],
  },
  /* --- Zdraví a péče --- */
  sestra: {
    minEdu: 'maturita', minInt: 40, plat: 45000, firma: 'Krajská nemocnice', kval: { skoly: ['zdravka'], obory: ['medicina'] },
    zebricek: [['Zdravotní bratr', 'Zdravotní sestra', 1], ['Staniční bratr', 'Staniční sestra', 1.35], ['Hlavní bratr nemocnice', 'Hlavní sestra nemocnice', 1.9]],
    otazka: 'Pacient tvrdí, že injekci dostal už včera. A že tedy dnes ne.',
    odpovedi: [['Podívám se do karty a vysvětlím mu to', 95], ['Řeknu, že tahle je za odměnu', 65], ['Dám ji sobě', 5]],
  },
  pecovatel: {
    minEdu: 'zakladni', minInt: 10, plat: 32000, firma: 'Domov Podzimní slunce', kval: { skoly: ['zdravka'], kurzy: ['pecovatel'] },
    zebricek: [['Pečovatel', 'Pečovatelka', 1], ['Vedoucí směny v domově', 'Vedoucí směny v domově', 1.3], ['Ředitel domova', 'Ředitelka domova', 2]],
    otazka: 'Pan Novotný tě potřetí za den vítá jako nového kolegu.',
    odpovedi: [['Potřetí se mu s radostí představím', 97], ['Opravím ho', 45], ['Řeknu mu, že je tu nový on', 25]],
  },
  zachranar: {
    minEdu: 'maturita', minInt: 45, minZdravi: 60, minAge: 21, plat: 52000, firma: 'Záchranná služba', kval: { skoly: ['zdravka'], obory: ['medicina'] },
    zebricek: [['Záchranář', 'Záchranářka', 1], ['Vedoucí výjezdu', 'Vedoucí výjezdu', 1.35], ['Vedoucí stanoviště', 'Vedoucí stanoviště', 1.75]],
    otazka: 'Volá paní, že jí nejde otevřít okurková sklenice.',
    odpovedi: [['Poradím jí po telefonu a linku uvolním', 94], ['Vyjedeme s majákem', 30], ['Zeptám se, jestli je nakládačka při vědomí', 60]],
  },
  lekarnik: {
    minEdu: 'vysoka', minInt: 58, plat: 58000, firma: 'Lékárna U Kapky', kval: { obory: ['farmacie'] },
    zebricek: [['Lékárník', 'Lékárnice', 1], ['Vedoucí lékárník', 'Vedoucí lékárnice', 1.5], ['Majitel lékárny', 'Majitelka lékárny', 2.4]],
    otazka: 'Pán chce něco na všechno.',
    odpovedi: [['Zeptám se, co ho trápí nejvíc', 95], ['Doporučím dovolenou', 60], ['Prodám mu všechno', 35]],
  },
  psycholog: {
    minEdu: 'vysoka', minInt: 58, plat: 54000, firma: 'Poradna Tak jak je', kval: { obory: ['psychologie'] },
    zebricek: [['Psycholog', 'Psycholožka', 1], ['Terapeut s praxí', 'Terapeutka s praxí', 1.7], ['Vedoucí kliniky', 'Vedoucí kliniky', 2.6]],
    otazka: 'Klient hodinu mlčí. Pak řekne, že to pomohlo.',
    odpovedi: [['Poděkuju a objednám ho na příště', 90], ['Taky mlčím', 75], ['Naúčtuju slova, která chyběla', 15]],
  },
  veterinar: {
    minEdu: 'vysoka', minInt: 62, plat: 55000, firma: 'Veterina Tlapka', kval: { obory: ['veterina'] },
    zebricek: [['Veterinář', 'Veterinářka', 1], ['Chirurg zvířat', 'Chirurgyně zvířat', 1.6], ['Majitel kliniky', 'Majitelka kliniky', 2.8]],
    otazka: 'Papoušek pacient ti sprostě nadává.',
    odpovedi: [['Vyšetřím ho a zeptám se, kdo ho to učil', 94], ['Odpovím mu stejně', 50], ['Pošlu ho k logopedovi', 45]],
  },
  /* --- Školství a kultura --- */
  vychovatel: {
    minEdu: 'maturita', minInt: 25, plat: 34000, firma: 'MŠ Sluníčko',
    zebricek: [['Učitel v mateřské škole', 'Učitelka v mateřské škole', 1], ['Vedoucí učitel MŠ', 'Vedoucí učitelka MŠ', 1.3], ['Ředitel školky', 'Ředitelka školky', 1.7]],
    otazka: 'Pětadvacet dětí, jedna houpačka.',
    odpovedi: [['Uděláme vláček a střídáme se', 95], ['Sednu si na ni', 40], ['Losování u notáře', 45]],
  },
  knihovnik: {
    minEdu: 'maturita', minInt: 45, plat: 32000, firma: 'Městská knihovna',
    zebricek: [['Knihovník', 'Knihovnice', 1], ['Vedoucí oddělení knih', 'Vedoucí oddělení knih', 1.3], ['Ředitel knihovny', 'Ředitelka knihovny', 1.9]],
    otazka: 'Čtenář hledá „tu modrou knihu“.',
    odpovedi: [['Zeptám se, o čem byla', 93], ['Podám mu první modrou', 65], ['Pšššt', 50]],
  },
  fotograf: {
    minEdu: 'zakladni', minInt: 20, plat: 36000, firma: 'Ateliér Úsměv', kval: { skoly: ['umelecka'], kurzy: ['foto'], obory: ['umeni'] },
    zebricek: [['Fotograf', 'Fotografka', 1], ['Svatební fotograf', 'Svatební fotografka', 1.6], ['Módní fotograf', 'Módní fotografka', 2.8]],
    otazka: 'Nevěsta má na každé fotce zavřené oči.',
    odpovedi: [['Vyfotím ještě sto dalších', 88], ['Pojmenuju to Zasněná', 78], ['Oči domaluju', 40]],
  },
  tlumocnik: {
    minEdu: 'maturita', minInt: 50, plat: 47000, firma: 'Agentura Babylon', kval: { kurzy: ['anglictina'], obory: ['jazyky'] },
    zebricek: [['Tlumočník', 'Tlumočnice', 1], ['Soudní tlumočník', 'Soudní tlumočnice', 1.5], ['Tlumočník v Bruselu', 'Tlumočnice v Bruselu', 2.9]],
    otazka: 'Ministr řekl vtip, který nejde přeložit.',
    odpovedi: [['Řeknu: „Ministr řekl vtip, prosím smějte se.“', 95], ['Řeknu lepší', 75], ['Přeložím ho doslova', 35]],
  },
  vedec: {
    minEdu: 'vysoka', minInt: 72, plat: 58000, firma: 'Akademie věd', kval: { obory: ['doktorat'] },
    zebricek: [['Vědecký pracovník', 'Vědecká pracovnice', 1], ['Vedoucí výzkumu', 'Vedoucí výzkumu', 1.7], ['Ředitel ústavu', 'Ředitelka ústavu', 2.6]],
    otazka: 'Pokus vyšel přesně naopak, než mělo vyjít.',
    odpovedi: [['Zopakuju ho a napíšu o tom', 95], ['Otočím graf', 25], ['Přejmenuju hypotézu', 45]],
  },
  /* --- Technika --- */
  tester: {
    minEdu: 'maturita', minInt: 45, plat: 48000, firma: 'Bajt & syn', kval: { skoly: ['prumyslovka'], kurzy: ['kod'], obory: ['informatika'] },
    zebricek: [['Tester aplikací', 'Testerka aplikací', 1], ['Vedoucí testování', 'Vedoucí testování', 1.5], ['Ředitel kvality', 'Ředitelka kvality', 2.2]],
    otazka: 'Vývojář tvrdí, že u něj na počítači to funguje.',
    odpovedi: [['Sepíšu přesný postup, jak chybu vyvolat', 95], ['Navrhnu poslat zákazníkům jeho počítač', 80], ['Uvěřím mu', 20]],
  },
  sitar: {
    minEdu: 'maturita', minInt: 50, plat: 54000, firma: 'Sítě bez děr', kval: { skoly: ['prumyslovka'], obory: ['informatika'] },
    zebricek: [['Správce sítě', 'Správkyně sítě', 1], ['Hlavní správce sítě', 'Hlavní správkyně sítě', 1.45], ['Vedoucí infrastruktury', 'Vedoucí infrastruktury', 2.1]],
    otazka: 'Celé patro nemá internet a paní uklízečka drží kabel.',
    odpovedi: [['Poděkuju jí a kabel zapojím', 95], ['Svolám krizový štáb', 45], ['Vyhlásím den bez obrazovek', 50]],
  },
  konstrukter: {
    minEdu: 'vysoka', minInt: 58, plat: 61000, firma: 'Strojírny Ozubené kolo', kval: { obory: ['strojirenstvi'] },
    zebricek: [['Konstruktér', 'Konstruktérka', 1], ['Hlavní konstruktér', 'Hlavní konstruktérka', 1.6], ['Technický ředitel strojíren', 'Technická ředitelka strojíren', 2.7]],
    otazka: 'Po složení stroje zbyly tři šrouby.',
    odpovedi: [['Rozeberu ho a najdu, kam patří', 95], ['Schovám je do šuplíku', 25], ['Nazvu to úsporou', 45]],
  },
  architekt: {
    minEdu: 'vysoka', minInt: 60, plat: 56000, firma: 'Ateliér Pravý úhel', kval: { obory: ['architektura'] },
    zebricek: [['Architekt', 'Architektka', 1], ['Hlavní architekt', 'Hlavní architektka', 1.8], ['Majitel ateliéru', 'Majitelka ateliéru', 3.2]],
    otazka: 'Klient chce moderní minimalismus. A věžičku.',
    odpovedi: [['Navrhnu dům a věžičku pro ptáky', 93], ['Dvě věžičky', 50], ['Minimalistickou věžičku', 80]],
  },
  kyber: {
    minEdu: 'maturita', minInt: 78, plat: 92000, firma: 'Štít & Heslo', kval: { kurzy: ['kod'], obory: ['informatika'] },
    zebricek: [['Specialista na kyberbezpečnost', 'Specialistka na kyberbezpečnost', 1], ['Etický hacker', 'Etická hackerka', 1.5], ['Šéf bezpečnosti', 'Šéfka bezpečnosti', 2.3]],
    otazka: 'Ředitel má heslo „heslo“. Jak mu to řekneš?',
    odpovedi: [['Pomůžu mu nastavit nové a druhý faktor', 95], ['Změním mu ho na „heslo1“', 20], ['Napíšu mu to z jeho e-mailu', 60]],
  },
  /* --- Peníze a právo --- */
  poradce: {
    minEdu: 'maturita', minInt: 30, plat: 39000, firma: 'Pojišťovna Klidný spánek', kval: { skoly: ['obchodka', 'gymnazium'], kurzy: ['ucto', 'retorika'], obory: ['ekonomie'] },
    zebricek: [['Finanční poradce', 'Finanční poradkyně', 1], ['Senior poradce', 'Senior poradkyně', 1.6], ['Ředitel poboček', 'Ředitelka poboček', 2.7]],
    otazka: 'Bývalý spolužák se tě ptá, jestli mu voláš jen kvůli pojistce.',
    odpovedi: [['Přiznám to a pozvu ho na pivo', 90], ['„Ne. Taky kvůli hypotéce.“', 65], ['Zavěsím', 20]],
  },
  notar: {
    minEdu: 'vysoka', minInt: 74, minAge: 30, plat: 96000, firma: 'Notářství Razítko', kval: { obory: ['prava'] },
    zebricek: [['Notářský kandidát', 'Notářská kandidátka', 1], ['Notář', 'Notářka', 1.8], ['Prezident notářské komory', 'Prezidentka notářské komory', 2.8]],
    otazka: 'Klient chce odkázat dům kocourovi.',
    odpovedi: [['Vysvětlím, jak zajistit péči o kocoura', 95], ['Požádám kocoura o podpis', 45], ['Zeptám se, jestli kocour nemá dluhy', 65]],
  },
  /* --- Příroda --- */
  lesnik: {
    minEdu: 'vyucen', minInt: 20, minZdravi: 45, plat: 38000, firma: 'Lesy a paseky',
    zebricek: [['Lesník', 'Lesnice', 1], ['Hajný', 'Hajná', 1.3], ['Polesný', 'Polesná', 1.8]],
    otazka: 'Houbař se ptá, kde rostou hřiby.',
    odpovedi: [['Ukážu mu cestu, tajné místo ne', 95], ['Pošlu ho do vedlejšího kraje', 60], ['„Jaké hřiby?“', 75]],
  },
  zahradnik: {
    minEdu: 'zakladni', minInt: 0, plat: 31000, firma: 'Zahradnictví Muškát',
    zebricek: [['Zahradník', 'Zahradnice', 1], ['Vedoucí zahradnictví', 'Vedoucí zahradnictví', 1.4], ['Zahradní architekt', 'Zahradní architektka', 2.2]],
    otazka: 'Zákaznici uschl kaktus. Prý ho zalévala.',
    odpovedi: [['Poradím jí umělý', 60], ['Vysvětlím zálivku a dám slevu na nový', 95], ['Držím minutu ticha', 50]],
  },
  agronom: {
    minEdu: 'vysoka', minInt: 45, plat: 52000, firma: 'Farma Pod Kopcem', kval: { obory: ['zemedelstvi'] },
    zebricek: [['Agronom', 'Agronomka', 1], ['Hlavní agronom', 'Hlavní agronomka', 1.5], ['Ředitel farmy', 'Ředitelka farmy', 2.5]],
    otazka: 'Dva měsíce nepršelo. Soused tančí na poli.',
    odpovedi: [['Přehodnotím osevní plán a zavlažování', 94], ['Přidám se', 60], ['Nabídnu sousedovi hudbu', 50]],
  },
};

const WORK_ACTIONS = {
  makat: {
    label: 'Makat naplno', hint: 'Lepší výkon a šance na povýšení, bere to síly', icon: Briefcase,
    outcomes: [
      { w: 3, text: 'V práci jsi {zůstával|zůstávala} do večera. Šéf si toho všiml, květiny doma taky.', fx: { vykon: 18, stesti: -6, zdravi: -3 } },
      { w: 1, text: 'Zachránil{|a} jsi zakázku, kterou už všichni odepsali. Přišla mimořádná odměna.', fx: { vykon: 22, stesti: 3, penize: 15000 } },
    ],
  },
  kolegove: {
    label: 'Kamarádit s kolegy', hint: 'Příjemnější práce, výkon trochu roste', icon: Users,
    outcomes: [
      { w: 3, text: 'Obědy v partě a společné nadávání na kávovar. Hned se vstává líp.', fx: { vykon: 5, stesti: 7 } },
      { w: 1, text: 'Drb u kávovaru se vrátil k tobě, jen o dost barvitější.', fx: { vykon: -4, stesti: -4 } },
    ],
  },
  ulejvat: {
    label: 'Ulejvat se', hint: 'Odpočinek za cenu výkonu', icon: Smile,
    outcomes: [
      { w: 3, text: 'Zdokonalil{|a} jsi umění tvářit se zaneprázdněně. Tabulka s barvičkami dělá divy.', fx: { vykon: -16, stesti: 8, zdravi: 3 } },
      { w: 1, text: 'Šéf tě našel spát ve skladu na kartonech. Prý si máte promluvit.', fx: { vykon: -26, stesti: -3 } },
    ],
  },
};

/* --- Obory práce --- každé povolání patří právě do jednoho */
const SEKTORY = {
  brigady: { label: 'Brigády', popis: 'Od patnácti let, jdou i při škole', icon: Clock, jobs: ['kino', 'kuryr', 'hranolky', 'tabor', 'plavcik'] },
  sluzby: { label: 'Obchod a služby', popis: 'Prodej, hotely, krása, reality', icon: Store, jobs: ['pokladni', 'skladnik', 'obchodnik', 'recepcni', 'kadernik', 'makler', 'pruvodce', 'laznar'] },
  gastro: { label: 'Jídlo a pití', popis: 'Kuchyně, kavárny, vinné sklepy', icon: Beer, jobs: ['kuchar', 'cisnik', 'barista', 'vinar'] },
  remesla: { label: 'Řemesla a průmysl', popis: 'Zlaté ručičky, zlaté hodinovky', icon: Hammer, jobs: ['automechanik', 'instalater', 'elektrikar', 'truhlar', 'zednik', 'svarec', 'havir'] },
  doprava: { label: 'Doprava', popis: 'Po kolejích, po silnici i vzduchem', icon: Car, jobs: ['tramvajak', 'kamion', 'strojvedouci', 'palubni', 'pilot'] },
  bezpecnost: { label: 'Úřady a bezpečnost', popis: 'Razítka, uniformy, sirény', icon: Shield, jobs: ['urednik', 'straznik', 'policista', 'vojak', 'hasic', 'detektiv'] },
  pece: { label: 'Zdraví a péče', popis: 'Lidé, zvířata i duše', icon: HeartPulse, jobs: ['pecovatel', 'sestra', 'zachranar', 'lekarnik', 'psycholog', 'veterinar', 'lekar'] },
  kultura: { label: 'Školství a kultura', popis: 'Děti, knihy, média a věda', icon: Library, jobs: ['vychovatel', 'ucitel', 'knihovnik', 'novinar', 'fotograf', 'tlumocnik', 'grafik', 'trener', 'vedec'] },
  technika: { label: 'Technika a počítače', popis: 'Kód, stroje, stavby', icon: Laptop, jobs: ['tester', 'sitar', 'programator', 'kyber', 'konstrukter', 'stavar', 'architekt'] },
  finance: { label: 'Peníze a právo', popis: 'Tabulky, paragrafy, obleky', icon: Scale, jobs: ['ucetni', 'poradce', 'analytik', 'manazer', 'pravnik', 'notar'] },
  priroda: { label: 'Příroda', popis: 'Čerstvý vzduch v ceně', icon: Flower2, jobs: ['zahradnik', 'lesnik', 'traktorista', 'agronom'] },
};

/* --- Kurzy a rekvalifikace --- jeden za rok, jdou i při práci */
const KURZY = {
  barista: { label: 'Kurz baristy', text: 'Mléčná pěna do tvaru srdce. Zatím spíš ledviny.', cena: 6000, min: 16, k: 'Otevře práci v kavárně', fx: { stesti: 3 } },
  krasa: { label: 'Kadeřnický kurz', text: 'Cvičná hlava přežila všechno kromě trvalé.', cena: 24000, min: 17, k: 'Otevře práci v salonu', fx: { vzhled: 3 } },
  pecovatel: { label: 'Kurz pečovatelství', text: 'Naučil{|a} ses zvedat lidi. Doslova i jinak.', cena: 9000, min: 17, k: 'Otevře práci v sociální péči', fx: { stesti: 3 } },
  foto: { label: 'Kurz fotografie', text: 'Z tisíce fotek byly tři dobré. Prý je to výborný poměr.', cena: 12000, min: 15, k: 'Otevře práci ve fotoateliéru', fx: { stesti: 4 } },
  anglictina: { label: 'Zkouška z angličtiny', text: 'Už nevoláš na cizince česky a nahlas. Rozumějí ti i potichu.', cena: 15000, min: 14, minInt: 35, k: 'Lepší pohovory, tlumočení, létání', fx: { inteligence: 3 } },
  retorika: { label: 'Kurz rétoriky', text: 'Mluvíš s rukama v bok a lidi u toho přikyvují.', cena: 14000, min: 18, k: 'Lepší pohovory a větší šance na povýšení', fx: { stesti: 3 } },
  ucto: { label: 'Kurz účetnictví', text: 'Má dáti, dal. A kdo nedal, ten zaplatí penále.', cena: 13000, min: 18, minInt: 35, k: 'Otevře finanční poradenství', fx: { inteligence: 2 } },
  truhlar: { label: 'Truhlářský kurz', text: 'Prkénko, stolička a obdiv k lidem, co mají deset prstů.', cena: 22000, min: 17, k: 'Otevře truhlářství', fx: { stesti: 4 } },
  elektro: { label: 'Elektrikářské zkoušky', text: 'Zkoušející řekl „nesahat“ a ty jsi {nesáhl|nesáhla}. Prospěl{|a} jsi.', cena: 18000, min: 18, minInt: 30, k: 'Otevře práci elektrikáře', fx: { inteligence: 2 } },
  svarec: { label: 'Svářečský průkaz', text: 'První svár vypadal jako bábovka. Ten poslední drží most.', cena: 26000, min: 18, k: 'Otevře dobře placené svařování', fx: { zdravi: -1, stesti: 3 } },
  nakladak: { label: 'Řidičák na kamion', text: 'Zacouval{|a} jsi s návěsem napoprvé. Komisař si to natočil.', cena: 48000, min: 21, ridicak: true, k: 'Otevře dálkovou dopravu', fx: { stesti: 5 } },
  kod: { label: 'Kurz programování', text: 'Tři měsíce hledání jedné závorky. Teď ji najdeš za minutu.', cena: 39000, min: 15, minInt: 50, k: 'Otevře testování a kyberbezpečnost', fx: { inteligence: 4 } },
  pilot: { label: 'Pilotní výcvik', text: 'První samostatný let. Přistání bylo tvrdé, ale na letišti.', cena: 690000, min: 18, minInt: 60, minZdravi: 65, k: 'Otevře nejlépe placenou kabinu', fx: { stesti: 12 } },
};

/* --- Přivýdělky --- krátké výdělky vedle školy i práce, praxe zvedá sazbu */
const PRIVYDELKU_ZA_ROK = 3;
const PRIVYDELKY = {
  limonada: { label: 'Prodávat limonádu', hint: 'Stánek před domem', min: 7, max: 14, castka: [200, 900], texty: ['Limonáda byla vlažná a kyselá. Vaněk si dal pět kelímků, aby neurazil.', 'Horký den, dlouhá fronta a cukr až na loktech.'] },
  letaky: { label: 'Roznášet letáky', hint: 'Čerstvý vzduch a zlí psi', min: 11, max: 80, castka: [1500, 4000], texty: ['Letáky skončily ve schránkách a jeden v psovi.', 'Tři sta schodů denně. Lýtka děkují, kolena ne.'] },
  venceni: { label: 'Venčit cizí psy', hint: 'Pět vodítek, dvě ruce', min: 10, max: 85, castka: [2000, 6000], stesti: 3, texty: ['Psi venčili tebe. Zaplatili ale tobě.', 'Jezevčík, doga a mops. Tempo určoval mops.'] },
  hlidani: { label: 'Hlídat děti', hint: 'Klid, ticho a pastelky na zdi', min: 14, max: 80, castka: [4000, 11000], texty: ['Děti usnuly v deset, ty v deset pět.', 'Hráli jste na schovávanou. Jedno dítě vyhrálo až do příchodu rodičů.'] },
  doucovani: { label: 'Doučovat', hint: 'Platí se za trpělivost', min: 15, max: 85, minInt: 60, castka: [7000, 19000], texty: ['Žák dostal dvojku a jeho máma ti upekla dort.', 'Zlomky pochopil. Desetinná čárka si počká na příští rok.'] },
  bazarek: { label: 'Prodávat věci na netu', hint: 'Sklep plný pokladů', min: 15, max: 90, castka: [2000, 15000], texty: ['„Je to ještě aktuální?“ napsalo čtyřicet lidí. Přijel jeden.', 'Za dědovo rádio se strhla dražba dvou pánů s knírem.'], smula: ['Kupec přijel, dvě hodiny si prohlížel a odjel s obědem.', { stesti: -3 }] },
  kompars: { label: 'Dělat kompars ve filmu', hint: 'Stát v pozadí a tvářit se středověce', min: 15, max: 90, castka: [2500, 7000], stesti: 4, texty: ['Šest hodin jsi {hrál|hrála} mrtvého. Režisér chválil klid.', 'Jsi vidět dvě vteřiny. Máma si film pustila jedenáctkrát.'] },
  fusky: { label: 'Fušky po sousedech', hint: 'Police, kapající kohoutky, ploty', min: 18, max: 70, castka: [12000, 38000], kdy: (g) => g.education === 'vyucen' || g.kurzy.some((k) => ['elektro', 'truhlar', 'svarec'].includes(k)), proc: 'Chce výuční list nebo řemeslný kurz', texty: ['Opravil{|a} jsi kohoutek a s ním i sousedské vztahy.', 'Plot stojí rovně. Rovněji než zbytek ulice.'], smula: ['Kohoutek už nekape. Teď teče.', { penize: -4000, stesti: -4 }] },
  rozvoz: { label: 'Rozvážet jídlo autem', hint: 'Vlastní auto, cizí pizza', min: 18, max: 72, castka: [14000, 34000], kdy: (g) => g.auta.length > 0 && g.flags.includes('ridicak'), proc: 'Chce řidičák a vlastní auto', texty: ['Auto voní po salámu a ty jsi {poznal|poznala} každý zvonek ve městě.', 'Dýška tekla. Nejvíc v dešti.'], fx: { autoStav: -5 } },
  preklady: { label: 'Překládat po večerech', hint: 'Návody k pračkám i romány', min: 18, max: 90, castka: [15000, 42000], kdy: (g) => g.kurzy.includes('anglictina') || g.degrees.includes('jazyky'), proc: 'Chce zkoušku z angličtiny nebo jazyky', texty: ['Přeložil{|a} jsi návod k sekačce tak, že u něj jedna čtenářka plakala.', 'Milostný román měl čtyři sta stran a jedno sloveso.'] },
  weby: { label: 'Dělat weby na zakázku', hint: 'Klient chce jen „něco jednoduchého“', min: 15, max: 75, castka: [18000, 60000], kdy: (g) => g.kurzy.includes('kod') || g.degrees.includes('informatika') || g.stredni.includes('prumyslovka'), proc: 'Chce průmyslovku, informatiku nebo kurz programování', texty: ['Web je hotový a klient chce změnit jen barvu, text, obrázky a strukturu.', 'Stránky pekárny běží. A voní, tvrdí pekař.'], smula: ['Klient zmizel, web zůstal, faktura taky.', { stesti: -5 }] },
  svatby: { label: 'Fotit svatby', hint: 'Sobota co sobota', min: 18, max: 75, castka: [16000, 48000], kdy: (g) => g.kurzy.includes('foto') || g.stredni.includes('umelecka') || g.degrees.includes('umeni'), proc: 'Chce kurz fotografie nebo uměleckou školu', texty: ['Nejlepší fotka zachytila tchyni ve chvíli, kdy padal dort.', 'Osm svateb, sedm pláčů, jeden útěk. Všechno ostré.'] },
  ucto: { label: 'Dělat lidem daně', hint: 'Březen trvá tři měsíce', min: 18, max: 85, castka: [14000, 40000], kdy: (g) => g.kurzy.includes('ucto') || g.stredni.includes('obchodka') || g.degrees.includes('ekonomie'), proc: 'Chce kurz účetnictví, obchodku nebo ekonomii', texty: ['Přinesli ti účtenky v krabici od bot. A boty.', 'Úřad neměl jedinou připomínku. Zarámoval{|a} sis to.'] },
  modeling: { label: 'Fotit reklamy', hint: 'Úsměv na jogurtu', min: 16, max: 70, minVzhled: 65, castka: [12000, 55000], texty: ['Tvoje tvář je na jogurtu. Teta si jich koupila třicet.', 'Šest hodin úsměvu. Druhý den bolely tváře, výplata to spravila.'] },
  vykup: { label: 'Kupovat a prodávat starožitnosti', hint: 'Riskuješ 20 000 Kč', min: 20, max: 85, naklad: 20000, castka: [24000, 78000], texty: ['Ošklivá váza měla vespod značku. Sběratel nedýchal.', 'Hodiny z půdy jdou pozadu o sto let. Přesně proto stály tolik.'], smula: ['Barokní andělíček měl na zádech cenovku z hobbymarketu.', { stesti: -6 }], riziko: 0.42 },
  plazma: { label: 'Darovat plazmu', hint: 'Jehla, křeslo, sušenka', min: 18, max: 60, minZdravi: 60, castka: [9000, 16000], texty: ['Sestřička tě pochválila za žíly. Kompliment jako každý jiný.', 'Za rok jsi {pomohl|pomohla} cizím lidem a {snědl|snědla} dvacet sušenek.'], fx: { zdravi: -2, stesti: 2 } },
  kviz: { label: 'Jít do televizního kvízu', hint: 'Hlava proti časomíře', min: 18, max: 90, minInt: 60, castka: [10000, 160000], texty: ['Rozhodla otázka na druh ledňáčka. Děda by měl radost.', 'Celá ulice se dívala a odpovídala před tebou. Špatně.'], smula: ['První otázka, první chyba. Hlavní město Austrálie teď už nezapomeneš.', { stesti: -5 }], riziko: 0.5 },
  mikulas: { label: 'Dělat Mikuláše', hint: 'Vousy, berla, tři byty za večer', min: 18, max: 95, castka: [4000, 12000], stesti: 5, texty: ['Jedno dítě tě poznalo podle bot. Koupil{|a} sis jeho mlčení čokoládou.', 'Čert měl úspěch, anděl rýmu a ty plnou kapsu.'] },
};

/* --- Pasivní příjmy --- jednou pořídíš, každý rok něco kápne. pokles = o kolik procent ročně výnos slábne */
const PASIVNI = {
  kniha: { label: 'Napsat knihu', jmeno: 'Kniha', text: 'Rok práce, roky honorářů. Zájem čtenářů pomalu slábne.', cena: 15000, vynos: 46000, pokles: 16, min: 18, minInt: 62, hotovo: 'Kniha je v knihkupectví. Zatím vzadu u dveří, ale je.' },
  aplikace: { label: 'Vyrobit aplikaci', jmeno: 'Aplikace', text: 'Připomíná lidem, kde nechali klíče.', cena: 30000, vynos: 78000, pokles: 22, min: 16, minInt: 60, kdy: (g) => g.kurzy.includes('kod') || g.degrees.includes('informatika') || g.stredni.includes('prumyslovka'), proc: 'Chce průmyslovku, informatiku nebo kurz programování', hotovo: 'Aplikace má první stovku stažení. Devadesát je máma.' },
  fotobanka: { label: 'Fotky do fotobanky', text: 'Lidé, kteří se smějí salátu.', cena: 12000, vynos: 17000, pokles: 9, min: 16, hotovo: 'Tvoje fotka salátu visí v čekárně zubaře v Oslu.' },
  automat: { label: 'Nápojový automat', text: 'Stojí na nádraží a polyká mince.', cena: 95000, vynos: 21000, pokles: 0, min: 18, prodej: 0.5, hotovo: 'Automat stojí na nádraží. První zákazník do něj kopl.' },
  garaz: { label: 'Garáž k pronájmu', text: 'Nájemník v ní má vše kromě auta.', cena: 420000, vynos: 30000, pokles: 0, min: 18, prodej: 0.95, hotovo: 'Garáž má nájemníka. Večer v ní někdo hraje na trubku.' },
  solary: { label: 'Soláry na střeše', text: 'Slunce posílá faktury opačným směrem.', cena: 260000, vynos: 31000, pokles: 1, min: 18, kdy: (g) => g.nemovitosti.some((n) => ['dum', 'domek', 'vila', 'chalupa', 'chata', 'bytovka'].includes(n.typ)), proc: 'Chce vlastní dům', hotovo: 'Soláry se lesknou a Vaněk se od rána dívá na střechu.' },
  vcely: { label: 'Včelí úly', text: 'Med, vosk a občas žihadlo.', cena: 38000, vynos: 15000, pokles: 0, min: 18, prodej: 0.4, kdy: (g) => maZahradu(g), proc: 'Chce zahradu', hotovo: 'Padesát tisíc nových zaměstnanců a ani jeden nechce dovolenou.' },
  apartman: { label: 'Podíl v horském apartmánu', text: 'Čtyřicet spolumajitelů, jedna sauna.', cena: 980000, vynos: 66000, pokles: 0, min: 21, prodej: 0.95, hotovo: 'Vlastníš pětinu balkonu s výhledem na sjezdovku.' },
};

/* --- Bydlení (nájmy za měsíc, ve velkých městech se násobí) --- */
const HOUSING = {
  rodice: { label: 'U rodičů', najem: 0, zivobyti: 3500, pohoda: 0 },
  kolej: { label: 'Vysokoškolská kolej', najem: 3800, zivobyti: 5000, pohoda: 1 },
  pokoj: { label: 'Pokoj ve spolubydlení', najem: 7000, zivobyti: 8000, pohoda: 0 },
  garsonka: { label: 'Pronajatá garsonka', najem: 12000, zivobyti: 9000, pohoda: 2 },
  byt: { label: 'Pronajatý byt 2+kk', najem: 17500, zivobyti: 10000, pohoda: 4 },
  senior: { label: 'Domov pro seniory', najem: 16500, zivobyti: 1800, pohoda: 3 },
  vlastni: { label: 'Vlastní bydlení', najem: 0, zivobyti: 10000, pohoda: 3 },
};
const RENT_FACTOR = { Praha: 1.45, Brno: 1.25 };

// Zjednodušené české zdanění zaměstnance
const TAX = { pojisteni: 0.116, sazba: 0.15, vyssiSazba: 0.23, hranice: 1762812, sleva: 30840 };
const RETIREMENT_AGE = 65;

/* --- Vztahy ---
   V textech o druhé osobě: {jmeno} a [mužský|ženský] tvar podle jejího pohlaví */
const INTERACTIONS = {
  cas: {
    label: 'Trávit čas', hint: 'Posílí vztah', icon: Clock, vztah: [5, 11], fx: { stesti: 3 },
    texts: ['{jmeno} a ty jste strávili odpoledne u řeky. Nic zvláštního, a přesně proto to bylo hezké.', '{jmeno} a ty jste hráli Člověče, nezlob se. Zlobili jste se oba.',
      '{jmeno} a ty jste šli na procházku, která skončila v cukrárně.', '{jmeno} a ty jste koukali na starou komedii a odříkávali hlášky dřív než herci.'],
  },
  pochvala: {
    label: 'Pochválit', hint: 'Malé gesto zdarma', icon: ThumbsUp, vztah: [2, 7], fx: { stesti: 1 },
    texts: ['{jmeno} od tebe [slyšel|slyšela] upřímnou pochvalu a celý den se [usmíval|usmívala].', '{jmeno} si tvoji pochvalu [nechal|nechala] zopakovat. Prý kvůli hluku.',
      '{jmeno} se [začervenal|začervenala] a [zeptal|zeptala] se, co od [něho|ní] potřebuješ.'],
  },
  darek: {
    label: 'Dát dárek', hint: 'Víc potěší, něco stojí', icon: Gift, vztah: [7, 15], fx: { stesti: 2 },
    texts: ['{jmeno} [rozbalil|rozbalila] dárek a [měl|měla] radost, která se nedá zahrát.', '{jmeno} [dostal|dostala] od tebe ponožky. Kupodivu přesně ty, které [chtěl|chtěla].',
      '{jmeno} si tvůj dárek [vystavil|vystavila] na čestné místo vedle televize.'],
  },
  hadka: {
    label: 'Pohádat se', hint: 'Uškodí vztahu i náladě', icon: Flame, vztah: [-20, -9], fx: { stesti: -4 },
    texts: ['{jmeno} a ty jste se pohádali kvůli mytí nádobí. O nádobí vůbec nešlo.', '{jmeno} po hádce [práskl|práskla] dveřmi. Klika zůstala v ruce.',
      '{jmeno} a ty jste si vyčetli i to, co se stalo v roce, na který si nikdo nepamatuje.'],
  },
};

const DATE_TEXTS = ['{jmeno} a ty jste se na rande smáli tak nahlas, že vás přesadili.', '{jmeno} [vybral|vybrala] restauraci, kde porce měly tři hrášky. Večeři zachránil párek v rohlíku.',
  '{jmeno} a ty jste zmokli na rozhledně. Romantika na kost.', '{jmeno} tě [vzal|vzala] na bruslení. Drželi jste se za ruce hlavně kvůli stabilitě.'];

const PERSONALITIES = ['miluje ranní vstávání', 'sbírá houby i kompromitující fotky', 'vaří lépe než tvoje babička', 'mluví ve filmových hláškách', 'má tři kočky a jeden názor',
  'jezdí na vodu', 'peče kváskový chleba', 'hraje na harmoniku', 'plánuje všechno v tabulkách', 'neumí odejít z hospody první', 'rozumí autům', 'pláče u pohádek'];

const ADOPTION_COST = 30000;

/* --- Autobazar --- (poruchy = kolik procent stavu průměrně ubude za rok) */
const CARS = {
  felicie: { label: 'Obouchaná Felicie', cena: 32000, poruchy: 13, provoz: 26000, radost: 1 },
  fabie: { label: 'Fabie po důchodci', cena: 98000, poruchy: 9, provoz: 29000, radost: 1 },
  octavie: { label: 'Octavie kombi', cena: 265000, poruchy: 8, provoz: 34000, radost: 2 },
  dodavka: { label: 'Obytná dodávka', cena: 480000, poruchy: 10, provoz: 46000, radost: 4 },
  elektro: { label: 'Elektromobil', cena: 990000, poruchy: 5, provoz: 21000, radost: 3 },
  superb: { label: 'Superb v plné výbavě', cena: 1250000, poruchy: 6, provoz: 48000, radost: 4 },
  suv: { label: 'Německé SUV', cena: 2300000, poruchy: 7, provoz: 82000, radost: 5 },
  sportak: { label: 'Italský sporťák', cena: 6900000, poruchy: 11, provoz: 210000, radost: 8 },
};
const DRIVING_SCHOOL_COST = 22000;

/* --- Realitní kancelář --- */
const PROPERTIES = {
  garsoniera: { label: 'Garsoniéra', cena: 2300000, provoz: 34000, radost: 2 },
  byt31: { label: 'Byt 3+1', cena: 4400000, provoz: 56000, radost: 4 },
  dum: { label: 'Rodinný dům se zahradou', cena: 7800000, provoz: 92000, radost: 6 },
  chalupa: { label: 'Chalupa v horách', cena: 1900000, provoz: 26000, radost: 5 },
  vila: { label: 'Vila s bazénem', cena: 21000000, provoz: 260000, radost: 9 },
  chata: { label: 'Vlastní chata', cena: 1500000, provoz: 18000, radost: 4, jenStavba: true },
  domek: { label: 'Malý domek', cena: 5200000, provoz: 58000, radost: 5, jenStavba: true },
  bytovka: { label: 'Bytový dům', cena: 25000000, provoz: 240000, radost: 2, jenStavba: true },
};
const CITY_PRICES = {
  Praha: 1.75, Brno: 1.4, 'Karlovy Vary': 0.9, Sokolov: 0.5, Most: 0.45, Ostrava: 0.75, 'Ústí nad Labem': 0.6, Cheb: 0.65, Liberec: 1.05, Olomouc: 1.1, 'Hradec Králové': 1.15,
};
const MORTGAGE = { akontace: 0.2, sazba: 0.049, roky: 30, maxVek: 70, maxPodil: 0.45 };
const SALE_FEE = 0.03;

/* --- Zdraví --- ubytek = ztráta zdraví za rok bez léčby, lecba = šance lékaře v % */
const ILLNESSES = {
  angina: { label: 'Angína', min: 3, ubytek: 4, lecba: 97, cena: 200, vaha: 6 },
  zapal: { label: 'Zápal plic', min: 3, ubytek: 9, lecba: 88, cena: 600, vaha: 3 },
  borelioza: { label: 'Borelióza', min: 6, ubytek: 6, lecba: 80, cena: 800, vaha: 3 },
  zada: { label: 'Chronická bolest zad', min: 28, ubytek: 3, lecba: 55, cena: 6000, vaha: 6 },
  tlak: { label: 'Vysoký tlak', min: 38, ubytek: 5, lecba: 75, cena: 1500, vaha: 6 },
  cukrovka: { label: 'Cukrovka', min: 42, ubytek: 6, lecba: 60, cena: 3000, vaha: 4 },
  klouby: { label: 'Opotřebené klouby', min: 55, ubytek: 4, lecba: 60, cena: 9000, vaha: 6 },
  srdce: { label: 'Srdeční choroba', min: 50, ubytek: 11, lecba: 50, cena: 15000, vaha: 4 },
  nador: { label: 'Nádorové onemocnění', min: 45, ubytek: 15, lecba: 50, cena: 25000, vaha: 2 },
};

/* --- Aktivity: každá jednou za rok --- */
const ACTIVITIES = {
  posilovna: {
    skupina: 'Tělo', label: 'Posilovna', icon: Dumbbell, min: 14, cena: 7000,
    outcomes: [
      { w: 4, text: 'Celý rok jsi {chodil|chodila} do posilovny. Pan správce ti šetří oblíbený stroj.', fx: { zdravi: 6, vzhled: 4, stesti: 1 } },
      { w: 1, text: 'V posilovně sis {natáhl|natáhla} sval při nastavování hudby.', fx: { zdravi: -3, stesti: -2 } },
    ],
  },
  beh: {
    skupina: 'Tělo', label: 'Běhání v parku', icon: Footprints, min: 8, cena: 0,
    outcomes: [
      { w: 4, text: 'Běhal{|a} jsi třikrát týdně. Psi v parku tě berou jako jednoho z nich.', fx: { zdravi: 4, stesti: 2 } },
      { w: 1, text: 'Na prvním kilometru tě předběhla paní s hůlkami. Na druhém taky.', fx: { zdravi: 2, stesti: -1 } },
    ],
  },
  plastika: {
    skupina: 'Tělo', label: 'Plastická chirurgie', icon: Sparkles, min: 18, cena: 85000,
    outcomes: [
      { w: 7, text: 'Zákrok se povedl. Máma tě poznala až podle hlasu.', fx: { vzhled: 16, stesti: 5, zdravi: -2 } },
      { w: 2, text: 'Výsledek je nenápadný. Tak nenápadný, že si ho nikdo nevšiml.', fx: { vzhled: 3, stesti: -5, zdravi: -2 } },
      { w: 1, text: 'Obočí teď máš trvale překvapené. Reklamace trvá.', fx: { vzhled: -14, stesti: -12, zdravi: -5 } },
    ],
  },
  knihovna: {
    skupina: 'Hlava', label: 'Knihovna', icon: Library, min: 6, cena: 100,
    outcomes: [
      { w: 4, text: 'Přečetl{|a} jsi celou polici u okna. Paní knihovnice ti odpustila upomínku.', fx: { inteligence: 4, stesti: 1 } },
      { w: 1, text: 'V knize z knihovny byl zapomenutý recept a dvě stovky.', fx: { inteligence: 3, stesti: 3, penize: 200 } },
    ],
  },
  meditace: {
    skupina: 'Hlava', label: 'Jóga a meditace', icon: Flower2, min: 12, cena: 2500,
    outcomes: [
      { w: 4, text: 'Naučil{|a} ses dýchat do břicha. Do té doby jsi {dýchal|dýchala} prý špatně.', fx: { stesti: 6, zdravi: 2 } },
      { w: 1, text: 'Při závěrečné relaxaci jsi {usnul|usnula} a chrápal{|a} přes celý sál.', fx: { stesti: 4 } },
    ],
  },
  kino: {
    skupina: 'Zábava', label: 'Kino a divadlo', icon: Ticket, min: 8, cena: 1800,
    outcomes: [
      { w: 1, text: 'Viděl{|a} jsi sedm filmů a jednu operu. Na opeře jsi {plakal|plakala}, na jednom z filmů taky, ale vzteky.', fx: { stesti: 6, inteligence: 1 } },
    ],
  },
  hospoda: {
    skupina: 'Zábava', label: 'Hospoda s partou', icon: Beer, min: 18, cena: 9000,
    outcomes: [
      { w: 3, text: 'V hospodě U Lva máš vlastní hák na kabát a názor na všechno.', fx: { stesti: 8, zdravi: -3, kamarad: 6, kamaradNovy: true, alkohol: [4, 9] } },
      { w: 1, text: 'Prozpíval{|a} jsi celou noc. Ráno sis {slíbil|slíbila}, že nikdy víc. Už podvacáté.', fx: { stesti: 6, zdravi: -6, alkohol: [8, 13] } },
    ],
  },
  herna: {
    skupina: 'Zábava', label: 'Večery v herně', icon: Dices, min: 18, cena: 12000,
    outcomes: [
      { w: 5, text: 'Automat blikal, hrál a cinkal. Peněženka jen cinkala.', fx: { stesti: -2, automaty: [6, 12] } },
      { w: 2, text: 'Tři citrony! Vyhrál{|a} jsi a hned to šlo zpátky do automatu. Skoro všechno.', fx: { stesti: 7, penize: [8000, 34000], automaty: [9, 15] } },
    ],
  },
  vylet: {
    skupina: 'Zábava', label: 'Výlet na hrad', icon: Castle, min: 5, cena: 900,
    outcomes: [
      { w: 1, text: 'Prohlídka v papučích, bílá paní na dovolené a turistická známka do sbírky.', fx: { stesti: 5, zdravi: 1, inteligence: 1 } },
    ],
  },
};

/* --- Loterie --- šance jsou proti skutečnosti výrazně přátelštější */
const LOTTERY = {
  los: { label: 'Stírací los', cena: 100, limit: 10, min: 18, vyhry: [[0.0006, 1000000], [0.01, 5000], [0.08, 500], [0.18, 100]] },
  sportka: { label: 'Sportka', cena: 200, limit: 10, min: 18, vyhry: [[0.0003, 45000000], [0.002, 250000], [0.02, 4000], [0.1, 200]] },
};

const CRIMES = {
  kapsa: { label: 'Kapesní krádež', hint: 'Malý zisk, menší trest', min: 15, icon: Wallet, trest: [1, 2], stopa: 12, osvobozeni: 45, podminka: 40 },
  auto: { label: 'Krádež auta', hint: 'Slušný zisk, vážný trest', min: 16, icon: Car, trest: [2, 5], stopa: 24, osvobozeni: 22, podminka: 40 },
  vloupani: { label: 'Vloupání do vily', hint: 'Šperky, příbory a hlídací kočka', min: 16, icon: DoorOpen, trest: [2, 6], stopa: 26, osvobozeni: 20, podminka: 30 },
  podvod: { label: 'Podvodný e-shop', hint: 'Zisk podle inteligence, oběti mají jména', min: 18, icon: Store, trest: [2, 6], stopa: 30, osvobozeni: 20, podminka: 40 },
  banka: { label: 'Vykradení banky', hint: 'Jednou a dost, nebo dlouho sedět', min: 18, icon: Landmark, trest: [7, 14], stopa: 48, osvobozeni: 7, podminka: 0 },
  vydirani: { label: 'Vydírání', hint: '', min: 16, icon: Skull, trest: [3, 8], stopa: 0, osvobozeni: 18, podminka: 25, skryty: true },
  korupce: { label: 'Korupce', hint: '', min: 18, icon: Gavel, trest: [2, 7], stopa: 0, osvobozeni: 25, podminka: 45, skryty: true },
};
const JOBS_BEZ_ZAZNAMU = ['policista', 'ucitel', 'pravnik', 'lekar', 'vojak'];

const PRISON_ACTIONS = {
  cviceni: {
    label: 'Posilovat na dvoře', hint: 'Zdraví a vzhled', icon: Dumbbell,
    outcomes: [{ w: 1, text: 'Kliky, dřepy a činka z kbelíku. Tepláky ti začínají být malé v ramenou.', fx: { zdravi: 7, vzhled: 4, stesti: 2 } }],
  },
  knihovna: {
    label: 'Vězeňská knihovna', hint: 'Inteligence a lepší pověst', icon: Library,
    outcomes: [{ w: 1, text: 'Přečetl{|a} jsi všechny detektivky. V každé chybí poslední strana.', fx: { inteligence: 6, stesti: 2, chovani: 12 } }],
  },
  prace: {
    label: 'Vzorně pracovat', hint: 'Šance na podmínečné propuštění', icon: Star,
    outcomes: [{ w: 1, text: 'V prádelně skládáš ručníky do ostrých hran. Dozorci si toho všimli.', fx: { chovani: 28, penize: 9000, stesti: -2 } }],
  },
  rvacka: {
    label: 'Vyvolat rvačku', hint: 'Respekt, nebo modřiny', icon: Flame,
    outcomes: [
      { w: (g) => g.stats.zdravi, text: 'Vyhrál{|a} jsi spor o místo u televize. Pult s kaší je ti teď otevřený.', fx: { stesti: 8, chovani: -25, zdravi: -4 } },
      { w: 50, text: 'Druhá strana měla víc kamarádů. A lžíci.', fx: { zdravi: -17, stesti: -7, chovani: -25, vzhled: -3 } },
    ],
  },
};

const INHERITANCE_TAX = 0.15;

/* --- Stuhy na náhrobku: platí první, která sedí --- */
const RIBBONS = [
  { label: 'Mistr úniku', text: 'Mříže braly tenhle život spíš jako doporučení.', test: (g) => g.flags.includes('uprchlik') },
  { label: 'Kmotr', text: 'Na pohřeb přišli všichni. Někteří se jen chtěli ujistit.', zena: 'Kmotra', test: (g) => g.zazil.includes('kmotr') },
  { label: 'Kriminálník', text: 'Policejní spis by vydal na trilogii.', test: (g) => g.zlociny >= 4 || g.trestLet >= 6 },
  { label: 'Hlava státu', text: 'Vlajka na Hradě visí na půl žerdi a pan vrátný smekl.', test: (g) => g.politika.nejvyssi === 'prezident' || g.politika.nejvyssi === 'premier' },
  { label: 'Válečný hrdina', text: 'Medaile zůstaly v krabičce, vděčnost ve vesnicích, které nikdo nenajde na mapě.', zena: 'Válečná hrdinka', test: (g) => g.armada.medaile >= 3 },
  { label: 'Velký detektiv', text: 'Vyřešil{|a} všechno kromě toho, kam mizí ponožky.', zena: 'Velká detektivka', test: (g) => g.policie.vyreseno >= 6 },
  { label: 'Hvězda', text: 'Titulní strany blednou, písničky a historky ne.', test: (g) => g.slava.vrchol >= 80 },
  { label: 'Život přetržený v půli', text: 'Příliš brzy a s příliš mnoha plány.', test: (g) => g.age < 45 },
  { label: 'Zachránce životů', text: 'Bílý plášť, noční služby a stovky lidí, kteří díky nim přišli domů.', test: (g) => g.kariera === 'lekar' && g.age > 45 },
  { label: 'Magnát', text: 'Majetek, o kterém se píše v novinách. Jednou i pravdivě.', test: (g) => netWorth(g) >= 60000000 },
  { label: 'Hlava rodu', text: 'U nedělního stolu nikdy nebylo dost židlí.', test: (g) => g.people.filter((p) => p.role === 'child').length >= 4 },
  { label: 'Úspěšný podnikatel', text: 'Peníze uměl tenhle život vydělat, a dokonce i udržet.', zena: 'Úspěšná podnikatelka', test: (g) => netWorth(g) >= 20000000 },
  { label: 'Hlas lidu', text: 'Ten chodník u školy tu bude stát ještě dlouho.', test: (g) => g.flags.includes('zastupitel') || Boolean(g.politika.nejvyssi) },
  { label: 'Světoběžník', text: 'V pasu nezbylo místo na poslední razítko.', zena: 'Světoběžnice', test: (g) => g.procestovano.length >= 6 || (g.cizina && g.cizina.roky >= 10) },
  { label: 'Poctivý živnostník', text: 'Za pultem i po zavírací době. Zákazníci posílají věnec s účtenkou.', zena: 'Poctivá živnostnice', test: (g) => g.zazil.includes('firma10') },
  { label: 'Věčný student', text: 'Víc titulů než volných víkendů.', zena: 'Věčná studentka', test: (g) => g.degrees.length >= 2 },
  { label: 'Smolař', text: 'Chleba padal vždycky máslem dolů. Pak i exekutorovi do kapsy.', zena: 'Smolařka', test: (g) => g.flags.includes('insolvence') || netWorth(g) < -50000 },
  { label: 'Metuzalém', text: 'Přežil{|a} několik režimů, měn i vlastních doktorů.', test: (g) => g.age >= 92 },
  { label: 'Vzorný občan', text: 'Placené daně, polité muškáty a čistý rejstřík.', zena: 'Vzorná občanka', test: (g) => g.zlociny === 0 && g.kariera && g.people.some((p) => p.role === 'child' || p.status === 'manzele') },
  { label: 'Pohodář', text: 'Nikam se nehnalo a stejně to dobře dopadlo.', zena: 'Pohodářka', test: (g) => g.stats.stesti >= 60 },
  { label: 'Obyčejný člověk', text: 'Žádná socha na náměstí, ale na lavičce tu bude někdo chybět.', test: () => true },
];

/* --- Pomocníci pro stručný zápis událostí ---
   volba(popisek, výsledek, výsledek)  – hráč vybírá volbu, výsledek se losuje podle váhy
   vysledek(váha nebo funkce stavu, text, dopady)
   V textech: {mužský|ženský} tvar podle pohlaví, {otec}, {matka}, {kamarad}, {vmeste} */
const volba = (label, ...outcomes) => ({ label, outcomes });
const vysledek = (w, text, fx = {}) => ({ w, text, fx });
const pracuje = (g) => Boolean(g.job) && !JOBS[g.job.id].brigada;

/* =====================================================================================
   ROZŠÍŘENÉ SYSTÉMY: volby a politika, policie, armáda, sláva, podnikání, investice, mazlíčci
   ===================================================================================== */

const START_YEAR = 2000;

/* =====================================================================================
   MĚSTA, BYDLENÍ, PARTA, ROD, STÁŘÍ A SCÉNÁŘE (data)
   ===================================================================================== */

/* --- Povaha měst --- ceny platí tam, kde město nemá vlastní číslo v CITY_PRICES nebo RENT_FACTOR */
const TYPY_MEST = {
  velkomesto: { label: 'Velkoměsto', text: 'Vyšší platy, vyšší nájmy a parkování jen pro vyvolené.', najem: 1.25, ceny: 1.4, zivobyti: 1.1, mzda: 1.12, pohoda: -1 },
  krajske: { label: 'Krajské město', text: 'Všeho akorát. Divadlo, trolejbus a jedna věčně rozkopaná ulice.', najem: 1, ceny: 1.05, zivobyti: 1, mzda: 1, pohoda: 0 },
  prumysl: { label: 'Průmyslové město', text: 'Levné bydlení, poctivá práce a lidi, co mluví narovinu.', najem: 0.8, ceny: 0.6, zivobyti: 0.93, mzda: 0.97, pohoda: 0 },
  lazne: { label: 'Lázeňské město', text: 'Kolonády, oplatky a hosté, kteří chodí pomalu.', najem: 1, ceny: 0.9, zivobyti: 1.04, mzda: 0.95, pohoda: 1 },
  pohranici: { label: 'Město u hranic', text: 'Na nákup do ciziny a na víno domů.', najem: 0.88, ceny: 0.75, zivobyti: 0.95, mzda: 0.97, pohoda: 0 },
  vesnice: { label: 'Vesnice', text: 'Domy za pár korun, autobus dvakrát denně a každý o tobě ví všechno.', najem: 0.6, ceny: 0.42, zivobyti: 0.86, mzda: 0.88, pohoda: 2 },
};
const POVAHA_MEST = {
  Praha: 'velkomesto', Brno: 'velkomesto', Ostrava: 'prumysl', Kladno: 'prumysl', Most: 'prumysl', Sokolov: 'prumysl', 'Ústí nad Labem': 'prumysl', 'Karlovy Vary': 'lazne', Luhačovice: 'lazne',
  Cheb: 'pohranici', Znojmo: 'pohranici', Liberec: 'pohranici', 'Horní Dolní': 'vesnice', 'Lhota pod Lesem': 'vesnice', Kozojedy: 'vesnice',
};
const PRESTEHOVANI = 25000;

/* --- Vybavení --- do vlastní nemovitosti (kam) nebo drobnosti, které se stěhují s tebou */
const VYBAVENI = {
  kuchyn: { label: 'Kuchyň na míru', text: 'Šuplíky se dovírají samy. Návštěvy to zkoušejí pořád dokola.', cena: 165000, radost: 3, kam: ['garsoniera', 'byt31', 'dum', 'domek', 'chalupa', 'chata', 'vila'] },
  koupelna: { label: 'Koupelna s vanou na nožkách', text: 'Vana má nožky a ty konečně klid.', cena: 140000, radost: 3, kam: ['garsoniera', 'byt31', 'dum', 'domek', 'chalupa', 'chata', 'vila'] },
  gauc: { label: 'Gauč, ze kterého se nevstává', text: 'Kdo si sedl, zůstal na večeři.', cena: 38000, radost: 2, kam: ['garsoniera', 'byt31', 'dum', 'domek', 'chalupa', 'chata', 'vila'] },
  knihovna: { label: 'Knihovna přes celou stěnu', text: 'Přečteno je asi čtvrtina. Vypadá to ale skvěle.', cena: 46000, radost: 2, kam: ['garsoniera', 'byt31', 'dum', 'domek', 'vila'] },
  krb: { label: 'Krbová kamna', text: 'Praská to, voní to a popel je všude.', cena: 78000, radost: 3, kam: ['dum', 'domek', 'chalupa', 'chata', 'vila'] },
  dilna: { label: 'Dílna s ponkem', text: 'Šest kladiv, žádné na svém místě.', cena: 52000, radost: 2, kam: ['dum', 'domek', 'chalupa', 'chata', 'vila'] },
  solar: { label: 'Soláry na střeše', text: 'Čtvrtina energií zdarma. Zbytek hovorů o tom, kolik to vyrábí.', cena: 290000, radost: 1, kam: ['dum', 'domek', 'vila'] },
  sauna: { label: 'Zahradní sauna', text: 'V lednu běháš bosky po sněhu a tvrdíš, že je to příjemné.', cena: 185000, radost: 3, kam: ['dum', 'domek', 'chalupa', 'chata', 'vila'] },
  sklenik: { label: 'Skleník na rajčata', text: 'Rajčata mají lepší topení než ložnice.', cena: 34000, radost: 2, kam: ['dum', 'domek', 'chalupa', 'chata', 'vila'] },
};
const DOPLNKY = {
  kytka: { label: 'Monstera v rohu', text: 'Přežila tři stěhování a jednu dovolenou.', cena: 900, radost: 1 },
  kreslo: { label: 'Ušák po babičce', text: 'Vrže přesně v půlce filmu.', cena: 4500, radost: 1 },
  kavovar: { label: 'Kávovar s názorem', text: 'Někdy udělá kávu, někdy zvuk.', cena: 12500, radost: 2 },
  koberec: { label: 'Perský koberec z Vysočiny', text: 'Prodavač přísahal, že je pravý. Pravý koberec to je.', cena: 9800, radost: 1 },
  obraz: { label: 'Obraz s jelenem', text: 'Ironicky. Zpočátku.', cena: 3200, radost: 1 },
  gramofon: { label: 'Gramofon', text: 'Praská hezčeji než krb.', cena: 7600, radost: 2 },
};
const REMESLNICI = {
  osvedceni: { label: 'Osvědčená firma', text: 'Přijdou, udělají, uklidí. Podezřelé, ale hezké.', koef: 1 },
  vopicka: { label: 'Pan Vopička a synovec', text: 'Skoro za půlku. Někdy se to povede, někdy se to povede příště.', koef: 0.55 },
  svepomoci: { label: 'Svépomocí', text: 'Ty, vrtačka a videonávod v cizím jazyce.', koef: 0.25 },
};

/* --- Dětská parta --- */
const PARTY_JMENA = ['Černí ježci', 'Rychlá rota z Dvorku', 'Tajný spolek Kompot', 'Sedm a půl statečných', 'Bobříci od garáží', 'Klub přátel lepidla'];

/* --- Rodové vlastnosti --- získají se podle toho, jak žil předek; start = jednou při převzetí, rocne = občas během života */
const VLASTNOSTI = [
  { id: 'nos', label: 'Nos na obchody', text: 'V rodině se smlouvá i o velikosti knedlíku.', test: (g) => g.zazil.includes('firma10') || netWorth(g) >= 20000000, start: { inteligence: 3 }, rocne: { penize: 6000 } },
  { id: 'koren', label: 'Tuhý kořínek', text: 'Tahle rodina doktory spíš zdraví, než navštěvuje.', test: (g) => g.age >= 88, start: { zdravi: 8 }, rocne: { zdravi: 2 } },
  { id: 'hlava', label: 'Hlava na školy', text: 'Vysvědčení se tu rámují od roku 1921.', test: (g) => g.degrees.length > 0, start: { inteligence: 7 }, rocne: { prospech: 3, inteligence: 1 } },
  { id: 'pater', label: 'Vojenská páteř', text: 'I polštáře jsou narovnané do zákrytu.', test: (g) => g.armada.medaile > 0, start: { zdravi: 5 }, rocne: { vycvik: 2, vykon: 2 } },
  { id: 'sarm', label: 'Rodový šarm', text: 'Prarodiče prý uměli projít frontou na maso jen úsměvem.', test: (g) => g.slava.vrchol >= 50 || g.stats.vzhled >= 80, start: { vzhled: 9 }, rocne: { vzhled: 1 } },
  { id: 'pusa', label: 'Prořízlá pusa', text: 'Kdo z rodiny mlčí, ten zrovna jí.', test: (g) => Boolean(g.politika.nejvyssi), start: { stesti: 6 }, rocne: { podpora: 2 } },
  { id: 'prsty', label: 'Lehké prsty', text: 'Po rodinných oslavách se počítají lžičky.', test: (g) => g.zlociny >= 3, start: { inteligence: 2, stesti: 3 }, rocne: { penize: 3000, podezreni: 1 } },
  { id: 'kapsa', label: 'Děravá kapsa', text: 'Peníze v téhle rodině nikdy nezůstaly přes noc.', test: (g) => g.flags.includes('insolvence'), start: { stesti: 7 }, rocne: { penize: -4000, stesti: 2 } },
  { id: 'smich', label: 'Nakažlivý smích', text: 'Na pohřbech se to musí hlídat.', test: (g) => g.stats.stesti >= 65, start: { stesti: 10 }, rocne: { stesti: 2 } },
];

/* --- Týdenní scénáře --- start(g) připraví život od daného věku, splneno a selhalo hlídá průběh */
const SCENARE = {
  exekutor: {
    label: 'Začínáš jako exekutor v dluzích', cil: 'Dostaň se do 45 let na jmění dva miliony.', vek: 28, zacatek: 'Diplom z práv, razítko s lipovým listem a na dveřích lístek od kolegů. Tentokrát jdou za tebou.',
    start: { education: 'vysoka', degrees: ['prava'], money: -480000, housing: 'pokoj', job: ['urednik', 0] }, splneno: (g) => netWorth(g) >= 2000000, selhalo: (g) => g.age > 45,
  },
  parky: {
    label: 'Dožij se stovky na párcích', cil: 'Oslav sté narozeniny.', vek: 50, zacatek: 'Lékař doporučil zeleninu. {Dal|Dala} sis rohlík, takže se to počítá.',
    start: { education: 'vyucen', money: 260000, housing: 'garsonka', job: ['kuchar', 1], stats: { zdravi: 74, stesti: 88 } }, splneno: (g) => g.age >= 100, selhalo: (g) => Boolean(g.dead) && g.age < 100,
  },
  pekarna: {
    label: 'Zděděná pekárna a tři rohlíky', cil: 'Udrž pekárnu deset let naživu.', vek: 24, zacatek: 'Teta odkázala pekárnu, kocoura a dopis od hygieny.',
    start: { education: 'vyucen', money: 90000, housing: 'pokoj', firma: { typ: 'pekarna', lide: 3, povest: 22, kvalita: 38 } }, splneno: (g) => Boolean(g.firma) && g.firma.typ === 'pekarna' && g.firma.roky >= 10, selhalo: (g) => !g.firma,
  },
  kriminal: {
    label: 'Z brány věznice na radnici', cil: 'Staň se starostou nebo starostkou.', vek: 34, zacatek: 'Vrátný vrátil tkaničky a popřál hodně štěstí. Myslel to upřímně.',
    start: { education: 'vyucen', money: 12000, housing: 'pokoj', flags: ['trestany'], trestLet: 5, zlociny: 2 }, splneno: (g) => g.politika.funkce === 'starosta', selhalo: (g) => Boolean(g.dead),
  },
  hvezda: {
    label: 'Hvězda jednoho hitu', cil: 'Vrať se do 60 let na popularitu 70 %.', vek: 43, zacatek: 'Ten refrén umí celá země. Druhou sloku neznáš ani ty.',
    start: { education: 'maturita', money: 140000, housing: 'garsonka', slava: { obor: 'zpevak', popularita: 17, vrchol: 58, roky: 20 } }, splneno: (g) => g.slava.popularita >= 70, selhalo: (g) => g.age > 60 || Boolean(g.dead),
  },
  duchodce: {
    label: 'Důchodce s plánem', cil: 'Z důchodu vydělej milion.', vek: 66, zacatek: 'Důchod 13 800, gauč po tchánovi a leták s akcí na máslo. Plán je jasný.',
    start: { education: 'vyucen', money: 120000, housing: 'garsonka', pension: 13800, kariera: 'tramvajak', stats: { zdravi: 82, stesti: 70 } }, splneno: (g) => netWorth(g) >= 1000000, selhalo: (g) => Boolean(g.dead),
  },
  hrad: {
    label: 'Z vesnice až na Hrad', cil: 'Staň se hlavou státu.', vek: 18, mesto: 'Horní Dolní', zacatek: 'Autobus jede dvakrát denně. Jeden z nich musí na Hrad.',
    start: { education: 'maturita', money: 15000, housing: 'rodice' }, splneno: (g) => g.politika.funkce === 'prezident', selhalo: (g) => Boolean(g.dead),
  },
  flamendr: {
    label: 'Poslední runda', cil: 'Dostaň se do 55 let ze závislosti a měj aspoň 250 000 Kč.', vek: 45, zacatek: 'V hospodě U Lva máš vlastní židli. Doma už skoro ne.',
    start: { education: 'vyucen', money: -60000, housing: 'pokoj', zavislost: { alkohol: 68, automaty: 41 }, stats: { zdravi: 48, stesti: 40 } }, splneno: (g) => g.zavislost.alkohol < 20 && g.zavislost.automaty < 20 && g.money >= 250000, selhalo: (g) => g.age > 55 || Boolean(g.dead),
  },
  zverinec: {
    label: 'Byt plný tlapek', cil: 'Měj čtyři zvířata a do 40 let vlastní dům.', vek: 25, mesto: 'Kladno', zacatek: 'Garsonka, tři zvířata a domovník, který tvrdí, že slyšel kozu.',
    start: { education: 'maturita', money: 80000, housing: 'garsonka', job: ['pokladni', 0], zvirata: ['pes', 'kocka', 'zelva'] }, splneno: (g) => g.mazlicci.length >= 4 && g.nemovitosti.some((n) => ['dum', 'domek', 'vila'].includes(n.typ)), selhalo: (g) => g.age > 40 || Boolean(g.dead),
  },
  vojin: {
    label: 'Od ponožek ke generálovi', cil: 'Do 52 let velíš celé armádě.', vek: 21, zacatek: 'Ponožky zeleně, postel do zákrytu a budík, který křičí.',
    start: { education: 'maturita', money: 30000, housing: 'pokoj', job: ['vojak', 0] }, splneno: (g) => Boolean(g.job) && g.job.id === 'vojak' && g.job.level === 6, selhalo: (g) => g.age > 52 || Boolean(g.dead),
  },
};

/* --- Filtry deníku --- */
const FILTRY = {
  vse: { label: 'Vše' }, rodina: { label: 'Rodina a lidé', kinds: ['rodina', 'lide', 'laska', 'narozeni', 'smrt', 'mazlicek', 'rod'] },
  penize: { label: 'Práce a peníze', kinds: ['prace', 'skola', 'penize', 'firma', 'majetek', 'slava', 'politika', 'armada', 'loterie'] },
  prusvihy: { label: 'Průšvihy', kinds: ['zlocin', 'policie', 'gang', 'soud', 'zdravi', 'smrt'] }, zazitky: { label: 'Zážitky', kinds: ['udalost', 'ozvena', 'svet', 'cesty', 'aktivita', 'mesto'] },
};

/* --- Minihry: houby a pohovor --- */
const HOUBY = [
  { jmeno: 'Hřib smrkový', jedla: true, klobouk: '#8a5a33', noha: '#efe3cf', tvar: 'hrib', text: 'Hnědý klobouk, tlustá bílá noha, vespod rourky.' },
  { jmeno: 'Liška obecná', jedla: true, klobouk: '#f0a92e', noha: '#f3bd57', tvar: 'liska', text: 'Celá žlutá jako vaječný žloutek, tvarem trychtýř.' },
  { jmeno: 'Bedla vysoká', jedla: true, klobouk: '#e6d3b3', noha: '#c9ab83', tvar: 'bedla', text: 'Deštník s hnědými šupinami a posuvným prstenem.' },
  { jmeno: 'Křemenáč', jedla: true, klobouk: '#c9612b', noha: '#e8e2d8', tvar: 'hrib', sup: true, text: 'Oranžový klobouk a noha s tmavými šupinkami.' },
  { jmeno: 'Muchomůrka červená', jedla: false, klobouk: '#d3262c', noha: '#f7f4ea', tvar: 'muchomurka', tecky: '#ffffff', text: 'Červená s bílými tečkami. Klasika na obrázku, ne na talíři.' },
  { jmeno: 'Muchomůrka zelená', jedla: false, klobouk: '#93a367', noha: '#f0efdd', tvar: 'muchomurka', text: 'Zelenkavá, s prstenem a kalichem dole. Smrtelně jedovatá.' },
  { jmeno: 'Hřib satan', jedla: false, klobouk: '#cfcabd', noha: '#c23b3b', tvar: 'hrib', text: 'Šedobílý klobouk a červená noha. Jméno napovídá.' },
];
// První možnost je ta, kterou chce personalistka slyšet
const POHOVOR_OTAZKY = [
  ['Kde se vidíte za pět let?', ['Tady, jen o dvě patra výš', 'Na pláži', 'Na vaší židli, a brzo']],
  ['Jaká je vaše slabina?', ['Neumím nechat práci napůl', 'Rohlíky', 'Všechny otázky tohoto typu']],
  ['Proč jste odešli z minulého místa?', ['Chci se posunout dál', 'Šéf dýchal nahlas', 'To se ještě vyšetřuje']],
  ['Zvládáte práci ve stresu?', ['Ano, rozdělím si ji na kroky', 'Stres dělám ostatním já', 'Můžete to zopakovat? Nedýchám']],
  ['Jaký plat si představujete?', ['Podle tabulek a výsledků', 'Dvojnásobek, a hned', 'Kolik máte v peněžence?']],
  ['Jste týmový hráč?', ['Ano, ale umím i sám za sebe', 'Hraju jen za sebe', 'Ano, brankář']],
  ['Co o naší firmě víte?', ['Vím, co děláte a s kým soupeříte', 'Že máte kávovar', 'Je to ta s tím soudem?']],
  ['Jak řešíte konflikt s kolegou?', ['Proberu to s ním v klidu', 'Schovám mu myš', 'Napíšu to na nástěnku']],
];

/* --- Závěť --- */
const ZAVET_CENA = 3000;
const TYDEN_MS = 604800000;


/* --- Volby --- strany jsou smyšlené. vlada = co její vítězství udělá s domácím rozpočtem */
const STRANY = {
  maslo: { label: 'Strana levného másla', heslo: 'Dvě kostky pro každého', vlada: { text: 'Příspěvek na máslo', castka: 7200 } },
  chodniky: { label: 'Pořádek a chodníky', heslo: 'Rovně, rovněji, nejrovněji', vlada: { text: 'Sleva za uklizený chodník', castka: 3600 } },
  vcera: { label: 'Hnutí Budoucnost včera', heslo: 'Všechno online, i fronta', vlada: { text: 'Digitální poplatek', castka: -4800 } },
  kompost: { label: 'Zelený kompost', heslo: 'Z ničeho něco vyroste', vlada: { text: 'Dotace na kompostér', castka: 2400 } },
  pivo: { label: 'Pivní unie', heslo: 'Desítka za dvacku', vlada: { text: 'Daň z limonády', castka: -2400 } },
  uspory: { label: 'Úsporná koalice', heslo: 'Zhasněte za sebou', vlada: { text: 'Úsporný balíček', castka: -9600 } },
};
const VOLBY = {
  obec: { label: 'Komunální volby', perioda: 4, zbytek: 2, min: 18, funkce: 'zastupitel' },
  snemovna: { label: 'Volby do Sněmovny', perioda: 4, zbytek: 1, min: 21, funkce: 'poslanec' },
  senat: { label: 'Senátní volby', perioda: 2, zbytek: 0, min: 40, funkce: 'senator' },
  prezident: { label: 'Prezidentské volby', perioda: 5, zbytek: 3, min: 40, funkce: 'prezident' },
};
const OSOBNOSTI = ['Generál ve výslužbě', 'Profesorka dějepisu', 'Zpěvák z devadesátek', 'Majitel tří pekáren'];
// plat = čistý roční příjem z funkce, plny = nejde skloubit se zaměstnáním
const FUNKCE = {
  zastupitel: { m: 'Zastupitel', f: 'Zastupitelka', plat: 36000, delka: 4 },
  starosta: { m: 'Starosta', f: 'Starostka', plat: 620000, delka: 4, plny: true },
  poslanec: { m: 'Poslanec', f: 'Poslankyně', plat: 860000, delka: 4, plny: true },
  senator: { m: 'Senátor', f: 'Senátorka', plat: 860000, delka: 6, plny: true },
  ministr: { m: 'Ministr', f: 'Ministryně', plat: 1250000, delka: 4, plny: true },
  premier: { m: 'Premiér', f: 'Premiérka', plat: 1700000, delka: 4, plny: true },
  prezident: { m: 'Prezident', f: 'Prezidentka', plat: 2400000, delka: 5, plny: true },
};
const TEMATA = {
  chodniky: { label: 'Rovné chodníky', hint: 'Nejvíc táhne v obci', bonus: { obec: 14, senat: 3 } },
  duchody: { label: 'Vyšší důchody', hint: 'Nejvíc táhne do Sněmovny', bonus: { snemovna: 9, obec: 3 } },
  dalnice: { label: 'Dokončit dálnici', hint: 'Sněmovna i Senát', bonus: { snemovna: 6, senat: 6 } },
  smir: { label: 'Méně křiku, víc smíru', hint: 'Nejvíc táhne na Hrad a do Senátu', bonus: { prezident: 10, senat: 6 } },
};

/* --- Armáda --- */
const UTVARY = {
  pechota: { label: 'Pěší prapor', hint: 'Základ všeho, hlavně nohou', minVycvik: 0 },
  zeniste: { label: 'Ženisté', hint: 'Mosty, povodně a příplatek', minVycvik: 30 },
  vysadkari: { label: 'Výsadkáři', hint: 'Nejtěžší výcvik, nejvíc medailí', minVycvik: 70 },
  kyber: { label: 'Kybernetické velitelství', hint: 'Vyžaduje inteligenci 70 %', minVycvik: 20, minInt: 70 },
};
const MEDAILE = ['Medaile za službu', 'Kříž za statečnost', 'Záslužný kříž', 'Řád bílého lva'];
const MISE = {
  povodne: { title: 'Povodně na Moravě', text: 'Voda stoupá o deset centimetrů za hodinu. Máš člun, šest lidí a starostu, který nechce opustit radnici.',
    volby: [['Nejdřív evakuovat domov důchodců', 78, 'Všech 46 obyvatel je v suchu. Paní Boženka ti upletla šálu.'], ['Stavět hráz do rána', 58, 'Hráz vydržela o dvacet minut déle než déšť.'], ['Přemluvit starostu', 45, 'Starosta vylezl až s kronikou a kanárkem. Obojí je v pořádku.']] },
  pobalti: { title: 'Cvičení v Pobaltí', text: 'Mínus osmnáct, sníh po pás a spojenci čekají, jestli najdete kontrolní bod dřív než oni.',
    volby: [['Jít podle mapy', 72, '{Došel|Došla} jsi první. Spojenci dorazili za hodinu, i s navigací.'], ['Zkratka přes les', 48, 'Zkratka vyšla. Tobě i losovi, který šel s vámi.'], ['Počkat na světlo', 60, 'Ráno bylo všechno jasné, včetně toho, že bod byl za rohem.']] },
  konvoj: { title: 'Ochrana konvoje', text: 'Osm náklaďáků s léky, prašná cesta a před vámi podezřele opravený kus silnice.',
    volby: [['Zastavit a zavolat ženisty', 82, 'Pod silnicí opravdu něco bylo. Léky dorazily všechny.'], ['Objet to polem', 62, 'Pole bylo měkké, ale bezpečné. Tlačili jste dva vozy.'], ['Projet naplno', 30, 'Prošlo to. Nikdo z vás o tom doma nebude vyprávět mámě.']] },
  nemocnice: { title: 'Polní nemocnice', text: 'Generátor vypadl uprostřed operace. Chirurg svítí mobilem a dívá se na tebe.',
    volby: [['Opravit generátor', 64, 'Dva dráty, páska a modlitba. Světlo svítí, pacient žije.'], ['Přivézt náhradní z tábora', 72, 'Dorazil{|a} jsi za jedenáct minut. Normálně to trvá půl hodiny.'], ['Svítit reflektory aut', 55, 'Šest aut v kruhu a jedna povedená operace.']] },
  rukojmi: { title: 'Zadržená novinářka', text: 'V horské vesnici drží místní milice novinářku. Vyjednavač uvízl v závěji.', narocna: true,
    volby: [['Vyjednávat sám za sebe', 55, 'Dvě hodiny čaje a ticha. Pak otevřeli dveře a pustili ji.'], ['Noční zásah', 48, 'Čtyři minuty, žádný výstřel. Novinářka o tom napsala knihu.'], ['Čekat na posily', 60, 'Posily přišly včas a milice odešla sama.']] },
  most: { title: 'Most přes řeku', text: 'Civilisté potřebují na druhý břeh a starý most drží jen ze zvyku.', narocna: true,
    volby: [['Postavit provizorní most', 66, 'Za šest hodin přešlo devět set lidí a jedna velmi klidná kráva.'], ['Převážet je na člunech', 58, 'Čtyřicet cest tam a zpátky. Ruce necítíš, ale stálo to za to.'], ['Riskovat starý most', 34, 'Most vydržel přesně do posledního člověka. Pak se posadil do řeky.']] },
};

/* --- Policejní případy --- z indicií jde pachatel odvodit, ten správný má na konci true */
const SPECIALIZACE = {
  dopravka: { label: 'Dopravní policie', hint: 'Klidnější služba, stabilní výkon' },
  kriminalka: { label: 'Kriminálka', hint: 'Vyřešené případy přidají víc' },
  zasahovka: { label: 'Zásahová jednotka', hint: 'Vyžaduje zdraví 75 %, příplatek a riziko' },
  psovod: { label: 'Psovodi', hint: 'Nejlepší parťák na světě' },
};
const PRIPADY = {
  trezor: { title: 'Prázdný trezor', text: 'Dveře nikdo nepáčil, alarm vypnul někdo kódem a na kameře se pachatel ve tmě vyhnul jediné uvolněné dlaždici na chodbě.',
    podezreli: [['Nový uklízeč, druhý den v práci', 'Uklízeč neznal ani kód, ani cestu na záchod.'], ['Účetní, která je týden v nemocnici', 'Účetní měla kód, ale taky sádru od kotníku po kyčel.'], ['Vedoucí, který tu pracuje dvanáct let', 'Vedoucí znal kód i každou dlaždici. Peníze byly v krabici od bot.', true]] },
  zahon: { title: 'Osolené růže', text: 'Někdo v noci osolil vítězný záhon. Hlídací pes štěká na každého cizího, ale tentokrát neštěkl ani jednou.',
    podezreli: [['Pošťák, kterého pes kousl', 'Na pošťáka pes štěká, i když jde po druhé straně ulice.'], ['Sousedka, která psa o dovolené venčí', 'Pes ji miluje. A ona nemiluje tvar cizích růží. Přiznala se.', true], ['Konkurenční pěstitel z vedlejšího města', 'Pes ho v životě neviděl. Štěkal by do rána.']] },
  bankovky: { title: 'Dvě stě korum', text: 'Městem kolují padělky. Na každém je stejná chyba: místo „korun“ stojí „korum“. Tři podezřelí sepsali výpověď.',
    podezreli: [['„O žádných falešných penězích nic nevím.“', 'Výpověď i pravopis byly čisté.'], ['„Za ten měsíc jsem utratil sotva tisíc korum.“', 'Prozradil ho vlastní pravopis. Tiskárnu měl ve sklepě.', true], ['„Dvě stě korun mi vrátili v trafice.“', 'Trafikant jeho verzi potvrdil.']] },
  obraz: { title: 'Zmizelý obraz', text: 'Rám někdo vyřízl tahem, jaký dělají jen leváci, a horní šroub ve dvou a půl metrech povolil bez žebříku.',
    podezreli: [['Kustod, levák, 162 centimetrů', 'Na horní šroub by potřeboval žebřík. Nebo kustoda na ramenou.'], ['Restaurátor, levák, 196 centimetrů', 'Obraz visel u něj doma. Prý ho jen „bral na výlet“.', true], ['Sběratel, pravák, 191 centimetrů', 'Dosáhl by, ale řez byl zrcadlově obráceně.']] },
  vinarna: { title: 'Vykradená vinárna', text: 'Ke krádeži došlo 20. prosince v šest večer. Venku mrzlo. Každý z podezřelých má pro tu chvíli alibi.',
    podezreli: [['„Seděl jsem v kině, mám lístek.“', 'Lístek seděl a uvaděčka si ho pamatovala. Chrápal.'], ['„Fotil jsem na kopci západ slunce.“', 'V prosinci v šest večer je dávno tma. Láhve měl v kufru.', true], ['„Věšela jsem ozdoby na stromek.“', 'Stromek stál a polovina ulice u toho byla.']] },
  dopisy: { title: 'Anonymní dopisy', text: 'Půl vesnice dostává výhružky psané na stroji, kterému nefunguje písmeno „ř“. Všude místo něj stojí „r“.',
    podezreli: [['Paní s inzerátem „Prodám dříví“', 'Její „ř“ drží jako skála.'], ['Pan s cedulí „Pozor, zlý pes“', 'Bez písmene ř na ceduli se nic nedalo dokázat a stroj neměl.'], ['Pán s lístkem „Trešne na prodej u Jirího“', 'Stroj stál v kuchyni. Prý mu vadilo, že nikdo nekupuje třešně.', true]] },
  tucnak: { title: 'Zmizelý tučňák', text: 'Ze zoo zmizel tučňák. Mokré stopy končí u rampy, kde ráno stály tři vozy.',
    podezreli: [['Vůz se senem', 'V seně byl jen řidič. A spal.'], ['Mrazírenský vůz, kterému „ubylo dvacet kilo ryb“', 'Tučňák seděl vzadu, spokojený a výrazně kulatější.', true], ['Dodávka elektrikáře', 'Elektrikář měl vzadu kabely a strach z ptáků.']] },
  kolo: { title: 'Starostovo kolo', text: 'Ukradené kolo se našlo opřené o kostel. Na sedle, vytaženém úplně nahoru, zůstalo červené bláto z cihelny.',
    podezreli: [['Vysoký dělník z cihelny', 'Sedlo mu sedělo na centimetr. Prý mu ujel autobus.', true], ['Malý ministrant', 'Na pedály by nedosáhl ani se svatou pomocí.'], ['Vysoká kostelnice', 'Výška seděla, ale boty měla čisté jako svědomí.']] },
};

/* --- Sláva --- prijem = roční příjem při plné popularitě */
const SLAVA = {
  influencer: { m: 'Influencer', f: 'Influencerka', min: 13, max: 60, prijem: 1400000, stat: 'vzhled', potreba: 40, tvorba: 'Natočit sérii videí' },
  zpevak: { m: 'Zpěvák', f: 'Zpěvačka', min: 15, max: 70, prijem: 1800000, stat: 'stesti', potreba: 45, tvorba: 'Nahrát album' },
  hokejista: { m: 'Hokejista', f: 'Hokejistka', min: 15, max: 26, konec: 39, prijem: 6500000, stat: 'zdravi', potreba: 75, tvorba: 'Odehrát sezonu naplno' },
  herec: { m: 'Herec', f: 'Herečka', min: 16, max: 80, prijem: 1600000, stat: 'inteligence', potreba: 55, tvorba: 'Zahrát v seriálu' },
};

/* --- Podnikání --- trh = kolik lidí provoz uživí, vykon = roční marže na pracovníka */
const FIRMY = {
  remeslo: { label: 'Řemeslná dílna', jmeno: 'Dílna Zlaté ručičky', vklad: 180000, trh: 3, vykon: 620000, mzda: 430000, fix: 160000 },
  eshop: { label: 'E-shop s ponožkami', jmeno: 'Ponožkárna', vklad: 250000, trh: 4, vykon: 630000, mzda: 420000, fix: 260000 },
  agentura: { label: 'Bezpečnostní agentura', jmeno: 'Agentura Štít', vklad: 400000, trh: 7, vykon: 640000, mzda: 410000, fix: 280000, praxe: 'vojak', praxeText: 'Vyžaduje službu v armádě' },
  hospoda: { label: 'Hospoda', jmeno: 'Hospoda U Tří volů', vklad: 600000, trh: 6, vykon: 640000, mzda: 400000, fix: 420000, hygiena: true },
  pekarna: { label: 'Pekárna', jmeno: 'Pekárna Kvásek', vklad: 850000, trh: 7, vykon: 650000, mzda: 400000, fix: 560000, hygiena: true },
  kavarna: { label: 'Kavárna', jmeno: 'Kavárna Mezi řečí', vklad: 420000, trh: 4, vykon: 635000, mzda: 390000, fix: 330000, hygiena: true },
  doprava: { label: 'Autodoprava', jmeno: 'Autodoprava Pomalu, ale jistě', vklad: 720000, trh: 6, vykon: 690000, mzda: 450000, fix: 460000 },
  penzion: { label: 'Penzion', jmeno: 'Penzion U Medvěda', vklad: 2400000, trh: 8, vykon: 700000, mzda: 390000, fix: 780000, hygiena: true },
  studio: { label: 'Herní studio', jmeno: 'Studio Poslední level', vklad: 950000, trh: 8, vykon: 860000, mzda: 610000, fix: 420000 },
};
const CENIK = {
  levne: { label: 'Levně', nasobek: 0.88, povest: 5 }, bezne: { label: 'Běžně', nasobek: 1, povest: 0 }, draze: { label: 'Draze', nasobek: 1.14, povest: -6 },
};

/* --- Investice --- roční výnos v procentech (od, do) */
const INVESTICE = {
  sporeni: { label: 'Spořicí účet', hint: 'Jistota, výnos 2 až 4 % ročně', vynos: [2, 4] },
  akcie: { label: 'Akciový fond', hint: 'Dlouhodobě roste, umí i spadnout', vynos: [-22, 34] },
  krypto: { label: 'Kryptoměny', hint: 'Horská dráha bez pásů', vynos: [-70, 105] },
  stryc: { label: 'Strýcův zaručený tip', hint: 'Strýc tvrdí, že to nemůže nevyjít', vynos: [0, 0] },
};

/* --- Mazlíčci --- */
const MAZLICCI = {
  pes: { label: 'Pes z útulku', cena: 2500, rocne: 9000, zivot: 14, radost: 3, jmena: ['Rohlík', 'Bobík', 'Knedlík', 'Asta', 'Borůvka'] },
  kocka: { label: 'Kočka', cena: 800, rocne: 6500, zivot: 16, radost: 2, jmena: ['Micka', 'Fousek', 'Líza', 'Mourek', 'Packa'] },
  morce: { label: 'Morče', cena: 400, rocne: 1800, zivot: 7, radost: 1, jmena: ['Pipi', 'Chlupáč', 'Bublina', 'Okurka'] },
  papousek: { label: 'Papoušek', cena: 6000, rocne: 3500, zivot: 28, radost: 2, jmena: ['Arnošt', 'Lóra', 'Kapitán', 'Žako'] },
  zelva: { label: 'Želva', cena: 2200, rocne: 1500, zivot: 60, radost: 1, jmena: ['Blesk', 'Turbo', 'Helma', 'Eda'] },
};
const MAX_MAZLICKU = 4;
const MAX_KAMARADU = 5;

/* --- Životní výzvy --- splneno se kontroluje průběžně, selhalo ji předčasně ukončí */
const VYZVY = {
  bezSkoly: { label: 'Zbohatni bez školy', text: 'Jmění 10 milionů, nejvýš se základní školou.', splneno: (g) => EDUCATION_RANK[g.education] <= 1 && netWorth(g) >= 10000000, selhalo: (g) => EDUCATION_RANK[g.education] > 1 },
  panelak: { label: 'Devadesát v paneláku', text: 'Dožij se 90 let a nikdy nevlastni dům ani vilu.', splneno: (g) => g.age >= 90, selhalo: (g) => g.zazil.includes('dum') },
  milion: { label: 'Milionář do třiceti', text: 'Měj milion korun na účtu dřív, než ti bude 30.', splneno: (g) => g.age < 30 && g.money >= 1000000, selhalo: (g) => g.age >= 30 },
  hrad: { label: 'Z cely na Hrad', text: 'Projdi vězením a skonči jako hlava státu.', splneno: (g) => g.trestLet > 0 && g.politika.funkce === 'prezident' },
  rodina: { label: 'Plný dům', text: 'Vychovej pět dětí.', splneno: (g) => g.people.filter((p) => p.role === 'child').length >= 5 },
  svatyZivot: { label: 'Čistý štít', text: 'Dožij se 80 let bez jediného zločinu a bez dluhů.', splneno: (g) => g.age >= 80, selhalo: (g) => g.zlociny > 0 || g.money < 0 },
  general: { label: 'Od vojína po generála', text: 'Vypracuj se v armádě až na úplný vrchol.', splneno: (g) => Boolean(g.job) && g.job.id === 'vojak' && g.job.level === 6 },
  bezPrace: { label: 'Bez jediné výplaty', text: 'Dožij se 60 let bez stálého zaměstnání.', splneno: (g) => g.age >= 60, selhalo: (g) => Boolean(g.kariera) },
};

/* --- Úspěchy --- sbírají se napříč všemi životy */
const deti = (g) => g.people.filter((p) => p.role === 'child');
const USPECHY = [
  { id: 'stavitel', label: 'Dům z vlastních rukou', text: 'Postav si vlastníma rukama jakoukoli stavbu.', test: (g) => g.zazil.includes('postaveno-sam') },
  { id: 'urad', label: 'Razítkový král', text: 'Obejdi všechna razítka za jediný den.', test: (g) => g.zazil.includes('urad') },
  { id: 'cernastavba', label: 'Jaký dům?', text: 'Vlastni dům, o kterém úřad neví.', test: (g) => g.nemovitosti.some((n) => n.cerna) },
  { id: 'domaci', label: 'Tři zvonky', text: 'Pronajímej aspoň tři nemovitosti najednou.', test: (g) => pronajate(g).length >= 3 },
  { id: 'developer', label: 'Šest zvonků', text: 'Postav bytový dům a zaplň všechny byty.', test: (g) => g.nemovitosti.some((n) => n.typ === 'bytovka' && n.obsazeno >= BYTU) },
  { id: 'vernynajemnik', label: 'Skoro rodina', text: 'Měj deset let stejného nájemníka.', test: (g) => g.zazil.includes('najemnik-10') },
  { id: 'dobrodinec', label: 'Všude má kamarády', text: 'Ať na tebe pět lidí vzpomíná v dobrém.', test: (g) => g.znami.filter((p) => p.alive && p.zasluhy >= 2).length >= 5 },
  { id: 'ozvenadobra', label: 'Dobro se vrací', text: 'Ať ti někdo po letech oplatí laskavost.', test: (g) => g.zazil.includes('ozvena-dobra') },
  { id: 'smireni', label: 'Mír v ulici', text: 'Usmiř se s někým, komu jsi kdysi ublížil.', test: (g) => g.zazil.includes('smireni') },
  { id: 'srazprvni', label: 'Hvězda srazu', text: 'Buď na třídním srazu nejúspěšnější ze třídy.', test: (g) => g.zazil.includes('sraz-prvni') },
  { id: 'vanek', label: 'Vaňkův přítel', text: 'Měj s Vaňkem vztah aspoň 90 %.', test: (g) => g.znami.some((p) => jeVanek(p) && p.alive && p.relation >= 90) },
  { id: 'dospely', label: 'Papírově dospělý', text: 'Dožij se 18 let.', test: (g) => g.age >= 18 },
  { id: 'maturita', label: 'Zkouška dospělosti', text: 'Slož maturitu.', test: (g) => EDUCATION_RANK[g.education] >= 3 },
  { id: 'titul', label: 'Titul před jménem', text: 'Dokonči vysokou školu.', test: (g) => g.degrees.length >= 1 },
  { id: 'triTituly', label: 'Vizitka na dva řádky', text: 'Dokonči tři vysoké školy.', test: (g) => g.degrees.length >= 3 },
  { id: 'vrchol', label: 'Rohová kancelář', text: 'Dostaň se na nejvyšší pozici v oboru.', test: (g) => Boolean(g.job) && !JOBS[g.job.id].brigada && g.job.level === JOBS[g.job.id].zebricek.length - 1 },
  { id: 'svatba', label: 'Ano, beru', text: 'Uzavři manželství.', test: (g) => g.people.some((p) => p.role === 'partner' && p.status === 'manzele') },
  { id: 'dite', label: 'Konec spánku', text: 'Měj první dítě.', test: (g) => deti(g).length >= 1 },
  { id: 'petDeti', label: 'Vlastní fotbalový tým', text: 'Měj pět dětí.', test: (g) => deti(g).length >= 5 },
  { id: 'milion', label: 'První milion', text: 'Měj na účtu milion korun.', test: (g) => g.money >= 1000000 },
  { id: 'stoMilionu', label: 'Devět cifer', text: 'Dosáhni jmění 100 milionů.', test: (g) => netWorth(g) >= 100000000 },
  { id: 'vila', label: 'Bazén za domem', text: 'Kup si vilu.', test: (g) => g.nemovitosti.some((n) => n.typ === 'vila') },
  { id: 'chalupa', label: 'V pátek na chalupu', text: 'Kup si chalupu.', test: (g) => g.nemovitosti.some((n) => n.typ === 'chalupa') },
  { id: 'sportak', label: 'Zhmotněná krize', text: 'Kup si italský sporťák.', test: (g) => g.auta.some((c) => c.model === 'sportak') },
  { id: 'splaceno', label: 'Dopis bez čísel', text: 'Splať hypotéku.', test: (g) => g.zazil.includes('splaceno') },
  { id: 'firma', label: 'Na vlastním', text: 'Založ firmu.', test: (g) => Boolean(g.firma) },
  { id: 'firma10', label: 'Rodinný podnik', text: 'Veď firmu deset let.', test: (g) => Boolean(g.firma) && g.firma.roky >= 10 },
  { id: 'krach', label: 'Zkušenost k nezaplacení', text: 'Zkrachuj s firmou.', test: (g) => g.zazil.includes('krach') },
  { id: 'stryc', label: 'Strýc měl pravdu', text: 'Vydělej na strýcově tipu.', test: (g) => g.zazil.includes('stryc') },
  { id: 'krypto', label: 'Na Měsíc', text: 'Vydělej za rok na kryptoměnách milion.', test: (g) => g.zazil.includes('krypto') },
  { id: 'hvezda', label: 'Hvězda', text: 'Dosáhni popularity 80 %.', test: (g) => g.slava.popularita >= 80 },
  { id: 'skandal', label: 'Titulní strana', text: 'Přežij mediální skandál.', test: (g) => g.zazil.includes('skandal') },
  { id: 'zvoleni', label: 'Vůle lidu', text: 'Vyhraj volby.', test: (g) => g.zazil.includes('zvolen') },
  { id: 'starosta', label: 'Pás přes rameno', text: 'Staň se hlavou města.', test: (g) => g.politika.funkce === 'starosta' },
  { id: 'premier', label: 'Strakovka', text: 'Staň se premiérem nebo premiérkou.', test: (g) => g.politika.funkce === 'premier' },
  { id: 'prezident', label: 'Vlajka nad Hradem', text: 'Staň se hlavou státu.', test: (g) => g.politika.funkce === 'prezident' },
  { id: 'hlas', label: 'Jazýček na vahách', text: 'Rozhodni volby jediným hlasem.', test: (g) => g.zazil.includes('hlas') },
  { id: 'vojak', label: 'Vlasy nakrátko', text: 'Narukuj do armády.', test: (g) => Boolean(g.job) && g.job.id === 'vojak' },
  { id: 'medaile', label: 'Kov na hrudi', text: 'Získej vyznamenání.', test: (g) => g.armada.medaile >= 1 },
  { id: 'lev', label: 'Bílý lev', text: 'Získej všechna čtyři vyznamenání.', test: (g) => g.armada.medaile >= 4 },
  { id: 'general', label: 'Generálské hvězdy', text: 'Staň se v armádě generálem.', test: (g) => Boolean(g.job) && g.job.id === 'vojak' && g.job.level === 6 },
  { id: 'pripad', label: 'Jasný případ', text: 'Vyřeš policejní případ.', test: (g) => g.policie.vyreseno >= 1 },
  { id: 'detektiv', label: 'Velký detektiv', text: 'Vyřeš v jednom životě šest případů.', test: (g) => g.policie.vyreseno >= 6 },
  { id: 'odlozeno', label: 'Odloženo ad acta', text: 'Přečkej policejní vyšetřování bez obžaloby.', test: (g) => g.zazil.includes('odlozeno') },
  { id: 'utek', label: 'Koš na prádlo', text: 'Uteč z vězení.', test: (g) => g.flags.includes('uprchlik') },
  { id: 'banka', label: 'Punčocha', text: 'Vykraď banku a nenech se hned chytit.', test: (g) => g.zazil.includes('banka') },
  { id: 'napraveni', label: 'Druhá šance', text: 'Nech si vymazat záznam z rejstříku.', test: (g) => g.zazil.includes('vymaz') },
  { id: 'zverinec', label: 'Domácí zoo', text: 'Měj tři zvířata najednou.', test: (g) => g.mazlicci.length >= 3 },
  { id: 'zelva', label: 'Pomalu, ale jistě', text: 'Starej se o želvu dvacet let.', test: (g) => g.mazlicci.some((m) => m.druh === 'zelva' && m.vek >= 20) },
  { id: 'kamaradi', label: 'Plný stůl', text: 'Měj čtyři živé kamarády najednou.', test: (g) => zijici(g, 'friend').length >= 4 },
  { id: 'ozvena', label: 'Všechno se vrací', text: 'Zažij, jak se ti ozve dávné rozhodnutí.', test: (g) => g.zazil.includes('ozvena') },
  { id: 'triOzveny', label: 'Paměť jako slon', text: 'Dočkej se v jednom životě tří takových návratů.', test: (g) => g.zazil.filter((x) => x === 'ozvena').length >= 3 },
  { id: 'stovka', label: 'Gratulace od starosty', text: 'Dožij se sta let.', test: (g) => g.age >= 100 },
  { id: 'triGenerace', label: 'Rodinné stříbro', text: 'Hraj za třetí generaci.', test: (g) => g.generace >= 3 },
  { id: 'alibi', label: 'Teta z Berouna', text: 'Obhaj si při výslechu alibi.', test: (g) => g.zazil.includes('alibi') },
  { id: 'penalta', label: 'Ledové nervy', text: 'Vyhraj zápas na penalty.', test: (g) => g.zazil.includes('penalta') },
  { id: 'kmotr', label: 'Nabídka, která se neodmítá', text: 'Vystoupej v partě na samý vrchol.', test: (g) => g.zazil.includes('kmotr') },
  { id: 'prebeh', label: 'Na druhé straně', text: 'Vypovídej proti vlastní partě.', test: (g) => g.zazil.includes('prebeh') },
  { id: 'pas', label: 'Plný pas', text: 'Procestuj všech osm zemí.', test: (g) => g.procestovano.length >= Object.keys(DESTINACE).length },
  { id: 'cizina', label: 'Dva kufry a pánev', text: 'Přestěhuj se za prací do ciziny.', test: (g) => g.zazil.includes('cizina') },
  { id: 'lecba', label: 'Keramický ježek', text: 'Dokonči léčbu závislosti.', test: (g) => g.zazil.includes('lecba') },
  { id: 'sporVyhra', label: 'Jménem republiky', text: 'Vyhraj soudní spor.', test: (g) => g.zazil.includes('spor-vyhra') },
  { id: 'soukroma', label: 'Kabát a kávovar', text: 'Otevři si detektivní praxi.', test: (g) => Boolean(g.job) && g.job.id === 'detektiv' },
  { id: 'propojeni', label: 'Všechno souvisí', text: 'Měj aktivní čtyři propojení najednou.', test: (g) => SYNERGIE.filter((x) => x.kdy(g)).length >= 4 },
  { id: 'realita', label: 'Česká realita', text: 'Dožij se osmdesáti na nejtěžší obtížnost.', test: (g) => g.obtiznost === 'realita' && g.age >= 80 },
  { id: 'denni', label: 'Jeden den, jeden život', text: 'Dožij denní život.', test: (g) => Boolean(g.denni) && Boolean(g.dead) },
  { id: 'parta', label: 'Heslo znáš', text: 'Udrž dětskou partu pohromadě až do dospělosti.', test: (g) => g.zazil.includes('parta') },
  { id: 'houbar', label: 'Atlas v hlavě', text: 'Přines z lesa košík bez jediné jedovaté.', test: (g) => g.zazil.includes('houbar') },
  { id: 'gril', label: 'Zlatá klobása', text: 'Vyhraj grilování.', test: (g) => g.zazil.includes('gril') },
  { id: 'valcik', label: 'Král parketu', text: 'Zatanči valčík bez šlápnutí vedle.', test: (g) => g.zazil.includes('valcik') },
  { id: 'dyne', label: 'Dvě stě deset kilo', text: 'Vypěstuj vítěznou dýni.', test: (g) => g.zazil.includes('dyne') },
  { id: 'stehovani', label: 'Krabice s nápisem důležité', text: 'Přestěhuj se do jiného města.', test: (g) => g.zazil.includes('stehovani') },
  { id: 'vybaveno', label: 'Jako z katalogu', text: 'Vybav jednu nemovitost pěti kusy.', test: (g) => g.nemovitosti.some((n) => vybaveniDomu(n).length >= 5) },
  { id: 'vnuk', label: 'Palačinky k večeři', text: 'Dočkej se vnoučete.', test: (g) => vnoucata(g).length > 0 },
  { id: 'predani', label: 'Klíče od dílny', text: 'Předej firmu potomkovi.', test: (g) => g.zazil.includes('predani') },
  { id: 'sidlo', label: 'Portrét v předsíni', text: 'Vyhlas rodové sídlo.', test: (g) => g.zazil.includes('sidlo') },
  { id: 'povest', label: 'Dobré jméno', text: 'Dosáhni pověsti rodu 85 %.', test: (g) => g.rod.povest >= 85 },
  { id: 'scenar', label: 'Podle scénáře', text: 'Splň libovolný scénář.', test: (g) => g.scenarStav === 'splneno' },
  { id: 'petGeneraci', label: 'Dynastie', text: 'Hraj za pátou generaci.', test: (g) => g.generace >= 5 },
  { id: 'kurzy', label: 'Věčně na kurzu', text: 'Dokonči pět kurzů v jednom životě.', test: (g) => g.kurzy.length >= 5 },
  { id: 'doktorat', label: 'Písmena i za jménem', text: 'Dokonči doktorské studium.', test: (g) => g.degrees.includes('doktorat') },
  { id: 'pasivni', label: 'Vydělává i ve spánku', text: 'Měj čtyři pasivní příjmy najednou.', test: (g) => g.pasivni.length >= 4 },
  { id: 'vedle', label: 'Sobota je taky den', text: 'Zvládni třicet přivýdělků v jednom životě.', test: (g) => Object.values(g.praxeVedle).reduce((a, b) => a + b, 0) >= 30 },
];

/* --- Akce rozšířených systémů ---
   Každou jde udělat jednou za rok. kdy = kdy se vůbec ukáže, blok = proč ji teď nejde udělat. */
const jePolicista = (g) => Boolean(g.job) && g.job.id === 'policista';
const jeVojak = (g) => Boolean(g.job) && g.job.id === 'vojak';
const vFunkci = (g) => Boolean(g.politika.funkce);
const znamy = (g) => Boolean(g.slava.obor);

const AKCE = {
  /* Policie: z druhé strany zákona */
  dobrota: {
    skupina: 'policie', ikona: 'policie', label: 'Držet se při zemi', hint: 'Podezření pomalu vychladne', kdy: (g) => g.policie.podezreni > 0,
    outcomes: [{ w: 1, text: 'Žádné rychlé peníze, žádné noční procházky. I pokladní ti řekla, že působíš nudně.', fx: { podezreni: -18, stesti: -2 } }],
  },
  dukazy: {
    skupina: 'policie', ikona: 'policie', label: 'Uklidit po sobě', hint: 'Buď pomůže, nebo přidá další stopu', kdy: (g) => g.policie.podezreni > 0,
    outcomes: [
      { w: (g) => 25 + g.stats.inteligence / 2, text: 'Po usmrkaném lístku od parkování už není ani památky.', fx: { podezreni: -32, dukazy: -12 } },
      { w: 45, text: 'Při úklidu tě natočila kamera od sousedů. Prý je na ptáčky.', fx: { podezreni: 18, dukazy: 14, stesti: -4 } },
    ],
  },
  poradna: {
    skupina: 'policie', ikona: 'policie', label: 'Advokátní poradna', hint: 'Oslabí podezření i důkazy', cena: 25000, kdy: (g) => g.policie.podezreni > 0 || Boolean(g.policie.vysetrovani),
    outcomes: [{ w: 1, text: 'Advokátka ti dala jedinou radu: „Mlčte.“ Účtovala si ji po slovech.', fx: { podezreni: -14, dukazy: -20 } }],
  },
  informator: {
    skupina: 'policie', ikona: 'policie', label: 'Nabídnout policii informace', hint: 'Smaže hodně podezření, podsvětí to ale nemá rádo', kdy: (g) => g.policie.podezreni >= 20 && !g.policie.informator,
    outcomes: [
      { w: 65, text: 'Kapitán ti podal ruku pod stolem. Od teď máš krycí jméno Tvarůžek.', fx: { podezreni: -60, dukazy: -40, informator: true, stesti: -3 } },
      { w: 35, text: 'Někdo to roznesl dřív, než jsi {došel|došla} domů. V parku na tebe čekali tři nespokojení pánové.', fx: { podezreni: -25, zdravi: -16, stesti: -9 } },
    ],
  },
  priznani: {
    skupina: 'policie', ikona: 'policie', label: 'Přijít se přiznat', hint: 'Rovnou k soudu, ale s čistým svědomím', kdy: (g) => g.policie.podezreni >= 20 && Boolean(g.policie.spis),
    outcomes: [{ w: 1, text: 'Policista u okénka nejdřív myslel, že jdeš pro nový pas. Pak si vzal druhou propisku.', fx: { stesti: 5, udani: true } }],
  },
  vymaz: {
    skupina: 'policie', ikona: 'policie', label: 'Zažádat o výmaz záznamu', hint: 'Osm let bez zločinu', cena: 2000, kdy: (g) => g.flags.includes('trestany'),
    blok: (g) => (g.age - g.policie.posledni < 8 ? `Ještě ${yearsLabel(8 - (g.age - g.policie.posledni))} slušného života` : ''),
    outcomes: [{ w: 1, text: 'Úřednice dala razítko, foukla na něj a rejstřík je čistý. Tak lehké je začít znovu, když se čeká osm let.', fx: { stesti: 14, odebrat: 'trestany', zazil: 'vymaz' } }],
  },
  bezpecnaJizda: {
    skupina: 'policie', ikona: 'policie', label: 'Kurz bezpečné jízdy', hint: 'Odečte tři trestné body', cena: 4000, kdy: (g) => g.policie.body > 0,
    outcomes: [{ w: 1, text: 'Celý den na smykové ploše. Lektor tě pochválil a pak chvíli hledal své brýle.', fx: { body: -3, stesti: 3 } }],
  },
  dobrovolnik: {
    skupina: 'policie', ikona: 'policie', label: 'Preventista v ulicích', hint: 'Dobrý pocit a noví známí', min: 18, kdy: (g) => !jePolicista(g) && !g.flags.includes('trestany'),
    outcomes: [{ w: 1, text: 'Převedl{|a} jsi přes silnici školku, dva důchodce a jednoho velmi rozhodného ježka.', fx: { stesti: 5, podpora: 2, podezreni: -4 } }],
  },
  /* Policie: ve službě */
  hlidka: {
    skupina: 'sluzba', ikona: 'policie', label: 'Noční hlídky', hint: 'Výkon roste, tělo protestuje', kdy: jePolicista,
    outcomes: [
      { w: 4, text: 'Rok nočních. Znáš jménem každého ponocného a každou kočku ve čtvrti.', fx: { vykon: 15, zdravi: -3, inteligence: 1 } },
      { w: 1, text: 'Pronásledoval{|a} jsi zloděje přes tři ploty. Čtvrtý byl vyšší.', fx: { vykon: 20, zdravi: -12, stesti: 3 } },
    ],
  },
  zasah: {
    skupina: 'sluzba', ikona: 'policie', label: 'Jít do ostrého zásahu', hint: 'Prémie a uznání, nebo sanitka', kdy: jePolicista, blok: (g) => (g.stats.zdravi < 50 ? 'Vyžaduje zdraví 50 %' : ''),
    outcomes: [
      { w: (g) => g.stats.zdravi + (g.policie.specializace === 'zasahovka' ? 60 : 0), text: 'Dveře povolily, pachatel taky. V poradě tě dali za příklad a přišla prémie.', fx: { vykon: 18, penize: 25000, stesti: 6 } },
      { w: 45, text: 'Dveře povolily, ale otevíraly se na druhou stranu.', fx: { zdravi: -20, vykon: 8, stesti: -5 } },
    ],
  },
  obalka: {
    skupina: 'sluzba', ikona: 'policie', label: 'Přivřít oči za obálku', hint: 'Rychlé peníze, inspekce nespí', kdy: jePolicista,
    outcomes: [{ w: 1, text: 'Obálka byla tlustá a večer dlouhý. V zrcadle se na sebe díváš jen letmo.', fx: { penize: [40000, 130000], podezreni: 30, stesti: -6, uplatek: true } }],
  },
  /* Politika */
  kontakt: {
    skupina: 'politika', ikona: 'politika', label: 'Kontaktní kampaň', hint: 'Klobásy, ruce a deštník', cena: 8000, min: 18, kdy: (g) => Boolean(g.politika.strana),
    outcomes: [
      { w: 4, text: 'Potřásl{|a} sis s osmi sty rukama. Jedna z nich byla fontána.', fx: { podpora: [5, 9], stesti: -1 } },
      { w: 1, text: 'Na stánek přišlo šest lidí. Pět chtělo jen balonek.', fx: { podpora: 2, stesti: -3 } },
    ],
  },
  debata: {
    skupina: 'politika', ikona: 'politika', label: 'Televizní debata', hint: 'Rozhodne inteligence', min: 18, kdy: (g) => Boolean(g.politika.strana), blok: (g) => (g.politika.podpora < 15 ? 'Nejdřív podpora 15 %' : ''),
    outcomes: [
      { w: (g) => g.stats.inteligence, text: 'Soupeř použil graf. Ty jsi mu ho {otočil|otočila} správnou stranou. Studio tleskalo.', fx: { podpora: [8, 13], stesti: 5 } },
      { w: 45, text: 'Zapomněl{|a} jsi název vlastní strany. Moderátor ti ho napověděl.', fx: { podpora: [-9, -4], stesti: -7 } },
    ],
  },
  sliby: {
    skupina: 'politika', ikona: 'politika', label: 'Slíbit modré z nebe', hint: 'Podpora hned, účet přijde později', min: 18, kdy: (g) => Boolean(g.politika.strana),
    outcomes: [{ w: 1, text: 'Slíbil{|a} jsi metro do každé obce nad třicet obyvatel. Nadšení bylo obrovské, bagry žádné.', fx: { podpora: 11, kauza: 12 } }],
  },
  sponzori: {
    skupina: 'politika', ikona: 'politika', label: 'Sehnat štědré sponzory', hint: 'Peníze do kapsy, otázky v novinách', min: 18, kdy: (g) => Boolean(g.politika.strana) && (g.politika.podpora >= 20 || vFunkci(g)),
    outcomes: [{ w: 1, text: 'Sponzor nechce vůbec nic. Zopakoval to třikrát a pokaždé u toho mrkl.', fx: { penize: [60000, 260000], kauza: 24, podpora: 2, podezreniTise: 8 } }],
  },
  prace: {
    skupina: 'politika', ikona: 'politika', label: 'Opravdu něco udělat', hint: 'Méně fotek, víc podpory', kdy: vFunkci,
    outcomes: [
      { w: 4, text: 'Prosadil{|a} jsi opravu, na kterou se čekalo jedenáct let. Pásku přestřihl někdo jiný.', fx: { podpora: [5, 9], stesti: 5, kauza: -6 } },
      { w: 1, text: 'Návrh se ztratil ve výboru pro hledání ztracených návrhů.', fx: { podpora: -2, stesti: -5 } },
    ],
  },
  spina: {
    skupina: 'politika', ikona: 'politika', label: 'Vytáhnout špínu na soupeře', hint: 'Může se vrátit jako bumerang', min: 18, kdy: (g) => Boolean(g.politika.strana),
    outcomes: [
      { w: 50, text: 'Novináři zjistili, že soupeř krade v samoobsluze rohlíky. Nemluví se o ničem jiném.', fx: { podpora: 10, kauza: 10, stesti: -3 } },
      { w: 45, text: 'Na zveřejněné fotce v pozadí stojíš ty. S tím samým rohlíkem.', fx: { podpora: -11, kauza: 14, stesti: -6 } },
    ],
  },
  starosta: {
    skupina: 'politika', ikona: 'politika', label: 'Ucházet se o vedení radnice', hint: 'Zastupitelé hlasují mezi sebou', kdy: (g) => g.politika.funkce === 'zastupitel', blok: (g) => (g.politika.podpora < 40 ? 'Nejdřív podpora 40 %' : ''),
    outcomes: [
      { w: (g) => g.politika.podpora, text: 'Jedenáct hlasů pro, čtyři proti a jeden zastupitel spal. Radnice je tvoje i s razítkem.', fx: { povolan: 'starosta', stesti: 14, podpora: 4 } },
      { w: 35, text: 'Koalice se domluvila na chodbě. Bez tebe a u automatu na kávu.', fx: { stesti: -7 } },
    ],
  },
  ministr: {
    skupina: 'politika', ikona: 'politika', label: 'Říct si o ministerstvo', hint: 'Tvoje strana musí být ve vládě', kdy: (g) => g.politika.funkce === 'poslanec',
    blok: (g) => (g.politika.vlada !== g.politika.strana ? 'Tvoje strana nevládne' : g.politika.podpora < 45 ? 'Nejdřív podpora 45 %' : ''),
    outcomes: [
      { w: (g) => g.politika.podpora + g.stats.inteligence / 2, text: 'Jmenování proběhlo. Resort sice neznáš, ale ten vůz má vyhřívané sedačky.', fx: { povolan: 'ministr', stesti: 15 } },
      { w: 60, text: 'Křeslo dostal někdo s menšími zkušenostmi a větší chalupou.', fx: { stesti: -8 } },
    ],
  },
  premier: {
    skupina: 'politika', ikona: 'politika', label: 'Převzít vedení vlády', hint: 'Vrchol stranické kariéry', kdy: (g) => g.politika.funkce === 'ministr',
    blok: (g) => (g.politika.vlada !== g.politika.strana ? 'Tvoje strana nevládne' : g.politika.podpora < 65 ? 'Nejdřív podpora 65 %' : ''),
    outcomes: [
      { w: (g) => g.politika.podpora, text: 'Sjezd tě zvolil napotřetí a ve dvě ráno. Klíče od Strakovky jsou na stuze.', fx: { povolan: 'premier', stesti: 20 } },
      { w: 60, text: 'Sjezd se protáhl, delegáti usnuli a vyhrál jediný, kdo zůstal vzhůru.', fx: { stesti: -9, podpora: -6 } },
    ],
  },
  /* Armáda */
  vycvik: {
    skupina: 'armada', ikona: 'armada', label: 'Tvrdý výcvik', hint: 'Výcvik a zdraví nahoru', kdy: jeVojak,
    outcomes: [
      { w: 5, text: 'Dvacet kilometrů s plnou polní. Batoh tě teď zná líp než rodina.', fx: { vycvik: 16, zdravi: 4, vykon: 10, stesti: -3 } },
      { w: 1, text: 'Na překážkové dráze jsi {našel|našla} překážku navíc. Vlastní tkaničku.', fx: { vycvik: 7, zdravi: -9, vykon: 4 } },
    ],
  },
  strelby: {
    skupina: 'armada', ikona: 'armada', label: 'Střelby', hint: 'Výcvik a pracovní výkon', kdy: jeVojak,
    outcomes: [
      { w: 3, text: 'Devět z deseti na terč. Desátá rána trefila terč kolegy a taky na devítku.', fx: { vycvik: 9, vykon: 12, stesti: 3 } },
      { w: 1, text: 'Velitel prohlásil, že nepřítel může být v klidu.', fx: { vycvik: 4, vykon: -5, stesti: -4 } },
    ],
  },
  kurz: {
    skupina: 'armada', ikona: 'armada', label: 'Důstojnický kurz', hint: 'Taktika, mapy a dlouhé porady', kdy: jeVojak, blok: (g) => (g.stats.inteligence < 45 ? 'Chybí inteligence 45 %' : ''),
    outcomes: [{ w: 1, text: 'Umíš naplánovat přesun tří set lidí. Vlastní dovolenou pořád ne.', fx: { vycvik: 8, vykon: 14, inteligence: 4, stesti: -2 } }],
  },
  zalohaVstup: {
    skupina: 'armada', ikona: 'armada', label: 'Vstoupit do aktivní zálohy', hint: 'Cvičení každý rok, příspěvek 38 000 Kč', min: 18, kdy: (g) => !jeVojak(g) && !g.armada.zaloha,
    blok: (g) => (g.age > 55 ? 'Jen do 55 let' : g.stats.zdravi < 50 ? 'Vyžaduje zdraví 50 %' : g.flags.includes('trestany') ? 'Vyžaduje čistý rejstřík' : ''),
    outcomes: [{ w: 1, text: 'Uniforma, přísaha a ponožky v jediné velikosti. Jsi v aktivní záloze.', fx: { zaloha: true, vycvik: 12, stesti: 5 } }],
  },
  zalohaCviceni: {
    skupina: 'armada', ikona: 'armada', label: 'Cvičení aktivní zálohy', hint: 'Příspěvek, výcvik a zdraví', kdy: (g) => g.armada.zaloha && !jeVojak(g),
    outcomes: [
      { w: 4, text: 'Čtyři týdny ve stanu s účetním, pekařem a jedním skutečným profesionálem.', fx: { penize: 38000, vycvik: 10, zdravi: 4, stesti: 3 } },
      { w: 1, text: 'Cvičný granát byl cvičný, leknutí skutečné.', fx: { penize: 38000, vycvik: 6, zdravi: -5 } },
    ],
  },
  zalohaKonec: {
    skupina: 'armada', ikona: 'armada', label: 'Odejít ze zálohy', hint: 'Ponožky musíš vrátit', kdy: (g) => g.armada.zaloha && !jeVojak(g),
    outcomes: [{ w: 1, text: 'Výstroj odevzdaná, podpis na čtyřech formulářích. Ponožky sis {nechal|nechala}.', fx: { zaloha: false } }],
  },
  /* Sláva */
  tvorba: {
    skupina: 'slava', ikona: 'slava', label: 'Tvořit naplno', hint: 'Nejjistější cesta k popularitě', kdy: znamy,
    outcomes: [
      { w: (g) => 40 + g.stats[SLAVA[g.slava.obor].stat], text: 'Tohle se povedlo. Lidi tě zastavují na ulici a jeden dokonce věděl, kdo jsi.', fx: { popularita: [8, 15], stesti: 5, zdravi: -2 } },
      { w: 45, text: 'Recenze měla čtyři slova. Dvě z nich byla „bohužel“.', fx: { popularita: [-3, 3], stesti: -6 } },
    ],
  },
  turne: {
    skupina: 'slava', ikona: 'slava', label: 'Objet republiku', hint: 'Autogramy od Aše po Jablunkov', kdy: znamy, blok: (g) => (g.slava.popularita < 20 ? 'Nejdřív popularita 20 %' : ''),
    outcomes: [{ w: 1, text: 'Čtyřicet zastávek, čtyřicet svíčkových a jeden fanoušek, který byl na všech.', fx: { popularita: [5, 9], penize: [30000, 160000], zdravi: -3, stesti: 4 } }],
  },
  reklama: {
    skupina: 'slava', ikona: 'slava', label: 'Vzít reklamu', hint: 'Peníze hned, fanoušci remcají', kdy: znamy, blok: (g) => (g.slava.popularita < 25 ? 'Nejdřív popularita 25 %' : ''),
    outcomes: [
      { w: 3, text: 'Tvoje tvář je na jogurtu. V regálu vedle tebe leží sleva.', fx: { penizeSlava: 3000, popularita: -3 } },
      { w: 1, text: 'Výrobek se ukázal jako hnojivo. Smlouvu nikdo nečetl.', fx: { penizeSlava: 2000, popularita: -9, stesti: -5 } },
    ],
  },
  charita: {
    skupina: 'slava', ikona: 'slava', label: 'Charitativní večer', hint: 'Zlepší pověst po skandálu', cena: 20000, kdy: znamy,
    outcomes: [{ w: 1, text: 'Vybralo se na novou sanitku. Fotka s ní visí v čekárně a slušíte jí oba.', fx: { popularita: 6, stesti: 7, kauza: -8 } }],
  },
  provokace: {
    skupina: 'slava', ikona: 'slava', label: 'Vyvolat rozruch', hint: 'Všichni o tobě budou mluvit. Nějak.', kdy: znamy,
    outcomes: [
      { w: 1, text: 'Řekl{|a} jsi, že knedlíky patří do dvacátého století. Země je na nohou.', fx: { popularita: [10, 18], stesti: 2 } },
      { w: 1, text: 'Omluvné video má víc zhlédnutí než celá tvoje předchozí tvorba.', fx: { popularita: [-18, -9], stesti: -9 } },
    ],
  },
  /* Firma */
  nabor: {
    skupina: 'firma', ikona: 'firma', label: 'Přijmout člověka', hint: 'Víc práce, víc mezd', cena: 15000, kdy: (g) => Boolean(g.firma), blok: (g) => (g.firma.lide >= 25 ? 'Víc lidí se sem nevejde' : ''),
    outcomes: [{ w: 1, text: 'Na inzerát přišlo devět lidí. Vyhrál jediný, který dorazil do správné budovy.', fx: { lide: 1 } }],
  },
  propusteni: {
    skupina: 'firma', ikona: 'firma', label: 'Propustit člověka', hint: 'Nižší náklady, horší nálada', kdy: (g) => Boolean(g.firma) && g.firma.lide > 0,
    outcomes: [{ w: 1, text: 'Nejhorší rozhovor roku. Hrnek si odnesl s sebou.', fx: { lide: -1, stesti: -6, povest: -4 } }],
  },
  propagace: {
    skupina: 'firma', ikona: 'firma', label: 'Zaplatit reklamu', hint: 'Pověst přivede zákazníky', cena: 45000, kdy: (g) => Boolean(g.firma),
    outcomes: [
      { w: 4, text: 'Spot v místním rádiu nadabovala tvoje teta. Znají ho všichni nazpaměť.', fx: { povest: [10, 16] } },
      { w: 1, text: 'Na billboardu chybí jedno písmeno. Zrovna to nejdůležitější.', fx: { povest: [2, 6], stesti: 2 } },
    ],
  },
  kvalita: {
    skupina: 'firma', ikona: 'firma', label: 'Investovat do kvality', hint: 'Lepší vybavení a školení', cena: 70000, kdy: (g) => Boolean(g.firma),
    outcomes: [{ w: 1, text: 'Nové vybavení nevrže, nesmrdí a nikdo mu nerozumí. Do měsíce to bude lepší.', fx: { kvalita: [12, 18], povest: 3 } }],
  },
  rozsireni: {
    skupina: 'firma', ikona: 'firma', label: 'Rozšířit provoz', hint: 'Práce pro další dva lidi', cena: (g) => Math.round(FIRMY[g.firma ? g.firma.typ : 'remeslo'].vklad * 0.8), kdy: (g) => Boolean(g.firma), blok: (g) => (g.firma.pobocky >= 5 ? 'Větší už to být nemůže' : ''),
    outcomes: [{ w: 1, text: 'Zbourala se jedna zeď a objevil se prostor i kalendář z roku 1974.', fx: { pobocky: 1, stesti: 4 } }],
  },
  /* Přátelé a tradice */
  seznameni: {
    skupina: 'pratele', ikona: 'rodina', label: 'Poznat nové lidi', hint: 'Kroužek, parta nebo lavička u hřiště', min: 6, blok: (g) => (zijici(g, 'friend').length >= MAX_KAMARADU ? 'Na víc přátel nemáš židle' : ''),
    outcomes: [
      { w: 3, text: 'Slovo dalo slovo a najednou máte společný plán na víkend.', fx: { novyKamarad: true, stesti: 6 } },
      { w: 1, text: 'Mluvil{|a} jsi celý večer s někým, kdo čekal na někoho jiného.', fx: { stesti: -2 } },
    ],
  },
  vanoce: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Velké rodinné Vánoce', hint: 'Zlepší vztahy s celou rodinou', cena: (g) => (g.age < 18 ? 0 : 9000), min: 3,
    outcomes: [
      { w: 3, text: 'Kapr, salát podle tří různých receptů a popelka v televizi. Nikdo nevstal od stolu dřív.', fx: { rodina: 7, stesti: 7 } },
      { w: 1, text: 'Strom spadl na salát. Nejlepší Vánoce, na jaké se bude vzpomínat.', fx: { rodina: 9, stesti: 4 } },
    ],
  },
  carodejnice: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Pálení čarodějnic', hint: 'Oheň, špekáčky a soused s kytarou', min: 4,
    outcomes: [
      { w: 4, text: 'Čarodějnice shořela, špekáček taky. Zpívalo se do dvou.', fx: { stesti: 6, kamarad: 4 } },
      { w: 1, text: 'Přeskočil{|a} jsi oheň. Většinu.', fx: { stesti: 4, zdravi: -5 } },
    ],
  },
  voda: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Sjet Vltavu', hint: 'Ahoj! Na každého a pořád', cena: 4500, min: 10,
    outcomes: [
      { w: 3, text: 'Sedm jezů, tři kempy a bronz všude kromě obrysu vesty.', fx: { stesti: 9, zdravi: 2, kamarad: 6 } },
      { w: 1, text: 'Cvakli jste se na rovné vodě. U nejplnějšího mostu.', fx: { stesti: 5, zdravi: -3, kamarad: 4 } },
    ],
  },
  zabijacka: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Zabijačka na vsi', hint: 'Ovar v sedm ráno', cena: 1500, min: 12,
    outcomes: [{ w: 1, text: 'Míchal{|a} jsi jitrnice, {ochutnal|ochutnala} od všeho a domů {vezl|vezla} tašku těžší než ty.', fx: { stesti: 6, zdravi: -2, rodina: 2 } }],
  },
  ples: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Hasičský ples', hint: 'Tombola a dechovka', cena: 1200, min: 16,
    outcomes: [
      { w: 3, text: 'Protančil{|a} jsi podrážky. V tombole jsi {vyhrál|vyhrála} kbelík a pytel brambor.', fx: { stesti: 7, partner: 5, zdravi: 1 } },
      { w: 1, text: 'První cena, půlka prasete, je tvoje. Domů jelo na sedadle spolujezdce.', fx: { stesti: 11, partner: 4 } },
    ],
  },
  naChalupe: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Léto na chalupě', hint: 'Vyžaduje vlastní chalupu', kdy: (g) => g.nemovitosti.some((n) => n.typ === 'chalupa'),
    outcomes: [{ w: 1, text: 'Natřel{|a} jsi okenice, {posekal|posekala} louku a tři hodiny jen {seděl|seděla}. To poslední bylo nejtěžší.', fx: { stesti: 12, zdravi: 5, rodina: 4 } }],
  },
  /* Podsvětí */
  gangVstup: {
    skupina: 'gang', ikona: 'gang', label: 'Přidat se k partě z herny', hint: 'Peníze, respekt a policie v zádech', min: 16, kdy: (g) => !g.gang, blok: (g) => (jePolicista(g) ? 'Jako policista to nejde' : g.cizina ? 'Nejdřív se vrať domů' : ''),
    outcomes: [
      { w: 3, text: 'Šéf řečený Buřt si tě změřil pohledem a podal ti klíče od dodávky. Jsi v partě.', fx: { gangVstup: true, podezreni: 8, spis: 'vydirani', stesti: 3 } },
      { w: 1, text: 'Zkouškou bylo sníst pálivou papričku a neplakat. {Plakal|Plakala} jsi. Prý příště.', fx: { stesti: -5, zdravi: -2 } },
    ],
  },
  gangVyber: {
    skupina: 'gang', ikona: 'gang', label: 'Obejít dlužníky', hint: 'Respekt a hotovost, roste podezření', kdy: (g) => Boolean(g.gang),
    outcomes: [
      { w: (g) => 40 + g.stats.zdravi / 2, text: 'Stačilo se postavit do dveří a mlčet. Pan pekař přidal i koláče.', fx: { penize: [30000, 110000], respekt: 9, podezreni: 9, spis: 'vydirani', stesti: -3 } },
      { w: 30, text: 'Dlužník měl čtyři bratry. Všichni byli doma.', fx: { zdravi: -7, respekt: -6, podezreni: 5, spis: 'vydirani' } },
    ],
  },
  gangUzemi: {
    skupina: 'gang', ikona: 'gang', label: 'Rozšířit území', hint: 'Další ulice, další nepřátelé', kdy: (g) => Boolean(g.gang) && g.gang.hodnost >= 1, blok: (g) => (g.gang.uzemi >= MAX_UZEMI ? 'Víc ulic už město nemá' : ''),
    outcomes: [
      { w: (g) => 25 + g.gang.respekt, text: 'Ulice za nádražím je vaše. I s nefunkčním semaforem.', fx: { uzemi: 1, respekt: 7, podezreni: 10, spis: 'vydirani' } },
      { w: 50, text: 'Konkurence přijela ve větší dodávce. A s větším psem.', fx: { zdravi: -8, respekt: -8, podezreni: 7, spis: 'vydirani', stesti: -5 } },
    ],
  },
  gangPovyseni: {
    skupina: 'gang', ikona: 'gang', label: 'Požádat o vyšší místo', hint: 'Rozhodne respekt', kdy: (g) => Boolean(g.gang) && g.gang.hodnost < GANG_HODNOSTI.length - 1,
    blok: (g) => (g.gang.respekt < GANG_HODNOSTI[g.gang.hodnost + 1].respekt ? `Nejdřív respekt ${GANG_HODNOSTI[g.gang.hodnost + 1].respekt} %` : ''),
    outcomes: [
      { w: 3, text: 'Buřt vstal, podal ti ruku a nechal ti svoje křeslo. Vrže, ale je tvoje.', fx: { gangHodnost: 1, stesti: 9 } },
      { w: 1, text: 'Buřt se zasmál. Dlouho. A pak nikdo jiný.', fx: { respekt: -8, stesti: -5 } },
    ],
  },
  gangPolicajti: {
    skupina: 'gang', ikona: 'gang', label: 'Pozvat strážmistra na guláš', hint: 'Podezření klesne, když guláš chutná', cena: 60000, kdy: (g) => Boolean(g.gang) && g.policie.podezreni > 10,
    outcomes: [
      { w: 7, text: 'Guláš se šesti a obálkou pod talířem. Váš spis někam zapadl.', fx: { podezreni: -34 } },
      { w: 3, text: 'Strážmistr byl nový a vegetarián.', fx: { podezreni: 22, spis: 'korupce', stesti: -5 } },
    ],
  },
  gangSvedek: {
    skupina: 'gang', ikona: 'gang', label: 'Přejít na druhou stranu', hint: 'Vypovídat proti partě a začít znovu', kdy: (g) => Boolean(g.gang),
    outcomes: [
      { w: 65, text: 'Tři dny výpovědí a parta sedí. Za tebou se zavřely dveře a konečně to nejsou ty s mříží.', fx: { gangKonec: true, podezreni: -100, spis: null, vysetrovaniKonec: true, stesti: 12, zazil: 'prebeh' } },
      { w: 35, text: 'Buřt měl na okrsku tetu. Skončilo to v nemocnici, ale taky mimo partu.', fx: { gangKonec: true, podezreni: -40, zdravi: -27, stesti: -8, zazil: 'prebeh' } },
    ],
  },
  /* Zdraví a závislosti */
  terapie: {
    skupina: 'zdravi', ikona: 'zdravi', label: 'Terapie', hint: 'Štěstí a klidnější hlava, brzdí závislosti', cena: 12000, min: 12,
    outcomes: [{ w: 1, text: 'Terapeutka se tě zeptala, jaké to bylo. {Mluvil|Mluvila} jsi padesát minut bez nádechu.', fx: { stesti: 10, alkohol: -12, automaty: -12 } }],
  },
  klub: {
    skupina: 'zdravi', ikona: 'zdravi', label: 'Klub abstinentů', hint: 'Zdarma, každé úterý, s bábovkou', min: 18, kdy: (g) => g.zavislost.alkohol >= 20,
    outcomes: [
      { w: 7, text: 'Řekl{|a} jsi nahlas svoje jméno. Potlesk, bábovka a kávovar, který bublá jako kdysi hospoda.', fx: { alkohol: -28, stesti: 4 } },
      { w: 3, text: 'Cestou z klubu jsou tři hospody. Došel{|a} jsi k té druhé.', fx: { alkohol: 6, stesti: -7 } },
    ],
  },
  registr: {
    skupina: 'zdravi', ikona: 'zdravi', label: 'Zákaz vstupu do heren', hint: 'Zápis do registru na vlastní žádost', min: 18, kdy: (g) => g.zavislost.automaty >= 20,
    outcomes: [{ w: 1, text: 'Úřednice tě zapsala a nahlas ti pogratulovala. Automaty blikají dál, jen ne na tebe.', fx: { automaty: -45, stesti: 3 } }],
  },
  lecebna: {
    skupina: 'zdravi', ikona: 'zdravi', label: 'Nastoupit do léčebny', hint: 'Tři měsíce, nejjistější cesta ven', min: 18, kdy: (g) => g.zavislost.alkohol >= 45 || g.zavislost.automaty >= 45,
    outcomes: [{ w: 1, text: 'Rozcvička v šest, keramika v deset. Popelník ve tvaru ježka si vezeš domů a hlavu máš po letech čistou.', fx: { alkohol: -70, automaty: -70, zdravi: 6, vykon: -15, stesti: 6, zazil: 'lecba' } }],
  },
  /* Život v cizině */
  balik: {
    skupina: 'cizina', ikona: 'cesty', label: 'Objednat balík z domova', hint: 'Knedlíky, tvarůžky, Kofola', cena: 2500, kdy: (g) => Boolean(g.cizina),
    outcomes: [{ w: 4, text: 'Tvarůžky prošly celnicí. Celnice byla poté na den uzavřena.', fx: { stesk: -24, stesti: 5 } }, { w: 1, text: 'Balík dorazil měkký, vlhký a zelený. Obřad proběhl na dvoře.', fx: { stesk: -5, stesti: -3 } }],
  },
  navsteva: {
    skupina: 'cizina', ikona: 'cesty', label: 'Jet na týden domů', hint: 'Rodina, svíčková a otázky, kdy se vrátíš', cena: 9000, kdy: (g) => Boolean(g.cizina),
    outcomes: [{ w: 1, text: 'Za sedm dní devět návštěv a čtrnáct zákusků. Na nádraží mávala celá ulice.', fx: { stesk: -38, rodina: 9, stesti: 6 } }],
  },
  jazyk: {
    skupina: 'cizina', ikona: 'cesty', label: 'Kurz místního jazyka', hint: 'Inteligence a méně osamělých večerů', cena: 7000, kdy: (g) => Boolean(g.cizina),
    outcomes: [{ w: 1, text: 'Poprvé ses místnímu vtipu {zasmál|zasmála} ve správnou chvíli. Skoro.', fx: { stesk: -14, inteligence: 4, vykon: 5 } }],
  },
  /* Spory */
  sporDukazy: {
    skupina: 'spory', ikona: 'soud', label: 'Sbírat důkazy', hint: 'Fotky, účtenky, metr', kdy: (g) => Boolean(g.spor),
    outcomes: [{ w: 3, text: 'Složka má devadesát stran a rejstřík. Soudkyně ocení aspoň ten rejstřík.', fx: { sporDukazy: 16 } }, { w: 1, text: 'Na všech fotkách je tvůj palec.', fx: { sporDukazy: 3, stesti: -2 } }],
  },
  sporAdvokat: {
    skupina: 'spory', ikona: 'soud', label: 'Najmout advokátku', hint: 'Výrazně lepší vyhlídky', cena: 35000, kdy: (g) => Boolean(g.spor),
    outcomes: [{ w: 1, text: 'Doktorka Žižková přišla, otevřela kufřík a druhá strana si odkašlala.', fx: { sporDukazy: 24 } }],
  },
  sporSmir: {
    skupina: 'spory', ikona: 'soud', label: 'Domluvit se u piva', hint: 'Konec sporu bez soudu', cena: 500, kdy: (g) => Boolean(g.spor),
    outcomes: [{ w: 1, text: 'Dvě piva a zjistilo se, že jste chodili do stejné školky.', fx: { sporKonec: 'smir', stesti: 7 } }, { w: 1, text: 'Po druhém pivu se vytáhla mapa. Po třetím metr.', fx: { stesti: -5, sporDukazy: -4 } }],
  },
  /* Propojení systémů */
  zakazkaSobe: {
    skupina: 'firma', ikona: 'firma', label: 'Zařídit si obecní zakázku', hint: 'Díky tvé funkci. Novináři se ptají', kdy: (g) => vFunkci(g) && Boolean(g.firma),
    outcomes: [{ w: 1, text: 'Výběrové řízení vyhrála tvoje firma. Přihlásila se jako jediná, lhůta trvala devět minut.', fx: { penize: [150000, 480000], povest: 4, kauza: 26, podezreniTise: 14, stesti: -2 } }],
  },
  vlastniZnacka: {
    skupina: 'firma', ikona: 'slava', label: 'Propůjčit firmě slavnou tvář', hint: 'Reklama zadarmo', kdy: (g) => znamy(g) && Boolean(g.firma),
    outcomes: [{ w: 1, text: 'Tvoje podepsaná fotka visí nad kasou. Lidé si fotí spíš ji než nabídku.', fx: { povest: 15, popularita: -2 } }],
  },
  hvezdnyMazel: {
    skupina: 'slava', ikona: 'mazlicek', label: 'Natočit video s mazlíčkem', hint: 'Vyžaduje zvíře', kdy: (g) => znamy(g) && g.mazlicci.length > 0,
    outcomes: [{ w: 3, text: '{mazlicek} kýchá do kamery. Čtyři miliony zhlédnutí.', fx: { popularita: 4, mazel: 4 } }, { w: 1, text: '{mazlicek} odmítá spolupracovat a má na to agenta.', fx: { stesti: -2, mazel: -5 } }],
  },
  penalty: {
    skupina: 'slava', ikona: 'slava', label: 'Rozhodující nájezdy', hint: 'Minihra o velký skok popularity', kdy: (g) => g.slava.obor === 'hokejista',
    outcomes: [{ w: 1, text: 'Finále, nerozhodně, plná hala. Trenér ukázal na tebe.', fx: { hra: 'penalty' } }],
  },
  infiltrace: {
    skupina: 'sluzba', ikona: 'policie', label: 'Tajně proniknout do gangu', hint: 'Falešný knír a velké riziko', kdy: jePolicista, blok: (g) => (g.job.level < 1 ? 'Nejdřív vyšší hodnost' : g.stats.inteligence < 50 ? 'Chybí inteligence 50 %' : ''),
    outcomes: [
      { w: (g) => g.stats.inteligence, text: 'Půl roku jako Karel z Mostu. Parta šla sedět a knír ti chybí dodnes.', fx: { vyreseno: 1, vykon: 22, penize: 60000, stesti: 8 } },
      { w: 45, text: 'Knír se odlepil u večeře. Do guláše.', fx: { zdravi: -24, vykon: 5, stesti: -8 } },
    ],
  },
};

/* =====================================================================================
   POVAHY, SVĚT, PODSVĚTÍ, CESTY, SPORY, ZÁVISLOSTI, MINIHRY A OBTÍŽNOST
   ===================================================================================== */

/* --- Obtížnost --- násobky: prijem = firma a sláva, naklady = domácnost, nemoc = riziko i ztráta zdraví */
const OBTIZNOSTI = {
  pohoda: { label: 'Pohoda', text: 'Levnější život, mírnější nemoci a štědřejší podnikání.', prijem: 0.9, naklady: 0.85, nemoc: 0.6, skore: 0.8 },
  normalni: { label: 'Normální', text: 'Vyvážený život, jak ho znáš.', prijem: 0.5, naklady: 1, nemoc: 1, skore: 1 },
  realita: { label: 'Česká realita', text: 'Dražší nákupy, těžší nemoci a podnikání s papíry navíc.', prijem: 0.35, naklady: 1.25, nemoc: 1.35, skore: 1.3 },
};

/* --- Povahy lidí --- vztah = o kolik se vztah každý rok sám posune */
const RYSY = {
  zarlivy: { m: 'žárlivý', f: 'žárlivá', popis: 'Všímá si všeho, hlavně cizích vlasů.', vztah: -1 },
  lakomy: { m: 'lakomý', f: 'lakomá', popis: 'Zná cenu všeho a slevu na všechno.', vztah: 0 },
  dobrodruh: { m: 'dobrodružný', f: 'dobrodružná', popis: 'Batoh má pořád sbalený.', vztah: 0 },
  verny: { m: 'věrný', f: 'věrná', popis: 'Přijde, i když prší a je tři ráno.', vztah: 2 },
  vybusny: { m: 'výbušný', f: 'výbušná', popis: 'Rychle vzplane a pomalu chladne.', vztah: -2 },
  starostlivy: { m: 'starostlivý', f: 'starostlivá', popis: 'Ptá se, jestli máš čepici.', vztah: 1 },
  lehkovazny: { m: 'lehkovážný', f: 'lehkovážná', popis: 'Zítřek je problém zítřka.', vztah: -1 },
  ambiciozni: { m: 'ambiciózní', f: 'ambiciózní', popis: 'Má plán na pět let i na oběd.', vztah: 0 },
  vtipalek: { m: 'vtipkující', f: 'vtipkující', popis: 'Nikdy nevíš, co je v krabici.', vztah: 1 },
  upovidany: { m: 'upovídaný', f: 'upovídaná', popis: 'Tajemství udrží přesně do tramvaje.', vztah: 0 },
};

// Co se děje ostatním i bez tvého přičinění: [text, změna vztahu]
const ZPRAVY_O_LIDECH = [
  ['{jmeno} má novou práci a mluví o ní i ve spánku.', 1], ['{jmeno} se [přestěhoval|přestěhovala]. Krabic bylo čtyřicet, kamarádů na stěhování dva.', 0],
  ['{jmeno} začal[|a] běhat. Všichni o tom víme.', 1], ['{jmeno} [vyhrál|vyhrála] v tombole mixér a poslal[|a] ti fotku.', 2],
  ['{jmeno} [zapomněl|zapomněla] na tvoje narozeniny. Připomněl je až telefon, a to v listopadu.', -4], ['{jmeno} měl[|a] svatbu na statku. Tancovalo se na stole i pod ním.', 4],
  ['{jmeno} se [rozešel|rozešla] a tři týdny ti [volal|volala] po desáté večer.', 5], ['{jmeno} si [pořídil|pořídila] motorku. Rodina přestala dýchat.', 0],
  ['{jmeno} [naštval|naštvala] půlku rodiny názorem na bramborový salát.', -2], ['{jmeno} ti z ničeho nic [poslal|poslala] pohled z Humpolce.', 3],
];

/* --- Dění ve světě --- ceny, mzdy, firma, byty, sláva a nemoc jsou násobky; akcie = body k výnosu navíc */
const SVET = {
  krize: { label: 'Ekonomická krize', roky: 2, text: 'Banky padají, firmy propouštějí a v televizi mluví muž s klesajícím grafem.', firma: 0.65, mzdy: 0.99, akcie: -22, byty: 0.82, vyhazov: 0.07, stesti: -3 },
  boom: { label: 'Zlaté časy', roky: 3, text: 'Všude jeřáby, všude nábory. I tvůj strýc dostal pracovní nabídku.', firma: 1.2, mzdy: 1.02, akcie: 9, byty: 1.12, stesti: 1 },
  pandemie: { label: 'Pandemie', roky: 2, text: 'Svět se zavřel domů. Droždí zmizelo z regálů a babička šije roušky.', firma: 0.7, slava: 0.7, nemoc: 2, stesti: -5, vyhazov: 0.03 },
  povodne: { label: 'Povodně', roky: 1, text: 'Řeky vystoupily z břehů. Na hrázi stojí hasiči, studenti a jeden biskup.', byty: 0.94, domStav: -9, stesti: -3 },
  zlato: { label: 'Hokejové zlato', roky: 1, text: 'Jsme mistři světa! Na náměstí se objímají i lidé, kteří hokej nesnášejí.', stesti: 9, slava: 1.1 },
  maslo: { label: 'Drahé máslo', roky: 2, text: 'Kostka stojí tolik, že ji v obchodech připínají alarmem. Národ jezdí nakupovat přes hranice.', ceny: 1.15, stesti: -2 },
  energie: { label: 'Drahé energie', roky: 2, text: 'Topí se jen v jednom pokoji a rodiny se zase poznaly.', ceny: 1.22, firma: 0.88, stesti: -3 },
  vedro: { label: 'Rekordní vedra', roky: 1, text: 'Čtyřicet jedna stupňů ve stínu. Stín byl vyprodaný.', zdravi: -3, stesti: -1 },
  snih: { label: 'Zima století', roky: 1, text: 'Tři metry sněhu. Silničáři byli zaskočeni, jako každý rok.', ceny: 1.05, stesti: 2 },
  blackout: { label: 'Velký výpadek proudu', roky: 1, text: 'Čtyři dny bez elektřiny. Hrálo se Člověče, nezlob se, a všichni se zlobili.', firma: 0.92, stesti: 1 },
  volno: { label: 'Čtyřdenní pracovní týden', roky: 3, text: 'V pátek se nepracuje. Ve čtvrtek už vlastně taky ne.', stesti: 4, zdravi: 1 },
  bublina: { label: 'Internetová horečka', roky: 2, text: 'Každý zakládá startup. Zelinář je teď platforma pro okurky.', akcie: 14, firma: 1.12, mzdy: 1.01 },
  ufo: { label: 'Světla nad Šumavou', roky: 1, text: 'Tři světla, dva houbaři a jedna rozmazaná fotka. Hotely na Šumavě jsou plné.', stesti: 2 },
};

/* --- Podsvětí --- */
const GANG_HODNOSTI = [
  { m: 'Poskok', f: 'Poskokyně', prijem: 60000, respekt: 0 }, { m: 'Vymahač', f: 'Vymahačka', prijem: 160000, respekt: 25 }, { m: 'Pravá ruka šéfa', f: 'Pravá ruka šéfa', prijem: 280000, respekt: 40 },
  { m: 'Šéf čtvrti', f: 'Šéfka čtvrti', prijem: 480000, respekt: 55 }, { m: 'Kmotr', f: 'Kmotra', prijem: 800000, respekt: 70 },
];
const MAX_UZEMI = 6;

/* --- Cestování --- */
const DESTINACE = {
  tatry: { label: 'Tatry', cena: 9000, fx: { zdravi: 5, stesti: 5 }, texts: ['Vylezl{|a} jsi na Rysy a dal{|a} si tam čaj za cenu večeře.', 'Medvěd ti snědl svačinu. Nechal ti aspoň jablko.'] },
  chorvatsko: { label: 'Chorvatsko', cena: 18000, fx: { stesti: 9, vzhled: 2 }, texts: ['Řízky vydržely až do Splitu. Ručník na lehátku ležel od pěti ráno.', 'Na pláži jsi {potkal|potkala} celou svoji ulici. I toho souseda.'] },
  italie: { label: 'Itálie', cena: 26000, fx: { stesti: 9, inteligence: 2 }, texts: ['Objednal{|a} sis kapučíno po obědě. Číšník volal rodině.', 'Viděl{|a} jsi šikmou věž a {vyfotil|vyfotila} se, jak ji držíš. Jako jediný člověk na světě.'] },
  egypt: { label: 'Egypt', cena: 24000, fx: { stesti: 7, zdravi: -4, inteligence: 2 }, texts: ['Velbloud, pyramida a tři dny v objetí hotelové koupelny.', 'Korály byly nádherné. Led v pití už méně.'] },
  island: { label: 'Island', cena: 62000, fx: { stesti: 11, zdravi: 2 }, texts: ['Polární záře tancovala dvě hodiny. Pivo stálo jako u nás oběd pro čtyři.', 'Gejzír vybuchl přesně ve chvíli, kdy ses {otočil|otočila} pro svačinu.'] },
  usa: { label: 'Amerika', cena: 85000, fx: { stesti: 11, inteligence: 2, zdravi: -2 }, texts: ['Malá porce měla dva litry. Velkou si {odvezl|odvezla} domů.', 'V New Yorku se tě ptali na cestu. {Poslal|Poslala} jsi je do Brooklynu, snad správně.'] },
  japonsko: { label: 'Japonsko', cena: 95000, fx: { stesti: 13, inteligence: 4 }, texts: ['Vlak měl osm sekund zpoždění a strojvedoucí se omluvil osobně každému.', 'Záchod měl čtrnáct tlačítek. {Zkusil|Zkusila} jsi všechna.'] },
  australie: { label: 'Austrálie', cena: 120000, fx: { stesti: 13, zdravi: 2 }, texts: ['Klokan ti dal facku. Prý šlo o přátelské gesto.', 'Všechno tam bylo jedovaté, kromě lidí. Těch zlatých.'] },
};
// mzda a naklady jsou násobky proti Česku
const ZEME = {
  viden: { mesto: 'Vídeň', kde: 've Vídni', label: 'Vídeň, Rakousko', mzda: 1.7, naklady: 1.55, stesk: 6, minInt: 0 },
  drazdany: { mesto: 'Drážďany', kde: 'v Drážďanech', label: 'Drážďany, Německo', mzda: 1.6, naklady: 1.4, stesk: 6, minInt: 0 },
  londyn: { mesto: 'Londýn', kde: 'v Londýně', label: 'Londýn, Británie', mzda: 2.1, naklady: 2.2, stesk: 11, minInt: 45 },
  oslo: { mesto: 'Oslo', kde: 'v Oslu', label: 'Oslo, Norsko', mzda: 2.5, naklady: 2.4, stesk: 14, minInt: 50 },
  dubaj: { mesto: 'Dubaj', kde: 'v Dubaji', label: 'Dubaj, Emiráty', mzda: 2.8, naklady: 2.3, stesk: 17, minInt: 60 },
};

/* --- Soudní spory --- castka = o kolik se hraje */
const SPORY = {
  plot: { label: 'Spor o plot', proti: 'Soused Vaněk', castka: 90000, text: 'Plot stojí o deset centimetrů vedle. Soused Vaněk má metr, starou mapu a hodně volného času.', kdy: (g) => g.nemovitosti.some((n) => n.typ !== 'panelak'), kdyText: 'Vyžaduje vlastní dům nebo chalupu' },
  hluk: { label: 'Vrtání v neděli', proti: 'Pan Vrtílek z třetího', castka: 45000, text: 'Pan Vrtílek vrtá už jedenáct let. Nikdo neví, co, a ve zdi už nemá kam.', kdy: (g) => g.housing !== 'rodice', kdyText: 'Nejdřív se odstěhuj od rodičů' },
  reklamace: { label: 'Zamítnutá reklamace', proti: 'Elektro Blesk', castka: 38000, text: 'Pračka prala dvakrát. Podle prodejce je to „běžné opotřebení citem“.', kdy: () => true },
  vypoved: { label: 'Neplatná výpověď', proti: 'Bývalý zaměstnavatel', castka: 280000, text: 'Vyhodili tě za „nesoulad s tempem firmy“. Tempo nikde ve smlouvě není.', kdy: (g) => g.zazil.includes('vyhozen'), kdyText: 'Jen po výpovědi od zaměstnavatele' },
  bulvar: { label: 'Žaloba na bulvár', proti: 'Deník Šplech', castka: 450000, text: 'Titulek tvrdil, že jsi ve skutečnosti dvojče. Ani jedno z vás s tím nesouhlasí.', kdy: (g) => g.slava.popularita >= 20, kdyText: 'Vyžaduje popularitu 20 %' },
  dedictvi: { label: 'Spor o dědictví', proti: 'Vlastní sourozenec', castka: 350000, text: 'Jde o babiččin kredenc a trochu i o všechno ostatní.', kdy: (g) => !maRodice(g) && zijici(g, 'sibling').length > 0, kdyText: 'Jen po rodičích a se sourozencem', rodina: true },
};

/* --- Pojištění --- roční cena roste s věkem */
const POJISTENI = {
  zivotni: { label: 'Životní pojistka', hint: 'Dědicům přidá 2 000 000 Kč, když zemřeš před sedmdesátkou', cena: (g) => 4000 + Math.max(0, g.age - 30) * 350 },
  zdravotni: { label: 'Nadstandardní zdravotní', hint: 'Léčba zdarma a s větší šancí na úspěch', cena: (g) => 6000 + Math.max(0, g.age - 30) * 300 },
};
const ZIVOTNI_PLNENI = 2000000;

/* --- Minihry --- první dvě volby události jsou výhra a prohra, třetí nechá rozhodnout náhodu */
const HRY = {
  urad: { label: 'Úřední den', navod: 'Pět razítek, osm hodin. Každá přepážka zabere hodinu, má svoje okno a někdy chce nejdřív cizí razítko. Rozmysli si pořadí.' },
  houby: { label: 'Na houbách', navod: 'Nejdřív atlas, pak les. Osm hub, na každou šest vteřin. Jedovatá v košíku znamená konec.' },
  gril: { label: 'Mistr grilu', navod: 'Šest klobás a každá se peče jinak rychle. Ťuknutím ji sundej, až bude do zlatova. Stačí čtyři.' },
  tanec: { label: 'Valčík', navod: 'Šlápoty padají dolů. Šlápni správnou nohou, když jsou na zelené čáře. Devět ze čtrnácti stačí. Jde to i šipkami.' },
  pohovor: { label: 'Pohovor na čas', navod: 'Pět otázek, na každou devět vteřin. Vyber, co chce personalistka slyšet. Projdeš se čtyřmi.' },
  bludiste: { label: 'Bludiště', navod: 'Dostaň se ke světlu, než doběhne čas. Táhni prstem po chodbách, nebo použij šipky.' },
  autoskola: { label: 'Test v autoškole', navod: 'Pět otázek, aspoň čtyři správně. Čas neběží.' },
  vypoved: { label: 'Pevné alibi', navod: 'Zapamatuj si svou výpověď. Kriminalista se zeptá čtyřikrát, splést se smíš jednou.' },
  zamek: { label: 'Paklíč', navod: 'Ťukni na Teď, když je ručička v zeleném poli. Tři zásahy otevřou, tři chyby spustí alarm.' },
  penalty: { label: 'Penalty', navod: 'Pět střel, tři góly. Miř tam, kde brankář není.' },
};
const OTAZKY = [
  ['Jak rychle smíš jet v obci, když značky neříkají nic jiného?', ['50 km/h', '60 km/h', '40 km/h']],
  ['Jaká je nejvyšší povolená rychlost na silnici mimo obec?', ['90 km/h', '100 km/h', '110 km/h']],
  ['Kolik alkoholu smíš mít v krvi za volantem?', ['Žádný', '0,5 promile', 'Jedno malé pivo']],
  ['Kdo má přednost na křižovatce bez značek?', ['Auto přijíždějící zprava', 'Auto přijíždějící zleva', 'Kdo dřív zatroubí']],
  ['Kdy musíš v autě svítit?', ['Celý rok, i ve dne', 'Jen v noci', 'Jen v zimě']],
  ['Kolik trestných bodů znamená ztrátu řidičáku?', ['12', '10', '15']],
  ['Kam postavíš výstražný trojúhelník na dálnici?', ['Nejméně 100 metrů za auto', 'Nejméně 20 metrů za auto', 'Na střechu auta']],
  ['Jaké číslo má zdravotnická záchranná služba?', ['155', '150', '158']],
  ['Kdo má na přechodu přednost, chodec, nebo tramvaj?', ['Tramvaj', 'Chodec', 'Kdo je větší optimista']],
  ['Smíš za jízdy držet telefon v ruce?', ['Ne', 'Ano, na rovné silnici', 'Ano, když volá máma']],
  ['Co znamená přerušovaná žlutá na semaforu?', ['Semafor neřídí, platí značky', 'Zastav a čekej na zelenou', 'Přidej, dokud to jde']],
  ['V koloně na dálnici se dvěma pruhy se tvoří záchranářská ulička. Kam uhne levý pruh?', ['Doleva', 'Doprava', 'Zůstane stát uprostřed']],
];
const VYPOVEDI = [
  ['Kde jsi {byl|byla}?', ['V kině', 'U tety', 'Na rybách', 'V sauně', 'Na bowlingu']], ['S kým?', ['S bratrancem', 'S kolegyní', 'Se sousedem', 'Se psem', 'S trenérem']],
  ['V kolik to skončilo?', ['V osm', 'V půl desáté', 'V deset', 'V jedenáct', 'O půlnoci']], ['Co jsi {měl|měla} k jídlu?', ['Utopence', 'Pizzu', 'Rizoto', 'Smažený sýr', 'Banán']],
];

/* --- Propojení systémů --- co se navzájem posiluje; zobrazuje se v Přehledu života */
const SYNERGIE = [
  { id: 'hlasSlavy', label: 'Známá tvář', text: 'Popularita přidává procenta v každých volbách.', kdy: (g) => g.slava.popularita >= 20 },
  { id: 'hrdina', label: 'Vyznamenání táhne', text: 'Každá medaile zvyšuje volební šanci o 3 %.', kdy: (g) => g.armada.medaile > 0 },
  { id: 'detektiv', label: 'Čich z policie', text: 'Po službě u policie si můžeš otevřít praxi soukromého detektiva.', kdy: (g) => g.zazil.includes('praxe-policista') },
  { id: 'agentura', label: 'Vojenská disciplína', text: 'Po armádě můžeš založit bezpečnostní agenturu.', kdy: (g) => g.zazil.includes('praxe-vojak') },
  { id: 'trener', label: 'Legenda ledu', text: 'Hokejová kariéra otevírá místo trenéra.', kdy: (g) => g.zazil.includes('praxe-hokejista') },
  { id: 'radnice', label: 'Radnice a pokladna', text: 'Ve funkci můžeš poslat zakázku vlastní firmě. Je to riziko kauzy.', kdy: (g) => vFunkci(g) && Boolean(g.firma) },
  { id: 'znacka', label: 'Jméno prodává', text: 'Slavná tvář dělá vlastní firmě reklamu zadarmo.', kdy: (g) => Boolean(g.slava.obor) && Boolean(g.firma) },
  { id: 'hvezdnyMazel', label: 'Hvězdný mazlíček', text: 'Zvíře přidává popularitu na sítích.', kdy: (g) => Boolean(g.slava.obor) && g.mazlicci.length > 0 },
  { id: 'pradelna', label: 'Prádelna peněz', text: 'Firma schová příjmy gangu a podezření roste pomaleji.', kdy: (g) => Boolean(g.gang) && Boolean(g.firma) },
  { id: 'svetak', label: 'Světoběžník', text: 'Roky v cizině a cesty zvyšují šanci u pohovorů.', kdy: (g) => g.procestovano.length >= 3 || g.zazil.includes('cizina') },
];

/* --- Průvodce prvním životem --- ukáže se první nepřečtená rada, která zrovna sedí */
const PRUVODCE = [
  { id: 'start', text: 'Ťukni na + 1 ROK a život se rozběhne. Během roku můžeš dělat, co chceš, čas se nehne.', kdy: () => true },
  { id: 'vztahy', text: 'Ve Vztazích se vyplatí každý rok strávit čas s rodinou. Lepší vztah znamená i vyšší kapesné.', kdy: (g) => g.age >= 4 },
  { id: 'skola', text: 'Začala škola. Ve Škole a práci si každý rok vyber, jak k ní přistoupíš.', kdy: (g) => g.age >= 6 },
  { id: 'aktivity', text: 'Aktivity jsou zdarma nebo za pár korun a zlepšují zdraví, hlavu i náladu.', kdy: (g) => g.age >= 9 },
  { id: 'nemoc', text: 'Nemoc sama nezmizí a každý rok ubírá zdraví. Lékaře najdeš v Aktivitách.', kdy: (g) => g.nemoci.length > 0 },
  { id: 'dospelost', text: 'Je ti osmnáct. Čeká tě práce, volby, bydlení, firma i armáda. Všechno najdeš dole v liště.', kdy: (g) => g.age >= 18 },
  { id: 'penize', text: 'V Majetku pod Účtem vidíš, za co peníze mizí. Přidej kurz, přivýdělek nebo pasivní příjem.', kdy: (g) => g.age >= 22 },
  { id: 'rychle', text: 'Tlačítko Jako loni zopakuje celý minulý rok. Vlastní zkratky k němu zapneš v Menu.', kdy: (g) => g.age >= 10 },
  { id: 'zavet', text: 'V Aktivitách pod Rodem přibylo Stáří a závěť. Se závětí se dědicové hádají o něco míň.', kdy: (g) => g.age >= 50 },
  { id: 'lide', text: 'Spolužáci, kolegové i sousedé si pamatují, co jim uděláš. Najdeš je dole ve Vztazích.', kdy: (g) => g.age >= 7 },
  { id: 'pozemky', text: 'V Majetku přibyly Pozemky a stavby. Kup půdu, získej povolení a postav si vlastní dům.', kdy: (g) => g.age >= 20 },
  { id: 'deti', text: 'Po smrti můžeš pokračovat za potomka, i s dědictvím. Rodina se vyplatí.', kdy: (g) => g.age >= 27 },
];

/* --- Lidé jednají sami ---
   osoba = role, kterých se to týká; rys = povaha, u které je událost pětkrát pravděpodobnější; vek = od kolika let je druhá strana.
   V textu {osoba} = jméno a [mužský|ženský] tvar podle ní. */
const INICIATIVY = [
  {
    id: 'o-vnouce-hlidani', osoba: ['grandchild'], min: 45, max: 110, vek: 1, vekDo: 9, title: 'Hlídání', text: '{osoba} zůstává u tebe na víkend. Instrukce mají tři strany a začínají slovy „Hlavně žádný cukr“.',
    choices: [
      volba('Dodržet instrukce', vysledek(1, 'Brokolice zmizela. Našla se v květináči a kytka od té doby vzkvétá.', { osoba: 6, stesti: 6 })),
      volba('Palačinky k večeři i snídani', vysledek(1, '{osoba} doma [řekl|řekla], že u tebe se jedla zelenina. Tomu se říká spojenectví.', { osoba: 13, stesti: 11 })),
      volba('Naučit karetní hru', vysledek(1, '{osoba} tě [obral|obrala] o třicet korun a všechny knoflíky.', { osoba: 11, stesti: 9, penize: -30 })),
    ],
  },
  {
    id: 'o-vnouce-pribeh', osoba: ['grandchild'], min: 50, max: 110, vek: 6, vekDo: 15, title: 'Jaké to bylo dřív?', text: '{osoba} má do školy referát „Pravěk“ a [přišel|přišla] se zeptat přímo tebe.',
    choices: [
      volba('Vyprávět pravdu', vysledek(1, 'Fronty, pevná linka a dva programy. Třída poslouchala bez dechu a {osoba} [dostal|dostala] jedničku.', { osoba: 10, stesti: 9 })),
      volba('Vyprávět o mamutech', vysledek(1, 'Paní učitelka zavolala, jestli bys mohl{|a} přijít osobně. Děti chtějí toho mamuta.', { osoba: 13, stesti: 12 })),
      volba('Odkázat na internet', vysledek(1, 'Internet věděl všechno, jen ne to, jak voněla babiččina spíž.', { osoba: -3, stesti: -2 })),
    ],
  },
  {
    id: 'o-vnouce-telefon', osoba: ['grandchild'], min: 55, max: 110, vek: 10, vekDo: 24, title: 'Oprava telefonu', text: 'Telefon ti mluví maďarsky a displej je vzhůru nohama. {osoba} si [povzdechl|povzdechla] a [sedl|sedla] si k tobě.',
    choices: [
      volba('Dávat pozor a dělat si poznámky', vysledek(1, 'Osm stran poznámek. Umíš teď poslat srdíčko i omylem zavolat do Japonska.', { osoba: 9, inteligence: 3, stesti: 6 })),
      volba('Rozbít ho znovu za týden', vysledek(1, '{osoba} na to [přišel|přišla] už napotřetí. Chodí stejně a nosí koláč.', { osoba: 14, stesti: 12 })),
      volba('Chtít zpátky pevnou linku', vysledek(1, '{osoba} [našel|našla] v bazaru telefon s kolečkem. Zvoní na celý barák.', { osoba: 8, stesti: 9, penize: -300 })),
    ],
  },
  {
    id: 'o-vnouce-penize', osoba: ['grandchild'], min: 55, max: 110, vek: 15, vekDo: 30, title: 'Na řidičák', text: '{osoba} se [stavil|stavila] jen tak. Po druhé kávě padlo slovo řidičák a po třetí i částka.',
    choices: [
      volba('Dát obálku', vysledek(1, 'První cesta vedla k tobě. Couvání k plotu taky.', { osoba: 14, stesti: 9, penize: -19000 })),
      volba('Nabídnout práci na zahradě', vysledek(1, '{osoba} [okopal|okopala] všechno. I to, co se okopávat nemělo.', { osoba: 7, stesti: 6, penize: -9000, zahrada: 6 })),
      volba('Věnovat svoje staré kolo', vysledek(1, 'Kolo má tři převody a duši. {osoba} na něm dodnes jezdí do práce a říká tomu styl.', { osoba: 5, stesti: 6 })),
    ],
  },
  {
    id: 'o-vnouce-svatba', osoba: ['grandchild'], min: 62, max: 115, vek: 23, vekDo: 40, title: 'Pozvánka na svatbu', text: '{osoba} chystá svatbu a proslov má mít nejstarší člen rodiny. To jsi ty.',
    choices: [
      volba('Mluvit krátce a od srdce', vysledek(1, '„Nehádejte se kvůli myčce.“ Sál vstal. Kuchařky taky.', { osoba: 14, stesti: 15 })),
      volba('Vytáhnout historku s kbelíkem', vysledek(1, '{osoba} [zčervenal|zčervenala], zbytek svatby brečel smíchy. Kbelík dostal čestné místo.', { osoba: 8, stesti: 14 })),
      volba('Místo proslovu zazpívat', vysledek(1, 'Všech osmnáct slok. Kapela se přidala u šesté, spánek u dvanácté.', { osoba: 7, stesti: 13 })),
    ],
  },
  {
    id: 'o-zarlivost', osoba: ['partner'], rys: 'zarlivy', min: 18, max: 80, title: 'Čí je ta šála?', text: '{osoba} drží v ruce cizí šálu. Je zelená a voní po skořici.',
    choices: [
      volba('Vždyť je tvoje!', vysledek(1, 'Opravdu byla. {osoba} se na sebe [podíval|podívala] do zrcadla a pak dlouho mlčky [vařil|vařila] polévku.', { osoba: 5, stesti: 3 })),
      volba('Uraženě odejít z místnosti', vysledek(1, 'Tichá domácnost trvala jedenáct dní. Pes si z vás nemohl vybrat.', { osoba: -14, stesti: -6 })),
      volba('Dát svůj telefon na stůl', vysledek(3, '{osoba} v něm [našel|našla] čtyřicet fotek chleba a nákupní seznam. Slovo „šála“ nikde.', { osoba: 9 }), vysledek(1, '{osoba} v něm [našel|našla] konverzaci „NEOTVÍRAT“. Byl to dárek k výročí, ale bývalo to překvapení.', { osoba: 3, stesti: -2 })),
    ],
  },
  {
    id: 'o-nevera', osoba: ['partner'], rys: 'lehkovazny', min: 18, max: 75, kdy: (g, p) => p.relation < 62, title: 'Cizí parfém', text: '{osoba} [přišel|přišla] domů ve dvě ráno. Prý porada. V sobotu.',
    choices: [
      volba('Zeptat se přímo', vysledek(1, '{osoba} se [rozplakal|rozplakala] a všechno [přiznal|přiznala]. Teď je na tobě, co s tím.', { osoba: -24, stesti: -16 }), vysledek(1, 'Opravdu to byla porada. {osoba} ti ukázal[|a] graf. Koláčový a velmi smutný.', { osoba: 5, stesti: 2 })),
      volba('Sbalit kufr a odejít', vysledek(1, 'Kufr byl těžký, krok lehčí, než by člověk čekal.', { odejde: true, stesti: -8 })),
      volba('Dělat, že spíš', vysledek(1, 'Spal{|a} jsi tak přesvědčivě, že sis to skoro {uvěřil|uvěřila}.', { osoba: -8, stesti: -12, alkohol: 4 })),
    ],
  },
  {
    id: 'o-prekvapeni', osoba: ['partner'], rys: 'dobrodruh', min: 18, max: 78, title: 'Sbal si kufr', text: 'Je pátek, šest ráno. {osoba} stojí u postele v pláštěnce a drží dvě jízdenky.',
    choices: [
      volba('Jet a na nic se neptat', vysledek(1, 'Skončili jste v Lednici na rozhledně. Pršelo a bylo to dokonalé.', { osoba: 14, stesti: 12 })),
      volba('Zeptat se, kolik to stálo', vysledek(1, '{osoba} zase [svlékl|svlékla] pláštěnku. Beze slova a hodně pomalu.', { osoba: -10, stesti: -3 })),
      volba('Poprosit o pět minut spánku', vysledek(1, 'Bylo z toho pět hodin. Vlak odjel, snídaně v posteli zůstala.', { osoba: 3, stesti: 5 })),
    ],
  },
  {
    id: 'o-sporak', osoba: ['partner', 'father', 'mother'], rys: 'lakomy', min: 18, max: 80, title: 'Sešit s výdaji', text: '{osoba} položil[|a] na stůl sešit. Na straně osm stojí tvoje jméno a u něj „zbytečná káva, 74krát“.',
    choices: [
      volba('Slíbit, že budeš šetřit', vysledek(1, 'Měsíc bez kávy. Ušetřilo se čtyři tisíce a dvě přátelství jen tak tak.', { penize: 4000, osoba: 9, stesti: -4 })),
      volba('Vytáhnout vlastní sešit', vysledek((g) => g.stats.inteligence, 'Strana tři: „druhá sekačka, pro případ“. {osoba} svůj sešit tiše [zavřel|zavřela].', { osoba: 4, stesti: 7 }), vysledek(40, 'Tvůj sešit byl prázdný. {osoba} si to [zapsal|zapsala].', { osoba: -5 })),
      volba('Objednat si druhou kávu', vysledek(1, 'Stála 89 korun a chutnala jako svoboda.', { osoba: -10, stesti: 6 })),
    ],
  },
  {
    id: 'o-prosba', osoba: ['sibling', 'friend'], rys: 'lehkovazny', min: 20, max: 82, vek: 18, title: 'Máš chvilku?', text: '{osoba} volá v jedenáct večer. Chybí třicet tisíc, a to do zítřka. Důvod je „dlouhý příběh“.',
    choices: [
      volba('Poslat peníze', vysledek(1, 'Přišla zpráva se třemi srdíčky a jedním kaktusem. Kaktus nikdo nevysvětlil.', { pujckaOsobe: 30000, osoba: 12 })),
      volba('Vyslechnout dlouhý příběh', vysledek(1, 'Hlavní roli hrál člun, tombola a kůň. Peníze nakonec nebyly potřeba.', { osoba: 9, stesti: 6 })),
      volba('Odmítnout', vysledek(1, '„Jasně, chápu,“ [řekl|řekla] {osoba} tónem, který nic nechápal.', { osoba: -13, stesti: -2 })),
    ],
  },
  {
    id: 'o-urazka', osoba: ['sibling', 'friend', 'father', 'mother'], rys: 'vybusny', min: 12, max: 85, title: 'Zapomenuté narozeniny', text: '{osoba} s tebou nemluví. Včera totiž [měl|měla] narozeniny a ty sis {vzpomněl|vzpomněla} právě teď.',
    choices: [
      volba('Přijet s dortem', vysledek(4, 'Na dortu stálo „Lepší pozdě“. {osoba} ho [snědl|snědla] s vidličkou v pěsti, ale [odpustil|odpustila].', { osoba: 10, penize: -600 }), vysledek(1, 'Dort dopadl na rohožku. Omluva zní ještě dnes na schodech.', { osoba: -3, penize: -600 })),
      volba('Tvrdit, že chystáš překvapení', vysledek(1, 'Teď ho opravdu musíš uspořádat. Přišlo jedenáct lidí a kapela.', { osoba: 15, penize: -9000, stesti: 5 })),
      volba('Čekat, až to přejde', vysledek(1, 'Přešlo to. Za osm měsíců.', { osoba: -17 })),
    ],
  },
  {
    id: 'o-pomluva', osoba: ['friend', 'sibling'], rys: 'upovidany', min: 13, max: 85, title: 'Celé město to ví', text: 'Svěřil{|a} ses jen jediné osobě. {osoba} to [řekl|řekla] taky jen jediné osobě. A tak to šlo dál až k řezníkovi.',
    choices: [
      volba('Vyříkat si to', vysledek(1, '{osoba} se [omluvil|omluvila] a [slíbil|slíbila] mlčení. Řezník to potvrdil.', { osoba: 5, stesti: -3 })),
      volba('Prozradit něco na oplátku', vysledek(1, 'Teď zná celé město i příběh o plavkách. Jste vyrovnaní a trochu osamělí.', { osoba: -16, stesti: 4 })),
      volba('Vytisknout si to na tričko', vysledek(1, 'Když se tomu směješ první, nemá to žádnou sílu. Řezník si jedno koupil.', { stesti: 10, osoba: 4 })),
    ],
  },
  {
    id: 'o-napad', osoba: ['friend', 'partner', 'sibling'], rys: 'dobrodruh', min: 17, max: 65, vek: 17, title: 'Stopem k moři', text: '{osoba} má mapu, dvě karimatky a pocit, že plán kazí zážitek.',
    choices: [
      volba('Vyrazit hned', vysledek(3, 'Osm aut, jeden traktor a moře za úsvitu. Na zpáteční cestu jste si půjčili od jeptišky.', { osoba: 18, stesti: 15, zdravi: -2 }), vysledek(1, 'Dojeli jste do Brna. Tam vám ukradli karimatky a zážitek byl hotov.', { osoba: 9, stesti: 3, penize: -3000 })),
      volba('Navrhnout vlak', vysledek(1, 'Vlak měl pět hodin zpoždění, takže to dobrodružství nakonec bylo taky.', { osoba: 8, stesti: 8, penize: -4000 })),
      volba('Mávat z okna', vysledek(1, '{osoba} [poslal|poslala] fotku západu slunce. Pak druhou. Pak osmdesát.', { osoba: -5, stesti: -3 })),
    ],
  },
  {
    id: 'o-podnik', osoba: ['sibling', 'friend'], rys: 'ambiciozni', min: 22, max: 62, vek: 20, title: 'Prezentace v obýváku', text: '{osoba} promítá na zeď čtyřicet snímků. Na posledním stojí tvoje jméno a „investor, 150 000 Kč“.',
    choices: [
      volba('Vložit peníze', vysledek(2, 'Kavárna pro lidi, kteří nemají rádi kávu, překvapivě žije. Přišel tvůj podíl.', { penize: [60000, 330000], osoba: 14, stesti: 8 }), vysledek(3, 'Drony na venčení psů se zamotaly do vodítek. Peníze i psi jsou v trapu.', { penize: -150000, osoba: -6, stesti: -9 })),
      volba('Dát radu místo peněz', vysledek(1, 'Rada zněla: míň snímků. {osoba} si ji [zapsal|zapsala] na nový snímek.', { osoba: 3, inteligence: 1 })),
      volba('Usnout u snímku dvanáct', vysledek(1, 'Snímek dvanáct byl o tobě.', { osoba: -11 })),
    ],
  },
  {
    id: 'o-klice', osoba: ['mother', 'father'], rys: 'starostlivy', min: 19, max: 60, title: 'Rodič má klíče', text: 'Přijdeš domů, je uklizeno a v lednici stojí šest krabiček s jídlem. {osoba} zrovna žehlí tvoje ponožky.',
    choices: [
      volba('Obejmout a sednout k obědu', vysledek(1, 'Guláš byl jako dřív. Ponožky mají puky.', { osoba: 11, stesti: 8, zdravi: 2 })),
      volba('Poprosit o klíče zpátky', vysledek(1, '{osoba} klíče [vrátil|vrátila]. Ty náhradní ne.', { osoba: -9, stesti: 3 })),
      volba('Naučit se vařit společně', vysledek(1, 'Tajná ingredience byla celou dobu máslo. Všude máslo.', { osoba: 14, inteligence: 1, stesti: 6 })),
    ],
  },
  {
    id: 'o-rada', osoba: ['mother', 'father'], rys: 'ambiciozni', min: 16, max: 50, title: 'Dcera Novákových', text: '{osoba} u oběda [zmínil|zmínila], že dcera Novákových je primářka, má dvojčata a staví.',
    choices: [
      volba('Přidat na výkonu', vysledek(1, 'Rok na doraz. Dcera Novákových prý vyhořela a pěstuje levanduli.', { vykon: 12, prospech: 10, osoba: 7, stesti: -7 })),
      volba('Popřát dceři Novákových štěstí', vysledek(1, 'Potkal{|a} jsi ji. Jí doma vyprávějí o tobě.', { stesti: 9, osoba: 1 })),
      volba('Vstát od stolu', vysledek(1, 'Zákusek zůstal nedojedený. Oba víte, že to je vážné.', { osoba: -13, stesti: -3 })),
    ],
  },
  {
    id: 'o-vtip', osoba: ['friend', 'sibling', 'child'], rys: 'vtipalek', min: 14, max: 88, vek: 10, title: 'Gratulujeme k výhře', text: 'Přišel dopis: vyhráváš roční zásobu křenu. {osoba} se vedle podezřele dusí smíchy.',
    choices: [
      volba('Hrát, že tomu věříš', vysledek(1, 'Pozval{|a} jsi televizi, starostu a sbor dobrovolných hasičů. {osoba} se už [nesmál|nesmála].', { osoba: 9, stesti: 12 })),
      volba('Smát se taky', vysledek(1, 'Křen ale druhý den opravdu dorazil. Čtyři palety.', { osoba: 8, stesti: 8 })),
      volba('Pomsta: budík ve tři ráno', vysledek(1, 'Válka vtípků trvá už osm měsíců. Oběti: dva budíky a jeden kaktus.', { osoba: 4, stesti: 6, zdravi: -1 })),
    ],
  },
  {
    id: 'o-navrat', osoba: ['ex'], rys: 'verny', min: 19, max: 85, kdy: (g, p) => !getPartner(g) && p.relation > 0, title: 'Zpráva ve 2:14', text: '„Spíš?“ Píše {osoba}. Po takové době a se smajlíkem, který jste mívali jen vy dva.',
    choices: [
      volba('Zkusit to znovu', vysledek(1, 'Oba jste starší a oba víte, kdo nevynáší koš. Tentokrát to má šanci.', { znovuSpolu: true, stesti: 14 })),
      volba('Popřát dobrou noc', vysledek(1, 'Odpověď přišla hned: „Tobě taky.“ A bylo to vlastně hezké.', { osoba: 8, stesti: 4 })),
      volba('Zablokovat číslo', vysledek(1, 'Ticho. Klid. A dvě rohlíkové obálky ve schránce.', { osoba: -20, stesti: 2 })),
    ],
  },
  {
    id: 'o-zachrana', osoba: ['friend', 'sibling', 'father', 'mother'], rys: 'verny', min: 19, max: 85, vek: 18, kdy: (g, p) => g.money < 25000 && p.relation >= 45, title: 'Obálka pod dveřmi', text: '{osoba} [zaslechl|zaslechla], že je to s penězi horší. Pod dveřmi leží obálka a na ní: „Nevracej.“',
    choices: [
      volba('Přijmout a poděkovat', vysledek(1, 'Bylo v ní čtyřicet tisíc a lístek s receptem na čočku. Oboje pomohlo.', { penize: 40000, osoba: 6, stesti: 11 })),
      volba('Vrátit a pozvat na čočku', vysledek(1, 'Čočka se připálila, povídalo se do dvou. {osoba} obálku stejně [nechal|nechala] v botníku.', { penize: 20000, osoba: 13, stesti: 9 })),
      volba('Odmítnout, máš hrdost', vysledek(1, 'Hrdost je zadarmo. Jako jediná věc tento měsíc.', { osoba: -5, stesti: -4 })),
    ],
  },
  {
    id: 'o-dite-kseft', osoba: ['child'], rys: 'ambiciozni', min: 25, max: 75, vek: 8, vekDo: 17, title: 'Bufet v aktovce', text: '{osoba} ve škole prodává svačiny s padesátiprocentní marží. Ředitelka volá, že by chtěla mluvit s vedením firmy.',
    choices: [
      volba('Pochválit obchodního ducha', vysledek(1, '{osoba} [otevřel|otevřela] druhou pobočku u tělocvičny. Dostáváš podíl v rohlících.', { osoba: 12, stesti: 7, penize: 1500 })),
      volba('Vysvětlit, že se to nedělá', vysledek(1, '{osoba} to [pochopil|pochopila] a [přešel|přešla] na předplatné.', { osoba: -3, stesti: 3 })),
      volba('Zdanit to', vysledek(1, 'Patnáct procent do rodinného rozpočtu. První slzy nad daňovým přiznáním.', { osoba: -7, penize: 3000, stesti: 4 })),
    ],
  },
  {
    id: 'o-dite-italie', osoba: ['child'], rys: 'dobrodruh', min: 32, max: 80, vek: 15, vekDo: 27, title: 'Ahoj, jsem v Itálii', text: '{osoba} [měl|měla] být u kamaráda na chatě. Pohled z Říma tvrdí něco jiného.',
    choices: [
      volba('Poslat peníze na cestu', vysledek(1, 'Domů se [vrátil|vrátila] {osoba}, opálený batoh a recept na pravé těstoviny.', { penize: -8000, osoba: 12, stesti: 3 })),
      volba('Rozjet se tam', vysledek(1, 'Potkali jste se u fontány. Hněv vydržel do první zmrzliny.', { penize: -15000, osoba: 17, stesti: 9 })),
      volba('Domácí vězení do třiceti', vysledek(1, 'Zákaz trval týden. Úcta k Itálii navždy.', { osoba: -15, stesti: -3 })),
    ],
  },
  {
    id: 'o-dite-zavet', osoba: ['child'], rys: 'lakomy', min: 50, max: 99, vek: 24, title: 'Jen tak ze zájmu', text: '{osoba} při kávě [obdivoval|obdivovala] tvůj byt. Pak vytáhl[|a] metr.',
    choices: [
      volba('Napsat závěť a mít klid', vysledek(1, 'Notářka to sepsala za hodinu. {osoba} už metr nenosí.', { penize: -5000, osoba: 7, stesti: 5 })),
      volba('Odkázat všechno kočičímu útulku', vysledek(1, 'Bylo to jen naoko. {osoba} teď volá dvakrát týdně a nosí koláče.', { osoba: 5, stesti: 11 })),
      volba('Odnést metr do sklepa', vysledek(1, 'Ve sklepě už jeden ležel. S popiskem „chodba“.', { osoba: -8, stesti: 1 })),
    ],
  },
  {
    id: 'o-dno', osoba: ['friend', 'sibling'], rys: 'lehkovazny', min: 20, max: 80, vek: 20, title: 'Křeslo v rohu', text: '{osoba} už třetí týden spí v hospodě U Lva. Štamgasti [mu|jí] tam zřídili schránku.',
    choices: [
      volba('Odvézt na léčení', vysledek(3, 'Cesta trvala hodinu mlčení. Za půl roku přišel dopis a v něm keramický ježek.', { osoba: 21, stesti: 9 }), vysledek(1, '{osoba} [vystoupil|vystoupila] na prvním semaforu. Aspoň [věděl|věděla], že se někdo zastavil.', { osoba: -4, stesti: -6 })),
      volba('Přisednout si', vysledek(1, 'Večer byl dlouhý a ráno taky. Problémy jsou teď dva.', { osoba: 9, alkohol: 14, zdravi: -5 })),
      volba('Nechat to být', vysledek(1, 'Kolem hospody chodíš po druhé straně ulice.', { osoba: -9, stesti: -5 })),
    ],
  },
  {
    id: 'o-rodic-laska', osoba: ['father', 'mother'], rys: 'dobrodruh', min: 20, max: 65, kdy: (g) => !(rodic(g, 'father') && rodic(g, 'mother')), title: 'Někdo nový u stolu', text: '{osoba} po dlouhé době zase zpívá v koupelně. A v předsíni stojí cizí boty.',
    choices: [
      volba('Přivítat a prostřít navíc', vysledek(1, 'Boty patří zubaři na penzi, který umí na harmoniku. {osoba} se po letech směje.', { osoba: 15, stesti: 9 })),
      volba('Říct, že je to brzy', vysledek(1, '{osoba} jen [přikývl|přikývla]. V koupelně je zase ticho.', { osoba: -12, stesti: -6 })),
      volba('Vyptat se na zubní péči', vysledek(1, 'Dostal{|a} jsi prohlídku zdarma a rodinu o jednoho většího smíška.', { osoba: 8, zdravi: 4, stesti: 5 })),
    ],
  },
  {
    id: 'o-nabidka', osoba: ['partner'], rys: 'ambiciozni', min: 22, max: 60, title: 'Povýšení, ale v Ostravě', text: '{osoba} [dostal|dostala] práci snů. Má jen jednu vadu: je 340 kilometrů daleko.',
    choices: [
      volba('Podpořit a jezdit za sebou', vysledek(1, 'Znáte jménem každého průvodčího na trati. Víkendy chutnají líp.', { osoba: 13, penize: -16000, stesti: 2 })),
      volba('Poprosit, ať zůstane', vysledek(1, '{osoba} [zůstal|zůstala]. Občas se dívá na vlaky.', { osoba: -7, stesti: 3 })),
      volba('Rozhodnout mincí', vysledek(1, 'Panna. {osoba} [jel|jela], za rok se [vrátil|vrátila] i s vlastním týmem.', { osoba: 6, stesti: 5, penize: 25000 })),
    ],
  },
  {
    id: 'o-ticho', osoba: ['friend', 'sibling', 'father', 'mother', 'child'], min: 20, max: 95, vek: 16, kdy: (g, p) => p.relation < 38, title: 'Dlouho jsme se neviděli', text: '{osoba} stojí před dveřmi. Mezi vámi je pár let ticha a sáček mandarinek.',
    choices: [
      volba('Pozvat dál', vysledek(1, 'Mandarinky došly za hodinu, témata ne. Příště prý přivezeš něco ty.', { osoba: 28, stesti: 10 })),
      volba('Mluvit přes řetízek', vysledek(1, 'Mandarinky se škvírou protáhly. Omluva skoro taky.', { osoba: 7 })),
      volba('Nebýt doma', vysledek(1, 'Kukátko bylo svědkem. Sáček zůstal na rohožce.', { osoba: -10, stesti: -6 })),
    ],
  },
  {
    id: 'o-svetr', osoba: ['mother', 'partner', 'father', 'sibling'], rys: 'starostlivy', min: 7, max: 95, vek: 12, title: 'Ručně pletený svetr', text: '{osoba} na něm [pracoval|pracovala] od září. Má tři rukávy, ale dva z nich sedí.',
    choices: [
      volba('Nosit ho s hrdostí', vysledek(1, 'Tři cizí lidé se ptali, kde se dá koupit. Třetí rukáv drží mobil.', { osoba: 13, stesti: 7, vzhled: -1 })),
      volba('Nosit ho jen doma', vysledek(1, 'Je to nejteplejší věc, jakou máš. Hřeje i na fotkách.', { osoba: 5, zdravi: 2 })),
      volba('Darovat ho psovi', vysledek(1, 'Psovi sedl dokonale. {osoba} si toho všiml[|a].', { osoba: -14, stesti: 2 })),
    ],
  },
];

/* =====================================================================================
   ŽIVÝ SVĚT: spolužáci, kolegové, šéfové a sousedé s vlastním životem a dobrou pamětí
   ===================================================================================== */
const DRUHY_LIDI = {
  spoluzak: { m: 'Spolužák', f: 'Spolužačka', kruh: 'skola' }, kolega: { m: 'Kolega', f: 'Kolegyně', kruh: 'prace' },
  sef: { m: 'Šéf', f: 'Šéfová', kruh: 'prace' }, soused: { m: 'Soused', f: 'Sousedka', kruh: 'sousedi' },
};
const DRUHY_BYVALYCH = {
  spoluzak: { m: 'Bývalý spolužák', f: 'Bývalá spolužačka' }, kolega: { m: 'Bývalý kolega', f: 'Bývalá kolegyně' },
  sef: { m: 'Bývalý šéf', f: 'Bývalá šéfová' }, soused: { m: 'Bývalý soused', f: 'Bývalá sousedka' },
};
const KRUHY = {
  skola: { label: 'Spolužáci', icon: GraduationCap }, prace: { label: 'Lidé v práci', icon: Briefcase }, sousedi: { label: 'Sousedé', icon: Home }, drive: { label: 'Staří známí', icon: History },
};
const MAX_ZNAMYCH = 26;

/* --- Co lidi potkává, když se nedíváš --- uspech mění, jak se jim daří */
const OSUDY = [
  { w: 5, min: 23, max: 48, kdy: (p) => !p.rodina, zmena: { rodina: true }, uspech: 4, text: '[se oženil|se vdala]. Na svatbě hrála dechovka i alarm z parkoviště' },
  { w: 3, min: 24, max: 44, kdy: (p) => p.rodina, uspech: 1, text: 'má dvojčata a od té doby mluví jen potichu' },
  { w: 2, min: 28, max: 65, kdy: (p) => p.rodina, zmena: { rodina: false }, uspech: -8, text: '[je rozvedený|je rozvedená]. Pes má střídavou péči' },
  { w: 6, min: 22, max: 60, kdy: (p) => p.povolani && p.uroven < JOBS[p.povolani].zebricek.length - 1 && p.uspech >= 40, povyseni: true, uspech: 9, text: '[povýšil|povýšila] a [koupil|koupila] si kávovar do kanceláře' },
  { w: 3, min: 22, max: 62, kdy: (p) => p.povolani, uspech: -14, text: '[přišel|přišla] o velkou zakázku a teď hodně běhá' },
  { w: 1, min: 20, max: 85, uspech: 26, text: '[vyhrál|vyhrála] ve Sportce. První koupenou věcí byla lama' },
  { w: 1.5, min: 25, max: 65, uspech: -26, text: '[zkrachoval|zkrachovala] s obchodem na levé rukavice' },
  { w: 1, min: 20, max: 70, kdy: (p) => p.uspech >= 45 && !p.slavny, zmena: { slavny: true }, uspech: 20, text: 'má vlastní pořad v televizi. Vaří v něm potmě' },
  { w: 1, min: 28, max: 65, kdy: (p) => p.uspech >= 50 && !p.politik, zmena: { politik: true }, uspech: 12, text: '[vstoupil|vstoupila] do politiky a už týden na nic neodpovídá' },
  { w: 1, min: 20, max: 60, kdy: (p) => p.rys === 'lehkovazny' || p.uspech < 35, zmena: { trest: true }, uspech: -20, text: '[dostal|dostala] podmínku za tombolu, ve které nebyly ceny' },
  { w: 2, min: 19, max: 90, uspech: 3, text: '[se naučil|se naučila] žonglovat. Sousedé pod [ním|ní] to vědí' },
  { w: 2, min: 25, max: 95, uspech: 2, text: '[vypěstoval|vypěstovala] cuketu, která nešla vynést dveřmi' },
  { w: 2, min: 18, max: 80, uspech: 1, text: '[si ostříhal|si ostříhala] ofinu [sám|sama]. Čepici teď nosí i v létě' },
  { w: 2, min: 30, max: 90, uspech: 4, text: '[uběhl|uběhla] půlmaraton. O druhé půlce nemluví' },
  { w: 2, min: 20, max: 75, uspech: -4, text: '[se odstěhoval|se odstěhovala] na samotu a za tři týdny zase zpátky kvůli tichu' },
  { w: 1.5, min: 35, max: 90, uspech: -9, text: 'má za sebou operaci kolena a před sebou všechny příběhy o ní' },
];

/* --- Co s nimi jde podniknout --- každé jednou za rok */
const LIDE_AKCE = {
  cas: { label: 'Strávit spolu čas', hint: 'Posílí vztah', min: 5, texty: ['{jmeno} a ty jste seděli na lavičce a pomlouvali počasí.', '{jmeno} ti [ukázal|ukázala] tři stovky fotek z dovolené. Na dvou byl i někdo jiný.', '{jmeno} a ty jste zjistili, že máte rádi stejnou polevu. To zavazuje.'] },
  pomoc: { label: 'Nabídnout pomoc', hint: 'Zabere čas, ale nezapomene se na to', min: 8, texty: ['{jmeno} [potřeboval|potřebovala] přestěhovat skříň. Skříň i přátelství drží.', '{jmeno} [měl|měla] doma vodu po kotníky. {Vynášel|Vynášela} jsi kyblíky až do večera.', '{jmeno} ti za pomoc [upekl|upekla] štrúdl a [zapamatoval|zapamatovala] si to.'] },
  naschval: { label: 'Udělat naschvál', hint: 'Krátká radost, dlouhá paměť', min: 7, texty: ['{jmeno} [našel|našla] v botě rybičku. Živou.', '{jmeno} [jel|jela] do města s cedulkou „Zatrubte“. Všichni poslechli.', '{jmeno} [dostal|dostala] objednaných čtyřicet pizz. Všechny s ananasem.'] },
  drb: { label: 'Rozšířit drb', hint: 'Uškodí, ale může se to provalit', min: 12 },
  omluva: { label: 'Omluvit se', hint: 'Zahladí starou křivdu', min: 7 },
  laskavost: { label: 'Požádat o laskavost', hint: 'Podle toho, co kdo umí', min: 18 },
  doporuceni: { label: 'Požádat o doporučení', hint: 'Letošní pohovory půjdou líp', min: 18 },
  pritel: { label: 'Vzít do party přátel', hint: 'Zůstane mezi tvými blízkými', min: 6 },
  rande: { label: 'Pozvat na rande', hint: 'Buď láska, nebo trapné ticho', min: 18 },
};
const LASKAVOSTI = {
  brigady: ['{jmeno} ti [sehnal|sehnala] lístky do kina i s popcornem.', { stesti: 8 }], sluzby: ['{jmeno} [zatáhl|zatáhla] za nitky a máš nový účes, kabát i jistotu.', { vzhled: 5, stesti: 4 }],
  gastro: ['{jmeno} ti [prostřel|prostřela] stůl, na který se čeká půl roku.', { stesti: 11 }], remesla: ['{jmeno} [přišel|přišla] s bednou nářadí a za víkend bylo opraveno všechno, i co nebylo rozbité.', { domStav: 18, autoStav: 15, stesti: 4 }],
  doprava: ['{jmeno} tě [svezl|svezla] až k moři. Zadarmo a po trase, kterou nikdo jiný nezná.', { stesti: 12 }], bezpecnost: ['{jmeno} se [podíval|podívala] do správné složky. A pak ji [zavřel|zavřela].', { podezreni: -25, penize: 6000 }],
  pece: ['{jmeno} tě [prohlédl|prohlédla] mimo pořadí a [poslal|poslala] spát.', { zdravi: 9 }], kultura: ['{jmeno} ti [půjčil|půjčila] knihu, která ti něco přeskládala v hlavě.', { inteligence: 3, stesti: 4 }],
  technika: ['{jmeno} ti [opravil|opravila] počítač. Stačilo ho zapnout, ale [vysvětlil|vysvětlila] to krásně.', { inteligence: 2, penize: 7000 }], finance: ['{jmeno} [našel|našla] v tvých papírech přeplatek starý šest let.', { penize: 32000 }],
  priroda: ['{jmeno} ti [ukázal|ukázala] hřiby, o kterých mluví jen v noci a šeptem.', { zdravi: 4, stesti: 9 }],
};

/* --- Události s konkrétním člověkem --- druh = kdo to může být, vraci = staré dobro (1) nebo stará křivda (-1) */
const LIDE_UDALOSTI = [
  {
    id: 'lide-svacina', druh: ['spoluzak'], min: 6, max: 14, title: 'Svačina na půl', text: '{osoba} [zapomněl|zapomněla] svačinu a dívá se na tvůj rohlík jako pes na řezníka.',
    choices: [
      volba('Rozdělit se', vysledek(1, 'Půl rohlíku se salámem. {osoba} o tom doma [vyprávěl|vyprávěla] jako o svátku.', { osoba: 14, skutek: 1, stesti: 4 })),
      volba('Prodat půlku za korunu', vysledek(1, 'První obchod tvého života. {osoba} si cenu [zapsal|zapsala].', { osoba: -6, penize: 1, inteligence: 1, skutek: -1 })),
      volba('Sníst ho pomalu a nahlas', vysledek(1, 'Křupalo to až k tabuli. {osoba} se [díval|dívala] a [pamatoval|pamatovala] si.', { osoba: -14, skutek: -1, stesti: 2 })),
    ],
  },
  {
    id: 'lide-zastani', druh: ['spoluzak'], min: 7, max: 15, title: 'Penál na skříni', text: 'Tři osmáci hodili [jeho|její] penál na skříň a smějí se. {osoba} má oči plné slz.',
    choices: [
      volba('Postavit se za [něj|ni]', vysledek(3, 'Osmáci couvli. Penál jsi {sundal|sundala} s modřinou na koleni a kamarádem k tomu.', { osoba: 25, skutek: 2, zdravi: -2, stesti: 7 }), vysledek(1, 'Teď jsou na skříni penály dva. Ale [nebyl|nebyla] na to [sám|sama].', { osoba: 22, skutek: 2, stesti: 3 })),
      volba('Dojít pro učitelku', vysledek(1, 'Učitelka přišla, osmáci zmizeli a penál spadl sám. Fyzika.', { osoba: 9, skutek: 1 })),
      volba('Smát se s nimi', vysledek(1, 'Bylo to snadné. Večer už tak úplně ne.', { osoba: -28, skutek: -2, stesti: -4 })),
    ],
  },
  {
    id: 'lide-opis', druh: ['spoluzak'], min: 9, max: 19, title: 'Šeptem o písemce', text: '{osoba} kope do tvé židle: „Trojku! Co máš ve trojce?“',
    choices: [
      volba('Odsunout loket', vysledek(3, '{osoba} [opsal|opsala] všechno. I tvoje jméno.', { osoba: 12, skutek: 1, prospech: -2 }), vysledek(1, 'Učitel vás rozsadil a pětku rozdělil spravedlivě: každému jednu.', { osoba: 6, skutek: 1, prospech: -9 })),
      volba('Napovědět špatně', vysledek(1, '{osoba} [napsal|napsala], že Labe pramení v Hradci. [Dostal|Dostala] za to pět a téma na celý rok.', { osoba: -17, skutek: -1, stesti: 5 })),
      volba('Dělat, že neslyšíš', vysledek(1, 'Židle to schytala ještě čtyřikrát.', { osoba: -5, prospech: 3 })),
    ],
  },
  {
    id: 'lide-prezdivka', druh: ['spoluzak'], min: 8, max: 17, title: 'Nová přezdívka', text: '{osoba} ti [vymyslel|vymyslela] přezdívku. Začíná na „Kedlu“ a celá třída ji miluje.',
    choices: [
      volba('Přijmout ji hrdě', vysledek(1, 'Za týden máš tričko s kedlubnou a nikomu už to nepřijde vtipné. Tobě ano.', { osoba: 10, stesti: 7 })),
      volba('Vymyslet horší', vysledek((g) => g.stats.inteligence, '{osoba} je teď „Fónek“. Ještě na maturitní fotce.', { osoba: -12, skutek: -1, stesti: 6 }), vysledek(40, 'Tvoje přezdívka měla sedm slabik. Nechytla se.', { osoba: -4, stesti: -3 })),
      volba('Urazit se', vysledek(1, 'To byla chyba. Teď ji zná i jídelna.', { stesti: -7, osoba: -6 })),
    ],
  },
  {
    id: 'lide-referat', druh: ['spoluzak'], min: 12, max: 26, kdy: (g) => g.school.stage !== 'zadna', title: 'Společný referát', text: 'Referát ve dvojici. {osoba} [přispěl|přispěla] titulní stranou a teď je na řadě známkování.',
    choices: [
      volba('Podepsat vás oba', vysledek(1, 'Jednička pro oba. {osoba} [dojatě přečetl|dojatě přečetla] titulní stranu.', { osoba: 15, skutek: 1, prospech: 4 })),
      volba('Říct, kdo co dělal', vysledek(1, 'Ty jedničku, {osoba} čtyřku za písmo. Spravedlnost je osamělá.', { osoba: -20, skutek: -1, prospech: 6 })),
      volba('Nechat [ho|ji] mluvit', vysledek(1, '{osoba} [mluvil|mluvila] deset minut o něčem úplně jiném. Třída chtěla přídavek.', { osoba: 7, stesti: 5 })),
    ],
  },
  {
    id: 'lide-vecirek', druh: ['spoluzak'], min: 15, max: 25, title: 'Rodiče jsou na chatě', text: '{osoba} má prázdný byt, repráky a plán, který končí větou „a pak uvidíme“.',
    choices: [
      volba('Přijít mezi prvními', vysledek(3, 'Tančilo se i v předsíni. Ráno jste spolu skládali vázu a alibi.', { osoba: 16, skutek: 1, stesti: 11, zdravi: -2 }), vysledek(1, 'Rodiče se vrátili v deset. Schoval{|a} ses do sušičky.', { osoba: 9, stesti: 4 })),
      volba('Nabídnout pomoc s úklidem', vysledek(1, 'Uklidili jste i to, co předtím uklizené nebylo. Rodiče pojali podezření.', { osoba: 13, skutek: 1 })),
      volba('Zavolat sousedy na stížnost', vysledek(1, 'V jedenáct bylo ticho. {osoba} zjistil[|a], odkud hovor přišel.', { osoba: -30, skutek: -2, stesti: 1 })),
    ],
  },
  {
    id: 'lide-napad', druh: ['kolega'], min: 18, max: 66, title: 'Cizí peří', text: '{osoba} právě na poradě představil[|a] tvůj nápad. I s tvým překlepem na třetím snímku.',
    choices: [
      volba('Přihlásit se o slovo', vysledek((g) => g.stats.inteligence, 'Doplnil{|a} jsi čtyři detaily, které [neznal|neznala]. Šéf pochopil.', { osoba: -14, vykon: 12, stesti: 5 }), vysledek(45, 'Vypadalo to, že závidíš vlastní nápad.', { osoba: -8, vykon: -4, stesti: -5 })),
      volba('Vyříkat si to v kuchyňce', vysledek(1, '{osoba} se [začervenal|začervenala] a příště [řekl|řekla] tvoje jméno. Dvakrát.', { osoba: 9, skutek: 1, vykon: 4 })),
      volba('Vyměnit [mu|jí] cukr za sůl', vysledek(1, 'Káva s příchutí spravedlnosti. {osoba} [nezačal|nezačala] vyšetřování, jen seznam.', { osoba: -16, skutek: -1, stesti: 7 })),
    ],
  },
  {
    id: 'lide-zaskok', druh: ['kolega'], min: 18, max: 66, title: 'Vezmeš to za mě?', text: '{osoba} potřebuje na zítřek volno. Důvod je tajný, ale má na sobě plavky.',
    choices: [
      volba('Vzít směnu', vysledek(1, 'Dvanáct hodin práce za dva. Na stole druhý den ležela mušle a děkovný lístek.', { osoba: 16, skutek: 1, vykon: 4, stesti: -4 })),
      volba('Vyměnit za službu na Vánoce', vysledek(1, 'Podali jste si ruce. V prosinci na to {osoba} [zaplakal|zaplakala].', { osoba: 3, stesti: 5 })),
      volba('Říct to šéfovi', vysledek(1, 'Šéf poděkoval. Od té doby se v kuchyňce při tvém příchodu mlčí.', { osoba: -26, skutek: -2, vykon: 6 })),
    ],
  },
  {
    id: 'lide-prescas', druh: ['sef'], min: 18, max: 66, title: 'Jen taková maličkost', text: '{osoba} se [opřel|opřela] o tvůj stůl v pátek v půl páté. „Mám pro vás maličkost.“ Maličkost má osmdesát stran.',
    choices: [
      volba('Zůstat přes víkend', vysledek(1, 'V neděli v deset večer bylo hotovo. {osoba} to [otevřel|otevřela] ve středu.', { osoba: 14, skutek: 1, vykon: 12, stesti: -8, zdravi: -2 })),
      volba('Říct si o příplatek', vysledek((g) => 30 + g.stats.inteligence * 0.6, 'Překvapeně [přikývl|přikývla]. Zdá se, že se nikdo předtím nezeptal.', { osoba: 3, penize: 9000, vykon: 6 }), vysledek(45, '{osoba} se [zasmál|zasmála] a [myslel|myslela] si, že žertuješ.', { osoba: -5, stesti: -4 })),
      volba('Odejít přesně o půl páté', vysledek(1, 'Víkend byl krásný. Pondělí krátké a hlasité.', { osoba: -15, vykon: -8, stesti: 9 })),
    ],
  },
  {
    id: 'lide-sefvtip', druh: ['sef'], min: 18, max: 66, title: 'Šéfovský vtip', text: '{osoba} vypráví vtip o velbloudovi. Slyšíš ho popáté a velbloud je pokaždé jiný.',
    choices: [
      volba('Smát se nejhlasitěji', vysledek(3, '{osoba} [zrudl|zrudla] radostí. Dostal{|a} jsi lepší židli.', { osoba: 13, vykon: 3, stesti: -1 }), vysledek(1, 'Zasmál{|a} ses před pointou.', { osoba: -6, stesti: -2 })),
      volba('Dopovědět pointu', vysledek(1, 'Ticho. Někde v dálce zazvonil fax.', { osoba: -12, stesti: 6 })),
      volba('Říct lepší', vysledek((g) => g.stats.stesti, 'Smál se celý open space. {osoba} si ho [zapsal|zapsala] jako vlastní.', { osoba: 9, stesti: 8 }), vysledek(50, 'Tvůj byl o šéfovi a velbloudovi.', { osoba: -14, stesti: 2 })),
    ],
  },
  {
    id: 'lide-vyhazov', druh: ['kolega'], min: 24, max: 66, kdy: (g) => g.job && g.job.level >= 1, title: 'Seznam o jednom jménu', text: 'Vedení chce ušetřit jedno místo a ptá se tebe. Na papíře je předtištěno: {osoba}.',
    choices: [
      volba('Postavit se za [něj|ni]', vysledek((g) => 20 + (g.job ? g.job.vykon : 40), 'Přesvědčil{|a} jsi je. Místo toho zrušili automat na horkou vodu.', { osoba: 28, skutek: 2, vykon: -4 }), vysledek(35, 'Nepomohlo to. {osoba} ale ví, že ses {snažil|snažila}.', { osoba: 20, skutek: 1, stesti: -5 })),
      volba('Podepsat to', vysledek(1, '{osoba} si [odnesl|odnesla] fíkus a krabici. Na rozloučenou ti [neřekl|neřekla] nic.', { osoba: -45, skutek: -3, vykon: 6, stesti: -8 })),
      volba('Navrhnout zrušit porady', vysledek(1, 'Ušetřilo se víc než jedno místo. Vedení to označilo za vlastní nápad.', { osoba: 12, skutek: 1, vykon: 8, stesti: 4 })),
    ],
  },
  {
    id: 'lide-vrtacka', druh: ['soused'], min: 16, max: 95, title: 'Vrtačka v neděli', text: 'Neděle, sedm ráno. {osoba} vrtá do zdi a podle zvuku se chce provrtat až k tobě.',
    choices: [
      volba('Přinést kávu a pomoct', vysledek(1, 'Polička visí, i když našikmo. {osoba} ti [půjčil|půjčila] vrtačku na věčnost.', { osoba: 16, skutek: 1, stesti: 3 })),
      volba('Pustit nahlas dechovku', vysledek(1, 'Vrtačka zmlkla ve druhé sloce. {osoba} [odpověděl|odpověděla] trumpetou.', { osoba: -12, skutek: -1, stesti: 7 })),
      volba('Schovat hlavu pod polštář', vysledek(1, 'Polštář pomohl na nízké tóny.', { stesti: -5 })),
    ],
  },
  {
    id: 'lide-klice', druh: ['soused'], min: 12, max: 95, title: 'Kytky a rybička Karel', text: '{osoba} odjíždí na dva týdny a svěřuje ti klíče, čtyřicet kytek a rybičku jménem Karel.',
    choices: [
      volba('Starat se poctivě', vysledek(5, 'Kytky přerostly do chodby a Karel přibral. {osoba} [přivezl|přivezla] olivy.', { osoba: 18, skutek: 1, stesti: 4 }), vysledek(1, 'Karel odešel ve spánku. Koupil{|a} jsi dvojníka a mlčíš dodnes.', { osoba: 9, penize: -150, stesti: -3 })),
      volba('Uspořádat u [něj|ní] večírek', vysledek(1, 'Kytky byly zalité. Bohužel vínem.', { osoba: -30, skutek: -2, stesti: 11 })),
      volba('Vymluvit se na alergii', vysledek(1, 'Na rybičku. {osoba} to [přijal|přijala] s pochopením odborníka.', { osoba: -5 })),
    ],
  },
  {
    id: 'lide-parkovani', druh: ['soused'], min: 20, max: 88, title: 'Moje parkovací místo', text: '{osoba} [zaparkoval|zaparkovala] na místě, které podle nepsaného zákona a psané cedulky patří tobě.',
    choices: [
      volba('Napsat zdvořilý lístek', vysledek(1, 'Přišla odpověď ve verších. Vznikla sbírka.', { osoba: 9, stesti: 4 })),
      volba('Zaparkovat těsně za [ním|ní]', vysledek(1, '{osoba} [vyjížděl|vyjížděla] na čtyřicet tahů. Celý dům počítal nahlas.', { osoba: -18, skutek: -1, stesti: 8 })),
      volba('Najít si jiné', vysledek(1, 'Je o kilometr dál. Aspoň se projdeš.', { zdravi: 2, stesti: -3 })),
    ],
  },
  {
    id: 'lide-metr', druh: ['soused'], vanek: true, min: 22, max: 95, title: 'Vaněk a metr', text: 'Vaněk stojí na hranici pozemku s metrem, sešitem a výrazem katastrálního úřadu. „Jedenáct centimetrů,“ říká tiše.',
    choices: [
      volba('Přinést druhý metr', vysledek(1, 'Vyšlo to dvanáct, ale na druhou stranu. Vaněk zbledl a nabídl slivovici.', { osoba: 12, stesti: 8 })),
      volba('Darovat mu těch jedenáct', vysledek(1, 'Vaněk tam zasadil jeden tulipán. Každý rok ti pošle fotku.', { osoba: 24, skutek: 1, stesti: 3 })),
      volba('Posunout v noci plot', vysledek(1, 'Ráno stál Vaněk na místě a měřil. Už dva dny neodchází.', { osoba: -24, skutek: -1, stesti: 9 })),
    ],
  },
  {
    id: 'lide-slavny', druh: ['spoluzak', 'kolega'], min: 22, max: 92, vaha: 4, kdy: (g, p) => p.slavny, title: 'Známá tvář v televizi', text: '{osoba} vydal[|a] paměti. Na straně 47 stojí tvoje jméno.',
    choices: [
      volba('Přečíst stranu 47', vysledek((g) => 40 + zasluhyOsoby(g) * 15, '„Bez toho člověka bych to vzdal[|a],“ píše se tam. Máma si koupila osm výtisků.', { osoba: 10, stesti: 16, povestRodu: 3 }), vysledek((g) => 40 - zasluhyOsoby(g) * 15, 'Celá strana o tobě. Slovo „kedlubna“ tam padne devětkrát.', { osoba: -6, stesti: -9 })),
      volba('Chtít podíl z prodeje', vysledek(1, 'Přišel šek na 340 Kč a věnování „S láskou a právníkem“.', { penize: 340, osoba: -10, stesti: 3 })),
      volba('Napsat vlastní paměti', vysledek(1, 'Strana 47 je celá o {osoba}. Vyšlo to ve dvanácti kusech.', { osoba: -4, inteligence: 2, stesti: 6, penize: -6000 })),
    ],
  },
  {
    id: 'lide-kandidat', druh: ['spoluzak', 'kolega', 'soused'], min: 24, max: 92, vaha: 4, kdy: (g, p) => p.politik, title: 'Známost na radnici', text: '{osoba} to v politice dotáhl[|a] až ke klíčům od radnice. Prý jestli něco nepotřebuješ. Prý jen tak.',
    choices: [
      volba('Poprosit o malou službičku', vysledek(2, 'Chodník před domem je nový, v délce tvého domu. Přesně.', { osoba: 4, stesti: 8, penize: 15000 }), vysledek(1, 'O chodníku vyšel článek. S fotkou tvého domu.', { osoba: -8, podezreni: 14, stesti: -6 })),
      volba('Popřát hodně štěstí', vysledek(1, '{osoba} si [oddechl|oddechla]. Dnes první, kdo nic nechtěl.', { osoba: 14, skutek: 1, stesti: 3 })),
      volba('Vytáhnout fotky ze školního výletu', vysledek(1, 'Fotky stály dvacet tisíc. Víc už [nezaplatil|nezaplatila] a nepozdraví.', { osoba: -40, skutek: -2, penize: 20000 })),
    ],
  },
  {
    id: 'lide-vraci-penize', druh: ['spoluzak', 'kolega', 'soused', 'sef'], vraci: 1, min: 20, max: 90, vaha: 6, kdy: (g) => g.money < 40000, title: 'Obálka bez zpáteční adresy', text: '{osoba} stojí ve dveřích s obálkou. „Pamatuješ na {skutek}? Já jo.“',
    choices: [
      volba('Přijmout s díky', vysledek(1, 'V obálce bylo čtyřicet tisíc a lístek „Nevracet, jinak se urazím“.', { penize: 40000, splaceno: 1, stesti: 13, osoba: 8 })),
      volba('Odmítnout a pozvat dál', vysledek(1, 'Seděli jste do rána. Obálka se našla druhý den v lednici.', { penize: 25000, osoba: 16, stesti: 12 })),
    ],
  },
  {
    id: 'lide-vraci-praci', druh: ['spoluzak', 'kolega'], vraci: 1, min: 19, max: 60, vaha: 5, kdy: (g, p) => p.povolani && p.uspech >= 50, title: 'Zpráva po letech', text: '{osoba} píše: „U nás se uvolnilo místo a já si vzpomněl[|a] na {skutek}.“',
    choices: [
      volba('Nechat se doporučit', vysledek(1, '{osoba} za tebe [ztratil|ztratila] slovo na třech místech. Na letošní pohovory jdeš jako ke známým.', { protekce: 30, splaceno: 1, stesti: 9, osoba: 6 })),
      volba('Poprosit jen o radu', vysledek(1, 'Rada zněla: „Usmívej se a neříkej kedlubna.“', { protekce: 12, inteligence: 1, osoba: 8 })),
      volba('Poděkovat a zůstat, kde jsi', vysledek(1, 'Místo dostal někdo jiný. {osoba} ti aspoň [poslal|poslala] fotku jeho výhledu.', { osoba: 3, stesti: 2 })),
    ],
  },
  {
    id: 'lide-vraci-zdravi', druh: ['spoluzak', 'kolega', 'soused'], vraci: 1, min: 25, max: 95, vaha: 5, kdy: (g) => g.stats.zdravi < 45, title: 'Polévka přes plot', text: '{osoba} slyšel[|a], že se necítíš dobře, a nese hrnec. „Za {skutek},“ dodává.',
    choices: [
      volba('Sníst všechno', vysledek(1, 'Vývar, který by postavil na nohy i sochu. Hrnec už nikdy nikdo nevrátil.', { zdravi: 11, stesti: 7, splaceno: 1, osoba: 8 })),
      volba('Pozvat [ho|ji] ke stolu', vysledek(1, 'Dvě lžíce, jeden hrnec a dvě hodiny smíchu.', { zdravi: 7, stesti: 12, osoba: 14 })),
    ],
  },
  {
    id: 'lide-msta-prace', druh: ['spoluzak', 'kolega'], vraci: -1, min: 24, max: 64, vaha: 5, kdy: (g) => pracuje(g), title: 'Nový člověk ve vedení', text: 'Do firmy přišla posila z ústředí. {osoba}. Podává ti ruku a tiše říká: „Vzpomínáte na {skutek}?“',
    choices: [
      volba('Omluvit se', vysledek((g) => 45 + g.stats.stesti / 3, '{osoba} dlouho [mlčel|mlčela]. Pak se [usmál|usmála]: „Na tohle čekám roky.“', { osoba: 30, smireni: 1, stesti: 8 }), vysledek(30, 'Omluva přijata, směny přesto dostáváš noční.', { osoba: 8, vykon: -10, stesti: -4 })),
      volba('Tvrdit, že si to pletou', vysledek(1, '{osoba} [vytáhl|vytáhla] třídní fotku. Stojíš na ní první zleva a držíš důkaz.', { osoba: -8, vykon: -16, stesti: -7 })),
      volba('Pracovat jako drak', vysledek((g) => (g.job ? g.job.vykon : 30), 'Po půl roce uznal[|a], že jsi {jiný|jiná}. Trochu [ho|ji] to mrzelo.', { osoba: 14, vykon: 8 }), vysledek(40, 'Draci mají taky výpovědní lhůtu. Zatím jen vytýkací dopis.', { vykon: -12, stesti: -6 })),
    ],
  },
  {
    id: 'lide-msta-dopis', druh: ['spoluzak', 'kolega', 'soused', 'sef'], vraci: -1, min: 20, max: 88, vaha: 4, title: 'Anonym na úřadě', text: 'Na úřad přišel anonymní dopis o tvých daních. Rukopis znáš. {osoba} [dělal|dělala] stejná kudrlinková „k“ už tehdy.',
    choices: [
      volba('Zajít za [ním|ní]', vysledek((g) => 40 + g.stats.inteligence / 3, '„To bylo za {skutek},“ [řekl|řekla] a [uvařil|uvařila] kávu. Byla bez soli.', { osoba: 26, smireni: 1, stesti: 5 }), vysledek(40, 'Dveře se zavřely. Kudrlinka na zvonku se smála.', { osoba: -6, stesti: -5, penize: -8000 })),
      volba('Zaplatit doměrek a mlčet', vysledek(1, 'Úřad našel 14 000 Kč a jednu účtenku za kedlubny.', { penize: -14000, stesti: -5 })),
      volba('Poslat anonym zpátky', vysledek(1, 'Teď si dopisujete přes finanční úřad. Úřednice to čte nahlas u oběda.', { osoba: -15, skutek: -1, stesti: 6, podezreni: 6 })),
    ],
  },
  {
    id: 'lide-msta-rande', druh: ['spoluzak', 'kolega', 'soused'], vraci: -1, min: 16, max: 60, vaha: 3, title: 'Fáma na mostě', text: 'Na mostě stojí barvou: „{jmenoHrace} chrápe a neplatí“. Štětec drží {osoba} a ani se neschovává.',
    choices: [
      volba('Vzít druhý štětec', vysledek(1, 'Připsal{|a} jsi „a je na to {hrdý|hrdá}“. {osoba} [uznal|uznala], že tohle nečekal[|a].', { osoba: 18, smireni: 1, stesti: 10 })),
      volba('Zavolat strážníky', vysledek(1, '{osoba} most [umyl|umyla] kartáčkem. Pohledem mezitím [umýval|umývala] tebe.', { osoba: -18, skutek: -1 })),
      volba('Přejít most se vztyčenou hlavou', vysledek(1, 'Hlava byla vztyčená, uši červené.', { stesti: -6 })),
    ],
  },
  {
    id: 'lide-spolecnost', druh: ['spoluzak', 'kolega'], min: 22, max: 58, vaha: 2, kdy: (g, p) => p.relation >= 60 && g.money >= 120000, title: 'Co kdybychom spolu…', text: '{osoba} má plán, ubrousek popsaný čísly a pocit, že chybíš jen ty. A sto tisíc.',
    choices: [
      volba('Jít do toho', vysledek((g) => 20 + (osobaUdalosti(g) || { uspech: 40 }).uspech, 'Pojízdná palačinkárna objela všechny festivaly. Dělili jste zisk i popáleniny.', { penize: [60000, 420000], osoba: 18, uspechOsoby: 10, stesti: 11 }), vysledek(55, 'Půjčovna deštníků otevřela v nejsušším roce století.', { penize: -100000, osoba: -8, uspechOsoby: -12, stesti: -9 })),
      volba('Přepočítat ubrousek', vysledek(1, 'Na ubrousku chyběla nula a na druhé straně telefon na pizzerii. Zachránil{|a} jsi vám oběma peníze.', { osoba: 8, skutek: 1, inteligence: 1 })),
      volba('Odmítnout', vysledek(1, '{osoba} [šel|šla] na to [sám|sama]. Ubrousek si [nechal|nechala].', { osoba: -8 })),
    ],
  },
  {
    id: 'lide-usmireni', druh: ['spoluzak', 'kolega', 'soused', 'sef'], vraci: -1, min: 45, max: 98, vaha: 3, title: 'Lavička po letech', text: '{osoba} si [přisedl|přisedla] na tvou lavičku. Chvíli krmíte stejného holuba. „Pořád myslím na {skutek},“ [řekl|řekla] nakonec. „To už je let.“',
    choices: [
      volba('Podat ruku', vysledek(1, 'Holub odešel první. Vy až za tmy.', { osoba: 38, smireni: 1, stesti: 14 })),
      volba('Podat rohlík', vysledek(1, 'Půl holubovi, půl [jemu|jí]. Někdy se omlouvá pečivem.', { osoba: 26, smireni: 1, stesti: 9 })),
      volba('Přesednout si', vysledek(1, 'Na druhé lavičce bylo mokro.', { osoba: -10, stesti: -5 })),
    ],
  },
];

/* =====================================================================================
   POZEMKY, STAVBY A NÁJEMNÍCI
   ===================================================================================== */
const POZEMKY = {
  louka: { label: 'Louka za městem', text: 'Krtci tu bydlí už třetí generaci. Sítě jsou o tři pole dál.', cena: 900000, koef: 0.95, site: 180000, muze: ['chata', 'domek', 'dum', 'vila'] },
  dalnice: { label: 'Parcela u dálnice', text: 'Výborné spojení. Hlavně v noci a hlavně slyšet.', cena: 520000, koef: 0.72, site: 0, muze: ['chata', 'domek', 'dum', 'bytovka'] },
  vyhled: { label: 'Stráň s výhledem', text: 'Je vidět až k sousedům do kuchyně, a pak ještě hory.', cena: 3200000, koef: 1.3, site: 120000, muze: ['chata', 'domek', 'dum', 'vila'] },
  proluka: { label: 'Proluka ve městě', text: 'Díra mezi domy. Holubi ji mají zabranou od roku 1974.', cena: 2600000, koef: 1.12, site: 0, mesto: true, muze: ['domek', 'dum', 'bytovka'] },
  zahrada: { label: 'Stará zahrada', text: 'Jabloně, kůlna a v kůlně další, menší kůlna.', cena: 1500000, koef: 1.05, site: 40000, muze: ['chata', 'domek', 'dum', 'vila'] },
  les: { label: 'Kus lesa', text: 'Ticho, mech a jeden velmi zvědavý datel.', cena: 380000, koef: 0.9, site: 90000, muze: ['chata'] },
  kasarny: { label: 'Bývalé kasárny', text: 'Obrovská plocha, betonové základy a cedule „Nekopat“.', cena: 1900000, koef: 1, site: 0, muze: ['domek', 'dum', 'vila', 'bytovka'] },
};
const NAJEM_POZEMKU = 0.045;
const VYUZITI = {
  pole: { label: 'Pronajmout zemědělci', text: 'Letos řepka. Příští rok taky řepka.', cena: 0, vynos: 16000, kde: ['louka', 'dalnice', 'zahrada', 'kasarny'] },
  sad: { label: 'Vysadit sad', text: 'Moštu bude tolik, že ho začneš rozdávat úřadům.', cena: 45000, vynos: 27000, kde: ['louka', 'zahrada', 'vyhled'] },
  billboard: { label: 'Postavit billboard', text: 'Koberce, volby a zase koberce.', cena: 60000, vynos: 43000, kde: ['dalnice', 'proluka'] },
  parkoviste: { label: 'Udělat parkoviště', text: 'Šotolina, závora a pán v budce, kterého nikdo nenajímal.', cena: 110000, vynos: 66000, kde: ['dalnice', 'proluka', 'kasarny'] },
  kemp: { label: 'Otevřít kemp', text: 'Čtyři sprchy, třicet stanů a kytara, která nejde vypnout.', cena: 340000, vynos: 98000, kde: ['louka', 'vyhled', 'les', 'kasarny'] },
};
const STAVBY = {
  chata: { typ: 'chata', label: 'Chata', text: 'Jeden pokoj, jedna kamna a tisíc komárů.', podil: 0.74, najata: true },
  domek: { typ: 'domek', label: 'Malý domek', text: 'Tři pokoje a půda, kam se vejde všechno, co nechceš vyhodit.', podil: 0.74 },
  dum: { typ: 'dum', label: 'Rodinný dům', text: 'Pokoj pro každého a jeden navíc pro žehlicí prkno.', podil: 0.77 },
  vila: { typ: 'vila', label: 'Vila s bazénem', text: 'Bazén bude hotový první. Vždycky je.', podil: 0.78 },
  bytovka: { typ: 'bytovka', label: 'Bytový dům', text: 'Šest bytů, šest zvonků a sedm názorů na úklid schodů.', podil: 0.8 },
};
const STYLY = {
  cihla: { label: 'Cihla', text: 'Poctivá klasika. Hřebík zatlučeš až na třetí pokus.', cena: 1, hodnota: 1 },
  drevo: { label: 'Dřevo', text: 'Rychlejší a levnější. Datel má radost.', cena: 0.88, hodnota: 0.94, rychle: 1.25 },
  moderni: { label: 'Beton a sklo', text: 'Vypadá jako z časopisu. Závěsy budou stát jako auto.', cena: 1.2, hodnota: 1.2 },
};
const ZPUSOBY = {
  sam: { label: 'Vlastníma rukama', text: 'Nejlevnější. Ruce, záda a každý víkend.', cena: 0.66, tempo: 26, kvalita: 58 },
  parta: { label: 'S partou známých', text: 'Pivo, guláš a šest různých metrů.', cena: 0.8, tempo: 38, kvalita: 64 },
  levna: { label: 'Firma z inzerátu', text: 'Nízká cena, vysoké sliby a telefon do hospody.', cena: 0.88, tempo: 52, kvalita: 52 },
  firma: { label: 'Prověřená firma', text: 'Mají web, reference i vlastní vrtačku.', cena: 1.12, tempo: 62, kvalita: 86 },
};
const PROJEKTANT = 90000;
const OBALKA_URAD = 40000;
const BYTU = 6;
const SPRAVCE_PODIL = 0.08;
const UVER_PODIL = 0.75;

/* --- Úřad: pět razítek během jednoho dne --- */
const PREPAZKY = {
  hasici: { label: 'Hasiči', razitko: 'razítko od hasičů' }, voda: { label: 'Vodovody', razitko: 'razítko z vodovodů' }, proud: { label: 'Elektřina', razitko: 'razítko od elektřiny' },
  sousedi: { label: 'Souhlas sousedů', razitko: 'souhlas sousedů' }, stavebni: { label: 'Stavební úřad', razitko: 'razítko stavebního úřadu' },
};

/* --- Nájemníci --- spolehlivost se nikde neukazuje, prozrazují ji jen drobnosti */
const DOJMY = {
  dobry: ['Na prohlídku [přišel|přišla] o pět minut dřív a [zul|zula] se.', '[Přinesl|Přinesla] doporučení od minulého domácího. Domácí na něm brečel.', 'Všechno si [zapsal|zapsala], i kde je hlavní uzávěr vody.'],
  stredni: ['[Ptal|Ptala] se, jestli vadí jeden malý saxofon.', '[Měřil|Měřila] kuchyň na kroky. Vyšlo to pokaždé jinak.', '[Chválil|Chválila] výhled. Okno bylo zatažené.'],
  spatny: ['Kauci prý pošle zítra. Zítra je pohyblivý pojem.', '[Volal|Volala] z cizího telefonu a [zeptal|zeptala] se, kudy se leze oknem.', 'Na otázku o minulém bydlení [odpověděl|odpověděla]: „Které?“'],
};
const CENY_NAJMU = {
  levne: { label: 'Levně', koef: 0.85, nalada: 5 }, bezne: { label: 'Běžně', koef: 1, nalada: 0 }, draze: { label: 'Draze', koef: 1.22, nalada: -7 },
};

const NAJEM_UDALOSTI = [
  {
    id: 'nj-neplati', osoba: ['najemnik'], title: 'Nájem nedorazil', text: '{osoba} už půl roku neposlal[|a] nájem. Prý čeká na výhru a výhra prý čeká na [něj|ni].',
    choices: [
      volba('Domluvit splátky', vysledek((g) => 20 + povahaNajemnika(g), 'Splátky chodí na den přesně. K poslední [přidal|přidala] domácí medovinu.', { najemne: 0.9, najemnik: { spokojenost: 14, poctivost: 6 }, stesti: 3 }), vysledek(35, 'První splátka přišla v žetonech do automatu.', { najemne: 0.15, najemnik: { spokojenost: 5 }, stesti: -3 })),
      volba('Zajít za [ním|ní] osobně', vysledek((g) => g.stats.inteligence, '{osoba} [přišel|přišla] o práci. {Pomohl|Pomohla} jsi [mu|jí] najít novou a dluh je zpátky.', { najemne: 1, najemnik: { spokojenost: 24, poctivost: 15 }, stesti: 8 }), vysledek(35, '{osoba} se [zabarikádoval|zabarikádovala] i s papouškem. Papoušek je sprostý.', { najemnik: { spokojenost: -15 }, stesti: -6 })),
      volba('Dát výpověď', vysledek(3, 'Byt je volný. Nájemník, dluh i papoušek odešli společně.', { najemnikDum: -6, najemnik: { pryc: true }, stesti: -2 }), vysledek(1, 'Soud ti dal za pravdu. Rychlostí šneka a za cenu notebooku.', { najemnikDum: -12, najemnik: { pryc: true }, penize: -32000, stesti: -5 })),
    ],
  },
  {
    id: 'nj-kotel', osoba: ['najemnik'], title: 'Kotel zpívá', text: '{osoba} volá v jedenáct večer: „Kotel zpívá. A teď přestal. A teď kape.“',
    choices: [
      volba('Poslat opraváře hned', vysledek(1, 'Opravář kotel vyslechl a vyměnil. {osoba} to dává do novin.', { penize: -28000, najemnikDum: 6, najemnik: { spokojenost: 18 } })),
      volba('Opravit to {sám|sama}', vysledek((g) => (g.job && ['instalater', 'zednik', 'elektrikar', 'svarec'].includes(g.job.id) ? 90 : 35), 'Šroub doprava, šroub doleva. Kotel teď brouká tiše a čistě.', { najemnikDum: 4, najemnik: { spokojenost: 15 }, stesti: 5 }), vysledek(40, 'Kotel dozpíval. S ním i podlaha v koupelně.', { penize: -61000, najemnikDum: -5, najemnik: { spokojenost: -12 }, stesti: -5 })),
      volba('Doporučit teplé ponožky', vysledek(1, '{osoba} si je [koupil|koupila]. Účet [poslal|poslala] tobě.', { penize: -400, najemnikDum: -7, najemnik: { spokojenost: -24 } })),
    ],
  },
  {
    id: 'nj-lama', osoba: ['najemnik'], title: 'Drobné zvířátko', text: '{osoba} se ptá, jestli smí mít v bytě drobné zvířátko. Na fotce je lama.',
    choices: [
      volba('Povolit lamu', vysledek(1, 'Lama se jmenuje Jiřina a sousedi ji zdraví dřív než tebe. Koberec už neexistuje.', { najemnik: { spokojenost: 28 }, najemnikDum: -9, stesti: 6 })),
      volba('Povolit za příplatek', vysledek(1, 'Příplatek za lamu je první v celé republice. Úřad ho neumí zdanit.', { penize: 18000, najemnik: { spokojenost: 6 }, najemnikDum: -7, stesti: 5 })),
      volba('Povolit maximálně křečka', vysledek(1, 'Křeček přišel. Má podezřele dlouhý krk.', { najemnik: { spokojenost: -8 }, najemnikDum: -2, stesti: 2 })),
    ],
  },
  {
    id: 'nj-koupe', osoba: ['najemnik'], kdy: (g, n) => n.najemnik.roky >= 3, title: 'Prodej mi to', text: '{osoba} tu žije tak dlouho, že by byt [rád koupil|ráda koupila]. Nabízí víc než realitka a [vzal|vzala] s sebou tužku.',
    choices: [
      volba('Prodat', vysledek(1, 'Podepsáno na parapetu. {osoba} hned [vymaloval|vymalovala] na tyrkysovo.', { prodejNajemnikovi: 1.12, stesti: 7 })),
      volba('Neprodávat, ale poděkovat', vysledek(1, '{osoba} to [pochopil|pochopila]. Tyrkysová se dá i v nájmu.', { najemnik: { spokojenost: -4 }, stesti: 2 })),
      volba('Říct si o dvojnásobek', vysledek(1, 'Ticho. Pak se z bytu ozval saxofon.', { najemnik: { spokojenost: -20 }, stesti: -2 })),
    ],
  },
  {
    id: 'nj-oslava', osoba: ['najemnik'], title: 'Oslava na všech patrech', text: 'Sousedé volají, že {osoba} slaví narozeniny. Už třetí noc. Na balkoně hraje živá kapela.',
    choices: [
      volba('Přijít s dortem', vysledek(1, 'Zůstal{|a} jsi do rána a kapela ti zahrála na přání. Sousedé si stěžují na tři lidi.', { najemnik: { spokojenost: 20 }, stesti: 9, zdravi: -2 })),
      volba('Ztišit kapelu', vysledek(1, 'Kapela přešla na akustický set. Polovina domu to považuje za nejlepší koncert roku.', { najemnik: { spokojenost: -6 }, stesti: 3 })),
      volba('Rozdat sousedům špunty', vysledek(1, 'Šest párů špuntů a klid v domě. Za 180 Kč.', { penize: -180, najemnik: { spokojenost: 8 } })),
    ],
  },
  {
    id: 'nj-vzorny', osoba: ['najemnik'], kdy: (g, n) => n.najemnik.poctivost >= 60 && n.najemnik.roky >= 2, title: 'Vzorný nájemník', text: '{osoba} [vymaloval|vymalovala] schodiště, [opravil|opravila] zvonek a na dveře ti [pověsil|pověsila] věneček. Něco v tom musí být.',
    choices: [
      volba('Odpustit měsíc nájmu', vysledek(1, 'Nic v tom nebylo. {osoba} je prostě hodný člověk. Bylo to dojemné.', { najemne: -0.08, najemnik: { spokojenost: 22, poctivost: 5 }, najemnikDum: 8, stesti: 8 })),
      volba('Poděkovat vínem', vysledek(1, 'Víno bylo za stovku. Rozhovor k nezaplacení.', { penize: -120, najemnik: { spokojenost: 11 }, najemnikDum: 6, stesti: 6 })),
      volba('Zvednout nájem, dům je teď hezčí', vysledek(1, 'Věneček zmizel. Zvonek taky.', { najemnik: { spokojenost: -34, zdrazit: 1.12 }, najemnikDum: 4, stesti: -3 })),
    ],
  },
  {
    id: 'nj-podnajem', osoba: ['najemnik'], kdy: (g, n) => n.najemnik.poctivost < 55, title: 'Devět zubních kartáčků', text: 'V koupelně je devět kartáčků, v obýváku šest matrací. {osoba} tvrdí, že jen často střídá stranu, na které spí.',
    choices: [
      volba('Vzít si podíl', vysledek(2, 'Tvůj podíl přišel v osmi měnách.', { penize: 45000, najemnikDum: -10, najemnik: { spokojenost: 8 } }), vysledek(1, 'Přišel i finanční úřad. Přespal na matraci číslo pět.', { penize: -26000, podezreni: 8, najemnikDum: -8 })),
      volba('Zrušit noclehárnu', vysledek(1, 'Turisté se loučili jednotlivě. Jeden ti nechal pět hvězdiček.', { najemnik: { spokojenost: -10 }, najemnikDum: -3, stesti: 3 })),
      volba('Dát výpověď', vysledek(1, 'Odstěhování trvalo tři autobusy.', { najemnikDum: -5, najemnik: { pryc: true }, stesti: 1 })),
    ],
  },
  {
    id: 'nj-schuze', bytovka: true, title: 'Domovní schůze', text: 'Šest nájemníků, jeden stůl a bod programu „různé“, který trvá už tři hodiny. Teď se řeší kočárek z roku 1988.',
    choices: [
      volba('Kočárek slavnostně převzít', vysledek(1, 'Dostal{|a} jsi kočárek, potlesk a funkci předsedy. Kočárek vrže.', { obsazeno: 1, stesti: 5 })),
      volba('Slíbit nový výtah', vysledek(1, 'Výtah jezdí a hraje dechovku. Nájemníci se vozí jen tak.', { penize: -160000, obsazeno: 2, najemnikDum: 12, stesti: 4 })),
      volba('Odejít bodem „různé“', vysledek(1, 'Schůze pokračovala bez tebe a odhlasovala ti úklid schodů.', { obsazeno: -1, stesti: -3 })),
    ],
  },
];

const STAVBA_UDALOSTI = [
  {
    id: 'sb-zdrazeni', vaha: 3, title: 'Cihly jako kaviár', text: 'Stavební materiál přes noc zdražil. Prodavač ti jednu cihlu ukázal na sametovém polštářku.',
    choices: [
      volba('Zaplatit, kolik chtějí', vysledek(1, 'Cihly přivezli v obrněném autě. Stavba běží dál.', { stavba: { drazeni: 0.12 }, stesti: -3 })),
      volba('Ušetřit na materiálu', vysledek(1, 'Zdi jsou teď o něco tenčí. Zato dobře slyšíš, co se děje vedle.', { stavba: { kvalita: -11 } })),
      volba('Počkat na slevy', vysledek(1, 'Slevy přišly. S nimi i zima a mokré lešení.', { stavba: { postup: -12 }, stesti: -2 })),
    ],
  },
  {
    id: 'sb-hrob', vaha: 2, kdy: (g, p) => p.stavba.postup < 60, title: 'Kelt ve sklepě', text: 'Bagr cinkl o něco starého. Leží tam keltský bojovník, meč a hrnec, ve kterém je pořád čočka.',
    choices: [
      volba('Zavolat archeology', vysledek(1, 'Archeologové kopali kartáčkem na zuby do podzimu. Meč je v muzeu a pod ním tvoje jméno.', { stavba: { postup: -10 }, povestRodu: 4, stesti: 5, penize: 25000 })),
      volba('Zahrnout a mlčet', vysledek(2, 'Beton všechno přikryl. Občas ze sklepa voní čočka.', { stesti: -3 }), vysledek(1, 'Bagrista to řekl v hospodě. Pokuta dorazila dřív než účet za beton.', { penize: -120000, podezreni: 8, stesti: -6 })),
      volba('Udělat z něj atrakci', vysledek(1, 'Za prosklenou podlahou odpočívá první člen domácnosti. Návštěvy jsou nadšené a krátké.', { stavba: { kvalita: 7, drazeni: 0.05 }, stesti: 7 })),
    ],
  },
  {
    id: 'sb-trubka', vaha: 3, title: 'Gejzír', text: 'Lžíce bagru našla vodovod. Celá čtvrť je bez vody, jen na tvém pozemku je jí nějak moc.',
    choices: [
      volba('Zavolat havarijní službu', vysledek(1, 'Přijeli za hodinu a s fakturou. Děti z ulice mezitím udělaly koupaliště.', { penize: -46000, stesti: -2 })),
      volba('Ucpat to vlastní bundou', vysledek((g) => 25 + g.stats.zdravi / 3, 'Bunda drží dodnes. V plánech města je vedená jako ventil.', { stesti: 9, zdravi: -2 }), vysledek(45, 'Bunda doplavala do sousedního okresu.', { penize: -70000, zdravi: -4, stesti: -5 })),
    ],
  },
  {
    id: 'sb-vanek', vaha: 3, title: 'Vaněk má připomínky', text: 'Vaněk přinesl dvacet tři stran připomínek ke stavbě. Strana devět je celá o stínu komína.',
    choices: [
      volba('Přečíst si je s ním', vysledek(1, 'Na straně čtrnáct měl pravdu. Dům bude lepší a Vaněk už tři dny svítí štěstím.', { stavba: { kvalita: 6, postup: -3 }, vanek: 12 })),
      volba('Zatopit jimi', vysledek(1, 'Hořely hezky. Vaněk měl kopii, a ta teď leží na úřadě.', { stavba: { postup: -14 }, vanek: -20, stesti: 4 })),
      volba('Jmenovat ho stavbyvedoucím', vysledek(1, 'Vaněk má přilbu, píšťalku a respekt. Zedníci pracují rychleji, jen aby už byl konec.', { stavba: { postup: 10 }, vanek: 22, stesti: 5 })),
    ],
  },
  {
    id: 'sb-pivo', vaha: 3, kdy: (g, p) => p.stavba.zpusob !== 'sam', title: 'Došlo pivo', text: 'Na stavbě je ticho. Šest lidí sedí na paletě a dívá se na prázdnou bednu.',
    choices: [
      volba('Dovézt tři bedny', vysledek(1, 'Zeď vyrostla do večera. Je trochu do oblouku, ale vypadá to záměrně.', { penize: -1500, stavba: { postup: 9, kvalita: -4 }, stesti: 4 })),
      volba('Dovézt limonádu', vysledek(1, 'Reptali, ale vodováha poprvé souhlasila.', { penize: -900, stavba: { kvalita: 6 } })),
      volba('Vzít lopatu a jít příkladem', vysledek(1, 'Zvedli se po čtvrt hodině. Prý už se na to nedalo dívat.', { stavba: { postup: 6 }, zdravi: 2, stesti: 5 })),
    ],
  },
  {
    id: 'sb-zmizeli', vaha: 7, kdy: (g, p) => p.stavba.zpusob === 'levna', title: 'Telefon je mimo provoz', text: 'Firma z inzerátu zmizela. I s míchačkou, zálohou a tvým termohrnkem.',
    choices: [
      volba('Dodělat to {sám|sama}', vysledek(1, 'První den naučil{|a} ses zdít. Druhý den bourat.', { stavba: { zpusob: 'sam', drazeni: 0.08 }, stesti: -4 })),
      volba('Najmout prověřenou firmu', vysledek(1, 'Mistr si stavbu obešel, povzdechl si a začal od začátku.', { stavba: { zpusob: 'firma', kvalita: 6, postup: -6 }, stesti: -3 })),
      volba('Podat trestní oznámení', vysledek(1, 'Našli je v přímořském letovisku. Vrátila se půlka zálohy a hrnek.', { penize: 90000, stavba: { zpusob: 'sam', postup: -8 }, stesti: 2 }), vysledek(1, 'Policie má prvního podezřelého. Je to míchačka.', { stavba: { zpusob: 'sam', postup: -8 }, stesti: -5 })),
    ],
  },
  {
    id: 'sb-med', vaha: 2, kdy: (g, p) => p.stavba.postup >= 40, title: 'Kdo ukradl kabely?', text: 'Ráno chybí všechny kabely i okap. Na zemi leží lístek: „Děkujeme, pěkné.“',
    choices: [
      volba('Koupit nové a hlídacího psa', vysledek(1, 'Pes se jmenuje Jistič. Zloděje by olízal, ale vypadá přísně.', { penize: -52000, stesti: 3 })),
      volba('Prohledat výkupny', vysledek((g) => g.stats.inteligence, 'Třetí výkupna, zadní regál. I s okapem a omluvou.', { stesti: 7 }), vysledek(45, 'Našel{|a} jsi cizí kabely. Taky pěkné.', { penize: -52000, stesti: -3 })),
    ],
  },
  {
    id: 'sb-kontrola', vaha: 9, kdy: (g, p) => p.stavba.cerna, title: 'Kontrola na stavbě', text: 'Inspektor má desky, gumáky a otázku: „A kde máte to povolení?“',
    choices: [
      volba('Přiznat se a doplatit', vysledek(1, 'Pokuta 180 000 Kč a razítko zpětně. Inspektor si přál, aby takových lidí bylo víc.', { penize: -180000, stavba: { povolit: true }, stesti: -4 })),
      volba('Tvrdit, že je to velký kurník', vysledek((g) => 15 + g.stats.inteligence * 0.35, 'Inspektor se zeptal na slepice. Vaněk naštěstí zakokrhal.', { stesti: 9, vanek: 8 }), vysledek(50, 'Slepice chyběly. Půlka stavby musela pryč.', { penize: -90000, stavba: { postup: -40 }, stesti: -9 })),
      volba('Pozvat ho na guláš', vysledek(1, 'Guláš byl výborný. Razítko taky.', { penize: -60000, stavba: { povolit: true }, podezreni: 5 }), vysledek(1, 'Inspektor je vegetarián a neúplatný.', { penize: -180000, podezreni: 15, stavba: { postup: -20 }, stesti: -7 })),
    ],
  },
  {
    id: 'sb-rada', vaha: 2, title: 'Dobrá rada zdarma', text: 'Příbuzní se přišli podívat na hrubou stavbu. Teta by koupelnu dala jinam. Úplně jinam. Do sklepa.',
    choices: [
      volba('Poděkovat a nechat být', vysledek(1, 'Teta to bere sportovně. Už vybírá záclony.', { stesti: 2 })),
      volba('Vyhovět tetě', vysledek(1, 'Koupelna ve sklepě má kouzlo. Teta má klíče.', { stavba: { kvalita: -6, postup: -5 }, rodina: 6 })),
      volba('Podat tetě lopatu', vysledek(1, 'Teta vykopala základy pro garáž. Za odpoledne.', { stavba: { postup: 7 }, stesti: 7 })),
    ],
  },
  {
    id: 'sb-uzemni', pozemek: true, kdy: (g, p) => p.vlastni && !p.stavba, title: 'Nový územní plán', text: 'Město kreslilo nový územní plán a tužka se zastavila přesně na tvém pozemku.',
    choices: [
      volba('Jít na veřejnou schůzi', vysledek((g) => 30 + g.stats.inteligence / 2, 'Mluvil{|a} jsi sedm minut a zastupitelé si psali. Vedle povede nová tramvaj a cena letí nahoru.', { pozemek: 1.55, stesti: 9 }), vysledek(40, 'Vedle bude nová čistírna. Zatím voní jen v plánech.', { pozemek: 0.78, stesti: -6 })),
      volba('Nechat to na osudu', vysledek(1, 'Z pozemku je klidová zóna. Je to pravda, klid tu je.', { pozemek: 1.08 }), vysledek(1, 'Tužka uhnula. Naštěstí i s kruhovým objezdem.', { pozemek: 1.2, stesti: 3 })),
    ],
  },
  {
    id: 'sb-majitel', pozemek: true, kdy: (g, p) => !p.vlastni && !p.stavba && g.money > p.hodnota * 0.7, title: 'Majitel pozemku volá', text: 'Majitel půdy, kterou máš v nájmu, si koupil jachtu. Potřebuje na ni benzin a přístav.',
    choices: [
      volba('Přistoupit na vyšší nájem', vysledek(1, 'Nájem stoupl o třetinu. Z přístavu přišel pohled.', { pozemekNajem: 1.33, stesti: -3 })),
      volba('Nabídnout odkup', vysledek(1, 'Plácli jste si přes telefon. Pozemek je tvůj a jachta má plnou nádrž.', { pozemekKoupit: true, stesti: 6 })),
      volba('Ukončit nájem', vysledek(1, 'Rozloučil{|a} ses s krtky. Jeden zamával.', { pozemekPryc: true, stesti: -2 })),
    ],
  },
];

const EVENTS = [
  /* ---------- Dětství a puberta ---------- */
  {
    id: 'dv-zub', min: 5, max: 8, title: 'Viklavý zub', text: 'Přední zub drží silou vůle. Táta nabízí nit a kliku od dveří.',
    choices: [
      volba('Nit a klika', vysledek(2, 'Dveře práskly, zub letěl a našla ho až kočka. Zoubková víla dala padesát korun.', { stesti: 7, penize: 50 }), vysledek(1, 'Dveře se otevřely na druhou stranu. Zub drží, klika ne.', { stesti: -2, otec: 3 })),
      volba('Kousnout do jablka', vysledek(1, 'Zub zůstal v jablku. Jablko snědl táta. Víla poslala účet.', { stesti: 6, zdravi: 1 })),
      volba('Schovat se pod postel', vysledek(1, 'Vypadl sám, v noci, přímo na polštář. Pohodlnější služba neexistuje.', { stesti: 4, penize: 30 })),
    ],
  },
  {
    id: 'dv-besidka', min: 6, max: 10, title: 'Vánoční besídka', text: 'Hraješ strom. Je to tichá role, ale ve třetí řadě sedí babička s kapesníkem.',
    choices: [
      volba('Stát jako opravdový strom', vysledek(1, 'Nehnul{|a} jsi ani brvou čtyřicet minut. Paní ředitelka pochválila les.', { stesti: 6, matka: 4 })),
      volba('Přidat vlastní monolog', vysledek(2, 'Monolog o osudu smrku trval osm minut. Babička tleskala vestoje, Ježíšek nestihl přijít.', { stesti: 10, inteligence: 2, matka: 5 }), vysledek(1, '{Zapomněl|Zapomněla} jsi text, který nikdo nenapsal. Publikum to vzalo jako pauzu.', { stesti: -3 })),
      volba('Mávat na babičku', vysledek(1, 'Strom mával tak dlouho, že spadl betlém. Osel byl naštěstí pojištěný.', { stesti: 7, prospech: -2 })),
    ],
  },
  {
    id: 'dv-bunkr', obor: true, min: 7, max: 13, cond: (g) => Boolean(g.parta), title: 'Bunkr za garážemi', text: 'Parta objevila místo na bunkr. Chybí střecha, dveře a povolení pana Vopičky, kterému patří prkna.',
    choices: [
      volba('Prkna si půjčit v noci', vysledek(2, 'Bunkr má střechu, dvě patra a tajné heslo. Pan Vopička má o plot míň.', { stesti: 10, parta: 14, otec: -4 }), vysledek(1, 'Pan Vopička seděl za plotem na židličce. Čekal na vás s termoskou.', { stesti: -5, parta: 6, otec: -6 })),
      volba('Jít se slušně zeptat', vysledek(1, 'Dal vám prkna, hřebíky a radu. Radu nikdo nepotřeboval, prkna drží dodnes.', { stesti: 8, parta: 10, inteligence: 2 })),
      volba('Postavit ho z krabic', vysledek(1, 'Stál do prvního deště. Byl to nejlepší den prázdnin.', { stesti: 7, parta: 7 })),
    ],
  },
  {
    id: 'dv-parta-ztrata', obor: true, min: 8, max: 14, cond: (g) => Boolean(g.parta), title: 'Zrada v partě', text: 'Někdo prozradil heslo děckám z vedlejší ulice. Všichni se dívají na všechny a nejvíc na tebe.',
    choices: [
      volba('Vzít to na sebe', vysledek(1, 'Ticho. Pak se {kamarad} přihlásil taky. A pak všichni. Heslo se změnilo na „Vopička“.', { parta: 16, kamarad: 8, stesti: 5 })),
      volba('Uspořádat výslech', vysledek(1, 'Výslech s baterkou trval do večeře. Zrádcem byl mladší brácha v křoví.', { parta: 6, inteligence: 3 })),
      volba('Založit si vlastní partu', vysledek(1, 'Nová parta má jednoho člena a přísná pravidla.', { parta: -30, stesti: -5 })),
    ],
  },
  {
    id: 'dv-tyran', min: 9, max: 14, title: 'Král šaten', text: 'Ruda z devítky vybírá u šaten mýtné. Dnes máš v tašce řízek a on má hlad.',
    choices: [
      volba('Podívat se mu do očí a jít dál', vysledek((g) => 20 + g.stats.zdravi / 2, 'Ruda ustoupil. Druhý den ho u šaten zdravilo celé druhé stupně a tebe taky.', { stesti: 12, kamarad: 5, stopa: 'tyran' }), vysledek(45, 'Přišel{|a} jsi o řízek i o tkaničky. Hrdost zůstala, i když pokrčená.', { stesti: -9, zdravi: -4, stopa: 'tyran' })),
      volba('Říct to učitelce', vysledek(1, 'Ruda dostal důtku a službu v jídelně. Od té doby nabírá knedlíky a na tebe nikdy nezapomene.', { stesti: 6, stopa: 'tyran' })),
      volba('Dát mu řízek a sednout si k němu', vysledek(1, 'Ukázalo se, že doma neobědvá. Řízky nosíš dva a u šaten je klid.', { stesti: 9, inteligence: 2, matka: 4, stopa: 'tyran' })),
      volba('Postavit na něj partu', vysledek((g) => (g.parta ? 80 : 15), 'Přišlo vás sedm. Ruda uznal, že mýtné je zastaralý model.', { stesti: 11, parta: 10, stopa: 'tyran' }), vysledek(30, 'Přišel{|a} jsi {sám|sama}. Ruda počkal, jestli ještě někdo dorazí. Nedorazil.', { stesti: -10, zdravi: -3, stopa: 'tyran' })),
    ],
  },
  {
    id: 'dv-tabor-nocni', min: 8, max: 15, title: 'Noční hra na táboře', text: 'Je půlnoc, vedoucí v prostěradle dělá duchy a tvoje baterka právě poblikla naposled.',
    choices: [
      volba('Jít první', vysledek(2, 'Ducha jsi {předběhl|předběhla} a na konci na něj čekal{|a} s čajem.', { stesti: 11, zdravi: 2 }), vysledek(1, 'Cesta byla jiná. Vedla do kravína. Krávy to vzaly sportovně.', { stesti: 3, zdravi: -2 })),
      volba('Držet se za ruku se zbytkem oddílu', vysledek(1, 'Had o osmi dětech prošel lesem a zpíval. Duch se bál přiblížit.', { stesti: 9, kamarad: 5, kamaradNovy: true })),
      volba('Vyměnit strany a strašit vedoucí', vysledek(1, 'Vedoucí vylezl na strom i v prostěradle. Bobříka odvahy dostal strom.', { stesti: 12, prospech: -1 })),
    ],
  },
  {
    id: 'dv-tabor-dopis', min: 7, max: 13, title: 'Dopis z tábora', text: 'Povinný dopis domů. Na papíře zatím stojí „Ahoj“ a mastný flek.',
    choices: [
      volba('Napsat pravdu', vysledek(1, '„Mám klíště, boty jsou v řece a je to tu nejlepší.“ Máma to četla třikrát.', { stesti: 6, matka: 7 })),
      volba('Požádat o peníze', vysledek(1, 'Přišla stokoruna a vzkaz: „Ať ti to vydrží.“ Vydrželo to do kiosku.', { penize: 100, stesti: 4 })),
      volba('Poslat jen ten flek', vysledek(1, 'Rodiče v něm poznali guláš a byli klidní.', { stesti: 5, otec: 4 })),
    ],
  },
  {
    id: 'dv-psanicko', obor: true, min: 11, max: 14, cond: (g) => !g.prvniLaska, title: 'Psaníčko v penále', text: 'V penále leží složený papírek: „Chceš se mnou chodit? ANO – NE – MOŽNÁ.“ Rozhlížíš se. Někdo ve třetí lavici zkoumá strop.',
    choices: [
      volba('Zakroužkovat ANO', vysledek(1, 'Chodit znamená, že spolu nemluvíte a oba červenáte. Je to krásné.', { stesti: 13, prvniLaska: true, stopa: 'laska' })),
      volba('Dopsat čtvrtou možnost', vysledek(1, 'Připsal{|a} jsi: „Kino v sobotu.“ Odpověď přišla letecky, přes tři lavice.', { stesti: 14, prvniLaska: true, stopa: 'laska' })),
      volba('Zakroužkovat NE', vysledek(1, 'Papírek se vrátil s nakresleným smutným ježkem. Máš ho schovaného dodnes.', { stesti: -3, inteligence: 1 })),
    ],
  },
  {
    id: 'dv-rande', obor: true, min: 12, max: 16, cond: (g) => Boolean(g.prvniLaska), title: 'První rande', text: 'Kino, dva lístky a jeden popcorn. {laska} sedí vedle tebe a oba se bojíte sáhnout do kelímku ve stejnou chvíli.',
    choices: [
      volba('Nabídnout popcorn', vysledek(1, '{laska} si «vzal|vzala» jednu kuličku a «řekl|řekla» děkuju. Film? Jaký film?', { stesti: 13, penize: -180 })),
      volba('Celou dobu vysvětlovat děj', vysledek(1, '{laska} ten film «viděl|viděla» třikrát. «Nechal|Nechala» tě mluvit a «usmíval|usmívala» se.', { stesti: 7, inteligence: 1, penize: -180 })),
      volba('Vzít s sebou celou partu', vysledek(1, 'Vedle tebe nakonec seděl {kamarad}. {laska} «seděl|seděla» o řadu dál a «házel|házela» po vás popcorn.', { stesti: 6, parta: 6, kamarad: 4, penize: -180 })),
    ],
  },
  {
    id: 'dv-rozchod', obor: true, min: 13, max: 17, cond: (g) => Boolean(g.prvniLaska), title: 'Konec velké lásky', text: '{laska} se bude stěhovat. Stojíte u autobusu a nikdo neví, co se v takové chvíli říká.',
    choices: [
      volba('Dát na památku propisku', vysledek(1, 'Byla to tvoje nejlepší propiska. {laska} s ní prý «psal|psala» ještě dva roky.', { stesti: -6, inteligence: 2 })),
      volba('Slíbit dopisy každý den', vysledek(1, 'Bylo jich osm. Devátý leží nedopsaný v šuplíku a začíná slovem „Víš“.', { stesti: -4 })),
      volba('Říct „tak čau“ a rychle odejít', vysledek(1, 'Doma jsi {pustil|pustila} písničku na opakování. Celý panelák teď zná refrén.', { stesti: -10, vzhled: 1 })),
    ],
  },
  {
    id: 'dv-hlas', min: 12, max: 15, title: 'Něco se děje', text: 'Ráno ses {probudil|probudila} a tělo má jiné plány než včera. Doma se domluvili, že si s tebou někdo promluví.',
    choices: [
      volba('Vyslechnout tátův výklad', vysledek(1, 'Táta mluvil dvacet minut o včelách a pak o motoru. Pochopil{|a} jsi karburátor.', { otec: 7, stesti: 3, inteligence: 1 })),
      volba('Zeptat se mámy', vysledek(1, 'Máma to vysvětlila za tři minuty a uvařila kakao. Proč nezačala ona?', { matka: 7, inteligence: 3 })),
      volba('Najít to na internetu', vysledek(1, 'Podle internetu máš šest nemocí a jsi {upír|upírka}.', { stesti: -5, inteligence: 2 })),
    ],
  },
  {
    id: 'dv-vysvedceni', min: 9, max: 15, title: 'Falešný podpis', text: 'V žákovské svítí pětka z chemie. Rodiče dorazí za hodinu a pero leží na stole.',
    choices: [
      volba('Podepsat se za mámu', vysledek(1, 'Podpis byl lepší než originál. Máma se ho pak od tebe učila.', { stesti: 5, matka: -5, inteligence: 1 }), vysledek(1, 'Podepsal{|a} ses vlastním jménem. Zvyk.', { stesti: -5, matka: -3 })),
      volba('Přiznat barvu', vysledek(1, 'Táta vytáhl svoji žákovskou z roku 1986. Večer jste se smáli oba.', { otec: 8, stesti: 4 })),
      volba('Udělat z pětky trojku', vysledek(1, 'Vznikla osmička. Chemikářka si ji nechala zarámovat.', { stesti: 3, prospech: -3 })),
    ],
  },
  {
    id: 'dv-prodlouzena', obor: true, min: 15, max: 18, title: 'Prodloužená', text: 'Sál voní parketovou pastou a kolínskou po dědovi. Mistr klepl do mikrofonu a hlásí soutěž o krále parketu.',
    choices: [
      volba('Přihlásit se do soutěže', vysledek(1, 'Číslo sedm na zádech, valčík v nohách. Kapela se nadechla.', { hra: 'tanec' })),
      volba('Tančit s babičkou', vysledek(1, 'Babička vedla. Bylo to na parketu poznat a sál tleskal hlavně jí.', { stesti: 11, zdravi: 2, flag: 'tanecni' })),
      volba('Hlídat chlebíčky', vysledek(1, 'Ani jeden se neztratil. Kromě těch čtrnácti.', { stesti: 5, zdravi: -2 })),
    ],
  },
  {
    id: 'dv-ples', obor: true, min: 17, max: 20, cond: (g) => g.school.stage === 'ss' && g.school.year >= 2, title: 'Maturitní ples', text: 'Sál je plný příbuzných, šerpy jsou nažehlené a třídní se usmívá. Mince už cinkají o parket.',
    choices: [
      volba('Vymyslet půlnoční překvapení', vysledek(2, 'Balet v montérkách. Sál řval, ředitel natáčel a video má víc zhlédnutí než večerní zprávy.', { stesti: 15, kamarad: 6, vzhled: 2 }), vysledek(1, 'Kouřostroj spustil hasiče. Zatančili si s vámi.', { stesti: 9, penize: -1500 })),
      volba('Vyzvat třídní k tanci', vysledek(1, 'Třídní tančila tango jako blesk. Trojka z češtiny se do rána zlepšila.', { stesti: 10, prospech: 7 })),
      volba('Sbírat mince z parketu', vysledek(1, 'Tři a půl tisíce korun a jedna podprsenková spona.', { penize: 3500, stesti: 5 })),
      volba('Tancovat celou noc s rodiči', vysledek(1, 'Táta tančil jako bagr a máma plakala štěstím. Fotka visí v obýváku navždy.', { otec: 9, matka: 9, stesti: 8 })),
    ],
  },
  {
    id: 'dv-prazdniny', min: 10, max: 15, title: 'Prázdniny u babičky', text: 'Dva měsíce bez signálu. Babička má slepice, žebřiňák a pevný názor na spaní do osmi.',
    choices: [
      volba('Pomáhat na poli', vysledek(1, 'Ruce jako lopaty, tři sta korun a babiččino „z tebe něco bude“.', { zdravi: 6, penize: 300, stesti: 3 })),
      volba('Postavit vor', vysledek(2, 'Vor doplul až k mlýnu. Mlynář vás vrátil i s koláčem.', { stesti: 12, inteligence: 2 }), vysledek(1, 'Vor se potopil v celé své délce. Rybník má metr, takže jste odešli pěšky.', { stesti: 7, zdravi: -2 })),
      volba('Hledat signál na hnojišti', vysledek(1, 'Jedna čárka. Přišla zpráva: „Kde jsi?“ Odpověď se nehodila napsat.', { stesti: 4 })),
    ],
  },
  {
    id: 'n-tyran', navaz: 'tyran', po: 15, min: 25, max: 70, title: 'Ruda od šaten', text: 'Přišel instalatér. Klekl k umyvadlu, otočil se a chvíli na tebe koukal. Je to Ruda. Má pleš a kelímek na kafe s nápisem Nejlepší táta.',
    choices: [
      volba('Nabídnout mu řízek', vysledek(1, 'Zasmál se tak, až mu upadl hasák. Umyvadlo teče líp než dřív a účet nepřišel.', { stesti: 13 })),
      volba('Vybrat od něj mýtné za vstup', vysledek(1, 'Beze slova vytáhl dvacku. Po tolika letech. Oba jste se omluvili, každý za něco jiného.', { stesti: 11, penize: 20 })),
      volba('Dělat, že ho neznáš', vysledek(1, 'Ruda odešel a na dveře napsal tužkou: „Promiň.“', { stesti: 3 })),
    ],
  },
  {
    id: 'n-laska', navaz: 'laska', po: 16, min: 28, max: 85, cond: (g) => Boolean(g.prvniLaska), title: 'Papírek z penálu', text: 'Ve frontě na poště stojí někdo povědomý. {laska} si «přečetl|přečetla» tvoje jméno na obálce a «vytáhl|vytáhla» z peněženky složený papírek.',
    choices: [
      volba('Zakroužkovat MOŽNÁ', vysledek(1, 'Smáli jste se tak, že paní u přepážky zavřela okénko. Pak jste každý odešli za svým životem, o kus lehčí.', { stesti: 14 })),
      volba('Pozvat na kávu', vysledek(1, 'Tři hodiny, dvě kávy, jeden dort napůl. {laska} má dvě děti a pořád stejně zkoumá strop, když neví.', { stesti: 12, penize: -260 })),
      volba('Schovat se za balíky', vysledek(1, 'Balíky vydaly. {laska} ti je «přidržel|přidržela».', { stesti: 5 })),
    ],
  },
  {
    id: 'n-parta', navaz: 'parta', po: 22, min: 32, max: 90, title: 'Sraz party', text: 'Pozvánka je napsaná fixem na kusu prkna. Místo: za garážemi. Heslo: víš.',
    choices: [
      volba('Přijít a říct heslo', vysledek(1, 'Přišli skoro všichni. Bunkr je o hodně menší, než byl, a stejně jste se tam vešli.', { stesti: 17, kamarad: 8 })),
      volba('Přivézt prkna panu Vopičkovi', vysledek(1, 'Je mu devadesát. Přepočítal je. Chybí dvě, řekl, ale úrok promíjí.', { stesti: 14, penize: -600 })),
      volba('Omluvit se, že máš moc práce', vysledek(1, 'Prkno sis {nechal|nechala}. Visí nad pracovním stolem a trochu ti kouká přes rameno.', { stesti: -7, vykon: 3 })),
    ],
  },
  /* ---------- Česká města ---------- */
  {
    id: 'me-praha-turista', obor: true, mesto: ['Praha'], min: 10, max: 90, title: 'Kudy na Karlův most?', text: 'Oslovil tě čtyřicátý turista tento týden. Stojíte na Karlově mostě.',
    choices: [
      volba('Podat trpělivý výklad', vysledek(1, 'Z jedné rady je čtyřicetičlenná výprava. Vybrali na tebe do deštníku.', { penize: 900, stesti: 6, inteligence: 2 })),
      volba('Poslat ho do Brna', vysledek(1, 'Poslal pohled z Brna. Je tam prý líp a nikdo ho nestrká.', { stesti: 8 })),
      volba('Odpovědět, že taky hledáš', vysledek(1, 'Hledali jste spolu a našli hospodu bez anglického lístku. Zázrak.', { stesti: 9, penize: -350 })),
    ],
  },
  {
    id: 'me-praha-parkovani', obor: true, mesto: ['Praha'], min: 19, max: 85, cond: (g) => g.auta.length > 0, title: 'Modrá, oranžová, fialová', text: 'Zóna je modrá, čas oranžový a na skle máš papírek. Odtahovka zrovna nahazuje lano.',
    choices: [
      volba('Nasednout a odmítnout vystoupit', vysledek(1, 'Tři hodiny na korbě. Projížďka centrem s výhledem, jaký turisté platí.', { stesti: 6, penize: -1500 })),
      volba('Zaplatit na místě', vysledek(1, 'Zaplatil{|a} jsi rychle a ze zvyku ještě jednou.', { penize: -3800, stesti: -4 })),
      volba('Prodat auto a koupit lítačku', vysledek(1, 'Lítačka v kapse! Auto sis nakonec {nechal|nechala}, ale jezdíš do něj na návštěvu.', { penize: -3650, zdravi: 4, stesti: 3 })),
    ],
  },
  {
    id: 'me-brno-orloj', obor: true, mesto: ['Brno'], min: 8, max: 90, title: 'Kulička v jedenáct', text: 'Na náměstí stojí černý kámen, kterému tu říkají orloj. V jedenáct z něj vypadne skleněná kulička. Kolem je třicet dlaní.',
    choices: [
      volba('Vsunout ruku do otvoru', vysledek(1, 'Máš ji! Skleněná, studená, tvoje. Důchodce vedle ti nabídl za ni tisícovku a svoji dceru.', { stesti: 12 }), vysledek(2, 'Kuličku chytil kluk se smetáčkem. Chodí sem denně a má jich tři vědra.', { stesti: 2 })),
      volba('Zeptat se, kolik je hodin', vysledek(1, 'Nikdo z přítomných to z orloje nepoznal. Ani hodinář.', { stesti: 7, inteligence: 1 })),
      volba('Jít radši na škopek', vysledek(1, 'Na Zelňáku ti někdo vysvětlil hantec. Rozuměl{|a} jsi slovu „škopek“ a stačilo to.', { stesti: 8, penize: -240 })),
    ],
  },
  {
    id: 'me-ostrava-ulice', obor: true, mesto: ['Ostrava'], min: 18, max: 60, title: 'Jedna ulice, šedesát hospod', text: 'Kolegové navrhli jedno pivo. V Ostravě to znamená jedno v každém podniku.',
    choices: [
      volba('Dojít až na konec', vysledek(2, 'Došel{|a} jsi. Kterým směrem, ví jen tramvaj číslo dvě.', { stesti: 12, zdravi: -5, penize: -1400, kamarad: 6 }), vysledek(1, 'U devátého podniku jste založili kapelu. U desátého se rozpadla.', { stesti: 11, zdravi: -4, penize: -1100 })),
      volba('Objednat si kofolu', vysledek(1, 'Hospoda ztichla. Pak někdo řekl „řidič“ a všechno bylo v pořádku.', { stesti: 5, zdravi: 1 })),
      volba('Domu, zitra rano je šichta', vysledek(1, 'Kratke zobaky maju svoje kouzlo. Šéf tě ráno pochválil, že stojíš.', { vykon: 6, zdravi: 2 })),
    ],
  },
  {
    id: 'me-prumysl-komin', obor: true, mesto: ['prumysl'], min: 12, max: 90, title: 'Odstřel komína', text: 'Starý komín půjde v poledne k zemi. Město si přineslo židličky, termosky a jeden dort.',
    choices: [
      volba('Přihlásit se na zmáčknutí tlačítka', vysledek(1, 'Zmáčkl{|a} jsi. Komín si to rozmyslel, chvíli stál a pak se důstojně uklonil.', { stesti: 14 }), vysledek(1, 'Nestalo se nic. Komín stojí dodnes a říká se mu po tobě.', { stesti: 8 })),
      volba('Vzít si na památku cihlu', vysledek(1, 'Cihla drží dveře od balkonu. Průmyslové dědictví, řekneš každému.', { stesti: 6 })),
      volba('Zapsat vzpomínky pamětníků', vysledek(1, 'Děda od vedle tam topil třicet let. Tvůj zápis má teď muzeum ve vitríně.', { inteligence: 5, stesti: 5 })),
    ],
  },
  {
    id: 'me-prumysl-gulas', obor: true, mesto: ['prumysl'], min: 16, max: 85, title: 'Mistrovství v guláši', text: 'Na fotbalovém hřišti stojí dvacet kotlů. Porota má lžíce a vážné tváře.',
    choices: [
      volba('Přidat tajnou přísadu', vysledek(2, 'Zlatá naběračka! Přísadou byla trpělivost. A kilo cibule navíc.', { stesti: 13, zdravi: -2 }), vysledek(1, 'Přísada byla skořice. Porota se rozešla beze slova.', { stesti: -4 })),
      volba('Obejít všechny kotle', vysledek(1, 'Dvacet misek. Domů tě vezli na kárce od piva.', { stesti: 10, zdravi: -5 })),
      volba('Uvařit vegetariánský', vysledek(1, 'Nejdřív smích, pak ticho, pak fronta. Hrnec byl první prázdný.', { stesti: 11, zdravi: 2, inteligence: 1 })),
    ],
  },
  {
    id: 'me-lazne-pohar', obor: true, mesto: ['lazne'], min: 8, max: 95, title: 'Třináctý pramen', text: 'Lázeňský host z daleka chce ochutnat ten nejléčivější pramen. V ruce drží porcelánový pohárek a stodolar.',
    choices: [
      volba('Nabídnout becherovku', vysledek(1, 'Prohlásil, že tak dobře mu nebylo třicet let. Koupil bednu a adoptoval by tě.', { penize: 2300, stesti: 9 })),
      volba('Ukázat mu skutečný pramen', vysledek(1, 'Napil se, zezelenal a poděkoval. Zdraví prý chutná takhle.', { stesti: 6, zdravi: 2 })),
      volba('Vyměnit pohárek za oplatku', vysledek(1, 'Čistý obchod. Oplatka byla ještě teplá a pohárek má ouško, kterým se pije.', { stesti: 7 })),
    ],
  },
  {
    id: 'me-vary-festival', obor: true, mesto: ['Karlovy Vary'], min: 16, max: 80, title: 'Červený koberec', text: 'Filmový festival. Ochranka si tě spletla s někým slavným a zvedla pásku.',
    choices: [
      volba('Projít a mávat', vysledek((g) => g.stats.vzhled + 20, 'Fotografové křičeli jméno, které není tvoje. Odpovídal{|a} jsi na něj i na recepci.', { stesti: 14, popularita: 5, vzhled: 2 }), vysledek(40, 'Uprostřed schodů se objevil ten opravdový. Byl to dlouhý pohled.', { stesti: 3 })),
      volba('Požádat o autogram všechny ostatní', vysledek(1, 'Sedmnáct podpisů. Jeden patří řidiči limuzíny a je nejhezčí.', { stesti: 9 })),
      volba('Spát ve frontě na lístky', vysledek(1, 'Nafukovačka, spacák a gruzínský film o koze. Plakal{|a} jsi. Koza taky.', { inteligence: 4, stesti: 7, zdravi: -1 })),
    ],
  },
  {
    id: 'me-plzen-pivo', obor: true, mesto: ['Plzeň'], min: 18, max: 95, title: 'Kontrola pěny', text: 'Výčepní zasedl ke zkoušce ostatních výčepních a potřebuje nezávislý jazyk. Prý jsi {známý|známá} tím, že chodíš kolem.',
    choices: [
      volba('Přijmout s vážností úřadu', vysledek(1, 'Devět vzorků, devět posudků. Poslední je psaný ve verších.', { stesti: 12, zdravi: -3, alkohol: 3 })),
      volba('Posuzovat jen pěnu', vysledek(1, 'Výška, hustota, pevnost mince. Máš razítko a knír z pěny.', { stesti: 10, inteligence: 1 })),
      volba('Přiznat, že máš radši víno', vysledek(1, 'Bylo ti odpuštěno. Ale ne hned a ne všemi.', { stesti: 3 })),
    ],
  },
  {
    id: 'me-znojmo-burcak', obor: true, mesto: ['Znojmo'], min: 18, max: 90, title: 'Vinobraní', text: 'Král Jan právě vjel do města na koni a burčák teče z každých vrat. Tváří se nevinně.',
    choices: [
      volba('Jedna sklenička nikomu neublížila', vysledek(1, 'Ta první ne. Průvod sis {prošel|prošla} v kostýmu, o kterém nevíš, odkud je.', { stesti: 13, zdravi: -4, alkohol: 4 })),
      volba('Pomoct u lisu', vysledek(1, 'Lisoval{|a} jsi nohama do večera. Fialové kotníky máš ještě na podzim.', { penize: 1800, stesti: 8, zdravi: 1 })),
      volba('Držet se okurek', vysledek(1, 'Znojemská okurka je taky z města. A ráno se ti hodila.', { stesti: 5, zdravi: 2 })),
    ],
  },
  {
    id: 'me-pohranici-trpaslik', obor: true, mesto: ['pohranici'], min: 15, max: 90, title: 'Trpaslík na vývoz', text: 'Stánkař u hranic hledá zástup na víkend. Zboží: tři sta sádrových trpaslíků a jeden plyšový pes životní velikosti.',
    choices: [
      volba('Vzít to', vysledek(2, 'Prodal{|a} jsi dvě stě dvanáct trpaslíků. Autobus z Bavorska odjel o tunu těžší.', { penize: 6400, stesti: 7 }), vysledek(1, 'Neprodal se ani jeden, ale pes odešel. Nikdo neví jak.', { penize: 600, stesti: 4 })),
      volba('Jeden koupit', vysledek(1, 'Trpaslík stojí na okně a hlídá. Pošťák ho zdraví.', { penize: -450, stesti: 7 })),
      volba('Zajet radši na levné prášky do pračky', vysledek(1, 'Zásoba na sedm let. Voníš jako německé ráno.', { penize: 1200, stesti: 3 })),
    ],
  },
  {
    id: 'me-vesnice-rozhlas', obor: true, mesto: ['vesnice'], min: 10, max: 95, title: 'Hlášení místního rozhlasu', text: 'Starostovi došel hlas a potřebuje někoho k mikrofonu. V plánu je prodej slepic a odečet vodoměrů.',
    choices: [
      volba('Přečíst to seriózně', vysledek(1, 'Slepice byly pryč do hodiny. Tvůj hlas prý uklidňuje dobytek.', { stesti: 7, podpora: 4 })),
      volba('Přidat písničku na přání', vysledek(1, 'Hrál{|a} jsi dechovku i metal. Kravám se líbil metal, dojily o litr víc.', { stesti: 12 })),
      volba('Omylem nechat zapnutý mikrofon', vysledek(1, 'Celá ves slyšela, co si myslíš o svíčkové od Vaňků. Vaňkovi to slyšeli dvakrát.', { stesti: -6, povestRodu: -4 })),
    ],
  },
  {
    id: 'me-vesnice-zabava', obor: true, mesto: ['vesnice'], min: 15, max: 75, title: 'Pouťová zábava', text: 'Kapela hraje od osmi, tombola má první cenu živé sele a hasiči hlídají pivo.',
    choices: [
      volba('Koupit pět lístků do tomboly', vysledek(1, 'Vyhrál{|a} jsi sele. Pojmenoval{|a} jsi ho a tím to celé začalo být složité.', { stesti: 12, penize: -100 }), vysledek(2, 'Vyhrál{|a} jsi ručník, naběračku a poukaz na štípání dříví.', { stesti: 6, penize: -100 })),
      volba('Tancovat na stole', vysledek(1, 'Stůl vydržel. Vesnice má na dva roky o čem mluvit.', { stesti: 11, zdravi: -1, povestRodu: -2 })),
      volba('Pomoct hasičům hlídat', vysledek(1, 'Uhlídáno bylo devět sudů. Od té doby máš vlastní přilbu.', { stesti: 8, kamarad: 6, kamaradNovy: true })),
    ],
  },
  {
    id: 'me-vesnice-snih', obor: true, mesto: ['vesnice'], min: 18, max: 90, title: 'Závěje po parapet', text: 'Pluh nepřijel, autobus nepřijede a obchod má chleba do oběda.',
    choices: [
      volba('Vyrazit na běžkách pro celou ulici', vysledek(1, 'Dvanáct chlebů na zádech a potlesk z oken. Vesnice nezapomíná.', { zdravi: 5, stesti: 9, povestRodu: 3 })),
      volba('Upéct vlastní', vysledek(1, 'Chleba měl kůrku jako přilba. Snědlo se všechno.', { stesti: 7, inteligence: 1 })),
      volba('Zůstat pod peřinou', vysledek(1, 'Tři dny ticha, knížka a kamna. Příští zimu si to objednáš zase.', { stesti: 10, vykon: -3 })),
    ],
  },
  {
    id: 'me-krajske-divadlo', obor: true, mesto: ['krajske'], min: 14, max: 90, title: 'Záskok v divadle', text: 'V krajském divadle onemocněl komorník. Má jednu větu a kostým přesně tvojí velikosti.',
    choices: [
      volba('Vzít roli', vysledek((g) => 30 + g.stats.inteligence / 2, '„Večeře je podávána.“ Řekl{|a} jsi to tak, že se kritik rozplakal.', { stesti: 13, popularita: 4 }), vysledek(35, '„Podávaná je večeře.“ Představení se protáhlo o deset minut smíchu.', { stesti: 8 })),
      volba('Dělat raději nápovědu', vysledek(1, 'Napovídal{|a} jsi tak nahlas, že ti tleskali taky.', { stesti: 7, inteligence: 2 })),
      volba('Zůstat v bufetu', vysledek(1, 'Přestávka trvala dvě chlebíčkové jednotky.', { stesti: 5, penize: -160 })),
    ],
  },
  {
    id: 'me-krajske-vykop', obor: true, mesto: ['krajske', 'velkomesto'], min: 18, max: 90, title: 'Rozkopaná ulice', text: 'Ulici před domem rozkopali potřetí za rok. Tentokrát hledají, co tam minule zapomněli.',
    choices: [
      volba('Donést dělníkům kávu', vysledek(1, 'Za kávu ti vyasfaltovali i dvorek. Nikdo se neptal, ani ty.', { stesti: 8, penize: -120, domStav: 4 })),
      volba('Zavést vlastní přechod z palet', vysledek(1, 'Přechod má pojmenování, zábradlí a hodnocení čtyři a půl hvězdy.', { stesti: 9, podpora: 5 })),
      volba('Napsat na magistrát', vysledek(1, 'Odpověď přišla za rok. Ulici zrovna kopali počtvrté.', { stesti: -3, inteligence: 1 })),
    ],
  },
  /* ---------- Bydlení ---------- */
  {
    id: 'by-vrtacka', obor: true, opakovat: 20, min: 20, max: 95, cond: (g) => !g.cizina && g.housing !== 'senior', title: 'Vrtačka v neděli v sedm', text: 'Soused nad tebou věší polici. Už třetí týden. Musí mít nejvíc polic v republice.',
    choices: [
      volba('Jít nahoru a pomoct mu', vysledek(1, 'Polička visela za deset minut. Ukázalo se, že celou dobu vrtal obráceně.', { stesti: 9 })),
      volba('Pustit dechovku na plný výkon', vysledek(1, 'Soused přestal vrtat a začal tancovat. Teď ti praská strop v rytmu polky.', { stesti: 6, domStav: -3 })),
      volba('Napsat na nástěnku', vysledek(1, 'Pod lístek připsalo sedm lidí „souhlasím“ a jeden „kdo prodá polici?“.', { stesti: 3 })),
    ],
  },
  {
    id: 'by-voda', obor: true, opakovat: 18, min: 20, max: 92, cond: (g) => g.nemovitosti.length > 0 && !g.cizina, title: 'Voda ve sklepě', text: 'Sklep má novou funkci. Plave v něm lyžařská bota a zavařené meruňky z roku 2003.',
    choices: [
      volba('Zavolat osvědčenou firmu', vysledek(1, 'Přijeli za hodinu, vyčerpali sklep i tebe. Meruňky přežily.', { penize: -24000, domStav: 5 })),
      volba('Kýbl a odhodlání', vysledek(1, 'Sto čtyřicet kýblů. Od té doby víš přesně, kde bydlí každý sval.', { zdravi: -3, domStav: -4, stesti: 2 })),
      volba('Pan Vopička má čerpadlo', vysledek(1, 'Čerpadlo fungovalo. Jen opačným směrem.', { domStav: -11, penize: -3000, stesti: 4 }), vysledek(2, 'Za litr slivovice bylo po vodě. Vopička nechal vzkaz: „Kdyby něco, nevolejte.“', { penize: -400, stesti: 7 })),
    ],
  },
  {
    id: 'by-krtek', obor: true, opakovat: 15, min: 22, max: 92, cond: maZahradu, title: 'Krtek', text: 'Trávník vypadá jako mapa Šumavy. Uprostřed nejvyšší hory se objevil čumák.',
    choices: [
      volba('Vyjednávat', vysledek(1, 'Dostal levou půlku zahrady. Dohodu dodržuje líp než soused.', { stesti: 9, zahrada: -4 })),
      volba('Vyhnat ho hudbou', vysledek(1, 'Přišli další tři. Líbila se jim.', { stesti: 5, zahrada: -10 })),
      volba('Udělat z krtin golfové hřiště', vysledek(1, 'Devět jamek, jeden domácí hráč. Sousedi stojí frontu.', { stesti: 12, zahrada: 3 })),
    ],
  },
  {
    id: 'by-slepice', obor: true, opakovat: 25, min: 24, max: 90, cond: maZahradu, title: 'Pět slepic a jeden názor', text: 'Na trhu nabízejí nosnice. Ta poslední se na tebe dívá, jako by si vybírala ona.',
    choices: [
      volba('Vzít všech pět', vysledek(1, 'Čtyři vajíčka denně. Ta pátá spí v kuchyni a nikdo se s ní nehádá.', { penize: -1500, stesti: 10, zahrada: 9, zdravi: 2 })),
      volba('Jen tu s názorem', vysledek(1, 'Jmenuje se Alena. Chodí s tebou pro noviny.', { penize: -300, stesti: 11, zahrada: 3 })),
      volba('Koupit radši vajíčka', vysledek(1, 'Rozumné. Trochu smutné, ale rozumné.', { penize: -60, inteligence: 1 })),
    ],
  },
  {
    id: 'by-hruska', obor: true, opakovat: 20, min: 25, max: 95, cond: maZahradu, title: 'Hruška přes plot', text: 'Větev visí k Vaňkovi. Hrušky padají jemu, listí taky, a přesto se tváří, že je to tvoje vina.',
    choices: [
      volba('Navrhnout společnou pálenku', vysledek(1, 'Čtyřicet litrů a jeden mír. Vaněk plot natřel i z tvé strany.', { stesti: 12, zahrada: 4, alkohol: 3 })),
      volba('Větev uříznout', vysledek(1, 'Spadla na jeho skleník. Aspoň tam už nic nevisí.', { penize: -9000, stesti: -5, zahrada: -5 })),
      volba('Označit každou hrušku jménem', vysledek(1, 'Vrátil jich třicet dvě. S jménem tvým, s kousnutím svým.', { stesti: 7 })),
    ],
  },
  {
    id: 'by-chalupa', obor: true, opakovat: 15, min: 22, max: 95, cond: (g) => !g.cizina && g.nemovitosti.some((n) => n.typ === 'chalupa'), title: 'První víkend sezony', text: 'Chalupa přežila zimu. Myši taky. Studna zamrzlá, kamna uražená a v troubě někdo bydlel.',
    choices: [
      volba('Vyhlásit brigádu pro celou rodinu', vysledek(1, 'Osm lidí, jedny hrábě. V neděli bylo hotovo a všichni měli puchýře i dobrou náladu.', { rodina: 6, stesti: 9, zdravi: 1, domStav: 6 })),
      volba('Zatopit a nic neřešit', vysledek(1, 'Buřt na klacku, deka a ticho. Myši přišly na návštěvu a chovaly se slušně.', { stesti: 12 })),
      volba('Najmout si místní', vysledek(1, 'Přišel pán s motorovou pilou a psem. Za dva dny bylo hotovo. Pila hlavně pila.', { penize: -8000, domStav: 14 })),
    ],
  },
  /* ---------- Stáří ---------- */
  {
    id: 'st-spolubydlici', obor: true, min: 70, max: 110, cond: vDomove, title: 'Spolubydlící', text: 'Na vedlejší posteli sedí člověk, který chrápe v dur a tvrdí, že jsi mu v roce 1974 {předběhl|předběhla} frontu na banány.',
    choices: [
      volba('Omluvit se', vysledek(1, 'Čekal na to půl století. Od té doby se dělíte o bonbony i o křížovku.', { stesti: 12, kamaradNovy: true })),
      volba('Tvrdit, že to byly mandarinky', vysledek(1, 'Spor trvá dodnes a oba kvůli němu ráno vstáváte.', { stesti: 10, inteligence: 2 })),
      volba('Pořídit si špunty do uší', vysledek(1, 'Ticho. Přeslechl{|a} jsi oběd, večeři a požární cvičení.', { stesti: 3, zdravi: -1 })),
    ],
  },
  {
    id: 'st-utek', obor: true, min: 70, max: 108, cond: vDomove, title: 'Útěk do cukrárny', text: 'Šest obyvatel domova má plán, jízdní řád a jednu berli navíc. Cíl: větrník.',
    choices: [
      volba('Vést výpravu', vysledek(2, 'Dva autobusy, čtyři větrníky, nula odhalení. Sestra ráno našla na límci šlehačku a mlčela.', { stesti: 17, zdravi: -1, penize: -420 }), vysledek(1, 'Autobus jel do Prahy. Větrník jste měli i tam a zpátky vás vezla policie s majákem.', { stesti: 18, penize: -900 })),
      volba('Krýt je na vrátnici', vysledek(1, 'Vrátnému jsi vyprávěl{|a} o vojně. Usnul u roku 1969.', { stesti: 11 })),
      volba('Objednat větrníky pro všechny', vysledek(1, 'Padesát větrníků. Bylo z toho nejtišší odpoledne v dějinách domova.', { penize: -2400, stesti: 13 })),
    ],
  },
  {
    id: 'st-laska', obor: true, min: 70, max: 108, cond: (g) => vDomove(g) && !getPartner(g), title: 'Tanec v jídelně', text: 'Ve čtvrtek hraje pan Láďa na klávesy. Někdo u okna si upravuje šálu a dívá se tvým směrem.',
    choices: [
      volba('Vyzvat k tanci', vysledek(1, 'Tango s chodítkem. Sál tleskal a příští čtvrtek máte rezervovaný stůl.', { stesti: 18, zdravi: 2 })),
      volba('Poslat po sestře kompot', vysledek(1, 'Vrátila se prázdná miska a lístek: „Příště švestkový.“', { stesti: 14 })),
      volba('Odejít na zprávy', vysledek(1, 'Zprávy byly o počasí. V tom taky pršelo.', { stesti: -4 })),
    ],
  },
  {
    id: 'st-rozcvicka', obor: true, min: 70, max: 110, cond: vDomove, title: 'Rozcvička v sedm', text: 'Nová instruktorka má píšťalku a energii. Chce, abyste se dotkli špiček. Vlastních.',
    choices: [
      volba('Dotknout se', vysledek((g) => g.stats.zdravi, 'Dotkl{|a} ses. Zpátky nahoru to trvalo do oběda, ale potlesk stál za to.', { zdravi: 5, stesti: 7 }), vysledek(40, 'Dotkl{|a} ses souseda. Bylo to nejblíž.', { stesti: 5 })),
      volba('Cvičit jen očima', vysledek(1, 'Instruktorka to uznala jako pokročilou techniku.', { stesti: 6 })),
      volba('Schovat píšťalku', vysledek(1, 'Celý domov vyspával týden. Máš u nich doživotní pudink.', { stesti: 12 })),
    ],
  },
  {
    id: 'st-vlak', min: 66, max: 95, title: 'Vlakem na kraj republiky', text: 'Se slevou jede vlak skoro zadarmo. Jízdní řád voní dobrodružstvím a termoska je plná.',
    choices: [
      volba('Nasednout do prvního, co přijede', vysledek(1, 'Dojel{|a} jsi do Jeseníku. Dal{|a} sis polévku a jel{|a} zpátky. Nejlepší výlet za deset let.', { stesti: 13, penize: -140 })),
      volba('Vyprávět celému kupé', vysledek(1, 'V Pardubicích plakali smíchy, v Olomouci už jen plakali. Dostal{|a} jsi tři telefonní čísla.', { stesti: 11, kamaradNovy: true, penize: -140 })),
      volba('Zkontrolovat průvodčímu lístek', vysledek(1, 'Měl prošlou průkazku. Smekl čepici a dovezl tě až do lokomotivy.', { stesti: 14, penize: -140 })),
    ],
  },
  {
    id: 'st-notar', obor: true, min: 62, max: 100, cond: (g) => !g.zavet && deti(g).filter((p) => p.alive).length >= 2, title: 'Komu ten příborník?', text: 'U nedělního oběda se děti jen tak mimochodem ptaly, komu jednou bude příborník. Třikrát.',
    choices: [
      volba('Sepsat závěť rovným dílem', vysledek(1, 'Notářka to napsala na dvě strany. Příborník se bude řezat podélně.', { zavetRovne: true, penize: -3000, rodina: 4, stesti: 4 })),
      volba('Nechat je v napětí', vysledek(1, 'Návštěvy se zdvojnásobily. Nosí i buchty.', { stesti: 10, zdravi: -1 })),
      volba('Příborník prodat', vysledek(1, 'Nedělní oběd byl kratší, zato upřímnější.', { penize: 7500, rodina: -5, stesti: 4 })),
    ],
  },
  {
    id: 'st-recept', min: 68, max: 100, title: 'Rodinný recept', text: 'Recept na svíčkovou existuje jen v tvojí hlavě. A hlava teď občas odchází do vedlejší místnosti a neví proč.',
    choices: [
      volba('Napsat ho konečně na papír', vysledek(1, '„Smetany tak akorát, citron podle nálady.“ Přesnější to nebude nikdy.', { stesti: 9, rodina: 5, povestRodu: 4 })),
      volba('Naučit rodinu vařit', vysledek(1, 'Vařilo se od šesti od rána. Omáčka se povedla až čtvrtá, vzpomínky hned první.', { stesti: 13, rodina: 8 })),
      volba('Vzít si tajemství s sebou', vysledek(1, 'Řekneš jim, že je v tom láska. Je v tom perník.', { stesti: 7 })),
    ],
  },
  /* ---------- Rod a rodinné jméno ---------- */
  {
    id: 'ro-erb', obor: true, min: 25, max: 90, cond: (g) => g.generace >= 2, title: 'Muž s rodokmenem', text: 'U dveří stojí pán s deskami. Tvrdí, že tvůj rod sahá až k rytíři Bořkovi Kulhavému. Za dvanáct tisíc to i dokáže.',
    choices: [
      volba('Zaplatit a zarámovat', vysledek(1, 'Erb má tři knedlíky na modrém poli. Visí v předsíni a návštěvy smekají.', { penize: -12000, povestRodu: 7, stesti: 8 })),
      volba('Zeptat se na zdroje', vysledek(1, 'Zdrojem byl jeho švagr. Odcházel rychle a desky tu nechal.', { inteligence: 4, stesti: 5 })),
      volba('Dopátrat se sám v matrikách', vysledek(1, 'Rytíř žádný, zato čtyři generace mlynářů a jedna vyhlášená podvodnice. Lepší než erb.', { inteligence: 5, stesti: 9, povestRodu: 3 })),
    ],
  },
  {
    id: 'ro-povest', obor: true, opakovat: 20, min: 22, max: 90, cond: (g) => g.rod.povest >= 58, title: 'Dobré jméno', text: 'V obchodě ti nabídli zboží na dluh. „Vaše rodina vždycky zaplatila,“ řekl pan prodavač a mávl rukou.',
    choices: [
      volba('Poděkovat a zaplatit hned', vysledek(1, 'Přesně tohle čekal. Přihodil rohlík a tvůj příběh dalším třem zákazníkům.', { povestRodu: 4, stesti: 7 })),
      volba('Půjčit si na jméno', vysledek(1, 'Peníze v ruce, jméno v sázce.', { penize: 40000, povestRodu: -9 })),
      volba('Věnovat něco obci', vysledek(1, 'Lavička má mosazný štítek s vaším příjmením. Holubi si zvykli.', { penize: -15000, povestRodu: 8, stesti: 9 })),
    ],
  },
  {
    id: 'ro-ostuda', obor: true, opakovat: 20, min: 16, max: 90, cond: (g) => g.rod.povest <= 34, title: 'To jsou oni', text: 'U pokladny si za tebou šeptají. „To jsou oni,“ zaslechneš. „Ti s tou kozou.“ Žádnou kozu nemáš.',
    choices: [
      volba('Otočit se a pozdravit', vysledek(1, 'Zčervenali a pustili tě dopředu. Za týden se šeptalo o někom jiném.', { povestRodu: 7, stesti: 5 })),
      volba('Koupit si kozu', vysledek(1, 'Když už, tak už. Koza má lepší pověst než vy.', { penize: -3500, stesti: 12, povestRodu: 3 })),
      volba('Vyprávět ještě horší historku', vysledek(1, 'Kozu nikdo neřeší. Teď se mluví o velbloudovi.', { stesti: 9, povestRodu: -5 })),
    ],
  },
  {
    id: 'ro-nastupce', obor: true, min: 45, max: 80, cond: (g) => Boolean(g.firma) && deti(g).some((p) => p.alive && p.age >= 18), title: 'Kdo to po tobě vezme?', text: 'Zaměstnanci si v kuchyňce vsázejí, kdo jednou převezme firmu. Vede kocour.',
    choices: [
      volba('Vzít potomky na den do provozu', vysledek(1, 'Jeden se spálil, druhý objednal tunu mouky a všichni se smáli. Něco z toho možná bude.', { rodina: 6, kvalita: 5, stesti: 8 })),
      volba('Najmout zkušeného ředitele', vysledek(1, 'Zavedl tabulky, porady a fíkus. Zisk roste, kuchyňka utichla.', { penize: -90000, kvalita: 14, povest: 6 })),
      volba('Vsadit si na kocoura', vysledek(1, 'Kocour vyhrál. Má vlastní vizitky.', { stesti: 11, povest: 4 })),
    ],
  },
  /* ---------- 0–2 roky ---------- */
  {
    id: 'prvni-slovo', min: 0, max: 2, title: 'První slovo',
    text: 'Celá rodina stojí nad postýlkou a telefony natáčejí. Cítíš, že přichází tvoje první slovo. Co to bude?',
    choices: [
      volba('„Máma“', vysledek(1, 'Tvoje první slovo bylo „máma“. {matka} se rozplakala štěstím, {otec} předstíral, že mu to nevadí.', { stesti: 4, matka: 10, otec: -2 })),
      volba('„Táta“', vysledek(1, 'Tvoje první slovo bylo „táta“. {otec} to ještě týden vyprávěl každému v práci.', { stesti: 4, otec: 10, matka: -2 })),
      volba('„Pivo“', vysledek(1, 'Tvoje první slovo bylo „pivo“. Děda prohlásil, že z tebe něco bude. Máma prohlásila, že děda nehlídá.', { stesti: 7, inteligence: 2, matka: -4 })),
      volba('Významně mlčet', vysledek(1, 'Mlčel{|a} jsi a jen {zvedl|zvedla} obočí. Rodina se shodla, že budeš {filozof|filozofka}.', { inteligence: 4 })),
    ],
  },
  {
    id: 'ockovani', min: 0, max: 2, title: 'Očkování u pediatra',
    text: 'Paní doktorka se usmívá, ale za zády něco schovává. Ty jehlu vidíš moc dobře.',
    choices: [
      volba('Řvát, až se třese čekárna', vysledek(1, 'Tvůj řev slyšeli i v lékárně přes ulici. Očkování ale proběhlo a imunita sílí.', { zdravi: 6, stesti: -3 })),
      volba('Statečně to vydržet', vysledek(1, 'Ani jsi {nemrkl|nemrkla}. {Dostal|Dostala} jsi obrázek s ježkem a obdiv sestřičky.', { zdravi: 6, stesti: 4 })),
      volba('Počůrat paní doktorku', vysledek(1, 'Zásah byl přesný. Paní doktorka je zvyklá, její nový svetr nebyl.', { zdravi: 5, stesti: 6, matka: -2 })),
    ],
  },
  {
    id: 'prvni-kroky', min: 1, max: 1, title: 'První kroky',
    text: 'Držíš se konferenčního stolku a před tebou je celý obývák. Tři metry volného koberce.',
    choices: [
      volba('Vyrazit za ovladačem od televize',
        vysledek(3, '{Došel|Došla} jsi až k ovladači a {přepnul|přepnula} tátovi hokej na vaření. Historický okamžik.', { stesti: 6, zdravi: 3, otec: 2 }),
        vysledek(1, 'Dva kroky a čelem do stolku. Boule jako švestka, ale aspoň víš, kde stolek stojí.', { zdravi: -4, stesti: -3 })),
      volba('Jít mámě do náruče', vysledek(1, 'Tři vratké kroky a pád rovnou do náruče. Video má 214 zhlédnutí, z toho 200 od babičky.', { stesti: 6, matka: 7 })),
      volba('Zůstat u lezení, je to spolehlivé', vysledek(1, 'Chůzi jsi {odložil|odložila}. Lezeš tak rychle, že tě pes sousedů bere jako konkurenci.', { zdravi: 4 })),
    ],
  },
  {
    id: 'nocnik', min: 1, max: 3, title: 'Operace nočník',
    text: 'Doprostřed pokoje někdo postavil zelený plastový nočník. Rodiče na tebe koukají plní naděje.',
    choices: [
      volba('Použít ho správně', vysledek(1, 'Povedlo se! Rodiče tleskali jako v Národním divadle.', { stesti: 5, inteligence: 3, matka: 4, otec: 4 })),
      volba('Nasadit si ho na hlavu', vysledek(3, 'Nočník ti slušel jako helma. Fotku vytáhnou na každé rodinné oslavě.', { stesti: 7 }),
        vysledek(1, 'Nočník se zasekl. Sundávali ho hasiči a jeden z nich si udělal fotku.', { stesti: -4, zdravi: -2 })),
      volba('Vykonat potřebu vedle', vysledek(1, 'Trefil{|a} jsi koberec. Těsně vedle se nepočítá.', { stesti: 3, matka: -5, otec: -3 })),
    ],
  },
  {
    id: 'dudlik', min: 1, max: 3, title: 'Konec dudlíku',
    text: 'Rodiče rozhodli, že na dudlík už jsi {velký|velká}. Prý ho odnese veverka.',
    choices: [
      volba('Dobrovolně ho odevzdat', vysledek(1, 'Položil{|a} jsi dudlík na parapet. Ráno tam místo něj ležel oříšek a plyšový krtek.', { stesti: 3, inteligence: 3, matka: 4 })),
      volba('Schovat si jeden pod matraci', vysledek(1, 'Tajný dudlík ti vydržel ještě čtyři měsíce. Základy konspirace máš v malíku.', { stesti: 6, inteligence: 2, vzhled: -2 })),
      volba('Vyhlásit hladovku', vysledek(1, 'Hladovka trvala do první piškoty. Důstojnost utrpěla.', { stesti: -4, zdravi: -2 })),
    ],
  },
  {
    id: 'babicka-vari', min: 1, max: 5, title: 'Babička hlídá',
    text: 'Rodiče nechali přesné instrukce: vařená mrkev, nic slazeného. Babička čeká, až se zavřou dveře, a vytáhne svíčkovou.',
    choices: [
      volba('Svíčková se šesti knedlíky', vysledek(3, 'Snědl{|a} jsi porci pro dospělého a {usnul|usnula} s brusinkou na čele. Nejlepší den dosavadního života.', { stesti: 9, zdravi: 2 }),
        vysledek(1, 'Bříško omáčku neudrželo. Babiččin gobelín bohužel taky ne.', { stesti: -2, zdravi: -4 })),
      volba('Vařená mrkev', vysledek(1, 'Mrkev jsi {dojedl|dojedla}. Babička tě od té doby podezřívá, že jsi {nemocný|nemocná}.', { zdravi: 6, stesti: -3 })),
      volba('Chtít rovnou bábovku', vysledek(1, '{Dostal|Dostala} jsi bábovku i kakao. Večer jsi {běhal|běhala} po stropě a rodiče nechápali proč.', { stesti: 8, zdravi: -3, matka: -2 })),
    ],
  },

  /* ---------- 3–5 let ---------- */
  {
    id: 'skolka', min: 3, max: 3, title: 'První den ve školce',
    text: 'Stojíš v šatně školky, na skříňce máš značku s hříbkem a máma má podezřele lesklé oči.',
    choices: [
      volba('Zamávat a jít si hrát', vysledek(1, 'Zamával{|a} jsi a {běžel|běžela} ke stavebnici. Plakala nakonec jen máma.', { stesti: 6, inteligence: 2, kamaradNovy: true })),
      volba('Držet se jí za nohu', vysledek(1, 'Odlepovaly tě dvě učitelky. Do oběda bylo po slzách, zachránila to rýžová kaše.', { stesti: -4, matka: 6 })),
      volba('Zkusit utéct plotem', vysledek(2, 'Doběhl{|a} jsi až k pískovišti sousední školky. Tam mají lepší klouzačku.', { stesti: 5, zdravi: 3, matka: -3 }),
        vysledek(1, 'Zasekl{|a} ses hlavou mezi tyčkami. Paní ředitelka použila máslo.', { stesti: -5, zdravi: -3, vzhled: -1 })),
    ],
  },
  {
    id: 'spani-ve-skolce', min: 3, max: 5, title: 'Povinné spinkání',
    text: 'Je půl jedné, žaluzie jsou zatažené a učitelka hlásí, že všechny děti spí. Ty ani náhodou.',
    choices: [
      volba('Poctivě usnout', vysledek(1, 'Usnul{|a} jsi a {vyspal|vyspala} ses do růžova. V dospělosti za tohle dáš cokoliv.', { zdravi: 5, vzhled: 2 })),
      volba('Vyprávět strašidelnou historku', vysledek(1, 'Historka o paní kuchařce bez zubů měla úspěch. Tři děti pak odmítly oběd.', { stesti: 7, inteligence: 3 })),
      volba('Zorganizovat polštářovou bitvu', vysledek(1, 'Peří létalo až na chodbu. Trest: celé odpoledne na židličce. Stálo to za to.', { stesti: 8, zdravi: -1, matka: -3 })),
    ],
  },
  {
    id: 'mikulas', min: 3, max: 7, title: 'Mikuláš, anděl a čert',
    text: 'Pátého prosince někdo zabuší na dveře. Čert chrastí řetězem a má v pytli podezřele hodně místa.',
    choices: [
      volba('Zarecitovat básničku', vysledek(1, 'Odříkal{|a} jsi „Paci, paci, pacičky“ i s gesty. V punčoše byly mandarinky a čokoláda.', { stesti: 6, inteligence: 3 })),
      volba('Schovat se za gauč', vysledek(1, 'Čert tě našel podle třesoucího se gauče. Slíbil{|a} jsi, že budeš jíst zeleninu.', { stesti: -5, zdravi: 2 })),
      volba('Zatahat čerta za ocas', vysledek(2, 'Ocas ti zůstal v ruce a čert zaklel hlasem strejdy Milana.', { stesti: 8, inteligence: 4 }),
        vysledek(1, '{Dostal|Dostala} jsi pytel brambor a uhlí. Aspoň bylo na polévku.', { stesti: -4 })),
    ],
  },
  {
    id: 'sourozenec', min: 2, max: 8, title: 'Mámě roste bříško',
    text: 'Rodiče si tě posadili na gauč a oznámili, že budete čtyři. Prý se máš těšit.',
    cond: (g) => !g.people.some((p) => p.role === 'sibling') && g.people.some((p) => p.role === 'mother' && p.alive && p.age <= 44) && zijici(g, 'father').length > 0,
    choices: [
      volba('Těšit se', vysledek(1, 'Miminko je na světě. {Půjčil|Půjčila} jsi mu plyšového medvěda a pak ho {chtěl|chtěla} zpátky.', { stesti: 5, matka: 6, otec: 4, sourozenecNovy: 75 })),
      volba('Navrhnout, ať pořídí radši psa', vysledek(1, 'Návrh neprošel. Doma máte miminko, které štěká jen obrazně.', { stesti: -2, inteligence: 2, sourozenecNovy: 50 })),
      volba('Žárlit a stávkovat', vysledek(1, 'Zkusil{|a} jsi miminko vrátit do porodnice i s účtenkou. Nevzali ho.', { stesti: -7, matka: -5, sourozenecNovy: 30 })),
    ],
  },
  {
    id: 'vecernicek', min: 3, max: 6, title: 'Ještě jeden díl',
    text: 'Večerníček skončil a kluk v papírové čepici se uklonil. Ty bys ale {chtěl|chtěla} ještě jeden díl.',
    choices: [
      volba('Jít hezky spát', vysledek(1, '{Šel|Šla} jsi spát bez reptání. Rodiče chvíli kontrolovali, jestli nemáš horečku.', { zdravi: 4, matka: 4, otec: 4 })),
      volba('Vyjednávat jako právník', vysledek((g) => g.stats.inteligence, 'Vyjednal{|a} jsi dva díly a jablko. Táta neví, jak se to stalo.', { stesti: 7, inteligence: 4 }),
        vysledek(50, 'Argument „protože chci“ u soudu rodičů neobstál.', { stesti: -3, inteligence: 1 })),
      volba('Vztekat se na koberci', vysledek(1, 'Koberec jsi {vyžehlil|vyžehlila} vlastním tělem. Televize zůstala vypnutá celý týden.', { stesti: -5, otec: -4, matka: -4 })),
    ],
  },
  {
    id: 'kapr', min: 4, max: 11, title: 'Kapr ve vaně',
    text: 'Dva dny před Štědrým dnem plave ve vaně kapr. Pojmenoval{|a} jsi ho Karel a táta už brousí nůž.',
    choices: [
      volba('Tajně ho pustit do řeky', vysledek(3, 'Odnesli jste ho s kyblíkem k řece. Na Štědrý den byly rybí prsty a Karel je volný.', { stesti: 9, otec: -4, matka: 2 }),
        vysledek(1, 'Kapr ti cestou vyskočil z kyblíku na tramvajové koleje. Tramvaj počkala, Karel doplaval domů.', { stesti: 6, zdravi: -2 })),
      volba('Smířit se s tradicí', vysledek(1, 'Karla jste snědli s bramborovým salátem. Šupinu máš v peněžence pro štěstí.', { stesti: -2, zdravi: 3, penize: 100, otec: 4 })),
      volba('Vyhlásit, že jsi {vegetarián|vegetariánka}', vysledek(1, 'Vegetariánství vydrželo do řízku na Boží hod. Karel mezitím žije u babičky v sudu.', { stesti: 4, zdravi: 2, otec: -2 })),
    ],
  },
  {
    id: 'rybnik', min: 5, max: 10, title: 'Koupání v rybníku',
    text: 'Je třicet stupňů, rybník má barvu hráškové polévky a starší kluci skáčou z mola.',
    choices: [
      volba('Skočit šipku z mola', vysledek(2, 'Šipka vyšla dokonale. Celá pláž zatleskala, i pán s langošem.', { stesti: 9, zdravi: 2 }),
        vysledek(1, 'Rybník byl mělčí, než vypadal. Měl{|a} jsi bouli a bahno i v uších.', { zdravi: -10, stesti: -4 })),
      volba('Plavat s rukávky u břehu', vysledek(1, 'Čvachtal{|a} ses celé odpoledne a {naučil|naučila} ses pár temp.', { zdravi: 6, stesti: 4 })),
      volba('Zůstat u stánku s langošem', vysledek(1, 'Langoš s česnekem a sýrem. Mastné ruce až po lokty, ale stálo to za to.', { stesti: 6, zdravi: -2, penize: -80 })),
    ],
  },
  {
    id: 'darky-ve-skrini', min: 5, max: 9, title: 'Podezřelá skříň',
    text: 'Hledáš ve skříni rodičů čepici a najdeš krabice zabalené ve vánočním papíru. Je čtrnáctého prosince. Ježíšek je letos nějak napřed.',
    choices: [
      volba('Dělat, že nic nevidíš', vysledek(1, 'Tajemství jsi {udržel|udržela}. Na Štědrý den jsi {zahrál|zahrála} překvapení na Českého lva.', { stesti: 3, inteligence: 4, matka: 3 })),
      volba('Opatrně jeden rozbalit', vysledek(2, 'Lepicí páska šla zpátky dokonale. Celých deset dní ses {těšil|těšila} na stavebnici.', { stesti: 7, inteligence: 2 }),
        vysledek(1, 'Papír se roztrhl a v krabici byly ponožky. Dvojité zklamání.', { stesti: -5, matka: -3 })),
      volba('Konfrontovat rodiče', vysledek(1, 'Táta začal vysvětlovat logistiku Ježíškových skladů. Byl{|a} jsi {přesvědčen|přesvědčena} asi napůl.', { inteligence: 5, stesti: -3, otec: 2 })),
    ],
  },
  {
    id: 'pes-z-utulku', min: 5, max: 12, title: 'Pohled z útulku',
    text: 'Na výletě jste se zastavili u útulku. Za mříží sedí strakatý pes s jedním uchem nahoru a kouká jen na tebe.',
    choices: [
      volba('Uprosit rodiče', vysledek((g) => (rodic(g, 'mother') + rodic(g, 'father')) / 2, 'Pes jede domů! Jmenuje se Řízek a spí ti v posteli.', { stesti: 14, zdravi: 4, flag: 'pes' }),
        vysledek(35, 'Rodiče řekli ne, prý na to nemáte byt. Celou cestu zpátky jsi {mlčel|mlčela}.', { stesti: -8, otec: -4, matka: -4 })),
      volba('Věnovat útulku kapesné', vysledek(1, 'Koupil{|a} jsi pytel granulí. Paní z útulku tě pohladila po vlasech, pes po ruce.', { stesti: 6, penize: -200 })),
      volba('Chtít radši křečka', vysledek(1, 'Křeček Bohouš má kolečko a životní cíle nejasné. Vydržel rok a půl.', { stesti: 6, penize: -150 })),
    ],
  },
  {
    id: 'pes-utekl', obor: true, min: 6, max: 18, title: 'Řízek je pryč',
    text: 'Vrátka zůstala otevřená a po psovi zbyla jen obojková známka. Venku se stmívá.',
    cond: (g) => g.flags.includes('pes'),
    choices: [
      volba('Hledat ho celou noc', vysledek(3, '{Našel|Našla} jsi ho ve tři ráno za řeznictvím. Pochopitelně.', { stesti: 9, zdravi: -3, otec: 3 }),
        vysledek(1, 'Přišel sám ráno, zatímco ty jsi {ležel|ležela} s rýmou. Tvářil se uraženě.', { stesti: 4, zdravi: -6 })),
      volba('Vylepit plakáty po okolí', vysledek(1, 'Za dva dny volala paní z vedlejší ulice. Řízek u ní dostával šunku od kosti a domů se mu moc nechtělo.', { stesti: 6, inteligence: 3, penize: -60 })),
      volba('Napsat do skupiny na Facebooku', vysledek(1, 'Přišlo 140 komentářů, z toho 90 hádka o vodítkách. Pes se vrátil během komentáře číslo 23.', { stesti: 5, inteligence: 1 })),
    ],
  },

  /* ---------- 6–11 let ---------- */
  {
    id: 'zub', min: 6, max: 8, title: 'Kýve se ti zub',
    text: 'Přední zub visí na posledním vlásku. Táta navrhuje nit a kliku od dveří.',
    choices: [
      volba('Nit a klika', vysledek(3, 'Prásk! Zub letěl přes celou předsíň. Pod polštářem ráno ležela stovka.', { stesti: 5, penize: 100, otec: 4 }),
        vysledek(1, 'Dveře se zavřely, nit praskla a zub zůstal. Klika upadla.', { stesti: -2, otec: 2 })),
      volba('Zakousnout se do jablka', vysledek(1, 'Zub zůstal v jablku. Naštěstí sis toho {všiml|všimla} včas.', { zdravi: 3, penize: 100 })),
      volba('Nechat ho vypadnout samotný', vysledek(1, 'Vypadl během čtení ve škole. Třída jásala, učitelka méně.', { stesti: 4, vzhled: -1 })),
    ],
  },
  {
    id: 'krouzek', min: 6, max: 10, title: 'Vyber si kroužek',
    text: 'Máma přinesla letáky z domu dětí a mládeže. Jeden kroužek ti rodiče zaplatí, tak vybírej s rozmyslem.',
    choices: [
      volba('Fotbal', vysledek(1, 'Trenér tě postavil do obrany. Kopačky smrdí, ale ty jsi v sedmém nebi.', { zdravi: 9, stesti: 5, flag: 'fotbal', kamaradNovy: true })),
      volba('Housle', vysledek(1, 'První půlrok zněl jako kočka ve dveřích. Pak přišla první opravdová melodie a sousedé zrušili petici.', { inteligence: 8, stesti: 1, flag: 'housle' })),
      volba('Šachy', vysledek(1, 'Na prvním turnaji jsi {porazil|porazila} pána s plnovousem. Chvíli s tebou nemluvil.', { inteligence: 9, stesti: 3, flag: 'sachy' })),
      volba('Skaut', vysledek(1, 'Umíš rozdělat oheň jednou sirkou a uvázat dračí smyčku. Tkaničky pořád ne.', { zdravi: 5, inteligence: 4, stesti: 5, flag: 'skaut', kamaradNovy: true })),
    ],
  },
  {
    id: 'jidelna', min: 6, max: 14, title: 'Koprovka ve školní jídelně',
    text: 'Paní kuchařka ti nandala koprovou omáčku s vejcem a třemi knedlíky. Od okénka hlídá, kdo co vrací.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Sníst všechno', vysledek(1, 'Dojedl{|a} jsi do posledního knedlíku. Paní kuchařka ti od té doby nandává víc.', { zdravi: 5, stesti: -2 })),
      volba('Vyměnit za kamarádův kompot', vysledek(1, 'Obchod století: dvě vejce za meruňkový kompot.', { stesti: 5, inteligence: 3, kamarad: 4 })),
      volba('Schovat knedlík do kapsy', vysledek(2, 'Knedlík našla máma při praní. Byl tvrdší než pračka.', { stesti: 3, matka: -4 }),
        vysledek(1, 'Knedlíkem jste na dvoře hráli fotbal. Vydržel oba poločasy.', { stesti: 7, zdravi: 2 })),
    ],
  },
  {
    id: 'poznamka', min: 7, max: 13, title: 'Poznámka v žákovské',
    text: '„Vaše dítě při hudební výchově bučí.“ Poznámka je červená, podtržená a chce podpis rodičů.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Přiznat se doma', vysledek(1, 'Rodiče ocenili upřímnost. Táta se u bučení musel jít zasmát na chodbu.', { stesti: 2, matka: 4, otec: 5 })),
      volba('Podpis zfalšovat', vysledek((g) => g.stats.inteligence, 'Podpis byl k nerozeznání. Umělecká kariéra se nabízí.', { stesti: 5, inteligence: 2 }),
        vysledek(50, 'Napsal{|a} jsi „Maminka“. Učitelce to stačilo k telefonátu domů.', { stesti: -7, matka: -8, otec: -6, prospech: -3 })),
      volba('Žákovskou „ztratit“', vysledek(1, 'Žákovská skončila v kanále. Nová stála stovku a poznámka se do ní přepsala.', { stesti: -3, penize: -100, prospech: -2 })),
    ],
  },
  {
    id: 'sikana', min: 7, max: 13, title: 'Chtějí tvoji svačinu',
    text: 'U šaten na tebe čekají dva starší žáci. Jejich vůdce natahuje ruku pro tvůj rohlík se salámem.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Říct to třídní učitelce', vysledek(4, 'Učitelka zasáhla a dvojice omluvně zametala dvůr. Dobré rozhodnutí.', { stesti: 6, inteligence: 3 }),
        vysledek(1, 'Učitelka mávla rukou. Doma jsi to {řekl|řekla} mámě a ta rukou nemávla. Ředitel si to bude pamatovat.', { stesti: 4, matka: 7 })),
      volba('Bránit se', vysledek((g) => g.stats.zdravi, 'Ustál{|a} jsi to a rohlík zůstal tvůj. Příště si vybrali jinou chodbu.', { stesti: 7, zdravi: -4 }),
        vysledek(70, 'Domů jsi {přišel|přišla} s monoklem a bez rohlíku.', { zdravi: -10, stesti: -7, vzhled: -3 })),
      volba('Dát jim svačinu', vysledek(1, 'Odešli s rohlíkem. Druhý den přišli zase.', { stesti: -9, zdravi: -2 })),
      volba('Nabídnout sardinkovou pomazánku', vysledek(1, 'Stačilo otevřít krabičku. Od té doby se ti vyhýbají obloukem, bohužel nejen oni.', { stesti: 6, inteligence: 4 })),
    ],
  },
  {
    id: 'karticky', min: 7, max: 12, title: 'Kšeft s kartičkami',
    text: 'Spolužák ti za tvoji vzácnou hokejovou kartičku nabízí deset obyčejných. Tvrdí, že je to výhodné.',
    choices: [
      volba('Vyměnit', vysledek(1, 'Máš deset kartiček třetího brankáře Litvínova. Výhodné to bylo, pro něj.', { stesti: -4, inteligence: 3 })),
      volba('Nechat si ji', vysledek(1, 'Kartičku máš v albu na čestném místě. Její cena roste, aspoň v tvých očích.', { stesti: 5 })),
      volba('Prodat ji v bazaru', vysledek(3, 'Sběratel ti dal 600 Kč a potřásl rukou jako {obchodníkovi|obchodnici}.', { penize: 600, inteligence: 3, stesti: 3 }),
        vysledek(1, 'V bazaru zjistili, že je to padělek z pouti. Dali ti lízátko.', { stesti: -4 })),
    ],
  },
  {
    id: 'pomlazka-kluk', min: 5, max: 12, title: 'Velikonoční pondělí',
    text: 'Je sedm ráno, v ruce máš čerstvě upletenou pomlázku a před sebou celou ulici.',
    cond: (g) => g.gender === 'm',
    choices: [
      volba('Obejít všechny domy', vysledek(1, 'Vykoledoval jsi 34 vajíček, zajíce bez uší a 300 Kč. Týden jste jedli vaječnou pomazánku.', { stesti: 8, penize: 300, zdravi: -2 })),
      volba('Zajít jen k babičce', vysledek(1, 'Babička dostala jeden symbolický šleh a ty beránka i dvoustovku.', { stesti: 5, penize: 200 })),
      volba('Zůstat v posteli', vysledek(1, 'Sousedky byly zklamané asi pět minut. Ty ses vyspal.', { zdravi: 4, stesti: 1 })),
    ],
  },
  {
    id: 'pomlazka-holka', min: 5, max: 12, title: 'Velikonoční pondělí',
    text: 'Je sedm ráno a u dveří už zvoní první koledníci s pomlázkami. Vajíčka jsi malovala do noci.',
    cond: (g) => g.gender === 'f',
    choices: [
      volba('Připravit kbelík studené vody', vysledek(1, 'Zásah z balkonu byl dokonalý. Koledníci šli příště radši k sousedům.', { stesti: 9, zdravi: 1 })),
      volba('Rozdat malovaná vajíčka', vysledek(1, 'Tvoje vajíčka s voskovým vzorem obdivovala celá ulice. Děda ti dal dvoustovku.', { stesti: 5, inteligence: 2, penize: 200 })),
      volba('Vyrazit koledovat taky', vysledek(1, 'Vzala sis pomlázku a šla. Vykoledovala jsi 350 Kč a respekt půlky vesnice.', { stesti: 8, penize: 350, zdravi: 2 })),
    ],
  },
  {
    id: 'skola-v-prirode', min: 8, max: 11, title: 'Škola v přírodě',
    text: 'Týden v Jeseníkách, osm dětí na pokoji. Poslední večer někdo navrhne noční výpravu do kuchyně.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Vést výpravu', vysledek(2, 'Ukořistili jste celý plech buchet. Stala se z tebe legenda ročníku.', { stesti: 10, kamaradNovy: true, kamarad: 6 }),
        vysledek(1, 'V kuchyni seděla zástupkyně ředitele a jedla buchty taky. Obě strany mlčí.', { stesti: 7, inteligence: 2 })),
      volba('Hlídat na chodbě', vysledek(1, 'Zakašlal{|a} jsi přesně včas. Dvě buchty jako podíl.', { stesti: 6, inteligence: 2 })),
      volba('Spát', vysledek(1, 'Ráno jsi {byl|byla} {jediný|jediná}, kdo na túře stačil učitelce.', { zdravi: 6, prospech: 3 })),
      volba('Nahlásit to učitelce', vysledek(1, 'Učitelka tě pochválila. Zbytek pokoje ti nasypal piliny do spacáku.', { stesti: -8, prospech: 6, kamarad: -10 })),
    ],
  },
  {
    id: 'tresne', min: 7, max: 13, title: 'Sousedovy třešně',
    text: 'Pan Vopička má nejlepší třešně v okolí a nejhorší náladu. Právě odjel na nákup.',
    choices: [
      volba('Vylézt na strom', vysledek(2, 'Snědl{|a} jsi kilo třešní i s peckami. Nikdo nic neviděl, jen kos.', { stesti: 8, zdravi: -1 }),
        vysledek(1, 'Větev praskla. Ruka taky. Na sádru se ti podepsala celá třída.', { zdravi: -12, stesti: -3, kamarad: 3 })),
      volba('Počkat a slušně poprosit', vysledek(1, 'Pan Vopička se zarazil, usmál a dal ti plný kýbl. Prý se ho nikdo nikdy nezeptal.', { stesti: 7, inteligence: 3, zdravi: 2 })),
      volba('Nabídnout pomoc se sklizní', vysledek(1, 'Celé odpoledne na žebříku a k tomu 250 Kč. Třešně už nemůžeš ani vidět.', { penize: 250, zdravi: 3, stesti: 2 })),
    ],
  },
  {
    id: 'houby', min: 6, max: 15, title: 'Na houbách s dědou',
    text: 'Pět ráno, mlha a děda šeptá, i když v lese nikdo není. Pod smrkem stojí krásná houba, jen má trochu divný klobouk.',
    choices: [
      volba('Vzít ji do košíku', vysledek(3, 'Hřib jako z atlasu! Děda ho vyfotil s krabičkou sirek na měřítko.', { stesti: 7, inteligence: 2 }),
        vysledek(1, 'Byl to hořčák. Smaženici jste vyhodili a večeřeli chleba s máslem.', { stesti: -4, zdravi: -3 })),
      volba('Zeptat se dědy', vysledek(1, 'Děda vyprávěl o houbách tři hodiny. Teď poznáš i takové, které nepozná mykolog.', { inteligence: 7, stesti: 2 })),
      volba('Nakopnout ji', vysledek(1, 'Děda se odmlčel. Byl to největší hřib sezony.', { stesti: -5, zdravi: 1 })),
    ],
  },
  {
    id: 'kolo', min: 7, max: 13, title: 'Z kopce bez brzd',
    text: 'Kamarádi stojí nahoře na nejprudším kopci {vmeste}. Kdo sjede první, má na týden kapitánskou pásku.',
    choices: [
      volba('Jet naplno', vysledek((g) => g.stats.zdravi, 'Vítr ve vlasech, mouchy v zubech, páska na ruce. Vyhrál{|a} jsi!', { stesti: 10, zdravi: 2 }),
        vysledek(45, 'Zatáčku vyhrála kopřiva. Domů jsi kolo {nesl|nesla}, protože jet už nešlo.', { zdravi: -11, stesti: -4, vzhled: -2 })),
      volba('Nejdřív si nasadit helmu', vysledek(1, 'Dojel{|a} jsi jako třetí, ale se všemi zuby. První dva takové štěstí neměli.', { stesti: 4, zdravi: 4, inteligence: 3 })),
      volba('Vymluvit se na píchlou duši', vysledek(1, 'Výmluva prošla. Duši jsi pro jistotu {vypustil|vypustila} doopravdy.', { stesti: -2, inteligence: 2 })),
    ],
  },
  {
    id: 'penezenka', min: 9, max: 17, title: 'Nalezená peněženka',
    text: 'Na zastávce leží peněženka. Uvnitř je 3 400 Kč, občanka a fotka jezevčíka.',
    choices: [
      volba('Vrátit majiteli', vysledek(3, 'Starší pán měl slzy v očích. {Dostal|Dostala} jsi pětistovku a historku o jezevčíkovi.', { stesti: 9, penize: 500 }),
        vysledek(1, 'Majitelka peněženku vytrhla, přepočítala a zabouchla. Svědomí ale máš čisté.', { stesti: 2 })),
      volba('Odevzdat na policii', vysledek(1, 'Sepsání protokolu trvalo dvě hodiny. Policista tě pochválil a dal ti reflexní pásek.', { stesti: 4, inteligence: 2 })),
      volba('Nechat si peníze', vysledek(2, 'Peníze jsi {utratil|utratila} za týden. Jezevčík z fotky se ti vrací ve snech.', { penize: 3400, stesti: -5 }),
        vysledek(1, 'Zastávka měla kameru. Peníze jsi {vrátil|vrátila} a doma to bylo hodně dlouhé odpoledne.', { stesti: -10, otec: -12, matka: -12 })),
    ],
  },
  {
    id: 'hadka-rodicu', min: 8, max: 15, title: 'Hádka za zdí', cond: (g) => zijici(g, 'mother').length > 0 && zijici(g, 'father').length > 0,
    text: 'Z kuchyně se ozývají zvýšené hlasy. {matka} a {otec} se hádají, tentokrát kvůli dovolené v Chorvatsku a řízkům na cestu.',
    choices: [
      volba('Jít je usmířit', vysledek(2, 'Navrhl{|a} jsi řízky i restauraci. Rodiče se zasmáli a objali tě.', { stesti: 6, inteligence: 3, matka: 6, otec: 6 }),
        vysledek(1, 'Poslali tě zpátky do pokoje, ale za chvíli už byl klid.', { stesti: -1, matka: 2, otec: 2 })),
      volba('Postavit se za mámu', vysledek(1, 'Máma tě pohladila. Táta šel uraženě umýt auto, i když pršelo.', { matka: 8, otec: -8 })),
      volba('Postavit se za tátu', vysledek(1, 'Táta na tebe spiklenecky mrkl. Máma nechala nádobí na vás dvou.', { otec: 8, matka: -8 })),
      volba('Nasadit sluchátka', vysledek(1, 'Přečkal{|a} jsi to s hudbou nahlas. Do Chorvatska jste nakonec jeli i s řízky.', { stesti: -3 })),
    ],
  },
  {
    id: 'tabor', min: 8, max: 15, title: 'Letní tábor',
    text: 'Tři týdny ve stanech s podsadou, ešus, celotáborovka a noční hlídka. Dnes v noci hlídáš ty a v křoví něco praská.',
    choices: [
      volba('Jít to prozkoumat', vysledek(2, 'Byl to ježek. Pojmenovali jste ho Náčelník a stal se maskotem oddílu.', { stesti: 9, kamaradNovy: true }),
        vysledek(1, 'Byl to vedoucí v prostěradle. Lekl se tvého křiku víc než ty jeho.', { stesti: 7, inteligence: 1 })),
      volba('Vzbudit celý tábor', vysledek(1, 'Nastoupilo 60 lidí v pyžamu. Kvůli ježkovi. Máš přezdívku Siréna.', { stesti: -4, zdravi: 1 })),
      volba('Zalézt do spacáku', vysledek(1, 'Ráno chyběla táborová vlajka a s ní i tvoje čest. Tři dny škrábeš brambory.', { stesti: -5, zdravi: 2 })),
    ],
  },
  {
    id: 'mobil', min: 9, max: 13, title: 'Všichni už mobil mají',
    text: 'Tvrdíš rodičům, že jsi poslední ve třídě bez pořádného telefonu. Statistika je trochu přikrášlená.',
    choices: [
      volba('Připravit prezentaci s grafy', vysledek((g) => g.stats.inteligence + 20, 'Patnáct snímků a závěrečná řeč. Rodiče kapitulovali u koláčového grafu.', { stesti: 10, inteligence: 4, otec: 3 }),
        vysledek(40, 'Rodiče našli v grafu chybu. Mobil až za jedničku z matiky.', { stesti: -3, inteligence: 3 })),
      volba('Našetřit si na něj', vysledek(1, 'Bazarový telefon s prasklým rohem. Ale je tvůj a {vydělal|vydělala} sis na něj.', { stesti: 7, penize: -1200, inteligence: 2, otec: 5, matka: 5 })),
      volba('Vydírat pláčem', vysledek(1, 'Dostal{|a} jsi tátův starý tlačítkový. Baterie vydrží týden, ostuda věčně.', { stesti: -4, otec: -3, matka: -3 })),
    ],
  },

  /* ---------- 11–15 let ---------- */
  {
    id: 'olympiada', min: 11, max: 14, title: 'Matematická olympiáda',
    text: 'Učitelka tě přihlásila do okresního kola. V aule je ticho, zadání má tři strany a vedle tebe někdo počítá na prstech u nohou.',
    cond: (g) => g.school.stage === 'zs' && g.stats.inteligence >= 40,
    choices: [
      volba('Počítat do poslední minuty', vysledek((g) => g.stats.inteligence, 'Druhé místo v okrese! Diplom, poukázka na 500 Kč a fotka na nástěnce.', { inteligence: 7, stesti: 7, prospech: 9, penize: 500 }),
        vysledek(60, 'Vyšlo ti, že vlak dorazil dřív, než vyjel. Ale zkušenost se počítá.', { inteligence: 4, stesti: -2, prospech: 3 })),
      volba('Nenápadně opisovat', vysledek(1, 'Opsal{|a} jsi to i se jménem souseda. Komise ocenila aspoň pečlivost.', { stesti: -7, prospech: -8 })),
      volba('Odevzdat prázdný papír a jít na zmrzlinu', vysledek(1, 'Pistáciová s kopečkem svobody. Učitelka je zklamaná.', { stesti: 6, prospech: -4, penize: -40 })),
    ],
  },
  {
    id: 'lyzak', min: 12, max: 14, title: 'Lyžák',
    text: 'Krkonoše, vlek na kotvu a instruktor, který tvrdí, že černá sjezdovka je „v pohodě“.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Sjet černou', vysledek((g) => g.stats.zdravi, 'Sjel{|a} jsi to! Technika pochybná, sebevědomí olympijské.', { stesti: 10, zdravi: 4 }),
        vysledek(45, 'Dolů jsi {dorazil|dorazila} na saních horské služby. Kotník v ortéze, pohled hrdiny.', { zdravi: -13, stesti: -3 })),
      volba('Zůstat na modré', vysledek(1, 'Celý týden pohodové obloučky a čaj z termosky.', { stesti: 5, zdravi: 6 })),
      volba('Simulovat nemoc a hrát karty', vysledek(1, 'Obehrál{|a} jsi v prší celý pokoj o sušenky i drobné.', { stesti: 7, penize: 180, zdravi: -2 })),
    ],
  },
  {
    id: 'akne', min: 12, max: 16, title: 'Vulkán na nose',
    text: 'Ráno před focením třídy ti na nose vyrostl pupínek velikosti Milešovky.',
    choices: [
      volba('Vymáčknout ho', vysledek(1, 'Teď je tam pupínek i jizva. Na fotce stojíš v zadní řadě za Tondou.', { vzhled: -6, stesti: -4 })),
      volba('Zajít ke kožní', vysledek(1, 'Mastička zabrala do dvou týdnů. Fotka už je bohužel navěky.', { vzhled: 6, zdravi: 2, penize: -250 })),
      volba('Babiččin heřmánkový obklad', vysledek(2, 'Heřmánek pomohl a voníš jako čajovna.', { vzhled: 3, stesti: 2 }),
        vysledek(1, 'Zjistil{|a} jsi, že máš na heřmánek alergii. Nos tě předbíhá do zatáček.', { vzhled: -5, zdravi: -4 })),
      volba('Nést ho hrdě', vysledek(1, 'Pojmenoval{|a} jsi ho a {udělal|udělala} z toho vtip dřív než ostatní. Obdivovali tě za to.', { stesti: 6, vzhled: -1, kamarad: 3 })),
    ],
  },
  {
    id: 'prvni-laska', min: 12, max: 15, title: 'První láska',
    text: 'Tvoje tajná láska z vedlejší třídy se na tebe usmála u automatu na bagety. Zapomněl{|a} jsi, jak se dýchá.',
    choices: [
      volba('Napsat vyznání na papírek', vysledek((g) => g.stats.vzhled + 15, 'Odpověď zněla: „Zaškrtni ANO.“ Týden jste se drželi za ruce a skoro nemluvili.', { stesti: 13 }),
        vysledek(45, 'Papírek přečetl nahlas dějepisář. I s pravopisnými chybami.', { stesti: -11, inteligence: 2 })),
      volba('Pozvat na zmrzlinu', vysledek((g) => g.stats.stesti + 10, 'Dvě hodiny povídání a jedna roztátá jahodová. Tohle si budeš pamatovat.', { stesti: 11, penize: -90 }),
        vysledek(40, '„Já mám radši kebab.“ Rande nebylo, ale teď jste kamarádi.', { stesti: -3, kamaradNovy: true })),
      volba('Obdivovat zpovzdálí', vysledek(1, 'Napsal{|a} jsi čtrnáct básní. Tři se dokonce rýmují.', { stesti: -2, inteligence: 5 })),
    ],
  },
  {
    id: 'cigareta', obor: true, min: 12, max: 16, title: 'Za tělocvičnou',
    text: 'Partička za tělocvičnou ti podává cigaretu. „Dej si, nebo máš strach?“',
    choices: [
      volba('Odmítnout', vysledek(3, 'Pokrčil{|a} jsi rameny a {odešel|odešla}. Dva z nich ti po letech řeknou, že měli udělat totéž.', { zdravi: 3, stesti: 2, inteligence: 2 }),
        vysledek(1, 'Chvíli se smáli, pak začali kašlat. Ty ne.', { zdravi: 3, stesti: 4 })),
      volba('Zkusit to', vysledek(2, 'Zezelenal{|a} jsi a {pozvracel|pozvracela} si boty. Jednou a dost.', { zdravi: -5, stesti: -6 }),
        vysledek(1, 'Zakašlal{|a} ses, ale {vrátil|vrátila} ses i další den. Tohle bude drahý zvyk.', { zdravi: -9, stesti: 2, penize: -300, vzhled: -2, flag: 'koureni' })),
      volba('Přednést statistiku o plicích', vysledek(1, 'Partička se rozešla nudou. Mise splněna.', { inteligence: 4, stesti: 1 })),
    ],
  },
  {
    id: 'revizor', min: 12, max: 18, title: '„Dobrý den, kontrola jízdenek“',
    text: 'Jedeš načerno jen jednu zastávku. Pán v bundě vedle tebe právě vytáhl odznak.',
    choices: [
      volba('Zaplatit pokutu', vysledek(1, 'Pokuta 800 Kč na místě. Nejdražší zastávka tvého života.', { penize: -800, stesti: -5 })),
      volba('Vyběhnout z dveří', vysledek((g) => g.stats.zdravi, 'Dveře se zavřely těsně za tebou. Revizor zamával, ty taky.', { stesti: 7, zdravi: 1 }),
        vysledek(55, 'Zasekla se ti taška. Pokuta 1 000 Kč a potlesk důchodců.', { penize: -1000, stesti: -9 })),
      volba('Tvrdit, že jsi z Finska', vysledek(1, 'Revizor plynně odpověděl finsky. Taková je tvoje smůla. Pokuta 800 Kč.', { penize: -800, stesti: 3, inteligence: 2 })),
    ],
  },
  {
    id: 'influencer', min: 12, max: 17, title: 'Virální video',
    text: 'Natočil{|a} jsi video, jak tvoje babička hodnotí energetické nápoje. Za noc má sto tisíc zhlédnutí.',
    choices: [
      volba('Natočit další díl', vysledek(2, 'Babička je hvězda. Firma poslala 2 500 Kč a paletu limonád.', { penize: 2500, stesti: 9, prospech: -4 }),
        vysledek(1, 'Druhý díl nikoho nezajímal. Babička chce honorář.', { stesti: -4, penize: -200 })),
      volba('Číst komentáře do rána', vysledek(1, 'Polovina tě miluje, druhá polovina radí, ať jdeš pracovat. Spal{|a} jsi dvě hodiny.', { stesti: -7, zdravi: -4 })),
      volba('Video smazat', vysledek(1, 'Klid je zpátky. Babička ti to neodpustila, už měla připravený kostým.', { stesti: 1, inteligence: 3 })),
    ],
  },
  {
    id: 'priprava-prijimacky', min: 14, max: 14, title: 'Přijímačky se blíží',
    text: 'Do přijímacích zkoušek zbývají tři měsíce. Na stole leží testy, na mobilu nový seriál.',
    cond: (g) => g.school.stage === 'zs',
    choices: [
      volba('Počítat testy každý den', vysledek(1, 'Úlohy o bazénech už řešíš i ve spánku. Připravenost vysoká, nálada slabší.', { prospech: 15, inteligence: 5, stesti: -6 })),
      volba('Zaplatit si doučování', vysledek(1, 'Student matfyzu ti vysvětlil zlomky na pizze. Konečně to dává smysl.', { prospech: 12, inteligence: 4, penize: -900 })),
      volba('Dokoukat seriál', vysledek(1, 'Seriál měl osm řad. Testy zůstaly nedotčené, konec byl navíc slabý.', { stesti: 7, prospech: -8 })),
    ],
  },
  {
    id: 'pisemka', min: 13, max: 18, title: 'Tahák v rukávu',
    text: 'Písemka z chemie. V rukávu máš tahák, který jsi {psal|psala} tak dlouho, že bys ho skoro {uměl|uměla} zpaměti.',
    cond: (g) => g.school.stage !== 'zadna',
    choices: [
      volba('Vytáhnout ho', vysledek(3, 'Prošlo to. Dvojka a tep 160.', { prospech: 7, stesti: 3 }),
        vysledek(2, 'Tahák ti vypadl profesorce pod nohy. Pochválila písmo a napsala pětku.', { prospech: -11, stesti: -8 })),
      volba('Spolehnout se na hlavu', vysledek((g) => g.stats.inteligence, 'Psaním taháku ses to {naučil|naučila}. Jednička bez podvodu!', { prospech: 9, inteligence: 5, stesti: 6 }),
        vysledek(50, 'Hlava nabídla jen vzorec vody. Trojka mínus.', { prospech: -2, inteligence: 2 })),
      volba('Předstírat krvácení z nosu', vysledek(1, 'Fix byl moc růžový. Školní sestra se smála ještě v pátek.', { stesti: 2, prospech: -5 })),
    ],
  },

  /* ---------- 15–18 let ---------- */
  {
    id: 'obcanka', min: 15, max: 16, title: 'Fotka na občanku',
    text: 'Stojíš na úřadě u přepážky číslo 7. Úřednice říká: „Neusmívat, koukat sem,“ a už mačká spoušť.',
    choices: [
      volba('Poslechnout', vysledek(1, 'Na fotce vypadáš jako {hledaný recidivista|hledaná recidivistka}. Jako všichni.', { stesti: 1 })),
      volba('Usmát se na poslední chvíli', vysledek(1, 'Systém fotku třikrát odmítl. Počtvrté už úsměv zmizel sám.', { stesti: -2, inteligence: 1 })),
      volba('Přijít až od kadeřníka', vysledek(1, 'Nejlepší občanka v okrese. Ukazuješ ji i lidem, kteří nechtějí.', { vzhled: 5, stesti: 5, penize: -450 })),
    ],
  },
  {
    id: 'tanecni', min: 15, max: 17, title: 'Taneční',
    text: 'Kulturní dům, bílé rukavičky a mistr, který počítá valčík mikrofonem z roku 1985. Zahajuje se dámská volenka.',
    choices: [
      volba('Tančit naplno', vysledek((g) => g.stats.zdravi, 'Na prodloužené jste vyhráli soutěž ve waltzu a láhev dětského šampaňského.', { stesti: 9, zdravi: 5, vzhled: 4, flag: 'tanecni' }),
        vysledek(40, 'Pošlapal{|a} jsi sedm párů bot, ale nikdo se nesmál víc než ty.', { stesti: 5, zdravi: 3, flag: 'tanecni' })),
      volba('Stát u chlebíčků', vysledek(1, 'Osm chlebíčků a zevrubná znalost bufetu.', { stesti: 3, zdravi: -2 })),
      volba('Utéct o přestávce do cukrárny', vysledek(1, 'Půlka tanečních seděla v cukrárně. Včetně mistra.', { stesti: 7, penize: -120, kamaradNovy: true })),
    ],
  },
  {
    id: 'brigada', min: 15, max: 18, title: 'První brigáda',
    text: 'Prázdniny začínají a tvoje peněženka zeje prázdnotou. V místních novinách jsou tři inzeráty.',
    choices: [
      volba('Sběr jahod', vysledek(1, 'Měsíc v předklonu a 9 000 Kč. Jahody si do smrti nedáš.', { penize: 9000, zdravi: 3, stesti: -3, flag: 'brigada' })),
      volba('Popcorn v kině', vysledek(1, '7 500 Kč, filmy zdarma a vlasy, které voní máslem do Vánoc.', { penize: 7500, stesti: 5, flag: 'brigada' })),
      volba('Noční směny ve skladu', vysledek(3, '14 000 Kč a kruhy pod očima. Balíky vidíš i se zavřenýma očima.', { penize: 14000, zdravi: -6, stesti: -4, flag: 'brigada' }),
        vysledek(1, 'Agentura zkrachovala a výplatu poslala jen za půlku směn. Poučení za 7 000 Kč.', { penize: 7000, zdravi: -5, stesti: -8, inteligence: 5, flag: 'brigada' })),
      volba('Celé léto prospat', vysledek(1, 'Vyspal{|a} ses za celý školní rok. Konto spí taky.', { zdravi: 5, stesti: 4 })),
    ],
  },
  {
    id: 'domaci-party', min: 15, max: 17, title: 'Rodiče jsou na chalupě',
    text: 'Byt je do neděle prázdný. Kamarádi už ve skupině řeší, kdo přinese reproduktor.',
    choices: [
      volba('Pozvat „jen pár lidí“', vysledek(2, 'Přišlo čtyřicet lidí. V neděli jsi {drhl|drhla} koberec, ale mluví se o tom dodnes.', { stesti: 11, zdravi: -4, penize: -700, kamarad: 6 }),
        vysledek(2, 'Rodiče se vrátili v sobotu večer. Uprostřed konga.', { stesti: -6, otec: -12, matka: -12, penize: -700 })),
      volba('Deskovky a pizza', vysledek(1, 'Šest lidí, tři pizzy a hádka o pravidla Osadníků do čtyř do rána.', { stesti: 8, penize: -500, kamarad: 6 })),
      volba('Užít si prázdný byt', vysledek(1, 'Ticho, vana a celá televize pro tebe. Rodiče našli byt uklizený a byli podezřívaví.', { stesti: 5, matka: 5, otec: 5 })),
    ],
  },
  {
    id: 'kapela', min: 15, max: 18, title: 'Garážová kapela',
    text: 'Spolužáci zakládají kapelu. Mají jméno (Mokrej Asfalt), logo a termín na sousedské slavnosti. Chybí jen umět hrát.',
    choices: [
      volba('Vzít si mikrofon', vysledek(2, 'Zpíval{|a} jsi falešně, ale s citem. Dav (31 lidí) chtěl přídavek.', { stesti: 11, vzhled: 3, flag: 'kapela', kamarad: 5 }),
        vysledek(1, 'Vypnuli vám proud. Pořadatel tvrdil, že náhodou.', { stesti: -3, flag: 'kapela' })),
      volba('Bubny', vysledek(1, 'Sousedé vám začali nosit letáky na pronájem skladu. Rytmus ale držíš.', { stesti: 8, zdravi: 3, matka: -4, flag: 'kapela' })),
      volba('Dělat manažera', vysledek(1, 'Domluvil{|a} jsi honorář: 1 500 Kč a guláš. Kapela tě uctívá.', { penize: 1500, inteligence: 4, stesti: 5 })),
      volba('Odmítnout', vysledek(1, 'Kapela se po dvou zkouškách rozpadla kvůli písmu na plakátu.', { stesti: 1, prospech: 3 })),
    ],
  },
  {
    id: 'investice', min: 14, max: 18, title: 'Zaručená investice',
    text: '„Ahoj, chceš pasivní příjem?“ píše ti neznámý člověk s fotkou u cizího sportovního auta.',
    cond: (g) => g.money >= 1000,
    choices: [
      volba('Poslat tisícovku', vysledek(9, 'Profil zmizel i s tisícovkou. Pasivní byl nakonec jen ten příjem.', { penize: -1000, stesti: -7, inteligence: 5 }),
        vysledek(1, 'Zázrakem ti přišlo zpátky 2 500 Kč. Hned sis je {vybral|vybrala} a už nikdy neodpověděl{|a}.', { penize: 1500, stesti: 8 })),
      volba('Zablokovat a nahlásit', vysledek(1, 'Klik a klid. Kéž by to takhle uměl i děda.', { inteligence: 4, stesti: 2 })),
      volba('Půl hodiny si z něj střílet', vysledek(1, 'Přesvědčil{|a} jsi ho, že jsi vdova po majiteli rybníka. Zablokoval on tebe.', { stesti: 7, inteligence: 2 })),
    ],
  },
  {
    id: 'festival', min: 16, max: 18, title: 'Festival a bahno',
    text: 'První festival bez rodičů. Prší třetí den, stan plave a hlavní kapela začíná za hodinu.',
    choices: [
      volba('Skočit do bahna pod pódium', vysledek(2, 'Hlas ti odešel, bota taky. Nejlepší noc roku.', { stesti: 13, zdravi: -4, penize: -1500 }),
        vysledek(1, 'Zápal plic není suvenýr, který sis chtěl{|a} přivézt.', { stesti: 3, zdravi: -13, penize: -1500 })),
      volba('Zachraňovat stan', vysledek(1, 'Stan jsi {zachránil|zachránila} i se třemi cizími spacáky. Vděční majitelé tě pozvali na guláš.', { stesti: 6, kamaradNovy: true, penize: -1200 })),
      volba('Jet prvním vlakem domů', vysledek(1, 'Suché ponožky a mámin čaj. Koncert jsi {viděl|viděla} v mobilu.', { stesti: 1, zdravi: 3, matka: 4, penize: -1000 })),
    ],
  },
  {
    id: 'tetovani', min: 16, max: 18, title: 'Kerka od kamarádova bratrance',
    text: 'Bratranec tvého kamaráda si koupil tetovací strojek na internetu a hledá první dobrovolníky. Prý za polovic.',
    choices: [
      volba('Jít do toho', vysledek(1, 'Měl to být vlk. Vypadá to jako bramborák s ušima.', { vzhled: -6, stesti: -4, penize: -800, matka: -7, flag: 'tetovani' })),
      volba('Počkat do osmnácti na profíka', vysledek(1, 'Šetříš si na pořádné studio. Trpělivost se tu vyplatí víc než kde jinde.', { inteligence: 5, stesti: 2 })),
      volba('Přemluvit na to kamaráda', vysledek(1, 'Bramborák má kamarád. Kamarádství utrpělo, tvoje kůže ne.', { stesti: 5, kamarad: -9 })),
    ],
  },
  {
    id: 'osmnactiny', obor: true, min: 18, max: 18, title: 'Osmnáctiny',
    text: 'Je to tady: osmnáct. Rodina i kamarádi čekají, jak to oslavíš.',
    choices: [
      volba('Velká oslava v hospodě', vysledek(1, 'Kulečník, dort ve tvaru půllitru a dojemný projev táty. Účet byl taky dojemný.', { stesti: 12, penize: -2500, kamarad: 6, otec: 4, zdravi: -3 })),
      volba('Rodinný oběd', vysledek(1, 'Řízek, bramborový salát a obálka od babičky. „Kup si něco pořádného na sebe.“', { stesti: 6, penize: 5000, matka: 7, otec: 7 })),
      volba('Výlet na Sněžku na východ slunce', vysledek(1, 'Nahoře foukalo tak, že ti uletěla čepice. Ale to slunce stálo za to.', { stesti: 9, zdravi: 6, penize: -400 })),
    ],
  },
  {
    id: 'ridicak', obor: true, min: 18, max: 18, title: 'Závěrečná jízda',
    text: 'Komisař si sedl dozadu, instruktor si tiše nadechl a před vámi je kruhový objezd s tramvají.',
    choices: [
      volba('Jet klidně a podle předpisů', vysledek(4, '{Prošel|Prošla} jsi! Řidičák je v kapse a máma chce hned odvézt na nákup.', { stesti: 11, inteligence: 2, flag: 'ridicak' }),
        vysledek(1, 'Zhaslo ti to na kolejích. Příští termín za měsíc a 700 Kč.', { stesti: -7, penize: -700 })),
      volba('Ukázat, co v tobě je', vysledek(1, 'Komisař vystoupil dřív, než auto zastavilo. Zkouška nedopadla.', { stesti: -6, penize: -700 })),
      volba('Rozpovídat komisaře o rybaření', vysledek(2, 'O zkoušce skoro nepadlo slovo. {Dostal|Dostala} jsi řidičák i tip na revír.', { stesti: 10, flag: 'ridicak' }),
        vysledek(1, 'U sumce jsi {přehlédl|přehlédla} stopku. Škoda, historka byla dobrá.', { stesti: -5, penize: -700 })),
    ],
  },
  {
    id: 'prvni-volby', obor: true, min: 18, max: 18, title: 'První volby',
    text: 'Obálka s lístky dorazila do schránky. Volební místnost je ve tvojí bývalé třídě.',
    choices: [
      volba('Prostudovat programy a jít', vysledek(1, 'Tři večery čtení a jeden lístek v urně. Komise ti zatleskala k prvnímu hlasu.', { inteligence: 6, stesti: 4, flag: 'volby' })),
      volba('Vybrat podle fotky', vysledek(1, 'Zvolil{|a} jsi nejsympatičtější knír. Demokracie to ustojí.', { stesti: 4, flag: 'volby' })),
      volba('Nejít a pak si čtyři roky stěžovat', vysledek(1, 'Přidal{|a} ses k prastaré národní tradici.', { stesti: 2, inteligence: -2 })),
    ],
  },

  /* ---------- Dospělost: studium ---------- */
  {
    id: 'kolejni-party', min: 18, max: 28, title: 'Vrátný klepe',
    text: 'Je půl třetí ráno, na pokoji pro dva je vás devatenáct a někdo právě smaží řízky. Ozve se zaklepání vrátného.',
    cond: (g) => g.school.stage === 'vs',
    choices: [
      volba('Nabídnout mu řízek', vysledek(3, 'Vrátný snědl dva a zůstal do čtyř. Zítra prý přinese okurky.', { stesti: 10, kamaradNovy: true }),
        vysledek(1, 'Vrátný je vegetarián. Pokuta 1 500 Kč a výchovný proslov.', { stesti: -4, penize: -1500 })),
      volba('Zhasnout a dělat mrtvé', vysledek(1, 'Devatenáct lidí mlčelo. Řízky ale prskaly dál.', { stesti: 5, penize: -800 })),
      volba('Jít se učit do prádelny', vysledek(1, 'Mezi pračkami jsi {pochopil|pochopila} celý druhý semestr. Rytmus ždímání pomáhá.', { prospech: 9, inteligence: 2, stesti: -2 })),
    ],
  },
  {
    id: 'erasmus', min: 19, max: 28, title: 'Semestr na Erasmu',
    text: 'Vybrali tě na výměnný pobyt. Volná jsou poslední tři místa a formulář se zavírá za hodinu.',
    cond: (g) => g.school.stage === 'vs',
    choices: [
      volba('Portugalsko', vysledek(1, 'Půl roku slunce, moře a předmět „Dějiny korku“. Vrátil{|a} ses {opálený|opálená} a bez kreditů.', { stesti: 14, vzhled: 4, prospech: -7, penize: -12000 })),
      volba('Finsko', vysledek(1, 'Tma, sauna a nejlepší knihovna, jakou jsi kdy {viděl|viděla}. Naučil{|a} ses mlčet ve třech jazycích.', { inteligence: 7, prospech: 9, zdravi: 3, penize: -14000 })),
      volba('Zůstat doma', vysledek(1, 'Fotky ostatních sis {prohlížel|prohlížela} nad menzovním rizotem.', { stesti: -5, prospech: 4 })),
    ],
  },
  {
    id: 'diplomka', min: 20, max: 30, title: 'Disk to vzdal',
    text: 'Dva týdny před odevzdáním práce počítač cvakl, pípl a ztichl. Poslední záloha je z loňského léta.',
    cond: (g) => g.school.stage === 'vs',
    choices: [
      volba('Zaplatit záchranu dat', vysledek(4, 'Firma zachránila práci i složku s memy. Obojí mělo svou cenu.', { penize: -9000, prospech: 5, stesti: 3 }),
        vysledek(1, 'Zachránili jen memy.', { penize: -9000, prospech: -9, stesti: -8 })),
      volba('Napsat to znovu za čtrnáct dní', vysledek(1, 'Na kávě a vzteku jsi {napsal|napsala} osmdesát stran. Vedoucí tvrdí, že je to lepší než předtím.', { zdravi: -8, prospech: 9, inteligence: 4 })),
      volba('Nechat to napsat umělou inteligenci', vysledek(1, 'Prošlo to až k posudku. Oponent se zajímal, proč v závěru stojí „Rád ti pomohu s dalším dotazem“.', { prospech: -20, stesti: -9 })),
    ],
  },

  /* ---------- Dospělost: práce ---------- */
  {
    id: 'sef-si-bere-zasluhy', min: 19, max: 63, title: 'Cizí peří',
    text: 'Na poradě šéf představuje tvůj nápad. Jako svůj. Dokonce i s tvým překlepem na třetím snímku.',
    cond: pracuje,
    choices: [
      volba('Ozvat se přímo na poradě', vysledek((g) => g.stats.inteligence, 'S úsměvem jsi {doplnil|doplnila} tři detaily, které šéf neznal. Všichni pochopili, čí to je.', { vykon: 12, stesti: 8 }),
        vysledek(50, 'Šéf zrudl. Místo projektu teď spravuješ objednávky toaletního papíru.', { vykon: -14, stesti: -7 })),
      volba('Promluvit si s ním mezi čtyřma očima', vysledek(1, 'Šéf se omluvil a příště tě jmenoval i s celým týmem. Dokonce správně.', { vykon: 7, stesti: 4 })),
      volba('Spolknout to', vysledek(1, 'Mlčel{|a} jsi. Žaludek ne.', { stesti: -8, zdravi: -3, vykon: 2 })),
    ],
  },
  {
    id: 'firemni-vecirek', min: 19, max: 64, opakovat: 11, title: 'Vánoční večírek',
    text: 'Firemní večírek, bramborový salát v kelímku a karaoke. Ředitelka právě hledá někoho do duetu.',
    cond: pracuje,
    choices: [
      volba('Vzít si mikrofon', vysledek(2, 'Vaše „Holky z naší školky“ zvedly ze židlí i právní oddělení.', { stesti: 11, vykon: 8 }),
        vysledek(1, 'Refrén jsi {zazpíval|zazpívala} o oktávu výš a o sloku dřív. Video koluje na všech pobočkách.', { stesti: -5, vykon: -3 })),
      volba('Probrat práci u chlebíčků', vysledek(1, 'Domluvil{|a} jsi u chlebíčků víc než za celý rok na poradách.', { vykon: 9, stesti: 1 })),
      volba('Odejít anglicky v osm', vysledek(1, 'V půl deváté už jsi {ležel|ležela} doma pod dekou. Nejlepší večírek v životě.', { stesti: 5, zdravi: 2 })),
    ],
  },
  {
    id: 'teambuilding', min: 20, max: 62, title: 'Teambuilding v lese',
    text: 'Lektor Radim vám zavázal oči a chce, abyste padali kolegům do náruče. Za tebou stojí Zdeněk z účtárny s kobližkou.',
    cond: pracuje,
    choices: [
      volba('Důvěřivě spadnout', vysledek(2, 'Zdeněk tě chytil. Kobližku obětoval. Máš v práci přítele na život a na smrt.', { stesti: 7, vykon: 5 }),
        vysledek(1, 'Zdeněk zachránil kobližku.', { zdravi: -8, stesti: -4 })),
      volba('Vést výpravu na lanech', vysledek((g) => g.stats.zdravi, 'Provedl{|a} jsi tým přes rokli. Ředitel poznamenal cosi o vůdčím typu.', { vykon: 11, zdravi: 3, stesti: 4 }),
        vysledek(45, 'Viselo se ti dobře. Hasiči byli vstřícní.', { zdravi: -6, vykon: -2, stesti: -3 })),
      volba('Mít náhle důležitý hovor', vysledek(1, 'Tři hodiny jsi {telefonoval|telefonovala} s předpovědí počasí.', { stesti: 4, vykon: -4 })),
    ],
  },
  {
    id: 'nabidka-konkurence', min: 24, max: 58, opakovat: 14, title: 'Volá konkurence',
    text: 'Neznámé číslo, sametový hlas: „Sledujeme vaši práci. Co kdybychom si zašli na kávu a promluvili si o vašem platu?“',
    cond: pracuje,
    choices: [
      volba('Použít nabídku k vyjednávání', vysledek((g) => g.job.vykon + 15, 'Šéf nabídku dorovnal, i když u toho skřípal zuby.', { plat: 18, stesti: 8 }),
        vysledek(45, '„Tak tam běžte,“ řekl šéf. {Nešel|Nešla} jsi. Trapné ticho trvá.', { stesti: -7, vykon: -12 })),
      volba('Odmítnout z loajality', vysledek(1, '{Dostal|Dostala} jsi hrnek s logem firmy. Loajalita má své ucho.', { vykon: 9, stesti: 1 })),
      volba('Jít jen na tu kávu', vysledek(1, 'Káva byla výborná a víš, kolik jsi na trhu {hodný|hodná}.', { stesti: 5, inteligence: 2 })),
    ],
  },
  {
    id: 'propousteni', min: 27, max: 61, opakovat: 18, title: 'Restrukturalizace',
    text: 'V kalendáři se objevila schůzka „Optimalizace“. Personalistka přinesla papírové kapesníky.',
    cond: pracuje,
    choices: [
      volba('Obhájit svoji pozici čísly', vysledek((g) => g.job.vykon * 1.6, 'Čísla mluvila za tebe. Zůstáváš a kapesníky si vzal vedoucí.', { vykon: 8, stesti: 4 }),
        vysledek(35, 'Čísla mluvila proti tobě. Odcházíš se třemi platy a kaktusem.', { vyhazov: 3, stesti: -14 })),
      volba('Dobrovolně odejít s odstupným', vysledek(1, 'Pět platů odstupného a volná pondělí. Teď jen najít, co dál.', { vyhazov: 5, stesti: 2 })),
      volba('Vzít práci i za kolegu', vysledek(1, 'Děláš za dva a plat máš o něco vyšší. Zdaleka ne za dva.', { plat: 7, vykon: 9, zdravi: -7, stesti: -8 })),
    ],
  },
  {
    id: 'home-office', min: 22, max: 60, title: 'Kamera byla zapnutá',
    text: 'Pracuješ z domova v košili a trenýrkách. Právě sis {stoupl|stoupla} pro kafe. Kamera běží a na hovoru je čtyřicet lidí.',
    cond: pracuje,
    choices: [
      volba('Důstojně se uklonit', vysledek(1, 'Potlesk ve čtyřiceti okénkách. Trenýrky s houbičkami jsou nová firemní legenda.', { stesti: 8, vykon: 3 })),
      volba('Předstírat zamrzlý obraz', vysledek(1, 'Stál{|a} jsi bez hnutí dvě minuty. Prozradila tě kočka v pozadí.', { stesti: 2, zdravi: 1 })),
      volba('Vytrhnout router ze zdi', vysledek(1, 'Spojení i omítka jsou pryč. Oprava 2 500 Kč.', { penize: -2500, stesti: -5, vykon: -3 })),
    ],
  },
  {
    id: 'faktura', min: 23, max: 62, title: 'Podivná faktura',
    text: 'V papírech jsi {našel|našla} fakturu za „konzultace“ na 380 000 Kč. Firma sídlí v garáži švagra tvého šéfa.',
    cond: pracuje,
    choices: [
      volba('Nahlásit to vedení', vysledek(3, 'Audit potvrdil podvod. Šéf skončil a ty máš odměnu i klidné spaní.', { penize: 40000, vykon: 14, stesti: 6 }),
        vysledek(1, 'Vedení o tom vědělo. Od té doby sedíš u okna do světlíku.', { vykon: -16, stesti: -9 })),
      volba('Mlčet', vysledek(1, 'Založil{|a} jsi ji do šanonu „Různé“. V noci na ten šanon myslíš.', { stesti: -7 })),
      volba('Říct si o podíl', vysledek(1, 'V obálce bylo 60 000 Kč. Za půl roku přišla kontrola a s ní i tvoje výpověď.', { penize: 60000, vyhazov: 0, stesti: -14 })),
    ],
  },
  {
    id: 'vyhoreni', min: 30, max: 58, title: 'Došly baterky',
    text: 'Zíráš na obrazovku a čtyřicet minut čteš stejný e-mail. V něm stojí: „Hezký den.“',
    cond: pracuje,
    choices: [
      volba('Vzít si měsíc neplaceného volna', vysledek(1, 'Měsíc bez pošty. Zjistil{|a} jsi, že ptáci zpívají i v úterý.', { stesti: 15, zdravi: 9, penize: -45000 })),
      volba('Zajít k psycholožce', vysledek(1, 'Naučil{|a} ses říkat „ne“. Šéf z toho nadšený není, ty ano.', { stesti: 11, zdravi: 5, inteligence: 2, penize: -14000 })),
      volba('Dát si čtvrté kafe', vysledek(1, 'Ruce se třesou, e-mail zůstal bez odpovědi.', { zdravi: -9, stesti: -9, vykon: -7 })),
    ],
  },
  {
    id: 'skoleni', min: 20, max: 56, opakovat: 15, title: 'Firemní školení',
    text: 'Firma ti zaplatí kurz. Na výběr jsou tři termíny a každý má jiný druh sušenek.',
    cond: pracuje,
    choices: [
      volba('Angličtina', vysledek(1, 'Umíš předpřítomný čas a už se ho nebojíš. Šéf tě posílá za zahraničními klienty.', { inteligence: 6, vykon: 7 })),
      volba('Měkké dovednosti', vysledek(1, 'Dva dny jste stavěli věž ze špaget. Spadla, ale s vzájemným respektem.', { stesti: 5, vykon: 3 })),
      volba('Bezpečnost práce', vysledek(1, 'Víš přesně, kde je hasicí přístroj. A taky, že je tři roky prošlý.', { zdravi: 3, inteligence: 2, vykon: 2 })),
    ],
  },
  {
    id: 'pred-duchodem', min: 60, max: 64, title: 'Mladý nástupce',
    text: '{Dostal|Dostala} jsi na zaučení čerstvého absolventa. Tyká ti, nosí kulicha uvnitř a všemu říká „projekt“.',
    cond: pracuje,
    choices: [
      volba('Předat mu všechno, co umíš', vysledek(1, 'Za rok byl výborný a na rozlučce se rozbrečel víc než ty.', { stesti: 10, vykon: 6 })),
      volba('Nechat ho, ať si na to přijde sám', vysledek(1, 'Přišel si na to. Předělal ti přitom všechny tabulky.', { stesti: -4, vykon: -5 })),
      volba('Naučit ho hlavně mariáš', vysledek(1, 'Výkon oddělení klesl, úroveň mariáše stoupla na krajskou.', { stesti: 9, vykon: -9 })),
    ],
  },

  /* ---------- Dospělost: peníze ---------- */
  {
    id: 'danove-priznani', min: 22, max: 64, opakovat: 13, title: 'Daňové přiznání',
    text: 'Je 31. března 23:20. Formulář má čtyři strany, příloha dvě a tvoje účtenky jsou v krabici od bot.',
    cond: pracuje,
    choices: [
      volba('Vyplnit to poctivě', vysledek((g) => g.stats.inteligence + 20, '{Našel|Našla} jsi odpočet, o kterém nevěděl ani finančák. Přeplatek 14 000 Kč!', { penize: 14000, stesti: 7, inteligence: 2 }),
        vysledek(45, 'Zaměnil{|a} jsi řádek 42 a 43. Doplatek 6 000 Kč a dopis s pruhem.', { penize: -6000, stesti: -6 })),
      volba('Zaplatit daňovou poradkyni', vysledek(1, 'Poradkyně vysypala krabici, povzdychla si a zachránila 9 000 Kč.', { penize: 5500, stesti: 4 })),
      volba('Odepsat psa jako ostrahu', vysledek(1, 'Úřednice se zasmála, vytiskla si to a připsala pokutu.', { penize: -11000, stesti: 2 })),
    ],
  },
  {
    id: 'podvodny-hovor', min: 20, max: 65, opakovat: 17, title: '„Tady bezpečnostní oddělení vaší banky“',
    text: 'Hlas v telefonu tvrdí, že tvůj účet právě napadli. Stačí prý přeposlat peníze na „bezpečný účet“.',
    choices: [
      volba('Zavěsit a zavolat do banky', vysledek(1, 'V bance ti potvrdili, že šlo o podvod. Peníze zůstaly, kde mají být.', { inteligence: 3, stesti: 4 })),
      volba('Udělat, co říká', vysledek((g) => g.stats.inteligence, 'V půlce převodu ti to došlo. Uf. {Přišel|Přišla} jsi jen o pár vlasů.', { stesti: -4, inteligence: 5, vzhled: -1 }),
        vysledek(45, 'Bezpečný účet byl bezpečný hlavně pro ně. 45 000 Kč je pryč.', { penize: -45000, stesti: -15, inteligence: 5 })),
      volba('Zdržet ho historkou o operaci kyčle', vysledek(1, 'Čtyřicet minut. Nakonec tě prosil, ať už zavěsíš.', { stesti: 9 })),
    ],
  },
  {
    id: 'krypto', min: 19, max: 50, title: 'Tip na kryptoměnu',
    text: 'Bratranec Mirek tvrdí, že Knedlíkcoin do Vánoc vyletí na Měsíc. Sám do něj dal peníze na kuchyň.',
    cond: (g) => g.money >= 30000,
    choices: [
      volba('Vložit 30 000 Kč', vysledek(1, 'Knedlíkcoin nakynul na pětinásobek a {prodal|prodala} jsi včas. Mirek bohužel ne.', { penize: 120000, stesti: 15 }),
        vysledek(4, 'Knedlíkcoin se srazil. Zbylo ti 212 Kč a obrázek knedlíku.', { penize: -29788, stesti: -10, inteligence: 3 })),
      volba('Vložit symbolickou tisícovku', vysledek(1, 'Tisícovka je pryč, ale máš o čem mluvit na rodinné oslavě.', { penize: -1000, stesti: 2, inteligence: 2 })),
      volba('Radši spořicí účet', vysledek(1, 'Úrok ti koupil jeden oběd. Mirek mezitím vaří na vařiči.', { penize: 160, inteligence: 3 })),
    ],
  },
  {
    id: 'prastryc', min: 25, max: 62, title: 'Dědictví po prastrýci',
    text: 'Notář hledá příbuzné prastrýce Bohumila z Vysočiny. Zůstala po něm plechovka, dopis a papíry od banky.',
    choices: [
      volba('Přijmout dědictví', vysledek(3, 'V plechovce byly vkladní knížky. Po vyrovnání ti zbylo 180 000 Kč.', { penize: 180000, stesti: 11 }),
        vysledek(2, 'Papíry od banky byly dluhy. Prastrýc miloval teleshopping. Zaplatil{|a} jsi 60 000 Kč.', { penize: -60000, stesti: -9 })),
      volba('Nejdřív prověřit dluhy', vysledek(1, 'Po vyřízení všech závazků ti zbylo 90 000 Kč a klid v duši.', { penize: 90000, stesti: 7, inteligence: 3 })),
      volba('Odmítnout', vysledek(1, 'Všechno připadlo státu. Nechal{|a} sis aspoň dopis, je v něm recept na slivovici.', { stesti: 2 })),
    ],
  },
  {
    id: 'pujcka-kamaradovi', min: 21, max: 60, title: 'Kamarád v nouzi',
    text: '{kamarad} sedí naproti tobě, míchá vystydlou kávu a nakonec to řekne: „Potřebuju půjčit čtyřicet tisíc.“',
    cond: (g) => g.money >= 40000 && g.people.some((p) => p.role === 'friend' && p.alive),
    choices: [
      volba('Půjčit bez papíru', vysledek(3, 'Za rok se peníze vrátily do poslední koruny. I s lahví vína.', { stesti: 8, kamarad: 14 }),
        vysledek(2, 'Peníze se nevrátily a zprávy zůstávají bez odpovědi.', { penize: -40000, stesti: -12, kamarad: -35 })),
      volba('Půjčit se smlouvou', vysledek(1, 'Splátky chodí přesně. Jen ta káva už není tak srdečná.', { stesti: 2, inteligence: 2, kamarad: -4 })),
      volba('Peníze nepůjčit, ale pomoct s rozpočtem', vysledek(1, 'Našli jste sedm zapomenutých předplatných. Problém se zmenšil o polovinu.', { stesti: 5, inteligence: 3, kamarad: 5 })),
    ],
  },
  {
    id: 'sazky', min: 19, max: 58, title: 'Jistý tip',
    text: 'V hospodě se dnes ví naprosto jistě, že Slavia vyhraje. Štamgast Lojza na to dal i důchod.',
    cond: (g) => g.money >= 5000,
    choices: [
      volba('Vsadit 5 000 Kč', vysledek(2, 'Gól v nastavení! Vyhrál{|a} jsi 6 500 Kč a {objal|objala} cizího člověka.', { penize: 6500, stesti: 10 }),
        vysledek(3, 'Vlastní gól v nastavení. Lojza mlčí, ty taky.', { penize: -5000, stesti: -8 })),
      volba('Vsadit pivo', vysledek(1, 'Prohrál{|a} jsi pivo a {vyhrál|vyhrála} hezký večer.', { stesti: 6, penize: -65 })),
      volba('Jen se dívat', vysledek(1, 'Fotbal bez nervů. Lojza ti závidí tep.', { stesti: 3, zdravi: 1 })),
    ],
  },
  {
    id: 'vedlejsi-byznys', min: 22, max: 55, title: 'Nápad ve sprše',
    text: 'Ve sprše tě napadl výrobek, který tu chyběl: držák na párek v rohlíku, ze kterého nekape hořčice.',
    cond: (g) => g.money >= 50000,
    choices: [
      volba('Vyrobit první sérii za 50 000 Kč', vysledek((g) => g.stats.inteligence * 0.8, 'Držák chtějí na každé benzínce! Prodal{|a} jsi nápad za 260 000 Kč.', { penize: 210000, stesti: 16, inteligence: 3 }),
        vysledek(60, 'Držák drží párek, ale ne rohlík. Pět set kusů máš pod postelí.', { penize: -50000, stesti: -9, inteligence: 4 })),
      volba('Nejdřív ho ukázat stánkaři', vysledek(1, 'Stánkař si ho koupil jako rekvizitu za 3 000 Kč a poradil ti zůstat u své práce.', { penize: 3000, stesti: 3, inteligence: 3 })),
      volba('Spláchnout ten nápad', vysledek(1, 'O dva roky později jsi ho {uviděl|uviděla} v televizi. Od někoho jiného.', { stesti: -7 })),
    ],
  },

  /* ---------- Dospělost: domácnost a sousedé ---------- */
  {
    id: 'pracka', min: 19, max: 65, opakovat: 10, title: 'Pračka se vydala na cestu',
    text: 'Při ždímání pračka doskákala až do předsíně, tam zavyla a vypustila vodu i duši.',
    cond: (g) => g.housing !== 'rodice' && g.housing !== 'kolej',
    choices: [
      volba('Koupit novou', vysledek(1, 'Nová pračka hraje po dopraní melodii. Za 13 000 Kč by mohla i věšet.', { penize: -13000, stesti: 4 })),
      volba('Opravit ji podle videa', vysledek((g) => g.stats.inteligence, 'Vyměnil{|a} jsi ložisko za 400 Kč. Cítíš se {neporazitelný|neporazitelná}.', { penize: -400, stesti: 9, inteligence: 4 }),
        vysledek(50, 'Zbyly tři šroubky a {vyplavil|vyplavila} jsi sousedy. Celkem 19 000 Kč.', { penize: -19000, stesti: -9 })),
      volba('Prát u mámy', vysledek(1, 'Prádlo je čisté, voní a máma k němu přibalila buchty.', { stesti: 5, matka: 5, penize: -5000 })),
    ],
  },
  {
    id: 'soused-vrtacka', min: 20, max: 65, title: 'Neděle, sedm ráno',
    text: 'Soused nad tebou vrtá. Vrtá tak dlouho, že už musí být skoro u tebe.',
    cond: (g) => g.housing !== 'rodice',
    choices: [
      volba('Jít za ním s koláčem', vysledek(1, 'Ukázalo se, že věší poličku pro vnučku. Pomohl{|a} jsi mu a máš domluvený klid do Velikonoc.', { stesti: 8, inteligence: 2 })),
      volba('Pustit dechovku naplno', vysledek(1, 'Dechovka se sousedovi líbila. Teď vrtá do rytmu.', { stesti: -3, zdravi: -1 })),
      volba('Napsat vzkaz do výtahu', vysledek(1, 'Pod vzkazem je už jedenáct odpovědí a jedna petice proti vzkazům ve výtahu.', { stesti: 3 })),
    ],
  },
  {
    id: 'spolubydlici', min: 18, max: 40, title: 'Cizí jogurt',
    text: 'Z ledničky zmizel tvůj jogurt. Byl podepsaný. Dvakrát. Spolubydlící má bílý knírek a tváří se nevinně.',
    cond: (g) => g.housing === 'pokoj' || g.housing === 'kolej',
    choices: [
      volba('Svolat domovní schůzi', vysledek(1, 'Výsledkem je tabulka, rozpis a čtyři barevné fixy. Jogurty jsou v bezpečí.', { inteligence: 3, stesti: 2 })),
      volba('Nastražit jogurt s majonézou', vysledek(1, 'Výkřik v šest ráno byl sladší než jakýkoliv jogurt.', { stesti: 9 })),
      volba('Sníst mu na oplátku večeři', vysledek(1, 'Byl to pokus o rybí polévku. Prohráli jste oba.', { zdravi: -6, stesti: -3 })),
    ],
  },
  {
    id: 'skrin', min: 20, max: 60, title: 'Skříň ze švédského obchodu',
    text: 'Krabice váží sedmdesát kilo, návod nemá slova a panáček na něm se podezřele usmívá.',
    choices: [
      volba('Držet se návodu', vysledek(1, 'Čtyři hodiny a skříň stojí. Zbyl jeden šroubek, o kterém nikomu neřekneš.', { stesti: 6, inteligence: 3, penize: -4500 })),
      volba('Návod je pro slabochy', vysledek(1, 'Vznikl konferenční stolek s dveřmi. Návštěvy ho považují za umění.', { stesti: 3, penize: -4500 })),
      volba('Zavolat tátu',
        vysledek((g) => (rodic(g, 'father') > 0 ? 1 : 0), '{otec} přivezl vlastní vrtačku a tři hodiny ti říkal, že za jeho mládí se dělaly skříně z masivu.', { otec: 9, stesti: 5, penize: -4500 }),
        vysledek((g) => (rodic(g, 'father') > 0 ? 0 : 1), 'Vytočil{|a} jsi ze zvyku tátovo číslo. Pak jsi skříň {složil|složila} přesně tak, jak by to udělal on.', { stesti: 2, inteligence: 2, penize: -4500 })),
    ],
  },
  {
    id: 'spatna-recenze', min: 20, max: 65, title: 'Restaurace a vlas',
    text: 'V guláši plave vlas. Blonďatý. Kuchař je holohlavý a servírka zrzavá, takže je to i záhada.',
    choices: [
      volba('Slušně to vrátit', vysledek(1, 'Nový guláš, panák na účet podniku a upřímná omluva.', { stesti: 5 })),
      volba('Napsat zdrcující recenzi', vysledek(1, 'Majitel odpověděl básní. Vaše výměna má víc fanoušků než restaurace.', { stesti: 7, inteligence: 2 })),
      volba('Vyndat ho a jíst dál', vysledek(1, 'Přežil{|a} jsi. Babička by na tebe byla hrdá.', { zdravi: 2, stesti: -1 })),
    ],
  },

  /* ---------- Dospělost: zdraví ---------- */
  {
    id: 'prohlidka', min: 34, max: 65, opakovat: 9, title: 'Preventivní prohlídka',
    text: 'Pozvánka k praktikovi leží na stole už osm měsíců. Začíná na ni sedat prach i výčitky.',
    choices: [
      volba('Konečně jít', vysledek(3, 'Tlak v normě, cholesterol na hraně. Lékař řekl méně uzenin a myslel to vážně.', { zdravi: 9, stesti: 2 }),
        vysledek(1, 'Našli něco včas a jednoduchý zákrok to vyřešil. Ta pozvánka ti možná zachránila život.', { zdravi: 13, stesti: -3 })),
      volba('Vygooglit si příznaky', vysledek(1, 'Podle internetu máš tři vzácné nemoci a jednu březost.', { stesti: -7, zdravi: -3 })),
      volba('Vyhodit pozvánku', vysledek(1, 'Co nevidíš, to neexistuje. Tělo si to ale píše.', { zdravi: -7, stesti: 2 })),
    ],
  },
  {
    id: 'zubar', min: 22, max: 63, opakovat: 13, title: 'Zub se ozval',
    text: 'Zmrzlina narazila na stoličku a ty jsi {uviděl|uviděla} hvězdy. Nejbližší volný zubař je v jiném kraji.',
    choices: [
      volba('Jet přes půl republiky', vysledek(1, 'Tři hodiny vlakem, dvacet minut vrtání. Zub zachráněn.', { zdravi: 6, stesti: -1, penize: -4500 })),
      volba('Soukromá klinika', vysledek(1, 'Relaxační hudba, voňavý ručník a účet, který bolel víc než zub.', { zdravi: 7, vzhled: 4, penize: -16000 })),
      volba('Hřebíček a slivovice', vysledek(1, 'Druhý den ti bylo zle, ale už ne od zubu. Vrátí se to.', { zdravi: -8, stesti: 1, vzhled: -3 })),
    ],
  },
  {
    id: 'maraton', min: 21, max: 55, title: 'Půlmaraton',
    text: 'V hospodě jsi {prohlásil|prohlásila}, že uběhneš půlmaraton. Bohužel to někdo natočil a startovné už je zaplacené.',
    choices: [
      volba('Poctivě trénovat', vysledek(1, 'Čas 2:04 a medaile, kterou nosíš i do sprchy.', { zdravi: 13, stesti: 9, vzhled: 5 })),
      volba('Postavit se na start bez přípravy', vysledek((g) => g.stats.zdravi - 20, 'Doběhl{|a} jsi před úklidovým vozem. Těsně.', { stesti: 10, zdravi: 2 }),
        vysledek(50, 'Na devátém kilometru ses {posadil|posadila} do kašny. Chodit po schodech půjde zase za týden.', { zdravi: -9, stesti: -3 })),
      volba('Fandit s klobásou u trati', vysledek(1, 'Povzbudil{|a} jsi osm set lidí a dvě klobásy.', { stesti: 6, zdravi: -2, penize: -240 })),
    ],
  },
  {
    id: 'bricho', min: 29, max: 60, title: 'Knoflík to nevydržel',
    text: 'Na rodinném obědě se od tvých kalhot odpoutal knoflík a trefil sklenici s kompotem.',
    choices: [
      volba('Začít jíst zdravě', vysledek(1, 'Půl roku čočky a okurek. Kalhoty sedí, kolegové si odsedli.', { zdravi: 10, vzhled: 7, stesti: -5 })),
      volba('Zázračné kapky z internetu', vysledek(1, 'Kapky opravdu zázračně zhubly. Hlavně peněženku.', { penize: -3900, stesti: -4, zdravi: -3 })),
      volba('Koupit větší kalhoty', vysledek(1, 'Elastický pas je největší vynález lidstva.', { penize: -1300, stesti: 7, zdravi: -4, vzhled: -3 })),
    ],
  },
  {
    id: 'prestat-kourit', obor: true, min: 19, max: 65, opakovat: 5, title: 'Poslední krabička?',
    text: 'Zadýchal{|a} ses při zavazování tkaniček. Cigarety navíc zase zdražily.',
    cond: (g) => g.flags.includes('koureni'),
    choices: [
      volba('Skončit ze dne na den', vysledek((g) => g.stats.stesti * 0.7, 'První měsíc byl peklo, druhý už jen očistec. Nekouříš!', { zdravi: 13, stesti: 5, vzhled: 3, odebrat: 'koureni' }),
        vysledek(50, 'Vydržel{|a} jsi do pátku. Do pátečního rána.', { stesti: -7 })),
      volba('Odborná poradna a náplasti', vysledek(3, 'Pomalu, ale jistě. Poslední cigareta je minulostí.', { zdravi: 13, penize: -6000, stesti: 3, odebrat: 'koureni' }),
        vysledek(1, 'Náplasti sis {lepil|lepila} poctivě. A kouřil{|a} u toho.', { penize: -6000, stesti: -4 })),
      volba('Přejít na dražší značku', vysledek(1, 'Kašleš teď s větší elegancí.', { zdravi: -7, penize: -9000 })),
    ],
  },

  /* ---------- Dospělost: volný čas a okolí ---------- */
  {
    id: 'dovolena', min: 20, max: 65, opakovat: 7, title: 'Kam na dovolenou?',
    text: 'Čtrnáct dní volna je schválených. Cestovka volá, chata na Vysočině taky.',
    choices: [
      volba('Chorvatsko s řízky', vysledek(1, 'Dvanáct hodin v koloně, pak moře. Na pláži jsi {potkal|potkala} tři bývalé spolužáky.', { stesti: 11, zdravi: 3, penize: -22000 })),
      volba('Exotika za všechny prachy', vysledek(3, 'Tyrkysová voda, kokos a fotky, které zveřejňuješ ještě v listopadu.', { stesti: 17, vzhled: 3, penize: -70000 }),
        vysledek(1, 'Týden v ráji jsi {strávil|strávila} v koupelně. Voda z kohoutku nebyla dobrý nápad.', { stesti: -4, zdravi: -10, penize: -70000 })),
      volba('Vysočina, déšť a karty', vysledek(1, 'Pršelo jedenáct dní. V prší teď nemáš konkurenci.', { stesti: 7, zdravi: 4, penize: -6000 })),
      volba('Zůstat doma a malovat', vysledek(1, 'Vymaloval{|a} jsi pokoj odstínem „písečná duna“. Vypadá jako majonéza.', { stesti: 1, penize: -3500 })),
    ],
  },
  {
    id: 'silvestr', min: 19, max: 64, opakovat: 12, title: 'Silvestrovská předsevzetí',
    text: 'Je 23:58, chlebíčky docházejí a všichni říkají, co od zítřka změní. Teď se dívají na tebe.',
    choices: [
      volba('„Budu cvičit“', vysledek(1, 'V lednu dvanáctkrát, v únoru dvakrát. I tak se to počítá.', { zdravi: 7, vzhled: 3, penize: -2400 })),
      volba('„Budu víc číst“', vysledek(1, 'Přečetl{|a} jsi devět knih a polovinu desáté. Ta desátá byla o vytrvalosti.', { inteligence: 7, stesti: 2 })),
      volba('„Nic, jsem {dokonalý|dokonalá}“', vysledek(1, 'Chvíli bylo ticho, pak potlesk. Upřímnost se cení.', { stesti: 8 })),
    ],
  },
  {
    id: 'svatba-sestrenice', min: 20, max: 48, title: 'Svatba sestřenice',
    text: 'Dvě stě hostů, dechovka a únos nevěsty, který se trochu vymkl. Ženich tě prosí o pomoc.',
    choices: [
      volba('Vyplatit nevěstu v hospodě', vysledek(1, 'Výkupné činilo 4 200 Kč v rumu. Jsi hrdina večera.', { stesti: 10, penize: -4200, zdravi: -3 })),
      volba('Mít improvizovaný přípitek', vysledek((g) => g.stats.inteligence, 'Plakali i číšníci. Sestřenice si ho nechala zarámovat.', { stesti: 10, inteligence: 2 }),
        vysledek(45, 'Zmínil{|a} jsi bývalého přítele. Dvakrát.', { stesti: -9 })),
      volba('Hlídat rautový stůl', vysledek(1, 'Koláčky jsou pod kontrolou. Ty už méně.', { stesti: 6, zdravi: -3 })),
    ],
  },
  {
    id: 'tridni-sraz', min: 28, max: 68, opakovat: 11, title: 'Třídní sraz',
    text: (g) => textSrazu(g),
    choices: [
      volba('Říct pravdu', vysledek(1, 'Zjistil{|a} jsi, že každý si o ostatních myslel, že to mají vyřešené. Nemá to nikdo.', { stesti: 9, sraz: 1 })),
      volba('Tvrdit, že jsi {astronaut|astronautka}', vysledek(2, 'Vydrželo to do dezertu. Pak někdo našel tvůj profil.', { stesti: 6 }),
        vysledek(1, 'Uvěřili. Teď máš besedu na základce a potřebuješ skafandr.', { stesti: 8, penize: -1800, inteligence: 2 })),
      volba('Nejít', vysledek(1, 'Fotky vypadaly vesele. Trochu tě to mrzí.', { stesti: -4 })),
    ],
  },
  {
    id: 'pokuta', min: 19, max: 65, opakovat: 12, title: 'Dopis s fotkou',
    text: 'Z obálky vypadla nelichotivá fotka: ty, půjčené auto a rychlost 78 v obci.',
    cond: (g) => g.flags.includes('ridicak'),
    choices: [
      volba('Zaplatit hned', vysledek(1, 'Pokuta 3 000 Kč. Fotku sis {nechal|nechala}, je z ní vidět dobrý účes.', { penize: -3000, stesti: -3 })),
      volba('Tvrdit, že řídila osoba blízká', vysledek(1, 'Úřad se zasmál a připsal správní poplatek. Celkem 6 500 Kč.', { penize: -6500, stesti: -5 })),
      volba('Odvolat se',
        vysledek((g) => g.stats.inteligence * 0.6, 'Radar neměl platné ověření. Vyhrál{|a} jsi!', { stesti: 10, inteligence: 3 }),
        vysledek(60, 'Odvolání zamítli na devíti stranách. Celkem 5 000 Kč.', { penize: -5000, stesti: -6 })),
    ],
  },
  {
    id: 'povoden', min: 19, max: 62, title: 'Velká voda',
    text: 'Řeka se vylila z břehů a hasiči shánějí každé volné ruce na pytle s pískem.',
    choices: [
      volba('Jít pomáhat', vysledek(1, 'Tři dny v bahně. Zachránili jste školku i hospodu a nikdo se neptal, co bylo dřív.', { stesti: 12, zdravi: -4 })),
      volba('Poslat peníze', vysledek(1, 'Tvých 5 000 Kč koupilo vysoušeč. Rodina ti poslala pohled.', { stesti: 7, penize: -5000 })),
      volba('Točit to dronem', vysledek(1, 'Záběry chtěla televize za 4 000 Kč. Sousedé s tebou chvíli nemluvili.', { penize: 4000, stesti: -5 })),
    ],
  },
  {
    id: 'kandidatura', min: 28, max: 63, title: 'Kandidátka do zastupitelstva', cond: (g) => !g.politika.funkce,
    text: 'Místní sdružení „Chodníky pro všechny“ hledá někoho na kandidátku. Plakáty by byly s tvojí tváří.',
    choices: [
      volba('Kandidovat', vysledek((g) => (g.stats.vzhled + g.stats.inteligence) / 2, 'Zvolili tě! Schůze trvají šest hodin, ale chodník u školy je tvoje dílo.', { stesti: 11, inteligence: 4, penize: 24000, flag: 'zastupitel', podpora: 15, zvolen: 'obec' }),
        vysledek(55, 'Chybělo sedm hlasů. Tvému plakátu někdo dokreslil knír a slušel ti.', { stesti: -3, inteligence: 3 })),
      volba('Pomáhat v pozadí', vysledek(1, 'Roznášel{|a} jsi letáky a {poznal|poznala} celou čtvrť včetně všech psů.', { stesti: 5, zdravi: 4, kamaradNovy: true })),
      volba('Odmítnout, politika je špína', vysledek(1, 'Chodník zůstal rozbitý. Zakopl{|a} jsi o něj.', { zdravi: -3, stesti: 1 })),
    ],
  },
  {
    id: 'krize-stredniho-veku', min: 41, max: 53, title: 'Krize středního věku',
    text: 'V zrcadle jsi {našel|našla} vousek, který tam včera nebyl, a najednou toužíš po motorce, oceánu nebo aspoň po kytaře.',
    choices: [
      volba('Koupit motorku', vysledek(3, 'Motorka stojí 95 000 Kč a svoboda voní benzínem.', { penize: -95000, stesti: 16, vzhled: 4 }),
        vysledek(1, 'První zatáčka, první škarpa. Motorka na odpis, žebra na tři místa.', { penize: -95000, zdravi: -18, stesti: -8 })),
      volba('Pořídit si kytaru', vysledek(1, 'Umíš tři akordy a tím pádem devadesát procent táborových písní.', { penize: -4500, stesti: 9, inteligence: 3 })),
      volba('Koupit drahý krém', vysledek(1, 'Krém slibuje deset let zpátky. Zatím vrátil jen úsměv.', { penize: -2800, vzhled: 5, stesti: 3 })),
      volba('Smířit se s tím', vysledek(1, 'Uvařil{|a} sis čaj a došlo ti, že je ti vlastně dobře.', { stesti: 7, inteligence: 3 })),
    ],
  },
  {
    id: 'rodic-v-nemocnici', min: 22, max: 64, title: 'Telefon z nemocnice',
    text: 'Volá ti sestra z interny. Jeden z tvých rodičů u nich leží po kolapsu. Je při vědomí a chce svoje bačkory.',
    cond: (g) => g.people.some((p) => (p.role === 'father' || p.role === 'mother') && p.alive && p.age >= 55),
    choices: [
      volba('Všeho nechat a jet', vysledek(1, 'Seděl{|a} jsi u postele a {držel|držela} vrásčitou ruku. Za týden byl čas jet domů. Společně.', { otec: 14, matka: 14, stesti: 3, vykon: -4 })),
      volba('Přijet o víkendu', vysledek(1, 'V sobotu už bylo líp. Jen ty bačkory chyběly.', { otec: -4, matka: -4, stesti: -4 })),
      volba('Zaplatit nadstandardní pokoj', vysledek(1, 'Pokoj s výhledem na park za 12 000 Kč. Pochvala platila hlavně jídlu.', { penize: -12000, otec: 7, matka: 7, stesti: 2 })),
    ],
  },
  {
    id: 'stary-rizek', obor: true, min: 20, max: 36, title: 'Řízek zestárl',
    text: 'Pes, kterého sis {přivedl|přivedla} z útulku, už skoro nevidí a na procházku se dívá jen z okna.',
    cond: (g) => g.flags.includes('pes'),
    choices: [
      volba('Být s ním až do konce', vysledek(1, 'Usnul s hlavou na tvém klíně. Takového kamaráda máš jednou za život.', { stesti: -10, zdravi: 2, odebrat: 'pes' })),
      volba('Zaplatit operaci', vysledek(1, 'Řízek dostal rok navíc a každý den si ho užil u řezníka. Pak usnul doma na své dece.', { penize: -24000, stesti: -5, odebrat: 'pes' })),
      volba('Vzít ho naposledy k rybníku', vysledek(1, 'Smočil tlapky, štěkl na kachnu a byl spokojený. Za pár dní tiše odešel.', { stesti: -7, odebrat: 'pes' })),
    ],
  },
  {
    id: 'grilovani', min: 24, max: 65, title: 'Mistrovství ulice v grilování',
    text: 'Sousedé pořádají soutěž o Zlatou klobásu. Pan Vopička přivezl gril velký jako trabant.',
    choices: [
      volba('Babiččina marináda', vysledek(2, 'Porota omdlévala. Zlatá klobása stojí na poličce vedle maturitní fotky.', { stesti: 12 }),
        vysledek(1, 'Zapomněl{|a} jsi na sůl. Pan Vopička ti ji škodolibě přinesl.', { stesti: -3 })),
      volba('Grilovaný hermelín', vysledek(1, 'Hermelín vytekl na uhlí. Vzniklo nové jídlo a druhé místo.', { stesti: 6, zdravi: -1 })),
      volba('Podplatit porotu pivem', vysledek(1, 'Porota usnula před vyhlášením. Vítěz nebyl vyhlášen dodnes.', { stesti: 5, penize: -900 })),
    ],
  },
  {
    id: 'vlak', min: 19, max: 65, title: 'Vlak má zpoždění',
    text: 'Rychlík stojí v polích, průvodčí hlásí 140 minut a v kupé s tebou sedí paní s kuřetem v tašce.',
    choices: [
      volba('Dát se do řeči', vysledek(1, 'Paní ti vyprávěla celý svůj život a pak ti dala kuře. Pečené.', { stesti: 8, zdravi: 1 })),
      volba('Číst si', vysledek(1, 'Dočetl{|a} jsi knihu i jízdní řád. Kniha byla realističtější.', { inteligence: 5 })),
      volba('Jít pěšky', vysledek(1, 'Po dvou kilometrech tě vlak předjel. Paní zamávala kuřetem.', { zdravi: 4, stesti: -5 })),
    ],
  },

  /* ---------- Partneři a děti ---------- */
  {
    id: 'vyroci', min: 20, max: 75, opakovat: 9, title: 'Zapomenuté výročí',
    text: '{partner} sedí u stolu ve svátečním a mlčí. Na kalendáři je dnešek zakroužkovaný srdíčkem.',
    cond: (g) => Boolean(getPartner(g)),
    choices: [
      volba('Přiznat se a pozvat na večeři', vysledek(1, 'Upřímnost a tři chody. Odpuštěno u dezertu.', { partner: 8, penize: -2800, stesti: 5 })),
      volba('Tvrdit, že překvapení je na cestě', vysledek((g) => g.stats.inteligence, 'Za čtyřicet minut jsi {sehnal|sehnala} květiny, dort i harmonikáře. Mistrovské dílo.', { partner: 13, penize: -4500, stesti: 8 }),
        vysledek(45, 'Na cestě byl jen kurýr s pizzou pro sousedy.', { partner: -12, stesti: -6 })),
      volba('Zeptat se: „Jaké výročí?“', vysledek(1, 'Spal{|a} jsi na gauči. Gauč je kratší než ty.', { partner: -16, stesti: -7, zdravi: -2 })),
    ],
  },
  {
    id: 'tchyne', min: 21, max: 60, title: 'Tchyně přijela na víkend',
    text: 'Je středa. Tchyně má čtyři kufry, vlastní polštář a právě přerovnává koření v kuchyni.',
    cond: (g) => Boolean(getPartner(g)) && g.housing !== 'rodice',
    choices: [
      volba('Pochválit její knedlíky', vysledek(1, 'Dostal{|a} jsi recept, který nemá ani {partner}. Jsi v rodině.', { partner: 10, stesti: 3 })),
      volba('Naznačit, kdy jede vlak', vysledek(1, 'Vlak jel až příští středu. Slyšel{|a} jsi o tom celý měsíc.', { partner: -11, stesti: -4 })),
      volba('Odjet na nečekanou služebku', vysledek(1, 'Tři dny v motelu u dálnice s knihou. Ráj.', { stesti: 7, partner: -7, penize: -3600 })),
    ],
  },
  {
    id: 'pokuseni', min: 23, max: 58, title: 'Zpráva v půlnoci',
    text: 'Na telefonu bliká vzkaz od někoho z vodáckého kurzu: „Pořád myslím na ten tvůj smích.“ Vedle tebe spí {partner}.',
    cond: (g) => Boolean(getPartner(g)),
    choices: [
      volba('Smazat a jít spát', vysledek(1, 'Zpráva zmizela a ráno voněla káva pro dva.', { stesti: 3, partner: 3 })),
      volba('Odepsat a zajít na schůzku', vysledek(1, 'Jedno tajemství máš navíc a klidný spánek ti chybí.', { stesti: 4, partner: -6 }),
        vysledek(2, 'Schůzka se provalila dřív, než jste dopili kávu. Doma bylo ticho, které křičelo.', { partner: -45, stesti: -15 })),
      volba('Ukázat to doma', vysledek(1, 'Zasmáli jste se tomu spolu a na vodu příště jedete oba.', { partner: 11, stesti: 6 })),
    ],
  },
  {
    id: 'domaci-prace', min: 21, max: 64, opakovat: 14, title: 'Válka o vysavač',
    text: '{partner} má v ruce tabulku domácích prací. Tvůj sloupec je podezřele prázdný a zvýrazněný červeně.',
    cond: (g) => Boolean(getPartner(g)) && g.housing !== 'rodice',
    choices: [
      volba('Vzít si půlku', vysledek(1, 'Umíš žehlit i vyčistit sifon. Vztah se leskne jako vana.', { partner: 12, stesti: 2 })),
      volba('Najmout úklid', vysledek(1, 'Paní Květa chodí ve čtvrtek a zachránila vám manželství i spáry.', { partner: 8, penize: -26000, stesti: 5 })),
      volba('Koupit robotický vysavač', vysledek(1, 'Robot se jmenuje Božena a denně uvízne pod gaučem.', { partner: 3, penize: -7900, stesti: 4 })),
    ],
  },
  {
    id: 'dite-vztek', min: 19, max: 60, dite: (p) => p.age >= 2 && p.age <= 5, opakovat: 8, title: 'Scéna v samoobsluze',
    text: '{dite} leží na podlaze mezi jogurty a oznamuje celé prodejně, že svět bez čokoládového vajíčka nemá smysl.',
    choices: [
      volba('Lehnout si vedle', vysledek(1, 'Nastalo ticho plné úžasu. Odešli jste ruku v ruce a bez vajíčka.', { dite: 9, stesti: 6 })),
      volba('Koupit vajíčko', vysledek(1, 'Mír vydržel k pokladně, kde jsou bonbony.', { dite: 5, penize: -60, stesti: -2 })),
      volba('Odejít o dva regály dál', vysledek(1, '{dite} je za chvíli zpátky u tebe. Vyjednávání vyhrála trpělivost.', { dite: 2, inteligence: 2 })),
    ],
  },
  {
    id: 'tridni-schuzky', min: 24, max: 62, dite: (p) => p.age >= 7 && p.age <= 14, opakovat: 7, title: 'Třídní schůzky',
    text: 'Sedíš na malinké židličce a třídní vytahuje složku nadepsanou {dite}. Je tlustá.',
    choices: [
      volba('Vyslechnout to a doma v klidu probrat', vysledek(1, 'U kakaa jste vymysleli plán. Do pololetí zbyla ve složce jen jedna poznámka.', { dite: 10, stesti: 3 })),
      volba('Hájit dítě za každou cenu', vysledek(1, 'Vyhrál{|a} jsi debatu a {prohrál|prohrála} přízeň celého sboru.', { dite: 7, stesti: 1 })),
      volba('Zakázat mobil do odvolání', vysledek(1, 'Známky se zlepšily. Slovo „ahoj“ zmizelo ze slovníku.', { dite: -13, stesti: -3 })),
    ],
  },
  {
    id: 'dite-puberta', min: 30, max: 65, dite: (p) => p.age >= 13 && p.age <= 17, opakovat: 7, title: 'Modré vlasy',
    text: '{dite} přichází ke snídani s modrými vlasy, kroužkem v nose a větou: „Vy byste to stejně nepochopili.“',
    choices: [
      volba('Nabarvit si je taky', vysledek(1, 'V práci mrkali, doma se poprvé po roce ozval smích.', { dite: 15, stesti: 8, vzhled: -3 })),
      volba('Zeptat se, co se děje', vysledek(1, 'Povídali jste si do dvou do rána. Modrá za nic nemohla.', { dite: 13, stesti: 4 })),
      volba('Vyhlásit domácí vězení', vysledek(1, 'Okno je v přízemí. Vězení trvalo jedenáct minut.', { dite: -15, stesti: -6 })),
    ],
  },
  {
    id: 'dite-odchazi', min: 36, max: 72, dite: (p) => p.age >= 19 && p.age <= 26, opakovat: 5, title: 'Prázdné hnízdo',
    text: '{dite} balí poslední krabici. Dětský pokoj má najednou ozvěnu.',
    choices: [
      volba('Přispět na kauci', vysledek(1, 'Příspěvek 35 000 Kč a krabice s řízky. Obojí se hodilo.', { dite: 13, penize: -35000, stesti: 3 })),
      volba('Pomoct stěhovat gauč', vysledek(1, 'Čtvrté patro bez výtahu. Záda si to budou pamatovat, dítě taky.', { dite: 10, zdravi: -4, stesti: 4 })),
      volba('Udělat z pokoje posilovnu', vysledek(1, 'Rotoped stojí přesně tam, kde bývala postýlka. Občas na něm jen sedíš.', { dite: -6, zdravi: 5, stesti: -2 })),
    ],
  },
  {
    id: 'dite-svatba', min: 44, max: 95, dite: (p) => p.age >= 25 && p.age <= 42, opakovat: 6, title: 'Pozvánka na svatbu',
    text: 'V obálce je pozvánka. {dite} vstupuje do manželství a chce, aby řeč pronesl někdo, kdo pamatuje všechno. Tedy ty.',
    choices: [
      volba('Pronést řeč od srdce', vysledek(1, 'Kapesníky došly u třetí věty.', { dite: 15, stesti: 13 })),
      volba('Zaplatit kapelu', vysledek(1, 'Hrálo se do rána. {dite} ti to nezapomene.', { dite: 11, penize: -45000, stesti: 9 })),
      volba('Vytáhnout historku s nočníkem', vysledek(1, 'Sál se válel smíchy. Nová rodina ví všechno.', { dite: -5, stesti: 11 })),
    ],
  },

  /* ---------- Auta a nemovitosti ---------- */
  {
    id: 'stk', min: 19, max: 85, opakovat: 8, title: 'Technik kroutí hlavou',
    text: 'Na STK chodí technik kolem tvého auta, klepe na práh a dělá „ts-ts-ts“.',
    cond: (g) => g.auta.length > 0,
    choices: [
      volba('Nechat opravit všechno', vysledek(1, 'Auto prošlo na jedničku a nic už nechrastí. Skoro.', { penize: -18000, autoStav: 25, stesti: 2 })),
      volba('Opravit jen to nejhorší', vysledek(1, 'Prošlo s poznámkou. Poznámka má dvě strany.', { penize: -6000, autoStav: 8 })),
      volba('Zkusit jinou stanici', vysledek(1, 'Tady kroutili hlavou dva.', { penize: -9000, stesti: -5 })),
    ],
  },
  {
    id: 'tukanec', min: 19, max: 85, opakovat: 12, title: 'Ťukanec na parkovišti',
    text: 'Křup. Za stěračem nikdo, za tebou promáčknutý blatník cizího auta. Kolem ani noha.',
    cond: (g) => g.auta.length > 0,
    choices: [
      volba('Nechat lístek s číslem', vysledek(1, 'Majitelka zavolala, poděkovala a pojišťovna to vyřídila. {Přišel|Přišla} jsi jen o bonus.', { penize: -3500, stesti: 5, autoStav: -5 })),
      volba('Odjet', vysledek(1, 'Nikdo nic neviděl. Kromě tebe.', { stesti: -7, autoStav: -5 }),
        vysledek(1, 'Kamera na lampě viděla všechno. Pokuta a škoda 24 000 Kč.', { penize: -24000, stesti: -9, autoStav: -5 })),
      volba('Počkat na majitele', vysledek(1, 'Čekal{|a} jsi hodinu. Majitel byl tak překvapený, že tě pozval na kávu.', { stesti: 7, autoStav: -5, penize: -1500 })),
    ],
  },
  {
    id: 'krupobiti', min: 20, max: 85, title: 'Kroupy jako pingpongové míčky',
    text: 'Nebe zčernalo a na střechu buší kroupy. Zahradní trpaslík to už vzdal.',
    cond: (g) => g.nemovitosti.length > 0,
    choices: [
      volba('Zavolat pojišťovnu', vysledek(2, 'Likvidátor uznal střechu i trpaslíka.', { penize: 15000, stesti: 4 }),
        vysledek(1, 'Kroupy byly o tři milimetry menší, než smlouva vyžaduje.', { penize: -38000, stesti: -7 })),
      volba('Opravit střechu svépomocí', vysledek((g) => g.stats.zdravi, 'Střecha drží a sousedé si tě objednávají.', { penize: -9000, stesti: 7, zdravi: 1 }),
        vysledek(40, 'Střecha drží, ty jsi z ní {spadl|spadla}.', { penize: -9000, zdravi: -15 })),
      volba('Podstavit kyblík', vysledek(1, 'Kyblíků je teď sedm a hrají tóninu C dur.', { domStav: -18, stesti: -3 })),
    ],
  },

  /* ---------- Vězení ---------- */
  {
    id: 'v-spoluvezen', vezeni: true, min: 15, max: 110, opakovat: 4, title: 'Horní palanda',
    text: 'Spoluvězeň přezdívaný Kedluben říká, že horní palanda je jeho. Dolní taky.',
    choices: [
      volba('Nabídnout partii šachu', vysledek((g) => g.stats.inteligence, 'Vyhrál{|a} jsi palandu i jeho dezert. Kedluben chce odvetu do konce trestu.', { stesti: 7, inteligence: 2 }),
        vysledek(45, 'Kedluben je bývalý krajský přeborník. Spíš na zemi.', { stesti: -5, zdravi: -3 })),
      volba('Spát na zemi', vysledek(1, 'Zem je studená, ale nikdo na ní nechrápe.', { zdravi: -5, stesti: -4, chovani: 5 })),
      volba('Říct to dozorci', vysledek(1, 'Palandu máš. Kamarády ne.', { chovani: 10, stesti: -7 })),
    ],
  },
  {
    id: 'v-kuchyne', vezeni: true, min: 15, max: 110, opakovat: 4, title: 'Místo v kuchyni',
    text: 'Vězeňský kuchař hledá pomoc na oběd pro čtyři sta lidí. V jídelníčku je třikrát týdně krupice.',
    choices: [
      volba('Přihlásit se', vysledek(1, 'Přidal{|a} jsi do krupice kakao. Vězni tě nosili na rukou.', { stesti: 9, chovani: 15 })),
      volba('Vynášet přebytky na obchod', vysledek(1, 'Rohlík tu má cenu zlata. Vyděláváš.', { penize: 6000, chovani: -8, stesti: 4 }),
        vysledek(1, 'Našli ti v ponožce šest rohlíků.', { chovani: -25, stesti: -6 })),
      volba('Odmítnout', vysledek(1, 'Krupice zůstala krupicí.', { stesti: -2 })),
    ],
  },
  {
    id: 'v-dopis', vezeni: true, min: 15, max: 110, opakovat: 3, title: 'Dopis zvenčí',
    text: 'Dozorce ti podává obálku. Rukopis znáš. Uvnitř je dopis a sušený list z parku za domem.',
    choices: [
      volba('Odepsat dlouhý dopis', vysledek(1, 'Dvanáct stran. Některé věci se líp píšou než říkají.', { stesti: 9, matka: 9, otec: 9, partner: 10 })),
      volba('Schovat ho pod polštář', vysledek(1, 'Čteš si ho každý večer. List už se skoro rozpadl.', { stesti: 5 })),
      volba('Roztrhat ho', vysledek(1, 'Do rána jsi ho zase {slepil|slepila}. Žvýkačkou.', { stesti: -7 })),
    ],
  },

  /* ---------- Stáří (65+) ---------- */
  {
    id: 's-klub', min: 65, max: 95, title: 'Klub seniorů',
    text: 'V klubu seniorů je dnes tombola, kankán a nedostatek chlebíčků. Předsedkyně hledá nového kulturního referenta.',
    choices: [
      volba('Vzít tu funkci', vysledek(1, 'Zavedl{|a} jsi karaoke a turnaj v šipkách. Klub má čekací listinu.', { stesti: 13, inteligence: 2, kamaradNovy: true })),
      volba('Zatančit si kankán', vysledek((g) => g.stats.zdravi, 'Nohy jako za mlada. Tedy skoro.', { stesti: 12, zdravi: 4 }),
        vysledek(40, 'Kyčel zahlásila konec představení.', { zdravi: -11, stesti: 2 })),
      volba('Sedět u chlebíčků', vysledek(1, 'Ukořistil{|a} jsi čtyři. Dva v kapse.', { stesti: 5, zdravi: -1 })),
    ],
  },
  {
    id: 's-hrnce', min: 65, max: 98, title: 'Zájezd zdarma',
    text: 'Autobus, oběd zdarma a pak tři hodiny předvádění hrnců, které prý léčí klouby. Dveře sálu jsou zavřené.',
    choices: [
      volba('Koupit hrnce', vysledek(1, 'Hrnce za 39 000 Kč umí totéž co ty staré. Navíc pískají.', { penize: -39000, stesti: -8 })),
      volba('Vyžádat si papíry a zavolat inspekci', vysledek((g) => g.stats.inteligence + 20, 'Inspekce přijela do hodiny. Celý autobus ti tleskal.', { stesti: 14, inteligence: 2 }),
        vysledek(35, 'Mobil neměl signál. Ale nic jsi {nepodepsal|nepodepsala}.', { stesti: -2 })),
      volba('Najíst se a usnout', vysledek(1, 'Řízek byl výborný a chrápání rušilo prodejce tak, že to vzdal.', { stesti: 8, zdravi: 1 })),
    ],
  },
  {
    id: 's-naledi', min: 65, max: 100, opakovat: 9, title: 'Náledí před domem',
    text: 'Chodník se leskne jako zrcadlo a rohlíky došly.',
    choices: [
      volba('Vyrazit opatrně s hůlkami', vysledek(3, '{Došel|Došla} jsi tam i zpátky. Sousedi koukali z oken jako na krasobruslení.', { stesti: 6, zdravi: 2 }),
        vysledek(1, 'Trojitý bez opory. Porota udělila sádru.', { zdravi: -15, stesti: -6 })),
      volba('Poprosit sousedy', vysledek(1, 'Kluk od sousedů přinesl rohlíky a zůstal na partii dámy.', { stesti: 7 })),
      volba('Upéct si vlastní', vysledek(1, 'Připomínaly podkovy. Tvarem i tvrdostí.', { stesti: 4, inteligence: 1 })),
    ],
  },
  {
    id: 's-univerzita', min: 65, max: 88, title: 'Univerzita třetího věku',
    text: 'Fakulta otevírá kurzy pro seniory. V první řadě už sedí paní Zdenka a má ořezané čtyři tužky.',
    choices: [
      volba('Astronomie', vysledek(1, 'Víš, kde je Jupiter. Kde jsou brýle, nevíš.', { inteligence: 9, stesti: 6, penize: -900 })),
      volba('Práce s počítačem', vysledek(1, 'Umíš poslat fotku, smajlíka i fotku smajlíka.', { inteligence: 7, stesti: 5, dite: 4, penize: -900 })),
      volba('Raději křížovky', vysledek(1, 'Řeka v Asii na dvě písmena tě nezaskočí.', { inteligence: 3, stesti: 3 })),
    ],
  },
  {
    id: 's-zahradka', min: 65, max: 92, title: 'Zahrádkářská válka',
    text: 'Tvoje dýně letos roste podezřele rychle. Pan Vopička mladší přes plot měří a mračí se.',
    choices: [
      volba('Přihlásit ji na výstavu', vysledek(2, 'Osmdesát čtyři kilo a první místo! Fotka v okresních novinách.', { stesti: 14, penize: 2000 }),
        vysledek(1, 'Dýně se cestou utrhla z vozíku a projela návsí.', { stesti: 3 })),
      volba('Uvařit polévku pro celou osadu', vysledek(1, 'Snědlo ji šedesát lidí a válka skončila příměřím.', { stesti: 11, zdravi: 2 })),
      volba('Hlídat ji v noci', vysledek(1, 'Tři noci na lehátku. Dýně přežila, záda méně.', { zdravi: -5, stesti: 4 })),
    ],
  },
  {
    id: 's-vnuk', min: 65, max: 100, opakovat: 11, title: '„Babi, dědo, potřebuju peníze“',
    text: 'V telefonu je plačtivý hlas. Prý je to tvůj vnuk, měl nehodu a kamarád si hned přijede pro hotovost.',
    choices: [
      volba('Zavěsit a zavolat rodině', vysledek(1, 'Rodina byla v pořádku a policie si poslechla celý příběh. Podvodníka chytili o dvě ulice dál.', { stesti: 7, inteligence: 2 })),
      volba('Připravit obálku', vysledek(1, 'Kamarád byl milý. Vnuk o ničem nevěděl.', { penize: -50000, stesti: -14 })),
      volba('Naplnit obálku slevovými letáky', vysledek(1, 'Policie čekala za rohem. Podvodník si čte o akci na mouku.', { stesti: 14 })),
    ],
  },
  {
    id: 's-kycel', min: 66, max: 92, title: 'Nová kyčel',
    text: 'Ortoped ukazuje snímek a nabízí termín. Kyčel prý vydrží déle než auto.',
    choices: [
      volba('Jít na operaci', vysledek(5, 'Po třech měsících chodíš bez hole a předháníš tramvaj.', { zdravi: 14, stesti: 7 }),
        vysledek(1, 'Hojilo se to dlouho a nerado. Ale chodíš.', { zdravi: -7, stesti: -4 })),
      volba('Lázně', vysledek(1, 'Tři týdny bahna, promenád a oplatek.', { zdravi: 8, stesti: 9, penize: -21000 })),
      volba('Mazat to kostivalem', vysledek(1, 'Bolí to stejně, ale voní to po babičce.', { zdravi: -5, stesti: 1 })),
    ],
  },
  {
    id: 's-pohreb', min: 68, max: 100, opakovat: 10, title: 'Černý kabát',
    text: 'Další parte ve schránce. Spolužák, se kterým jste kdysi topili učitelčinu tašku v rybníku.',
    choices: [
      volba('Jít a vyprávět o tašce', vysledek(1, 'Smutečním sálem se nesl smích. Určitě by se mu to líbilo.', { stesti: 4 })),
      volba('Zapálit svíčku doma', vysledek(1, 'Seděl{|a} jsi u okna, dokud nedohořela.', { stesti: -3 })),
      volba('Obvolat zbytek třídy', vysledek(1, 'Sešlo se vás sedm. Domluvili jste se na každý první čtvrtek.', { stesti: 9, kamaradNovy: true })),
    ],
  },
  {
    id: 's-pameti', min: 70, max: 100, title: 'Sešit s pamětmi',
    text: 'V šuplíku leží prázdný sešit. Říkáš si, že by někdo měl vědět, jak to tenkrát bylo.',
    choices: [
      volba('Sepsat to poctivě', vysledek(1, 'Dvě stě stran. U kapitoly o kaprovi se smála celá rodina.', { stesti: 13, inteligence: 4, dite: 9 })),
      volba('Trochu to přikrášlit', vysledek(1, 'V tvé verzi jsi {porazil|porazila} medvěda. Nakladatel to vydal jako román.', { stesti: 11, penize: 28000 })),
      volba('Napsat jen recepty', vysledek(1, 'Rodina se o sešit pere. Hlavně kvůli svíčkové.', { stesti: 8, dite: 7 })),
    ],
  },
  {
    id: 's-lavicka', min: 65, max: 105, opakovat: 8, title: 'Lavička v parku',
    text: 'Na tvé lavičce sedí někdo cizí. Čte tvoje noviny. No, stejné noviny.',
    choices: [
      volba('Přisednout si', vysledek(1, 'Zjistili jste, že jste kdysi bydleli ve stejné ulici. Teď je lavička vaše.', { stesti: 11, kamaradNovy: true })),
      volba('Významně kašlat', vysledek(1, 'Dostal{|a} jsi bonbon proti kašli.', { stesti: 3 })),
      volba('Najít jinou lavičku', vysledek(1, 'Nová lavička má lepší výhled na holuby i na souseda.', { stesti: 4, zdravi: 2 })),
    ],
  },
  /* ---------- Navazující příběhy: první díl ukládá stopu, další se ozve po letech ---------- */
  {
    id: 'n-spoluzak', min: 14, max: 17, title: 'Radim má malér', text: 'Spolužák Radim rozbil okno ve sborovně. Ředitel chce jméno a ty jsi {jediný|jediná}, kdo to viděl.',
    choices: [
      volba('Vzít to na sebe', vysledek(1, 'Měsíc jsi po škole {zametal|zametala} chodby. Radim ti řekl jen: „Tohle ti nezapomenu.“', { stesti: -5, prospech: -4, stopa: 'radimDluh' })),
      volba('Říct, kdo to byl', vysledek(1, 'Radima vyloučili. Na chodbě se na tebe podíval a nic neřekl.', { prospech: 3, stesti: -3, stopa: 'radimZrada' })),
      volba('Dělat, že nic nevíš', vysledek(1, 'Okno zasklili a viník se nenašel. Dodnes o něm kolují legendy.', { stesti: 2 })),
    ],
  },
  {
    id: 'n-radim-dluh', navaz: 'radimDluh', po: 12, min: 27, max: 58, title: 'Radim volá', text: '„Pamatuješ na to okno?“ Radim dnes vlastní stavební firmu a říká, že je čas vyrovnat dluh.',
    choices: [
      volba('Přijmout peníze', vysledek(1, 'Přišlo čtvrt milionu a zpráva: „Za jedno okno. S úroky.“', { penize: 250000, stesti: 12 })),
      volba('Chtít radši kontakty', vysledek(1, 'Radim tě představil lidem, kteří zvedají telefony. V práci si toho všimli.', { plat: 15, vykon: 15, povest: 15, stesti: 8 })),
      volba('Pozvat ho na pivo', vysledek(1, 'Do rána jste probrali celou třídu. Účet zaplatil on a okno symbolicky ty.', { stesti: 16, novyKamarad: true })),
    ],
  },
  {
    id: 'n-radim-zrada', navaz: 'radimZrada', po: 12, min: 27, max: 58, title: 'Za stolem sedí Radim', text: 'Přišel{|a} jsi na úřad pro povolení. Úředník zvedne hlavu od papírů. Je to Radim a pamatuje si všechno.',
    choices: [
      volba('Omluvit se po letech', vysledek(1, 'Dlouho mlčel. Pak dal razítko a řekl: „Bylo nám patnáct.“ Venku se ti dýchalo líp.', { stesti: 12 })),
      volba('Dělat, že ho neznáš', vysledek(1, 'Formulář se ztratil. Čtyřikrát.', { stesti: -9, penize: -9000 })),
      volba('Nabídnout mu obálku', vysledek(1, 'Obálku vzal, otevřel a přečetl nahlas před celou čekárnou.', { stesti: -12, penize: -5000, podezreniTise: 10 })),
    ],
  },
  {
    id: 'n-schranka', min: 8, max: 12, title: 'Schránka pro budoucnost', text: 'Se třídou zakopáváte za školou plechovku s dopisy. Co do ní dáš?',
    choices: [
      volba('Dopis {svému|svému} staršímu já', vysledek(1, 'Napsal{|a} jsi tři stránky a jeden vtip. Vykopat za třicet let.', { stesti: 4, inteligence: 2, stopa: 'schranka' })),
      volba('Nejvzácnější kartičku', vysledek(1, 'Zlatá kartička šla pod zem. Kamarádi si klepali na čelo.', { stesti: -2, stopa: 'karticka' })),
      volba('Půlku rohlíku', vysledek(1, 'Budoucnost bude mít aspoň co jíst.', { stesti: 5 })),
    ],
  },
  {
    id: 'n-dopis', navaz: 'schranka', po: 25, min: 33, max: 75, title: 'Dopis od malého já', text: 'Za školou se kope kanalizace a dělník ti nese plechovku. Uvnitř je tvůj dětský rukopis: „Doufám, že máš psa a nejsi {nudný|nudná}.“',
    choices: [
      volba('Splnit, co tam stojí', vysledek(1, 'Na seznamu byla zmrzlina k obědu, výlet k moři a nebát se. Zvládl{|a} jsi všechno za týden.', { stesti: 18, penize: -15000 })),
      volba('Odepsat a zakopat znovu', vysledek(1, 'Další dopis čeká na někoho dalšího. Vtip jsi {nechal|nechala} stejný.', { stesti: 12, inteligence: 2 })),
    ],
  },
  {
    id: 'n-karticka', navaz: 'karticka', po: 25, min: 33, max: 75, title: 'Zlatá kartička', text: 'Plechovka se našla. A sběratel z Ostravy tvrdí, že takové kartičky jsou na světě už jen tři.',
    choices: [
      volba('Prodat', vysledek(1, 'Dražba skončila na 340 000 Kč. Malé já by si klepalo na čelo.', { penize: 340000, stesti: 9 })),
      volba('Nechat si ji', vysledek(1, 'Visí v rámečku v předsíni. Občas se jí ptáš na radu.', { stesti: 14 })),
    ],
  },
  {
    id: 'n-nehoda', min: 19, max: 38, title: 'Světla v příkopu', text: 'V noci na okresce svítí z příkopu dvě světla. Auto na boku, nikde nikdo a prší.',
    choices: [
      volba('Zastavit a pomoct', vysledek((g) => 40 + g.stats.zdravi, 'Vytáhl{|a} jsi řidičku ven a {držel|držela} ji za ruku, než přijela sanitka. Jméno ses {nedozvěděl|nedozvěděla}.', { stesti: 9, zdravi: -2, stopa: 'zachrana' })),
      volba('Jen zavolat záchranku', vysledek(1, 'Zavolal{|a} jsi a {jel|jela} dál. Sanitka to stihla.', { stesti: 1 })),
      volba('Ujet, nic jsi neviděl{|a}', vysledek(1, 'Ve zprávách řekli, že kolem projelo jedno auto. Barva seděla.', { stesti: -12, stopa: 'ujeti' })),
    ],
  },
  {
    id: 'n-zachranena', navaz: 'zachrana', po: 8, min: 28, max: 80, title: 'Lékařka s jizvou', text: 'V nemocnici si tě prohlíží primářka s drobnou jizvou na čele. „Okreska, déšť, vy jste mě {držel|držela} za ruku.“',
    choices: [
      volba('Nechat se od ní vyšetřit', vysledek(1, 'Našla věc, kterou by jiní přehlédli, a vyřešila ji dřív, než začala. Jste si kvit.', { zdravi: 30, stesti: 12 })),
      volba('Jen ji obejmout', vysledek(1, 'Plakali jste oba a sestřička taky, i když nevěděla proč.', { stesti: 22 })),
    ],
  },
  {
    id: 'n-svedek', navaz: 'ujeti', po: 5, min: 25, max: 70, title: 'Obálka bez zpáteční adresy', text: 'Ve schránce je fotka tvého auta na okresce, datum a věta: „Já tam byl taky.“',
    choices: [
      volba('Zaplatit, co chce', vysledek(1, 'Osmdesát tisíc a ticho. Ticho je ale zvláštně hlasité.', { penize: -80000, stesti: -9 })),
      volba('Jít s tím na policii', vysledek(1, 'Vyděrače zadrželi a ty máš konečně venku i svůj díl pravdy. Dostal{|a} jsi pokutu.', { penize: -15000, stesti: 8 })),
      volba('Najít tu řidičku a omluvit se', vysledek(1, 'Otevřela ti. Mluvili jste dvě hodiny. Odpustila ti dřív než ty sobě.', { stesti: 15 })),
    ],
  },
  {
    id: 'n-napad', min: 20, max: 34, title: 'Bedřichova krabička', text: 'Kamarád Bedřich vymyslel krabičku, která prý sama najde ztracené ponožky. Chybí mu 60 000 Kč.', cond: (g) => g.money >= 60000,
    choices: [
      volba('Investovat za podíl', vysledek(1, 'Podepsali jste smlouvu na účtence z hospody. Bedřich slíbil, že se ozve.', { penize: -60000, stopa: 'krabicka' })),
      volba('Vysmát se mu', vysledek(1, 'Bedřich se smál taky, ale jen ústy.', { stesti: 2, stopa: 'krabickaVysmech' })),
      volba('Popřát mu štěstí', vysledek(1, 'Bedřich si vzal půjčku a prototyp. Drž mu palce.', { stesti: 3 })),
    ],
  },
  {
    id: 'n-krabicka', navaz: 'krabicka', po: 7, min: 28, max: 70, title: 'Bedřich se ozval', text: 'Po letech drží Bedřich v ruce účtenku z hospody. „Tvůj podíl. Víš, co se mezitím stalo?“',
    choices: [
      volba('Prodat podíl hned', vysledek(3, 'Krabičky se prodávají po celém světě. Za účtenku ti vyplatili dva a půl milionu.', { penize: 2500000, stesti: 25 }),
        vysledek(2, 'Krabička našla ponožky, ale nenašla zákazníky. Dostal{|a} jsi zpátky účtenku a dvě liché ponožky.', { stesti: -4 })),
      volba('Držet dál', vysledek(1, 'Za další rok přišla nabídka z Japonska. Čtyři miliony.', { penize: 4000000, stesti: 28 }),
        vysledek(2, 'Trh s ponožkami se zhroutil. Kdo by to čekal.', { stesti: -9 })),
    ],
  },
  {
    id: 'n-krabicka-vysmech', navaz: 'krabickaVysmech', po: 7, min: 28, max: 70, title: 'Tvář z obálky časopisu', text: 'Z obálky ekonomického časopisu se směje Bedřich. V rozhovoru děkuje „všem, kdo se mu smáli“.',
    choices: [
      volba('Poslat mu gratulaci', vysledek(1, 'Odepsal za minutu a přibalil krabičku. Funguje. Našla i ponožku, kterou jsi {oplakal|oplakala}.', { stesti: 9 })),
      volba('Koupit všechny výtisky v okolí', vysledek(1, 'Trafikantka si myslí, že jsi {fanoušek|fanynka}.', { penize: -1900, stesti: -6 })),
    ],
  },
  {
    id: 'n-soused', min: 20, max: 42, title: 'Pan Vlk z přízemí', text: 'Osmdesátiletý pan Vlk nezvládá schody ani nákup. Nikoho nemá a nikdy by si neřekl.',
    choices: [
      volba('Nosit mu nákupy', vysledek(1, 'Každou středu rohlíky, mléko a hodina o tom, jak se jezdilo parní lokomotivou.', { stesti: 7, stopa: 'panVlk' })),
      volba('Zavolat sociální službu', vysledek(1, 'Paní z charity je skvělá. Pan Vlk ti občas zamává z okna.', { stesti: 4 })),
      volba('Nic neřešit', vysledek(1, 'Schody zůstaly schody.', { stesti: -3 })),
    ],
  },
  {
    id: 'n-zavet', navaz: 'panVlk', po: 4, min: 24, max: 60, title: 'Závěť pana Vlka', text: 'Notářka čte závěť: „Tomu dobrému člověku ze třetího patra odkazuji chalupu po rodičích a svou píšťalku výpravčího.“',
    choices: [
      volba('Přijmout chalupu', vysledek(1, 'Zahrada zarostlá, střecha drží a v kuchyni visí jízdní řád z roku 1961. Píšťalku nosíš u klíčů.', { chalupa: true, stesti: 18 })),
      volba('Darovat ji železničnímu muzeu', vysledek(1, 'Muzeum otevřelo pokoj pana Vlka. Na ceduli je i tvoje jméno.', { stesti: 24, podpora: 10 })),
    ],
  },
  {
    id: 'n-fotka', min: 17, max: 24, title: 'Fotka z večírku', text: 'Na fotce máš na hlavě dopravní kužel, na sobě záclonu a v ruce sochu ze zámecké zahrady. Kamarád ji chce zveřejnit.',
    choices: [
      volba('Klidně, je to legrace', vysledek(1, 'Tři stovky srdíček. Internet si pamatuje všechno, ale kdo by na to myslel.', { stesti: 8, stopa: 'fotka' })),
      volba('Přesvědčit ho, ať ji smaže', vysledek(1, 'Smazal ji. Prý úplně. Prý všude.', { stesti: 1, inteligence: 2 })),
    ],
  },
  {
    id: 'n-fotka-navrat', navaz: 'fotka', po: 6, min: 24, max: 75, title: 'Kužel se vrací', text: 'Někdo vytáhl tvoji starou fotku se záclonou a kuželem. Redaktor volá a chce vyjádření do deseti minut.', cond: (g) => vFunkci(g) || Boolean(g.politika.strana) || g.slava.popularita >= 20 || Boolean(g.firma) || pracuje(g),
    choices: [
      volba('Zasmát se tomu', vysledek((g) => 40 + g.stats.stesti, 'Přišel{|a} jsi do rozhovoru s kuželem na hlavě. Národ si tě zamiloval.', { stesti: 12, podpora: 9, popularita: 9, povest: 8 }),
        vysledek(30, 'Vtip se neujal. Záclona ano, prodává se jako kostým.', { stesti: -7, podpora: -6, popularita: 4 })),
      volba('Všechno popřít', vysledek(1, 'Socha promluvila. Obrazně, ale stačilo to.', { stesti: -10, podpora: -12, popularita: -6, vykon: -8 })),
    ],
  },
  {
    id: 'n-automat', min: 8, max: 14, title: 'Věštecký automat', text: 'Automat na pouti vyplivl lístek: „Ve čtyřiceti potkáš svůj omyl.“ Nic víc.',
    choices: [
      volba('Schovat si ho', vysledek(1, 'Lístek putuje do krabičky od bonbonů. Pro jistotu.', { stesti: 2, stopa: 'vestba' })),
      volba('Hodit další minci', vysledek(1, '„Tenhle automat nevrací.“ To byla pravda.', { stesti: 3 })),
    ],
  },
  {
    id: 'n-vestba', navaz: 'vestba', po: 24, min: 38, max: 45, title: 'Svůj omyl', text: 'Na poště před tebou stojí člověk se stejným jménem, stejným datem narození a tvým balíkem v ruce.',
    choices: [
      volba('Pozvat ho na kávu', vysledek(1, 'Celý život si vás pletou úřady. Vyměnili jste si složenky, historky i čísla.', { stesti: 15, novyKamarad: true })),
      volba('Vzít si balík a odejít', vysledek(1, 'Doma jsi {zjistil|zjistila}, že byl jeho. Je v něm věštecký automat.', { stesti: 9 })),
    ],
  },
  {
    id: 'n-strom', min: 5, max: 9, title: 'Strom s dědou', text: 'Děda drží v jedné ruce rýč a v druhé proutek. „To bude jednou lípa. A bude tvoje.“',
    choices: [
      volba('Zasadit ji a zalévat', vysledek(1, 'Zalévali jste ji celé léto. Děda ti ukázal, jak ke stromu mluvit, aby to nikdo neslyšel.', { stesti: 7, stopa: 'lipa' })),
      volba('Jít radši na houpačku', vysledek(1, 'Děda ji zasadil sám. Houpačka byla taky dobrá.', { stesti: 4 })),
    ],
  },
  {
    id: 'n-lipa', navaz: 'lipa', po: 45, min: 50, max: 90, title: 'Tvoje lípa', text: 'Stojíš pod lípou, která přerostla dům. Obec ji chce kvůli parkovišti porazit.',
    choices: [
      volba('Přivázat se k ní', vysledek(1, 'Vydržel{|a} jsi dva dny, přidala se půlka obce a parkoviště je o ulici dál.', { stesti: 20, podpora: 14, zdravi: -4 })),
      volba('Sehnat jí ochranu památek', vysledek((g) => 30 + g.stats.inteligence, 'Lípa má ceduli a číslo. Děda by se smál a mluvil by s ní dál.', { stesti: 17 }),
        vysledek(20, 'Razítko přišlo o den později než pila. Ze dřeva máš lavičku.', { stesti: -9 })),
      volba('Nechat ji jít', vysledek(1, 'Odnesl{|a} sis hrst semínek. Jedno už klíčí.', { stesti: 2 })),
    ],
  },

  /* ---------- Policie ---------- */
  {
    id: 'pol-radar', obor: true, min: 19, max: 80, opakovat: 6, title: 'Plácačka u krajnice', text: 'Za zatáčkou stojí hlídka a policista s plácačkou tě zve na krajnici. Jel{|a} jsi rychleji, než bys {chtěl|chtěla} vyslovit.', cond: (g) => g.auta.length > 0 && g.flags.includes('ridicak'),
    choices: [
      volba('Přiznat to a zaplatit', vysledek(1, 'Pokuta 2 500 Kč a tři body. „Šťastnou cestu,“ řekl policista a myslel to vážně.', { penize: -2500, body: 3, stesti: -3 })),
      volba('Vymluvit se na porod', vysledek((g) => 20 + g.stats.inteligence / 2, 'Doprovodili tě k porodnici s majákem. Musel{|a} jsi tam pak hodinu sedět.', { stesti: 8 }),
        vysledek(45, '„Čí porod?“ zeptal se policista. Neměl{|a} jsi připravenou odpověď.', { penize: -5000, body: 5, stesti: -6 })),
      volba('Šlápnout na plyn', vysledek(1, 'Ujel{|a} jsi až k závorám. Vlak měl zpoždění, hlídka ne.', { penize: -25000, body: 7, podezreni: 18, stesti: -12 })),
    ],
  },
  {
    id: 'pol-tester', obor: true, min: 19, max: 80, opakovat: 10, title: 'Dýchněte si', text: 'Neděle dopoledne, hlídka a přístroj s náustkem. Včera byla oslava.', cond: (g) => g.auta.length > 0 && g.flags.includes('ridicak'),
    choices: [
      volba('Klidně dýchnout', vysledek(3, 'Nula. Policista ti dal reflexní přívěsek.', { stesti: 5 }),
        vysledek(1, 'Tři desetiny ze včerejška. Pokuta, body a dlouhá cesta domů pěšky.', { penize: -20000, body: 6, stesti: -10 })),
      volba('Odmítnout', vysledek(1, 'Odmítnutí se počítá, jako bys {nadýchal|nadýchala}. Teď už to víš.', { penize: -30000, body: 6, stesti: -9 })),
    ],
  },
  {
    id: 'pol-vloupani', obor: true, min: 20, max: 90, opakovat: 12, title: 'Vykradený byt', text: 'Dveře dokořán, šuplíky na zemi. Zmizela televize a záhadně i jedna bota.', cond: (g) => bydliSam(g),
    choices: [
      volba('Zavolat policii', vysledek(2, 'Technik sejmul otisky a za měsíc volali: televize se našla. Bota ne.', { stesti: 4, penize: -2000 }),
        vysledek(1, 'Případ odložili. Dostal{|a} jsi číslo spisu a pojišťovna vlastní.', { stesti: -7, penize: -14000 })),
      volba('Pátrat na vlastní pěst', vysledek((g) => g.stats.inteligence / 2, 'V zastavárně jsi {poznal|poznala} svou televizi. Policie si zbytek převzala i s uznáním.', { stesti: 11, inteligence: 2 }),
        vysledek(40, 'Obvinil{|a} jsi souseda. Měl alibi a teď má i advokáta.', { stesti: -9, penize: -16000 })),
    ],
  },
  {
    id: 'pol-svedek', obor: true, min: 18, max: 85, title: 'Rekognice', text: 'Policie tě zve jako svědka. Za sklem stojí šest mužů s knírem a jeden z nich vykradl trafiku.',
    choices: [
      volba('Ukázat na čtyřku', vysledek(1, 'Čtyřka byl policista, který doplňoval počet. Urazil se.', { stesti: -3 }), vysledek(1, 'Čtyřka se přiznal dřív, než jsi {dal|dala} ruku dolů.', { stesti: 7, podpora: 3 })),
      volba('Říct po pravdě, že si nejsi {jistý|jistá}', vysledek(1, 'Vyšetřovatel poděkoval. „Radši tohle než nevinný člověk v cele.“', { stesti: 4, inteligence: 2 })),
    ],
  },
  {
    id: 'pol-inspekce', obor: true, min: 20, max: 64, opakovat: 8, title: 'Inspekce na chodbě', text: 'Dva lidé v šedých sakách se ptají na tvůj případ z loňska. Chtějí vidět zápisník.', cond: jePolicista,
    choices: [
      volba('Všechno jim ukázat', vysledek((g) => 90 - g.policie.podezreni, 'Zápisník byl v pořádku. Až na kresbu velitele.', { vykon: 8, stesti: 3, podezreni: -12 }),
        vysledek((g) => g.policie.podezreni, 'Na jedné stránce chyběla obálka. Tedy zmínka o ní.', { vykon: -20, podezreni: 20, stesti: -12 })),
      volba('Ztratit zápisník', vysledek(1, 'Našli ho v tvém šuplíku. Pod nápisem „ztracený zápisník“.', { podezreni: 16, vykon: -10 })),
    ],
  },
  {
    id: 'pol-partak', obor: true, min: 20, max: 60, title: 'Parťák v průšvihu', text: 'Tvůj parťák při zásahu ztratil služební odznak. Našel ho pes. Snědl ho.', cond: jePolicista,
    choices: [
      volba('Krýt ho', vysledek(1, 'Počkali jste dva dny a příroda to vyřídila. Odznak se leskne jako nový.', { stesti: 9, podezreni: 5 })),
      volba('Nahlásit to podle předpisu', vysledek(1, 'Hlášení mělo jedenáct stran a koluje po celém kraji.', { vykon: 9, stesti: -4 })),
    ],
  },

  /* ---------- Politika ---------- */
  {
    id: 'pl-obchvat', obor: true, min: 18, max: 95, title: 'Obchvat, nebo aquapark', text: 'Rozpočet stačí na jednu věc. Řidiči troubí pod okny, děti kreslí tobogány.', cond: (g) => ['zastupitel', 'starosta'].includes(g.politika.funkce),
    choices: [
      volba('Obchvat', vysledek(1, 'Za tři roky je v obci ticho. Lidé si stěžují, že je až moc velké.', { podpora: 9, stesti: 4 })),
      volba('Aquapark', vysledek(1, 'Tobogán má jméno po tobě. Topení stojí víc než škola.', { podpora: 5, stesti: 7, kauza: 6 })),
      volba('Udělat anketu', vysledek(1, 'Zvítězila možnost „zmrzlina“, kterou tam nikdo nenapsal.', { podpora: 3, stesti: 3 })),
    ],
  },
  {
    id: 'pl-zakazka', obor: true, min: 18, max: 95, opakovat: 7, title: 'Bratranec má bagr', text: 'O městskou zakázku se hlásí tři firmy. Jedna patří tvému bratranci a její nabídka má kávovou skvrnu.', cond: vFunkci,
    choices: [
      volba('Vybrat nejlepší nabídku', vysledek(1, 'Vyhrála firma, kterou nikdo nezná. Hotovo měla o týden dřív, noviny neměly co psát.', { podpora: 7, kauza: -6 })),
      volba('Vybrat bratrance', vysledek(1, 'Bratranec poděkoval obálkou. Chodník vede do zdi.', { penize: 180000, kauza: 32, podpora: -3, podezreniTise: 14 })),
    ],
  },
  {
    id: 'pl-hlasovani', obor: true, min: 21, max: 95, opakovat: 5, title: 'Hlasování o půlnoci', text: 'Strana chce, abys zvedl{|a} ruku pro zákon, kterému nevěříš. Předseda klubu ti podává kávu i seznam volných křesel.', cond: (g) => ['poslanec', 'senator', 'ministr'].includes(g.politika.funkce),
    choices: [
      volba('Hlasovat se stranou', vysledek(1, 'Zákon prošel o jeden hlas. Ten tvůj.', { podpora: -4, stesti: -5, penize: 40000 })),
      volba('Hlasovat podle svědomí', vysledek(1, 'Předseda se na tebe týden nedívá. Voliči ano a tleskají.', { podpora: 10, stesti: 8 })),
      volba('Být zrovna na záchodě', vysledek(1, 'Kamera v kuloárech má záběr na dveře. Trval čtyřicet minut.', { podpora: -7, stesti: -2 })),
    ],
  },
  {
    id: 'pl-krize', obor: true, min: 21, max: 95, opakovat: 6, title: 'Došlo máslo', text: 'Země je bez másla. Před Úřadem vlády stojí tisíce lidí a mažou si chleba sádlem na protest.', cond: (g) => ['ministr', 'premier'].includes(g.politika.funkce),
    choices: [
      volba('Otevřít státní rezervy', vysledek(3, 'Máslo teče proudem. V rezervách bylo i z roku 1988 a nikdo nic nepoznal.', { podpora: 12, stesti: 6 }), vysledek(1, 'V rezervách byl margarín. Tohle ti národ nezapomene.', { podpora: -15, stesti: -8 })),
      volba('Namazat si před kamerami sádlo', vysledek(1, 'Gesto zabralo. Sádlo zdražilo taky.', { podpora: 6, zdravi: -3 })),
      volba('Svalit to na předchozí vládu', vysledek(1, 'Osvědčená klasika. Polovina lidí uvěřila, druhá maže dál.', { podpora: 2, kauza: 6 })),
    ],
  },
  {
    id: 'pl-hrad', obor: true, min: 40, max: 100, title: 'Milost pro medvěda', text: 'Na stole leží žádost o milost pro medvěda, který v Beskydech snědl svatební dort. Podepsalo ji 90 000 lidí.', cond: (g) => g.politika.funkce === 'prezident',
    choices: [
      volba('Udělit milost', vysledek(1, 'Medvěd je volný a nevěsta ti poslala koláčky. Zahraniční tisk je dojatý.', { podpora: 13, stesti: 13 })),
      volba('Vrátit ji k doplnění', vysledek(1, 'Medvěd se k věci nevyjádřil.', { podpora: -5, stesti: 2 })),
    ],
  },
  {
    id: 'pl-svejk', obor: true, min: 18, max: 95, title: 'Hrozí odvolání', text: 'Opozice svolala mimořádnou schůzi. Na programu jsi jen ty.', cond: (g) => vFunkci(g) && g.politika.podpora < 45,
    choices: [
      volba('Pronést řeč života', vysledek((g) => 25 + g.stats.inteligence, 'Mluvil{|a} jsi hodinu a sál zapomněl hlasovat.', { podpora: 14, stesti: 8 }), vysledek(45, 'Řeč byla dobrá. Hlasování horší.', { konecFunkce: true, stesti: -14 })),
      volba('Odstoupit se ctí', vysledek(1, 'Odešel{|a} jsi hlavním vchodem. Vrátný zasalutoval.', { konecFunkce: true, podpora: 12, kauza: -30, stesti: 3 })),
    ],
  },

  /* ---------- Armáda ---------- */
  {
    id: 'a-serzant', obor: true, min: 18, max: 60, title: 'Rotmistr Kladivo', text: 'Rotmistr našel ve tvé skříňce kaktus. „Tohle je živá bytost, vojáku! Kde má propustku?“', cond: jeVojak,
    choices: [
      volba('Vystavit kaktusu propustku', vysledek(1, 'Rotmistr ji orazítkoval. Kaktus má hodnost svobodníka.', { stesti: 11, vykon: 6 })),
      volba('Sto kliků bez řečí', vysledek(1, 'U devadesátého se přidal i rotmistr. Kaktus zůstal.', { zdravi: 5, vycvik: 6 })),
      volba('Říct, že je kolegy', vysledek(1, 'Kliky děláte oba. Kolega se s tebou týden nebaví.', { stesti: -6, zdravi: 2, vycvik: 2 })),
    ],
  },
  {
    id: 'a-tank', obor: true, min: 18, max: 60, opakovat: 12, title: 'Tank v rybníku', text: 'Při cvičení zmizel tank. Bubliny na hladině napovídají kam. Velitel se blíží.', cond: jeVojak,
    choices: [
      volba('Přiznat navigační chybu', vysledek(1, 'Velitel se zhluboka nadechl. Tank vytáhli i se sedmi kapry.', { vykon: -6, stesti: 2, vycvik: 3 })),
      volba('Vydávat ho za ponorku', vysledek((g) => 20 + g.stats.inteligence / 2, 'Generál zápis pochválil. Prý inovativní přístup.', { vykon: 18, stesti: 10 }), vysledek(45, 'Ponorky nemáme, řekl velitel. A tanky teď taky o jeden míň.', { vykon: -16, stesti: -6, penize: -20000 })),
    ],
  },
  {
    id: 'a-povolani', obor: true, min: 18, max: 58, opakovat: 7, title: 'Povolávací rozkaz', text: 'Řeky stoupají a armáda svolává zálohu. Batoh stojí v předsíni, šéf stojí v kanceláři.', cond: (g) => g.armada.zaloha && !jeVojak(g),
    choices: [
      volba('Vyrazit k pytlům s pískem', vysledek(3, 'Tři noci, čtyři tisíce pytlů a jedna zachráněná vesnice. Dostal{|a} jsi medaili i rýmu.', { medaile: 1, stesti: 13, zdravi: -4, podpora: 6, penize: 20000 }), vysledek(2, 'Hráz vydržela. Záda o něco méně.', { zdravi: -9, stesti: 8, penize: 20000 })),
      volba('Omluvit se kvůli práci', vysledek(1, 'Voda opadla bez tebe. V hospodě se na tebe chvíli dívali jinak.', { stesti: -8, zaloha: false })),
    ],
  },
  {
    id: 'a-veteran', min: 50, max: 100, title: 'Setkání veteránů', text: 'V sále kulturního domu sedí polovina tvojí staré jednotky. Druhá polovina hledá brýle.', cond: (g) => g.armada.mise > 0 && !jeVojak(g),
    choices: [
      volba('Připít na ty, co chybí', vysledek(1, 'Ticho trvalo přesně minutu. Pak někdo řekl tu historku s kaktusem.', { stesti: 13 })),
      volba('Vyprávět na základce o míru', vysledek(1, 'Děti se ptaly na tanky. Odcházely a mluvily o lidech.', { stesti: 11, inteligence: 2, podpora: 4 })),
    ],
  },
  {
    id: 'a-mobilizace', min: 18, max: 50, title: 'Stav ohrožení', text: 'Rádio hlásí napětí na hranicích Aliance a v obálce je výzva k mimořádnému cvičení. Venku je divné ticho.', cond: (g) => !g.flags.includes('trestany') && rok(g) % 7 === 0,
    choices: [
      volba('Nastoupit', vysledek(1, 'Po třech měsících napětí opadlo. Vrátil{|a} ses {jiný|jiná} a s kamarády na celý život.', { vycvik: 25, zdravi: 4, stesti: -2, penize: 70000, novyKamarad: true })),
      volba('Přihlásit se do nemocnice', vysledek(1, 'Nosil{|a} jsi nosítka, polévku i dobré zprávy. Uniforma to nebyla, služba ano.', { stesti: 8, inteligence: 2, podpora: 3 })),
      volba('Odjet k příbuzným do Rakouska', vysledek(1, 'Tři měsíce řízků a výčitek. Řízky byly výborné.', { stesti: -9, penize: -30000 })),
    ],
  },

  /* ---------- Sláva ---------- */
  {
    id: 'sl-bulvar', obor: true, min: 15, max: 90, opakovat: 5, title: 'Bulvár má fotky', text: 'Na titulní straně jsi ty, v teplákách, s rohlíkem a s nápisem: „TAKHLE DOPADL{|A}!“', cond: (g) => g.slava.popularita >= 20,
    choices: [
      volba('Vydat kolekci tepláků', vysledek(1, 'Vyprodáno za čtyři hodiny. Rohlík je v ceně.', { penizeSlava: 7000, popularita: 8, stesti: 9, zazil: 'skandal' })),
      volba('Žalovat noviny', vysledek(1, 'Vyhrál{|a} jsi omluvu. Vyšla na straně 14 pod předpovědí počasí.', { penize: -45000, popularita: 3, stesti: -2, zazil: 'skandal' })),
      volba('Zmizet na měsíc', vysledek(1, 'Tepláky vyšly z módy a skandál s nimi.', { popularita: -7, stesti: 4, zazil: 'skandal' })),
    ],
  },
  {
    id: 'sl-fanousek', obor: true, min: 13, max: 95, title: 'Největší fanoušek', text: 'Na zahradě ti stan postavil člověk, který má na lýtku tetování s tvým obličejem. Povedené zrovna není.', cond: (g) => g.slava.popularita >= 15,
    choices: [
      volba('Pozvat ho na čaj', vysledek(1, 'Je to učitel z Vysočiny a peče skvělou bábovku. Stan složil a píšete si.', { stesti: 9, popularita: 4 })),
      volba('Zavolat policii', vysledek(1, 'Odešel v klidu. Tetování si nechal předělat na ježka.', { stesti: -2 })),
    ],
  },
  {
    id: 'sl-cena', obor: true, min: 16, max: 95, opakovat: 9, title: 'Zlatý slavík, stříbrný svetr', text: 'Jsi mezi třemi nominovanými na cenu roku. Děkovnou řeč máš v kapse, druhou pro jistotu v botě.', cond: (g) => g.slava.popularita >= 45,
    choices: [
      volba('Přednést dlouhou řeč', vysledek((g) => g.slava.popularita, 'Vyhrál{|a} jsi! Řeč přerušila hudba, moderátor i požární hlásič.', { popularita: 13, stesti: 18 }), vysledek(50, 'Vyhrál někdo jiný. Řeč jsi {přednesl|přednesla} stejně, v šatně.', { stesti: -6 })),
      volba('Poslat místo sebe babičku', vysledek(1, 'Babička cenu převzala, i když nebyla její. Celá země si ji zamilovala.', { popularita: 10, stesti: 11 })),
    ],
  },

  /* ---------- Podnikání ---------- */
  {
    id: 'f-hygiena', obor: true, min: 18, max: 95, opakovat: 5, title: 'Hygiena ve dveřích', text: 'Paní s kufříkem a bílými rukavičkami přejela prstem po poličce. Prst si dlouho prohlíží.', cond: (g) => Boolean(g.firma) && Boolean(FIRMY[g.firma.typ].hygiena),
    choices: [
      volba('Provést ji vším poctivě', vysledek((g) => g.firma.kvalita, 'Jedna výtka: krájecí prkénko má moc hezkou barvu. Certifikát visí u dveří.', { povest: 12, stesti: 7 }), vysledek(45, 'V mrazáku objevila věc, kterou nikdo nedokázal pojmenovat.', { penize: -60000, povest: -14, stesti: -8 })),
      volba('Nabídnout jí výslužku', vysledek(1, 'Výslužku zapsala do protokolu. I s gramáží.', { penize: -90000, povest: -10, podezreniTise: 8, stesti: -9 })),
    ],
  },
  {
    id: 'f-kontrola', obor: true, min: 18, max: 95, opakovat: 6, title: 'Berní úřad se ptá', text: 'Úřednice rozložila tvoje účtenky na stůl a začala je skládat do tvaru otazníku.', cond: (g) => Boolean(g.firma),
    choices: [
      volba('Mít všechno v šanonu', vysledek((g) => 30 + g.stats.inteligence, 'Šanon měl barevné záložky. Úřednice si vzala jednu na památku.', { stesti: 6, povest: 4 }), vysledek(30, 'Záložky byly krásné, čísla méně.', { penize: -70000, stesti: -7 })),
      volba('Najmout poradkyni', vysledek(1, 'Poradkyně mluvila hodinu a úřednice na konci dlužila tobě.', { penize: -18000, stesti: 4 })),
      volba('Říct, že účtenky snědl pes', vysledek(1, '„Kterého roku?“ „Všechny.“', { penize: -120000, stesti: -10, podezreniTise: 10 })),
    ],
  },
  {
    id: 'f-stavka', obor: true, min: 18, max: 95, opakovat: 9, title: 'Lidé chtějí přidat', text: 'V kuchyňce visí papír: „Buď přidáte, nebo budeme pískat.“ Někdo už píská.', cond: (g) => Boolean(g.firma) && g.firma.lide >= 2,
    choices: [
      volba('Přidat všem', vysledek(1, 'Pískání přestalo a tempo se zdvojnásobilo. Dokonce i to správné.', { penize: -80000, kvalita: 12, povest: 5, stesti: 5 })),
      volba('Pískat s nimi', vysledek(1, 'Vznikl sbor. Vystupujete na firemních večírcích jiných firem.', { stesti: 9, kvalita: 3 })),
      volba('Odmítnout', vysledek(1, 'Nejlepší člověk odešel ke konkurenci. I s receptem.', { lide: -1, kvalita: -10, povest: -5 })),
    ],
  },
  {
    id: 'f-konkurence', obor: true, min: 18, max: 95, opakovat: 8, title: 'Naproti otevírá konkurence', text: 'Přes ulici svítí nový neon. Nabízejí totéž co ty, jen levněji a s balonky.', cond: (g) => Boolean(g.firma),
    choices: [
      volba('Vsadit na kvalitu', vysledek((g) => 20 + g.firma.kvalita, 'Balonky splaskly a zákazníci se vrátili. I s majitelem konkurence.', { povest: 12, stesti: 8 }), vysledek(40, 'Lidé mají rádi balonky víc, než jsi {doufal|doufala}.', { povest: -13, stesti: -5 })),
      volba('Koupit větší balonky', vysledek(1, 'Balonková válka stála majlant. Děti ti ale říkají teto nebo strejdo.', { penize: -35000, povest: 9 })),
      volba('Spojit síly', vysledek(1, 'Potřásli jste si uprostřed přechodu. Teď máte společnou slevovou kartičku.', { povest: 6, novyKamarad: true })),
    ],
  },
  {
    id: 'f-celebrita', obor: true, min: 18, max: 95, title: 'Slavný zákazník', text: 'Do dveří vešla herečka z nedělního seriálu a chce „něco obyčejného“.', cond: (g) => Boolean(g.firma) && g.firma.povest >= 50,
    choices: [
      volba('Poprosit o společnou fotku', vysledek(1, 'Fotka visí u pokladny. Fronta sahá za roh.', { povest: 14, stesti: 5 })),
      volba('Nechat ji v klidu nakoupit', vysledek(1, 'Ocenila to a za týden o tobě mluvila v televizi.', { povest: 20 })),
    ],
  },

  /* ---------- Mazlíčci ---------- */
  {
    id: 'm-gauc', obor: true, min: 4, max: 100, opakovat: 5, title: 'Kdo to udělal?', text: '{mazlicek} sedí uprostřed vycpávky, která byla ještě ráno gauč. Dívá se na tebe, jako bys to {byl|byla} ty.', cond: (g) => g.mazlicci.length > 0,
    choices: [
      volba('Vyfotit to a zasmát se', vysledek(1, 'Fotka obletěla rodinu. Gauč už ne.', { stesti: 7, mazel: 6, popularita: 3 })),
      volba('Důrazně promluvit', vysledek(1, 'Přednášku si {mazlicek} vyslechl celou. Pak se pustil do křesla.', { stesti: -4, mazel: -5 })),
      volba('Zaplatit cvičitele', vysledek(1, 'Cvičitel po hodině prohlásil, že problém je na druhém konci vodítka.', { penize: -5000, mazel: 12 })),
    ],
  },
  {
    id: 'm-nemoc', obor: true, min: 4, max: 100, opakovat: 6, title: 'Smutná čumáčková hodina', text: '{mazlicek} nežere a leží v koutě. Veterinářka se tváří vážně a drží ceník.', cond: (g) => g.mazlicci.some((m) => m.zdravi < 70),
    choices: [
      volba('Zaplatit operaci', vysledek(4, 'Za týden už zase krade ze stolu. Nikdy tě krádež víc nepotěšila.', { penize: -22000, mazelZdravi: 45, stesti: 11 }), vysledek(1, 'Operace pomohla jen trochu. Budete na sebe opatrní.', { penize: -22000, mazelZdravi: 15, stesti: -3 })),
      volba('Zkusit babský recept', vysledek(1, 'Heřmánek, teplá deka a zázrak.', { mazelZdravi: 25, stesti: 6 }), vysledek(2, 'Heřmánek vypil dědeček. Zvířeti lépe není.', { mazelZdravi: -10, stesti: -6 })),
    ],
  },
  {
    id: 'm-soutez', obor: true, min: 6, max: 95, title: 'Výstava voříšků', text: 'Místní chovatelé pořádají soutěž o nejsympatičtější zvíře okresu. {mazlicek} má dnes obzvlášť rozcuchaný den.', cond: (g) => g.mazlicci.some((m) => m.vztah >= 60),
    choices: [
      volba('Přihlásit se', vysledek(1, 'První místo! Pohár je z plastu, hrdost ze zlata.', { stesti: 13, mazel: 8, penize: 2000 }), vysledek(1, 'Porota ocenila „osobitý přístup k povelům“. Čtvrté místo ze čtyř.', { stesti: 5, mazel: 5 })),
      volba('Jít radši do parku', vysledek(1, 'Nejlepší výstava je bez poroty.', { stesti: 7, mazel: 9, zdravi: 1 })),
    ],
  },

  /* ---------- Sourozenci a přátelé ---------- */
  {
    id: 'p-sourozenec-pujcka', min: 22, max: 75, opakovat: 12, title: 'Sourozenec na lince', text: 'Tvůj sourozenec potřebuje půjčit 50 000 Kč. Prý jen do výplaty. Neřekl které.', cond: (g) => zijici(g, 'sibling').some((p) => p.age >= 18) && g.money > 50000,
    choices: [
      volba('Půjčit', vysledek(2, 'Vrátilo se všechno, i s koláčem.', { sourozenec: 14, stesti: 6 }), vysledek(1, 'Výplata se zatím nedostavila. Ani koláč.', { penize: -50000, sourozenec: 5, stesti: -5 })),
      volba('Pomoct jinak', vysledek(1, 'Sedli jste si k tabulce a našli tři zbytečná předplatná a jeden smysl života.', { sourozenec: 9, inteligence: 1, stesti: 4 })),
      volba('Odmítnout', vysledek(1, 'Na rodinné skupině je ticho. Hodně výmluvné.', { sourozenec: -16, stesti: -4 })),
    ],
  },
  {
    id: 'p-sourozenci-oslava', min: 16, max: 80, opakovat: 14, title: 'Kdo byl oblíbenější', text: 'Na rodinné oslavě padla otázka, koho měli rodiče radši. Od stolu nikdo neodejde.', cond: (g) => zijici(g, 'sibling').some((p) => p.age >= 14),
    choices: [
      volba('Vytáhnout důkazy', vysledek(1, 'Máš alba, vysvědčení i svědky. Vyhrál{|a} jsi a nikdo s tebou nemluví.', { sourozenec: -13, stesti: 3 })),
      volba('Uznat, že sourozenec', vysledek(1, 'Chvíli bylo ticho. Pak sourozenec přiznal, že si celý život myslel opak.', { sourozenec: 15, stesti: 8 })),
      volba('Říct, že pes', vysledek(1, 'Všichni souhlasili. Hádka skončila.', { sourozenec: 7, stesti: 9 })),
    ],
  },
  {
    id: 'p-kamarad-stehovani', min: 20, max: 60, opakovat: 10, title: 'Pomůžeš mi se stěhováním?', text: '{kamarad} se stěhuje z pátého patra bez výtahu. K věcem patří pianino po babičce.', cond: (g) => zijici(g, 'friend').length > 0,
    choices: [
      volba('Přijít a nosit', vysledek(3, 'Pianino je dole, záda nahoře. Ale přátelství drží.', { kamarad: 15, zdravi: -4, stesti: 5 }), vysledek(1, 'Pianino sjelo samo. Zahrálo při tom něco od Dvořáka.', { kamarad: 6, stesti: 8 })),
      volba('Objednat stěhováky', vysledek(1, '{kamarad} má v očích slzy. Stěhováci taky, kvůli pianinu.', { penize: -7000, kamarad: 11 })),
      volba('Mít ten den angínu', vysledek(1, 'Potkali jste se ten den ve frontě na zmrzlinu.', { kamarad: -18, stesti: -4 })),
    ],
  },
  {
    id: 'p-chata-parta', min: 18, max: 70, opakovat: 9, title: 'Víkend s partou', text: 'Chata, déšť, osm lidí, čtyři postele a jedna funkční sirka.', cond: (g) => zijici(g, 'friend').length > 0,
    choices: [
      volba('Vzít si na starost oheň', vysledek((g) => g.stats.inteligence, 'Jednou sirkou! Od teď ti říkají Prométheus.', { stesti: 10, kamarad: 8 }), vysledek(35, 'Sirka zhasla. Vaření nahradily brambůrky.', { stesti: 5, kamarad: 5 })),
      volba('Vymyslet hru', vysledek(1, 'Hrálo se do čtyř do rána a pravidla nikdo nepochopil.', { stesti: 9, kamarad: 9 })),
    ],
  },

  /* ---------- České reálie ---------- */
  {
    id: 'c-svj', min: 20, max: 90, opakovat: 8, title: 'Schůze SVJ', text: 'Na programu je barva fasády. Padly návrhy meruňková, lososová a „jen přes mou mrtvolu“.', cond: (g) => g.nemovitosti.some((n) => ['garsoniera', 'byt31'].includes(n.typ)),
    choices: [
      volba('Kandidovat na předsedu', vysledek((g) => 30 + g.stats.inteligence, 'Zvolen{|a}! Tvůj první zákon zakazuje kola na chodbě. Tvůj první nepřítel má kolo.', { podpora: 10, stesti: 5, penize: 12000 }), vysledek(35, 'Vyhrála paní Nováčková z přízemí. Vládne tu od roku 1994.', { stesti: -2 })),
      volba('Hlasovat pro meruňkovou', vysledek(1, 'Dům vypadá jako zákusek. Turisté si ho fotí.', { stesti: 6, domStav: 5, penize: -14000 })),
      volba('Tiše odejít zadem', vysledek(1, 'V nepřítomnosti tě zvolili domovním důvěrníkem.', { stesti: -4 })),
    ],
  },
  {
    id: 'c-dalnice', min: 20, max: 80, opakovat: 11, title: 'Zácpa na D1', text: 'Tři hodiny, dva kilometry a v protisměru to jede. Soused z vedlejšího pruhu griluje.',
    choices: [
      volba('Přidat se ke grilu', vysledek(1, 'Klobása z D1 chutná jako svoboda. Vyměnili jste si čísla.', { stesti: 9, novyKamarad: true })),
      volba('Objet to přes vesnice', vysledek(1, 'Objevil{|a} jsi čtyři kapličky, jeden zámek a konec silnice.', { stesti: 3, inteligence: 1 })),
      volba('Zpívat si', vysledek(1, 'Koncert měl úspěch až po sjezd na Velké Meziříčí.', { stesti: 6, popularita: 3 })),
    ],
  },
  {
    id: 'c-svickova', min: 12, max: 80, title: 'Spor o svíčkovou', text: 'Návštěva z ciziny si na svíčkovou nasypala hrášek. U stolu to zašumělo.',
    choices: [
      volba('S klidem vysvětlit pravidla', vysledek(1, 'Brusinka, citron, šlehačka. Návštěva dojatě přikyvuje a přidává si šest knedlíků.', { stesti: 7, inteligence: 2 })),
      volba('Ochutnat to taky tak', vysledek(1, 'Není to špatné. Nikdy to nikomu neřekneš.', { stesti: 4 })),
      volba('Odejít od stolu', vysledek(1, 'Vrátil{|a} ses po minutě. Přece jen to byla svíčková.', { stesti: 2, matka: -2 })),
    ],
  },
  {
    id: 'c-bouracka-snih', min: 6, max: 75, opakovat: 13, title: 'Napadl sníh', text: 'V noci napadlo patnáct centimetrů. Silničáři jsou zaskočení, jako každý prosinec.',
    choices: [
      volba('Odházet chodník celé ulici', vysledek(1, 'Sousedé ti nosí cukroví. Záda si berou svou daň.', { stesti: 8, zdravi: -2, podpora: 5 })),
      volba('Postavit sněhuláka', vysledek(1, 'Měl mrkev, hrnec a názor. Vydržel do čtvrtka.', { stesti: 9 })),
      volba('Zůstat pod dekou', vysledek(1, 'Nejlepší rozhodnutí roku.', { stesti: 5, zdravi: 1 })),
    ],
  },
  {
    id: 'c-burcak', min: 18, max: 85, opakovat: 10, title: 'Burčákový výlet', text: 'Moravský sklípek, sklenička zlaté limonády a vinař, který tvrdí, že „tohle je skoro mošt“.',
    choices: [
      volba('Věřit mu', vysledek(1, 'Nebyl to mošt. Ráno ses {probudil|probudila} s cimbálem v náručí.', { stesti: 10, zdravi: -6 })),
      volba('Ochutnat s mírou', vysledek(1, 'Dvě skleničky, tři písničky a domů po svých. Vinař smekl klobouk.', { stesti: 8 })),
      volba('Koupit pět litrů domů', vysledek(1, 'Lahev bouchla v kufru auta. Voní to tam doteď.', { penize: -600, stesti: 2 })),
    ],
  },
  {
    id: 'c-zahradka', min: 35, max: 64, title: 'Zahrádkářská kolonie', text: 'Uvolnila se parcela číslo 13. Předseda kolonie ti podává stanovy o devadesáti stranách.',
    choices: [
      volba('Vzít ji', vysledek(1, 'První rajče stálo v přepočtu 4 000 Kč a chutnalo jako vítězství.', { penize: -9000, stesti: 11, zdravi: 5 })),
      volba('Přečíst si nejdřív stanovy', vysledek(1, 'Na straně 61 je zakázaný smích po dvaadvacáté hodině. Radši ne.', { stesti: 2, inteligence: 3 })),
    ],
  },
  {
    id: 'c-vanocni-kapr', min: 20, max: 75, opakovat: 12, title: 'Štědrý večer, čtyři hodiny', text: 'Salát je hotový, stromek stojí, a v tu chvíli zhasne celá ulice.',
    choices: [
      volba('Večeře při svíčkách', vysledek(1, 'Smažilo se na plynovém vařiči. Nejhezčí Štědrý večer za poslední roky.', { stesti: 12, rodina: 6 })),
      volba('Jít hledat pojistky', vysledek(1, 'Potkal{|a} jsi u rozvodny celou ulici. Někdo přinesl punč a už se nešlo domů.', { stesti: 10, zdravi: -1 })),
      volba('Volat na poruchovou linku', vysledek(1, 'Jste na čísle 412. Hraje vám Rybovka.', { stesti: -3 })),
    ],
  },
  /* ---------- Dění ve světě ---------- */
  {
    id: 'w-pandemie', obor: true, svet: 'pandemie', opakovat: 8, min: 8, max: 95, title: 'Svět za oknem', text: 'Zavřené školy, hospody i hranice. Zbylo okno, lednice a ty.',
    choices: [
      volba('Šít roušky pro sousedy', vysledek(1, 'Sto čtyřicet kusů a jedna záclona obětovaná vyššímu cíli.', { stesti: 10, podpora: 4, rodina: 3 })),
      volba('Péct chleba', vysledek(1, 'Kvásek dostal jméno Jarmila. Bydlí u vás dodnes.', { stesti: 7, zdravi: -1 })),
      volba('Uspořádat tajnou oslavu', vysledek(2, 'Bylo vás osm a zpívali jste šeptem.', { stesti: 9, kamarad: 6 }), vysledek(1, 'Druhý den kašlalo osm lidí. Jeden z nich jsi ty.', { zdravi: -15, stesti: -4 })),
    ],
  },
  {
    id: 'w-krize', obor: true, svet: 'krize', opakovat: 8, min: 19, max: 64, title: 'Šetří se', text: 'Ředitelství zrušilo kávu, květiny i důvěru. Každý má navrhnout, co ještě jde oželet.',
    choices: [
      volba('Nabídnout nižší plat', vysledek(1, 'Místo je jisté. Nohy pod stolem taky, víc se jich tam nevejde.', { plat: -8, vykon: 16, stesti: -4 })),
      volba('Navrhnout zrušit ředitelství', vysledek((g) => g.stats.inteligence / 2, 'Majitel se zasmál. Pak přestal. Pak to udělal.', { vykon: 24, stesti: 14 }), vysledek(60, 'Ředitelství to nepobavilo.', { vykon: -22, stesti: 4 })),
      volba('Mlčet a mít vlastní termosku', vysledek(1, 'Termoska se stala symbolem odporu. Má ji už celé patro.', { stesti: 5 })),
    ],
  },
  {
    id: 'w-povodne', obor: true, svet: 'povodne', opakovat: 8, min: 14, max: 78, title: 'Pytle s pískem', text: 'Rozhlas prosí o každou ruku. Řeka je u mostu a most si toho všiml.',
    choices: [
      volba('Jít plnit pytle', vysledek(4, 'Šest set pytlů a hráz vydržela. S lidmi vedle tebe už se zdravíte navždy.', { stesti: 13, zdravi: -4, podpora: 7, novyKamarad: true }), vysledek(1, 'Hráz povolila v pět ráno. Zachránil{|a} jsi aspoň kroniku a kočku.', { stesti: 3, zdravi: -9, podpora: 7 })),
      volba('Vařit čaj pro hasiče', vysledek(1, 'Čtyřicet litrů a jeden hasič, který si vyžádal recept.', { stesti: 9, podpora: 3 })),
      volba('Natáčet to z balkonu', vysledek(1, 'Video vidělo půl milionu lidí. Soused, který kolem nesl kredenc, taky.', { popularita: 6, stesti: -4, podpora: -4 })),
    ],
  },
  {
    id: 'w-zlato', obor: true, svet: 'zlato', opakovat: 6, min: 6, max: 90, title: 'Kdo neskáče, není Čech', text: 'Náměstí je plné, kašna taky. Hokejisté přijedou za hodinu a cizí pán ti právě pomaloval obličej.',
    choices: [
      volba('Skákat', vysledek(1, 'Dlažba se vlnila. Seismologové volali na radnici.', { stesti: 14, zdravi: -1 })),
      volba('Vlézt na lampu', vysledek(3, 'Nejlepší výhled ve městě. A v novinách na straně dvě.', { stesti: 16, popularita: 3 }), vysledek(1, 'Lampa byla starší než republika.', { zdravi: -13, stesti: 5 })),
      volba('Prodávat vlaječky', vysledek(1, 'Koupil{|a} jsi je po deseti, {prodal|prodala} po stovce. Zlato má mnoho podob.', { penize: 14000, stesti: 6 })),
    ],
  },
  {
    id: 'w-maslo', obor: true, svet: 'maslo', opakovat: 8, min: 18, max: 90, title: 'Výprava za máslem', text: 'V Polsku je máslo o třetinu levnější. Ulice pořádá zájezd a pan Vrtílek řídí.',
    choices: [
      volba('Jet a vzít chladicí tašku', vysledek(1, 'Osmdesát kostek, dvě klobásy a zpěv od hranic až domů.', { penize: 2500, stesti: 9 })),
      volba('Přejít na margarín', vysledek(1, 'Babička se to dozvěděla. Rodinná rada zasedá v neděli.', { rodina: -4, zdravi: 1, stesti: -2 })),
      volba('Stlouct si vlastní', vysledek(1, 'Po čtyřech hodinách jsi {měl|měla} dvacet deka másla a ruce jako kovář.', { zdravi: 3, stesti: 5 })),
    ],
  },
  {
    id: 'w-blackout', obor: true, svet: 'blackout', opakovat: 8, min: 10, max: 92, title: 'Tma ve výtahu', text: 'Proud vypadl přesně mezi třetím a čtvrtým patrem. Je vás tu pět a jedna krabice s dortem.',
    choices: [
      volba('Sníst dort a vyprávět vtipy', vysledek(1, 'Vyprostili vás za tři hodiny. Nikdo nechtěl ven.', { stesti: 11, novyKamarad: true })),
      volba('Páčit dveře', vysledek((g) => g.stats.zdravi, 'Povolily! Ulice ti tleská svítilnami.', { stesti: 8, zdravi: -2, podpora: 2 }), vysledek(40, 'Dveře vydržely, záda ne.', { zdravi: -9 })),
      volba('Zpívat pro uklidnění', vysledek(1, 'Po třetí sloce začali ostatní páčit dveře sami.', { stesti: 5 })),
    ],
  },
  {
    id: 'w-ufo', obor: true, svet: 'ufo', opakovat: 8, min: 9, max: 90, title: 'Něco letí', text: 'Nad lesem visí tři světla. Houbař vedle tebe tiše odložil košík.',
    choices: [
      volba('Zamávat', vysledek(1, 'Světla dvakrát blikla. Houbař přísahá, že i pozdravila.', { stesti: 12 })),
      volba('Zavolat do televize', vysledek(1, 'Byl to dron s kamerou z té samé televize.', { popularita: 5, stesti: 3 })),
      volba('Dál sbírat houby', vysledek(1, 'Priorita je priorita. Plný košík hřibů a jeden svítil.', { stesti: 7, zdravi: 1 })),
    ],
  },
  /* ---------- Podsvětí ---------- */
  {
    id: 'g-valka', obor: true, opakovat: 5, min: 16, max: 90, cond: (g) => Boolean(g.gang), title: 'Parta z druhého břehu', text: 'Na autě máš vyškrábaný vzkaz: „Tohle je naše čtvrť.“ S pravopisnou chybou.',
    choices: [
      volba('Vrátit úder', vysledek((g) => 20 + g.gang.respekt, 'Vjeli jste jim do garáže. Doslova. Garáž je teď vaše.', { uzemi: 1, respekt: 14, podezreni: 16, spis: 'vydirani' }), vysledek(45, 'Bylo jich víc a měli hokejky.', { zdravi: -14, respekt: -10, podezreni: 8, spis: 'vydirani' })),
      volba('Sejít se na neutrální půdě', vysledek(1, 'Cukrárna, dva větrníky a dohoda: oni levá strana ulice, vy pravá. A oprava pravopisu.', { respekt: 3, stesti: 6 })),
      volba('Přenechat jim ulici', vysledek(1, 'Buřt neřekl nic. To je horší, než když křičí.', { uzemi: -1, respekt: -13 })),
    ],
  },
  {
    id: 'g-dluznik', obor: true, min: 16, max: 90, cond: (g) => Boolean(g.gang), title: 'Bývalá učitelka', text: 'Další na seznamu dlužníků je paní Malá. Učila tě číst. Poznala tě dřív než ty ji.',
    choices: [
      volba('Zaplatit dluh za ni', vysledek(1, 'Dala ti jedničku do notýsku. Poprvé v životě se ti klepou ruce z něčeho dobrého.', { penize: -45000, stesti: 15, respekt: -6 })),
      volba('Udělat svou práci', vysledek(1, 'Zaplatila v obálce od třídní fotky. Jsi na ní, druhá řada zleva.', { penize: 45000, stesti: -19, respekt: 8, podezreni: 6, spis: 'vydirani' })),
      volba('Škrtnout ji ze seznamu', vysledek(2, 'Nikdo si nevšiml. Jen Buřt, a ten mlčí, učila ho taky.', { stesti: 10 }), vysledek(1, 'Buřt si všiml. Učila ho taky, ale dala mu pětku.', { respekt: -14, zdravi: -8, stesti: 4 })),
    ],
  },
  {
    id: 'g-obed', obor: true, min: 18, max: 90, cond: (g) => Boolean(g.gang) && g.gang.hodnost >= 1, title: 'Nedělní oběd u kmotra', text: 'Svíčková, šest knedlíků a dvanáct lidí, kteří jeden druhému ochutnávají omáčku.',
    choices: [
      volba('Pochválit kuchařku', vysledek(1, 'Kuchařka je kmotrova matka. Od dneška jsi rodina.', { respekt: 13, stesti: 6 })),
      volba('Pronést přípitek na budoucnost', vysledek((g) => g.stats.inteligence, 'Dojal{|a} jsi i vyděrače z Kladna.', { respekt: 17 }), vysledek(45, 'Budoucnost je u stolu citlivé téma. Dva lidé odešli na toaletu a už se nevrátili.', { respekt: -9, stesti: -5 })),
      volba('Nesníst ani sousto', vysledek(1, 'Moudré. Urážlivé, ale moudré.', { respekt: -5, zdravi: 1 })),
    ],
  },
  /* ---------- Cizina ---------- */
  {
    id: 'z-knedliky', obor: true, opakovat: 6, min: 18, max: 95, cond: (g) => Boolean(g.cizina), title: 'Hrubá mouka neexistuje', text: 'Prošel{|a} jsi čtyři obchody. Místní znají jen dva druhy mouky a žádný z nich není na knedlíky.',
    choices: [
      volba('Vysvětlovat to rukama', vysledek(1, 'Prodavač přinesl polystyren. Popis seděl.', { stesti: 7, stesk: 4 })),
      volba('Najít český krámek', vysledek(1, 'Zvonek na dveřích, vůně kmínu a paní Alena, která sem přijela na týden v roce 1987.', { stesk: -22, stesti: 9, penize: -900 })),
      volba('Naučit se místní jídlo', vysledek(1, 'Není to špatné. Jen to v omáčce hrozně rychle mizí.', { stesk: -6, inteligence: 2 })),
    ],
  },
  {
    id: 'z-vanoce', obor: true, opakovat: 7, min: 18, max: 95, cond: (g) => Boolean(g.cizina), title: 'Vánoce přes obrazovku', text: 'Na displeji je celá rodina, stromeček a mísa se salátem. U tebe prší a kancelář má otevřeno.',
    choices: [
      volba('Koupit letenku na poslední chvíli', vysledek(3, 'Zazvonil{|a} jsi u dveří přesně k polévce. Plakal i kapr.', { penize: -14000, stesk: -45, rodina: 12, stesti: 16 }), vysledek(1, 'Let zrušili kvůli mlze. Štědrý večer na letišti, řízek od neznámé paní.', { penize: -14000, stesk: 12, stesti: -4 })),
      volba('Uspořádat Vánoce pro cizince', vysledek(1, 'Osm národností, jeden bramborový salát a hádka, kam patří hrášek.', { stesk: -16, stesti: 12, novyKamarad: true })),
      volba('Vypnout displej a jít spát', vysledek(1, 'Ráno na tebe čekalo jedenáct nepřijatých hovorů.', { stesk: 16, stesti: -9, rodina: -3 })),
    ],
  },
  {
    id: 'z-svatek', obor: true, min: 18, max: 70, cond: (g) => Boolean(g.cizina) && Boolean(g.job), title: 'Ten z východu', text: 'Kolega ti na poradě vysvětluje, co je to internet. Pomalu a nahlas.',
    choices: [
      volba('Poděkovat a opravit mu server', vysledek(1, 'Server běží, kolega mlčí a šéfka si píše tvoje jméno.', { vykon: 22, stesti: 10, stesk: -5 })),
      volba('Vysvětlit mu, co je to pivo', vysledek(1, 'Přednáška měla tři části a praktické cvičení. Teď tě zdraví první.', { stesti: 9, vykon: 4, stesk: -4, alkohol: 3 })),
      volba('Mlčky to polknout', vysledek(1, 'Večer jsi {volal|volala} domů o hodinu déle než jindy.', { stesk: 14, stesti: -8 })),
    ],
  },
  /* ---------- Závislosti ---------- */
  {
    id: 'd-lahev', obor: true, opakovat: 5, min: 18, max: 95, cond: (g) => g.zavislost.alkohol >= 45 && !g.vezeni, title: 'Láhev za prádlem', text: 'Našla se láhev ve skříni. Pak v botníku. Tu v botníku jsi {hledal|hledala} i ty.',
    choices: [
      volba('Přiznat, že je to problém', vysledek(1, 'Nejtěžší věta v životě měla čtyři slova. Potom už to šlo po schodech nahoru.', { alkohol: -30, stesti: 6, rodina: 6 })),
      volba('Slíbit, že od pondělí', vysledek(1, 'Bylo úterý.', { alkohol: 7, stesti: -5, rodina: -5 })),
      volba('Říct, že je to na čištění oken', vysledek(1, 'Okna nemáš umytá od svatby.', { alkohol: 10, rodina: -8, stesti: -3 })),
    ],
  },
  {
    id: 'd-automat', obor: true, opakovat: 5, min: 18, max: 95, cond: (g) => g.zavislost.automaty >= 45 && !g.vezeni, title: 'Poslední dvacka', text: 'Automat bliká, že už to skoro bylo. Peníze na nájem jsou v kapse a kapsa je najednou lehká.',
    choices: [
      volba('Odejít a zavolat na linku pomoci', vysledek(1, 'Paní na lince mluvila klidně a znala ten zvuk mincí taky.', { automaty: -32, stesti: 7 })),
      volba('Ještě jednou', vysledek(1, 'Třešně, třešně, citron. Vždycky ten citron.', { penize: [-60000, -18000], automaty: 9, stesti: -11 }), vysledek(0.15, 'Tři sedmičky! Paní u baru zazvonila. Nejhorší výhra, jaká tě mohla potkat.', { penize: 90000, automaty: 18, stesti: 9 })),
      volba('Kopnout do něj', vysledek(1, 'Automat zablikal. Palec taky.', { zdravi: -4, automaty: -6, stesti: 3 })),
    ],
  },
  /* ---------- Soudy a sport ---------- */
  {
    id: 'j-soused-zaluje', obor: true, opakovat: 12, min: 22, max: 90, cond: (g) => !g.spor && SPORY.plot.kdy(g), title: 'Doporučený dopis', text: 'Soused Vaněk tě žaluje. Tvoje jabloň mu prý vědomě stíní na rajčata.',
    choices: [
      volba('Jít do toho', vysledek(1, 'Máš advokátní poradnu na rychlé volbě a jabloň jako svědka.', { spor: 'plot:branim', stesti: -4 })),
      volba('Přinést mu košík jablek', vysledek(3, 'Vaněk žalobu stáhl. Jablka prý byla dobrá, ale rajčata by byla lepší.', { stesti: 8 }), vysledek(1, 'Jablka přiložil ke spisu.', { spor: 'plot:branim' })),
      volba('Strom porazit', vysledek(1, 'Rajčata mají slunce, ty máš pařez a pocit porážky.', { stesti: -10, domStav: -3 })),
    ],
  },
  {
    id: 'sl-penalta', obor: true, min: 11, max: 18, cond: (g) => g.flags.includes('fotbal'), title: 'Finále krajského přeboru', text: 'Penaltový rozstřel. Trenér se rozhlédl a všichni kromě tebe si zavazují tkaničky.',
    choices: [
      volba('Jít kopat', vysledek(1, 'Položil{|a} sis míč. Tribuna ztichla, i teta s trumpetou.', { hra: 'penalty' })),
      volba('Taky si zavázat tkaničky', vysledek(1, 'Kopal brankář. Prohráli jste, ale tkaničky držely.', { stesti: -6 })),
    ],
  },
];

// Milníky: přijdou v pevně daný čas a mají přednost před náhodnou událostí
const MILESTONES = [
  {
    id: 'dedicove', title: 'Boj o příborník', text: 'Závěť se nenašla, zato se našli sourozenci. Sedíte u jednoho stolu, uprostřed leží klíče a nikdo se jich nechce dotknout první.',
    choices: [
      volba('Rozdělit všechno na půl', vysledek(1, 'Trvalo to jedno odpoledne a dvě bábovky. Odcházeli jste jako rodina.', { dedictviDil: 0.5, sourozenci: 24, stesti: 9, povestRodu: 7 })),
      volba('Nechat si všechno', vysledek(1, 'Klíče jsou tvoje. Na příští Vánoce ale prostři jen pro sebe.', { sourozenci: -42, stesti: -6, povestRodu: -9 })),
      volba('Losovat z hrnce', vysledek(1, 'Vytáhl{|a} jsi první. A pak zase první. Nikdo netuší, kdo lístky psal.', { dedictviDil: 0.25, sourozenci: -4, stesti: 6 }), vysledek(1, 'Vytáhl{|a} jsi příborník a pantofle. Peníze odjely jiným autem.', { dedictviDil: 0.7, sourozenci: 10, stesti: 3 })),
    ],
  },
  {
    id: 'vyber-stredni', title: 'Kam po základce?',
    text: 'Základní škola je za tebou a na stole leží přihláška. Kam ji pošleš? O přijetí rozhodne tvůj prospěch.',
    choices: [
      volba('Gymnázium (4 roky, maturita)',
        vysledek((g) => Math.max(3, g.school.prospech * 1.5 - 40), 'Přijali tě na gymnázium! Od září tě čeká latina a existenciální krize.', { stesti: 8, nastup: 'gymnazium' }),
        vysledek((g) => Math.max(3, 90 - g.school.prospech), 'Na gympl to o pár bodů nevyšlo. Přijali tě na průmyslovku, kde měli ještě volno.', { stesti: -6, nastup: 'prumyslovka' })),
      volba('Odborná škola (4 roky, maturita)', vysledek(1, 'Odborná škola to bude. Zbývá vybrat obor, u kterého v patnácti tušíš, co budeš chtít v padesáti.', { stesti: 5, nastup: 'prumyslovka', dalsi: 'vyber-obor' })),
      volba('Učiliště (3 roky, výuční list)', vysledek(1, 'Řemeslo má zlaté dno a prázdné kalendáře nemá nikdo. Teď ještě které.', { stesti: 5, nastup: 'uciliste', dalsi: 'vyber-remeslo' })),
      volba('Už žádná škola', vysledek(1, 'Školní docházku máš splněnou a dál studovat nehodláš. Rodiče počítají do deseti.', { stesti: 4, otec: -10, matka: -10, nastup: null })),
    ],
  },
  {
    id: 'vyber-obor', title: 'Který obor?', text: 'Čtyři obory, čtyři dny otevřených dveří. Všude slíbili moderní učebny a všude voní jídelna.',
    choices: [
      volba('Průmyslovka', vysledek(1, 'Pravítko, multimetr a sny o vlastních robotech. Otevře techniku, sítě i elektro.', { stesti: 4, obor: 'prumyslovka' })),
      volba('Obchodní akademie', vysledek(1, 'Účetnictví, psaní všemi deseti a učitelka, která nosí kostým i na túru. Otevře finance.', { stesti: 4, obor: 'obchodka' })),
      volba('Zdravotnická škola', vysledek(1, 'První den tě obvázali tak důkladně, že jsi {nestihl|nestihla} autobus. Otevře nemocnici i sanitku.', { stesti: 4, obor: 'zdravka' })),
      volba('Umělecká škola', vysledek(1, 'Třída má dvanáct lidí a čtrnáct stylů oblékání. Otevře focení a zakázky.', { stesti: 6, obor: 'umelecka' })),
    ],
  },
  {
    id: 'vyber-remeslo', title: 'Které řemeslo?', text: 'Mistři stojí v řadě a každý tvrdí, že bez jeho řemesla by se svět zastavil. Všichni mají pravdu.',
    choices: [
      volba('Kuchař a číšník', vysledek(1, 'První svíčková byla spíš polévka. Druhá už měla knedlík.', { stesti: 4, obor: 'kuchar' })),
      volba('Elektrikář', vysledek(1, 'Mistr má jedno pravidlo: nejdřív vypnout. Druhé pravidlo už nikdo nepotřebuje.', { stesti: 4, obor: 'elektro' })),
      volba('Automechanik', vysledek(1, 'Montérky, olej a auto, které bylo starší než učitel.', { stesti: 4, obor: 'auto' })),
      volba('Truhlář a stavební řemesla', vysledek(1, 'První stolička se kývala. Tvrdíš, že je houpací.', { stesti: 4, obor: 'stavba' })),
      volba('Kadeřnictví', vysledek(1, 'Cvičná hlava Libuše má za sebou těžké ráno.', { stesti: 4, obor: 'krasa' })),
    ],
  },
  {
    id: 'zkouska-maturita', title: 'Maturita',
    text: 'Zelené sukno, chlebíčky pro komisi a před tebou losování otázek. Svaťák rozhodl skoro o všem.',
    choices: [
      volba('Učit se celý svaťák',
        vysledek((g) => 40 + g.school.prospech + g.stats.inteligence, '{Odmaturoval|Odmaturovala} jsi! Vytáhl{|a} sis otázku, kterou jsi {uměl|uměla} i pozpátku.', { stesti: 14, inteligence: 5, otec: 8, matka: 8, slozenaZkouska: true }),
        vysledek(20, 'Okno. Úplné okno. Komise byla hodná, ale v září jdeš znovu.', { stesti: -12, neslozenaZkouska: true })),
      volba('Naučit se jen polovinu otázek',
        vysledek((g) => 20 + g.school.prospech, 'Vylosoval{|a} sis tu správnou polovinu. {Odmaturoval|Odmaturovala} jsi se štěstím a trojkou.', { stesti: 12, otec: 6, matka: 6, slozenaZkouska: true }),
        vysledek(65, 'Vylosoval{|a} sis tu druhou polovinu. Uvidíte se u opravného termínu.', { stesti: -11, neslozenaZkouska: true })),
      volba('Spolehnout se na výmluvnost',
        vysledek((g) => g.stats.inteligence * 0.7 + g.school.prospech * 0.3, 'Dvacet minut jsi {mluvil|mluvila} o všem kromě otázky. Komise byla tak ohromená, že ti maturitu dala.', { stesti: 14, slozenaZkouska: true }),
        vysledek(90, 'Předseda komise se zeptal na jméno autora. A tím to skončilo.', { stesti: -10, neslozenaZkouska: true })),
    ],
  },
  {
    id: 'zkouska-vyucen', title: 'Závěrečné zkoušky',
    text: 'Praktická část na dílně, mistr s blokem a výrobek, který musí hlavně držet pohromadě.',
    choices: [
      volba('Pracovat pečlivě', vysledek(6, 'Mistr výrobek obrátil, poklepal na něj a kývl. Výuční list je tvůj!', { stesti: 12, otec: 6, matka: 6, slozenaZkouska: true }),
        vysledek((g) => Math.max(0.2, 2 - g.school.prospech / 40), 'Výrobek byl krásný. Bohužel vzhůru nohama. Opravný termín za rok.', { stesti: -9, neslozenaZkouska: true })),
      volba('Mít to rychle za sebou', vysledek((g) => 20 + g.school.prospech, 'Hotovo první a prošlo to! Výuční list v kapse, volné odpoledne k tomu.', { stesti: 13, slozenaZkouska: true }),
        vysledek(45, 'Rozpadlo se to ve chvíli, kdy mistr zavřel dveře. Opravný termín za rok.', { stesti: -9, neslozenaZkouska: true })),
      volba('Přinést mistrovi slivovici', vysledek(2, 'Mistr lahev s díky odmítl a pak ti velmi trpělivě poradil. Výuční list máš.', { stesti: 10, penize: -300, slozenaZkouska: true }),
        vysledek(1, 'Lahev zabavil zástupce ředitele. Zkoušku budeš opakovat.', { stesti: -10, penize: -300, neslozenaZkouska: true })),
    ],
  },
  {
    id: 'statnice', title: 'Státnice',
    text: 'Komise v talárech, sklenice vody a otázka, kterou sis {nechal|nechala} na poslední večer. Tak pojďme na to.',
    choices: [
      volba('Měsíc nevyjít z pokoje',
        vysledek((g) => 40 + g.school.prospech + g.stats.inteligence, 'Hotovo! Titul je tvůj a {matka} ho už píše na zvonek.', { stesti: 16, inteligence: 4, zdravi: -4, matka: 8, otec: 8, slozenaZkouska: true }),
        vysledek(22, 'Vyčerpání zvítězilo. Usnul{|a} jsi uprostřed odpovědi. Opravný termín za rok.', { stesti: -13, zdravi: -5, neslozenaZkouska: true })),
      volba('Učit se podle otázek starších ročníků',
        vysledek((g) => 25 + g.school.prospech, 'Otázky seděly do puntíku. Titul v kapse, promoce v aule, chlebíčky v babičce.', { stesti: 15, matka: 7, otec: 7, slozenaZkouska: true }),
        vysledek(50, 'Letos otázky změnili. Poprvé za čtrnáct let. Opravný termín za rok.', { stesti: -12, neslozenaZkouska: true })),
      volba('Vsadit na šarm a sako',
        vysledek((g) => (g.stats.vzhled + g.school.prospech) / 2, 'Sako udělalo dojem, zbytek dořekly ruce. Titul máš!', { stesti: 15, slozenaZkouska: true }),
        vysledek(70, 'Předseda pochválil sako a dal ti nedostatečně. Opravný termín za rok.', { stesti: -11, neslozenaZkouska: true })),
    ],
  },
  {
    id: 'zasnuby', title: 'Ruku, nebo život',
    text: 'Klečíš na jednom koleni, {partner} se tváří překvapeně a pán od vedle to natáčí. Jaký prsten je v krabičce?',
    choices: [
      volba('Skromný za 6 000 Kč', vysledek((g) => vztahPartner(g) * 1.2 - 20, '„Ano!“ Kamínek je malý, slzy velké. Jste zasnoubení.', { partner: 10, stesti: 14, penize: -6000, zasnoubeni: true }),
        vysledek((g) => 110 - vztahPartner(g), '„Ještě ne.“ Dvě slova, která váží víc než prsten.', { partner: -10, stesti: -13, penize: -6000 })),
      volba('Pořádný za 45 000 Kč', vysledek((g) => vztahPartner(g) * 1.6 - 15, '„Ano!“ Prsten je vidět i z protějšího břehu. Jste zasnoubení.', { partner: 13, stesti: 15, penize: -45000, zasnoubeni: true }),
        vysledek((g) => 100 - vztahPartner(g), '„Prsten je krásný, ale ne.“ Klenotník ho vzal zpátky za polovinu.', { partner: -10, stesti: -14, penize: -22000 })),
      volba('Z automatu za dvacku', vysledek((g) => vztahPartner(g) - 25, '„Ano, ty blázne!“ Plastový prsten svítí ve tmě. Jste zasnoubení.', { partner: 12, stesti: 17, penize: -20, zasnoubeni: true }),
        vysledek((g) => 120 - vztahPartner(g), 'Vtip se neujal. Prsten navíc zabarvil prst dozelena.', { partner: -14, stesti: -10, penize: -20 })),
    ],
  },
  {
    id: 'svatba', title: 'Svatba',
    text: '{partner} listuje katalogem, rodina telefonuje, kdo koho nesmí potkat. Jaká ta svatba bude?',
    choices: [
      volba('Radnice a guláš (18 000 Kč)', vysledek(1, 'Jste svoji! Starosta si spletl jméno, guláš byl vynikající.', { stesti: 15, partner: 10, penize: -18000, svatba: true })),
      volba('Stodola s kapelou (160 000 Kč)', vysledek(1, 'Jste svoji! Tančilo se do rána a strýc Milan spal v seně.', { stesti: 19, partner: 14, penize: -160000, svatba: true })),
      volba('Zámek a bílí koně (480 000 Kč)', vysledek(4, 'Jste svoji! Fotky vypadají jako z pohádky, výpis z účtu jako z hororu.', { stesti: 23, partner: 18, vzhled: 2, penize: -480000, svatba: true }),
        vysledek(1, 'Jste svoji! Kůň sice snědl svatební kytici, ale o to víc se o tom mluví.', { stesti: 20, partner: 12, penize: -480000, svatba: true })),
      volba('Ještě to odložit', vysledek(1, 'Termín se posunul na neurčito. Teta už má ale šaty.', { partner: -9, stesti: -4 })),
    ],
  },
  {
    id: 'rozvod', title: 'Rozvod',
    text: 'Dvě kopie papírů, dvě propisky a jeden konferenční stolek, na kterém se nemůžete shodnout.',
    choices: [
      volba('Dohodnout se v klidu', vysledek(1, 'Rozdělili jste se napůl a na chodbě jste se objali. Dospělý konec.', { stesti: -14, rozvod: 0.4 })),
      volba('Najmout ostrou advokátku', vysledek((g) => g.stats.inteligence, 'Advokátka zachránila většinu úspor. Účet za ni taky nebyl malý.', { stesti: -16, penize: -70000, rozvod: 0.15 }),
        vysledek(55, 'Druhá strana měla ještě ostřejší.', { stesti: -22, penize: -70000, rozvod: 0.55 })),
      volba('Roztrhat papíry a zkusit to znovu', vysledek((g) => 20 + vztahPartner(g), 'Začali jste chodit na procházky. A pak i domů.', { stesti: 8, partner: 24 }),
        vysledek(50, 'Papíry šly vytisknout znovu.', { stesti: -18, rozvod: 0.4 })),
    ],
  },
  {
    id: 'zlocin-kapsa', title: 'Kapsář ve špičce',
    text: 'Přecpaná tramvaj, cizí kabelka na dosah a srdce až v krku. Pořád se dá vystoupit.',
    choices: [
      volba('Zkusit to', vysledek((g) => 45 + g.stats.inteligence / 2, 'Vystupuješ s cizí peněženkou. Je v ní i fotka vnoučat.', { penize: [800, 6500], stesti: -3, zlocin: true }),
        vysledek(45, '„To je moje ruka, nebo vaše?“ Držel tě řidič i půlka vozu, dokud nepřijela hlídka.', { stesti: -12, zlocin: true, zatceni: 'kapsa' })),
      volba('Vybrat si turistu s batohem', vysledek((g) => 35 + g.stats.inteligence / 2, 'V batohu byl foťák a tři magnety z Karlštejna.', { penize: [3000, 12000], stesti: -3, zlocin: true }),
        vysledek(60, 'Turista byl policista v civilu. Na dovolené, ale svědomitý.', { stesti: -13, zlocin: true, zatceni: 'kapsa' })),
      volba('Radši vystoupit', vysledek(1, 'Vystoupil{|a} jsi o zastávku dřív a {šel|šla} pěšky. Lehčí o jeden hloupý nápad.', { stesti: 3, zdravi: 1 })),
    ],
  },
  {
    id: 'zlocin-auto', title: 'Cizí klíčky',
    text: 'Je noc, ulice je prázdná a naproti stojí auto, které není tvoje. V břiše máš uzel.',
    choices: [
      volba('Sebrat rodinné kombi', vysledek((g) => 35 + g.stats.inteligence / 2, 'Překupník neřekl ani slovo a vyplatil tě. Vzadu zůstala dětská sedačka, na kterou pořád myslíš.', { penize: [45000, 110000], stesti: -7, zlocin: true }),
        vysledek(55, 'Alarm hrál polku. Policie přijela na druhou sloku.', { stesti: -15, zlocin: true, zatceni: 'auto' })),
      volba('Sebrat luxusní limuzínu', vysledek((g) => 15 + g.stats.inteligence / 2, 'Limuzína zmizela v noci a s ní i tvůj klid. Peníze ale přišly.', { penize: [250000, 600000], stesti: -4, zlocin: true }),
        vysledek(85, 'Limuzína se sama zamkla, zavolala majiteli a pustila ti uklidňující hudbu.', { stesti: -17, zlocin: true, zatceni: 'auto' })),
      volba('Jít domů spát', vysledek(1, 'Ráno auto odváželo dvě děti do školky. Dobře, že tam stálo.', { stesti: 5 })),
    ],
  },
  {
    id: 'zlocin-banka', title: 'Banka na náměstí',
    text: 'Stojíš před bankou s punčochou v kapse. Za sklem sedí paní, která má na stole kaktus a hrnek „Nejlepší babička“.',
    choices: [
      volba('Vejít dovnitř', vysledek((g) => 8 + g.stats.inteligence / 3, '{Vyšel|Vyšla} jsi s taškou plnou peněz. Od té doby se otáčíš za každou sirénou.', { penize: [900000, 4200000], stesti: -9, zlocin: true }),
        vysledek(80, 'Punčocha byla neprůhledná. Narazil{|a} jsi do prosklených dveří a zásahovka tě musela probudit.', { stesti: -20, zdravi: -6, zlocin: true, zatceni: 'banka' })),
      volba('Podstrčit výhružný lístek', vysledek((g) => 5 + g.stats.inteligence / 3, 'Paní lístek přečetla a tašku naplnila. Peníze máš, spánek ne.', { penize: [500000, 2400000], stesti: -10, zlocin: true }),
        vysledek(85, 'Napsal{|a} jsi ho na zadní stranu vlastní vizitky.', { stesti: -20, zlocin: true, zatceni: 'banka' })),
      volba('Založit si spořicí účet', vysledek(1, 'Paní s kaktusem ti nabídla čtyři procenta a bonbon. Nejlepší nápad dne.', { stesti: 7, inteligence: 2, penize: 500 })),
    ],
  },
  {
    id: 'zlocin-vloupani', title: 'Cizí okno', text: 'Vila je tmavá, okno pootevřené a na rohožce stojí „Vítejte“.',
    choices: [
      volba('Odemknout zadní dveře paklíčem', vysledek(1, 'Obešel{|a} jsi dům. Zadní dveře mají starý zámek a ty máš čas.', { hra: 'zamek' })),
      volba('Vlézt dovnitř oknem', vysledek((g) => 28 + g.stats.inteligence / 2, 'Odnášíš šperky a stříbrné příbory. Kočka tě celou dobu sledovala.', { penize: [60000, 190000], stesti: -6, zlocin: true }),
        vysledek(60, 'Kočka zmáčkla alarm. Nikdo ti to nevěřil, ani v protokolu.', { stesti: -14, zlocin: true, zatceni: 'vloupani' })),
      volba('Zavřít okno a jít domů', vysledek(1, 'V noci pršelo. Zachránil{|a} jsi jim parkety a sebe taky.', { stesti: 5 })),
    ],
  },
  {
    id: 'zlocin-podvod', title: 'E-shop bez zboží', text: 'Máš web, logo a fotky mixérů. Mixéry nemáš. Objednávky už chodí.',
    choices: [
      volba('Nechat si peníze', vysledek((g) => 20 + g.stats.inteligence * 0.7, 'Peníze přišly, mixéry neodešly. Jedna paní ti napsala, že ho chtěla pro vnučku.', { penize: [120000, 420000], stesti: -10, zlocin: true }),
        vysledek(55, 'Jedna z objednávek byla od policejní kantýny.', { stesti: -15, zlocin: true, zatceni: 'podvod' })),
      volba('Vrátit všem peníze', vysledek(1, 'Vrátil{|a} jsi všechno do koruny. Tři lidé ti přesto poslali poděkování za milou komunikaci.', { stesti: 7 })),
    ],
  },
  {
    id: 'pozustalost', title: 'Dědictví po rodičích', text: 'Sedíte se sourozenci u notáře. Na stole leží úspory, album a hodiny s kukačkou, které chtějí všichni.',
    choices: [
      volba('Rozdělit rovným dílem', vysledek(1, 'Peníze na díly, album každý na měsíc. Kukačka se losovala.', { dedictvi: 1, sourozenec: 10, stesti: 4 })),
      volba('Hádat se o každou lžičku', vysledek(1, 'Získal{|a} jsi víc peněz i lžiček. Sourozence jsi {ztratil|ztratila} někde u příborníku.', { dedictvi: 1.6, sourozenec: -40, stesti: -10 })),
      volba('Nechat všechno sourozencům', vysledek(1, 'Vzal{|a} sis jen hodiny. Každou hodinu ti připomenou, že to bylo správně.', { sourozenec: 28, stesti: 9 })),
    ],
  },
  {
    id: 'pozustalost-sam', title: 'Dědictví po rodičích', text: 'Notářka ti posouvá obálku a krabici od bot. V krabici jsou všechny tvoje dětské výkresy.',
    choices: [
      volba('Nechat si výkresy i úspory', vysledek(1, 'Úspory šly na účet, výkresy na zeď.', { dedictvi: 1, stesti: 5 })),
      volba('Dát část peněz na hospic', vysledek(1, 'Přišel děkovný dopis. Je v krabici, hned vedle výkresů.', { dedictvi: 0.6, stesti: 14 })),
    ],
  },
  {
    id: 'kauza', title: 'Novináři mají dokumenty', text: 'Tvoje jméno je na každé titulní straně a před domem stojí tři přenosové vozy. Jeden parkuje na záhonu.',
    choices: [
      volba('Odstoupit', vysledek(1, 'Složil{|a} jsi funkci. Za týden se řešilo zase počasí.', { konecFunkce: true, kauza: -70, stesti: -8, podpora: -5, zazil: 'skandal' })),
      volba('Říct, že je to účelové', vysledek((g) => g.politika.podpora, 'Slovo „účelové“ zaznělo čtyřicetkrát. Zabralo to.', { kauza: -30, podpora: -8, zazil: 'skandal' }),
        vysledek(55, 'Účelové to bylo. Účelem byla pravda. Spis převzala policie.', { konecFunkce: true, kauza: -60, podpora: -25, stesti: -16, vysetrovat: 'korupce' })),
      volba('Omluvit se a všechno vrátit', vysledek(1, 'Taková věc se tu ještě nestala. Lidé chvíli nevěděli, co s tím.', { kauza: -60, podpora: 6, penize: -200000, stesti: 5, zazil: 'skandal' })),
    ],
  },
  {
    id: 'krach', title: 'Firma na dně', text: 'Účet je prázdný, dodavatelé stojí ve frontě a kávovar si odnesl exekutor. I s kávou.',
    choices: [
      volba('Vyhlásit konkurz', vysledek(1, 'Zamkl{|a} jsi naposledy. Klíč je lehčí, než by člověk čekat.', { konecFirmy: true, stesti: -16, zazil: 'krach' })),
      volba('Nalít do ní poslední úspory', vysledek(1, 'Půl roku na suchých rohlících a čísla se otočila. Tahle firma má devět životů, spotřebováno: jeden.', { penize: -150000, povest: 18, kvalita: 10, stesti: 4 }),
        vysledek(1, 'Úspory zmizely stejnou cestou jako kávovar.', { penize: -150000, konecFirmy: true, stesti: -20, zazil: 'krach' })),
    ],
  },
  {
    id: 'opatrovnictvi', title: 'S kým budou děti', text: 'Soudkyně, dvě židle proti sobě a paní z úřadu, která kreslí domečky. Jde o to nejdůležitější.',
    choices: [
      volba('Navrhnout střídavou péči', vysledek(1, 'Týden u tebe, týden tam. Děti mají dva pokojíčky a jeden batoh, který už zná cestu sám.', { pece: 'stridava', stesti: 3 })),
      volba('Bojovat o výhradní péči', vysledek((g) => 20 + g.stats.stesti / 2 + (g.flags.includes('trestany') ? -25 : 0) - g.zavislost.alkohol / 2, 'Děti zůstávají u tebe. Večer jste snědli palačinky k večeři a nikdo nic nenamítal.', { pece: 'moje', stesti: 9, penize: -40000 }), vysledek(45, 'Soudkyně rozhodla jinak. Vídáte se každý druhý víkend.', { pece: 'druha', stesti: -16, penize: -40000 })),
      volba('Přenechat je druhé straně', vysledek(1, 'Víkendy, výživné a kreslené obrázky poštou.', { pece: 'druha', stesti: -9 })),
    ],
  },
];

const EVENT_INDEX = Object.fromEntries([...EVENTS, ...MILESTONES, ...INICIATIVY, ...LIDE_UDALOSTI.map((e) => ({ ...e, osoba: ['znamy'] })), ...NAJEM_UDALOSTI.map((e) => ({ ...e, misto: true })), ...STAVBA_UDALOSTI.map((e) => ({ ...e, misto: true }))].map((e) => [e.id, e]));

/* =====================================================================================
   2) HERNÍ LOGIKA (čisté funkce, bez Reactu)
   ===================================================================================== */

const PRAZDNA_SKOLA = { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 };
const novyRok = () => ({ pohovory: [], interakce: {}, aktivity: [], lekar: [], loterie: {}, vezeni: [], seznamka: null, bazar: makeCarOffers(), hotovo: [], kroky: [], hlas: [], protekce: 0, pozemky: vytvorNabidkuPozemku(), zajemci: {}, urad: null });
function vytvorNabidkuPozemku() {
  const typy = Object.keys(POZEMKY);
  const start = rand(0, typy.length - 1);
  const krok = rand(1, 2);
  return [0, 1, 2].map((i) => ({ id: newId(), typ: typy[(start + i * krok) % typy.length], koef: rand(84, 118) / 100 }));
}
const NOVA_POLE = () => ({
  fronta: [], hleda: null, tehotenstvi: null, auta: [], nemovitosti: [], domov: null, nemoci: [], vezeni: null, zlociny: 0, trestLet: 0, kariera: null, predci: [], generace: 1,
  job: null, housing: 'rodice', degrees: [], yearly: novyRok(), eventAges: {}, bilance: null, pension: 0, lastPlat: 0,
  rokNarozeni: START_YEAR, vysluha: 0, stopy: {}, zazil: [], pujcky: [], mazlicci: [], firma: null, investice: { sporeni: 0, akcie: 0, krypto: 0, stryc: 0 }, vyzva: null, vyzvaStav: null, zapsano: false,
  policie: { podezreni: 0, spis: null, vysetrovani: null, body: 0, podminka: 0, posledni: 0, informator: false, vyreseno: 0, pripady: [], specializace: 'dopravka' },
  politika: { strana: null, tema: null, podpora: 0, kauza: 0, funkce: null, mandatDo: null, sluzba: 0, nejvyssi: null, obdobiNaHrade: 0, vlada: null, preference: novePreference(), hlasy: {} },
  armada: { vycvik: 0, utvar: 'pechota', zaloha: false, mise: 0, medaile: 0 },
  slava: { obor: null, popularita: 0, vrchol: 0, roky: 0 },
  obtiznost: 'normalni', denni: null, svet: { udalost: null, konec: 0, minule: [] }, zavislost: { alkohol: 0, automaty: 0 }, pojisteni: { zivotni: false, zdravotni: false },
  gang: null, cizina: null, procestovano: [], spor: null,
  parta: null, prvniLaska: null, rodneMesto: null, doplnky: [], zahrada: { uroven: 0 }, zavet: null, rod: { povest: 45, sidlo: null, vlastnosti: [] },
  loni: [], opakovani: [], triumf: null, prehmat: null, scenar: null, scenarStav: null,
  pozemky: [], spravce: false,
  znami: [], drby: [], okoli: { trida: null, pracoviste: null, adresa: null },
  stredni: [], kurzy: [], praxeVedle: {}, pasivni: [],
  chvile: [], chvileVidel: [], hlasNe: {}, hlasLoni: [],
});

const rand = (min, max) => Math.floor(nahoda() * (max - min + 1)) + min;
const pick = (list) => list[Math.floor(nahoda() * list.length)];
const clamp = (v, min = 0, max = 100) => Math.min(max, Math.max(min, v));
const formatKc = (n) => `${Math.round(n).toLocaleString('cs-CZ')}\u00a0Kč`;
const yearsLabel = (n) => (n === 1 ? '1 rok' : n >= 2 && n <= 4 ? `${n} roky` : `${n} let`);
const yearsGen = (n) => (n === 1 ? '1 roku' : `${n} let`);
const newId = () => Math.random().toString(36).slice(2, 10);

function rodic(g, role) {
  const person = g.people.find((p) => p.role === role && p.alive);
  return person ? person.relation : 0;
}

function pickWeighted(outcomes, g) {
  const weights = outcomes.map((o) => Math.max(0, typeof o.w === 'function' ? o.w(g) : o.w));
  let roll = nahoda() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < outcomes.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) return outcomes[i];
  }
  return outcomes[outcomes.length - 1];
}

// Doplní do textu správný rod a jména postav
function fill(text, g) {
  const nameOf = (role, fallback) => {
    const person = g.people.find((p) => p.role === role && p.alive) || g.people.find((p) => p.role === role);
    return person ? person.firstName : fallback;
  };
  const druhy = osobaUdalosti(g);
  const zdroj = typeof text === 'function' ? text(g) : text;
  const vzpominky = druhy && druhy.pamet && druhy.pamet.length ? druhy.pamet : [{ nazev: 'to tenkrát', n: 0, vek: 0 }];
  const zazitek = [...vzpominky].sort((a, b) => Math.sign((druhy && druhy.zasluhy) || 0) * (b.n - a.n))[0];
  const zaklad = druhy ? fillPerson(zdroj, druhy).replace(/\{osoba\}/g, druhy.firstName).replace(/\{skutek\}/g, () => zazitek.nazev).replace(/\{jmenoHrace\}/g, () => g.firstName) : zdroj;
  return zaklad
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => (g.gender === 'm' ? m : f))
    .replace(/\{otec\}/g, nameOf('father', 'Táta'))
    .replace(/\{matka\}/g, nameOf('mother', 'Máma'))
    .replace(/\{partner\}/g, nameOf('partner', 'Partner'))
    .replace(/\{dite\}/g, (g.people.find((p) => p.id === (g.pending && g.pending.kdo)) || { firstName: 'Tvoje dítě' }).firstName)
    .replace(/\{kamarad\}/g, nameOf('friend', 'Kamarád'))
    .replace(/\{mazlicek\}/g, g.mazlicci.length ? nejslabsiMazel(g).jmeno : 'Mazlíček')
    .replace(/\{vmeste\}/g, g.city.where)
    .replace(/\{laska\}/g, g.prvniLaska ? g.prvniLaska.jmeno : 'Eliška')
    .replace(/«([^«»|]*)\|([^«»|]*)»/g, (_, m, f) => (g.prvniLaska && g.prvniLaska.gender === 'm' ? m : f));
}

// Jméno, které v okolí ještě nikdo nemá. Ve velmi široké rodině se jména začnou opakovat.
function volneJmeno(gender, obsazena) {
  const volna = FIRST_NAMES[gender].filter((n) => !obsazena.includes(n));
  return pick(volna.length ? volna : FIRST_NAMES[gender]);
}

function createPerson(role, gender, surnamePair, age, relation, extra = {}) {
  const names = age > 20 ? PARENT_NAMES : FIRST_NAMES;
  return {
    id: newId(), role, gender, firstName: extra.firstName || pick(names[gender]), lastName: surnamePair[gender === 'm' ? 0 : 1],
    age, relation, alive: true, job: null, allowance: 0, rys: pick(Object.keys(RYSY)), ...extra,
    look: { skin: pick(SKIN_TONES.slice(0, 4)), hair: pick(HAIR_COLORS), eyes: pick(EYE_COLORS), shirt: pick(SHIRT_COLORS), style: rand(0, 1), beard: nahoda() < 0.4, ...nahodneRysy() },
  };
}

function createCharacter() {
  const gender = nahoda() < 0.5 ? 'm' : 'f';
  const surname = pick(SURNAMES);
  const [cityName, cityWhere] = pick(CITIES);
  const motherAge = rand(20, 39);
  const fatherAge = clamp(motherAge + rand(-2, 8), 20, 47);
  const fatherJob = pick(PARENT_JOBS);
  const motherJob = pick(PARENT_JOBS);
  const father = createPerson('father', 'm', surname, fatherAge, rand(50, 95), { job: fatherJob[0], allowance: fatherJob[2] });
  const mother = createPerson('mother', 'f', surname, motherAge, rand(60, 100), { job: motherJob[1], allowance: motherJob[2] });
  const parent = nahoda() < 0.5 ? father : mother;
  const g = {
    version: SAVE_VERSION,
    gender,
    firstName: pick(FIRST_NAMES[gender]),
    lastName: surname[gender === 'm' ? 0 : 1],
    surnamePair: surname,
    city: { name: cityName, where: cityWhere },
    look: { skin: parent.look.skin, hair: parent.look.hair, eyes: parent.look.eyes, shirt: pick(SHIRT_COLORS), style: rand(0, 1), beard: nahoda() < 0.45, ...nahodneRysy() },
    age: 0,
    money: 0,
    stats: { stesti: rand(65, 100), zdravi: rand(70, 100), inteligence: rand(15, 95), vzhled: rand(20, 95) },
    people: [mother, father],
    school: { ...PRAZDNA_SKOLA },
    education: 'zadne',
    ...NOVA_POLE(),
    flags: [],
    usedEvents: [],
    pending: null,
    decisions: 0,
    dead: null,
    log: [],
  };
  g.log = birthLog(g);
  return srovnejLidi(g);
}

function addLog(g, kind, text) {
  const log = g.log.slice();
  const last = log[log.length - 1];
  if (last && last.age === g.age) log[log.length - 1] = { ...last, items: [...last.items, { kind, text }] };
  else log.push({ age: g.age, items: [{ kind, text }] });
  return { ...g, log };
}

// Promítne dopady do stavu a vrátí i seznam změn pro zobrazení hráči
function applyEffects(g, rawFx) {
  const fx = Object.fromEntries(Object.entries(rawFx).map(([k, v]) => [k, Array.isArray(v) ? rand(v[0], v[1]) : v]));
  let next = { ...g, stats: { ...g.stats }, school: { ...g.school }, people: g.people, flags: g.flags };
  const changes = [];
  const roleOf = { otec: 'father', matka: 'mother', kamarad: 'friend', sourozenec: 'sibling', partner: 'partner' };

  STATS.forEach(({ key }) => {
    if (!fx[key]) return;
    const before = next.stats[key];
    // Čím vyšší statistika, tím hůř se zlepšuje
    const gain = fx[key] > 0 && before > 70 ? Math.max(1, Math.round((fx[key] * (105 - before)) / 35)) : fx[key];
    next.stats[key] = clamp(before + gain);
    const delta = next.stats[key] - before;
    if (delta) changes.push({ label: EFFECT_LABELS[key], delta });
  });
  if (fx.penize) {
    next.money += fx.penize;
    changes.push({ label: 'Peníze', delta: fx.penize, money: true });
  }
  if (fx.prospech && next.school.stage !== 'zadna') {
    const before = next.school.prospech;
    next.school.prospech = clamp(before + fx.prospech);
    const delta = Math.round(next.school.prospech - before);
    if (delta) changes.push({ label: EFFECT_LABELS.prospech, delta });
  }
  Object.entries(roleOf).forEach(([key, role]) => {
    if (!fx[key]) return;
    const target = next.people.find((p) => p.role === role && p.alive);
    if (!target) return;
    const relation = clamp(target.relation + fx[key]);
    const delta = relation - target.relation;
    next.people = next.people.map((p) => (p.id === target.id ? { ...p, relation } : p));
    if (delta) changes.push({ label: EFFECT_LABELS[key], delta });
  });
  if (fx.dite) {
    const child = next.people.find((p) => p.id === (g.pending && g.pending.kdo)) || zijici(next, 'child')[0];
    if (child) {
      const relation = clamp(child.relation + fx.dite);
      if (relation !== child.relation) changes.push({ label: EFFECT_LABELS.dite, delta: relation - child.relation });
      next = updatePerson(next, child.id, { relation });
    }
  }
  if (fx.zasnoubeni || fx.svatba) next = updatePerson(next, getPartner(next).id, { status: fx.svatba ? 'manzele' : 'zasnoubeni' });
  if (fx.rozvod !== undefined) next = divorce(next, fx.rozvod);
  if (fx.narozeni) {
    const otherId = next.tehotenstvi ? next.tehotenstvi.druhyRodic : null;
    next = { ...next, tehotenstvi: null, people: [...next.people, createChild(next, fx.narozeni.gender, fx.narozeni.name, otherId)] };
  }
  if (fx.autoStav && next.auta.length) {
    next.auta = next.auta.map((c, i) => (i === 0 ? { ...c, stav: clamp(c.stav + fx.autoStav, 1, 100) } : c));
    changes.push({ label: EFFECT_LABELS.autoStav, delta: fx.autoStav });
  }
  if (fx.domStav && next.nemovitosti.length) {
    next.nemovitosti = next.nemovitosti.map((n, i) => (i === 0 ? { ...n, stav: clamp(n.stav + fx.domStav, 1, 100) } : n));
    changes.push({ label: EFFECT_LABELS.domStav, delta: fx.domStav });
  }
  if (fx.chovani && next.vezeni) next.vezeni = { ...next.vezeni, chovani: clamp(next.vezeni.chovani + fx.chovani) };
  if (fx.zlocin) {
    const zlocin = typeof fx.zlocin === 'string' ? fx.zlocin : g.pending ? g.pending.eventId.replace('zlocin-', '') : null;
    next.zlociny += 1;
    next.policie = { ...next.policie, posledni: g.age };
    if (!fx.zatceni && CRIMES[zlocin]) {
      next = posun(next, 'policie', 'podezreni', CRIMES[zlocin].stopa, '').g;
      next = { ...next, policie: { ...next.policie, spis: zlocin } };
      if (zlocin === 'banka') next = zazil(next, 'banka');
    }
  }
  if (fx.zatceni) next.policie = { ...next.policie, podezreni: 0, spis: null, vysetrovani: null };
  if (fx.zatceni) next.fronta = [...next.fronta, `soud:${fx.zatceni}`];
  if (fx.vezeni) next = imprison(next, fx.vezeni);
  if (fx.kamaradNovy && !next.people.some((p) => p.role === 'friend')) {
    const friend = createPerson('friend', next.gender, pick(SURNAMES), next.age, rand(60, 85));
    next.people = [...next.people, friend];
    next = addLog(next, 'rodina', `${friend.firstName} ${friend.lastName}: takhle se jmenuje ${friend.gender === 'm' ? 'tvůj nový nejlepší kamarád' : 'tvoje nová nejlepší kamarádka'}.`);
  }
  if (fx.sourozenecNovy) {
    const sibGender = nahoda() < 0.5 ? 'm' : 'f';
    const taken = next.people.map((p) => p.firstName).concat(next.firstName);
    const sibling = createPerson('sibling', sibGender, next.surnamePair, 0, fx.sourozenecNovy, {
      firstName: pick(FIRST_NAMES[sibGender].filter((n) => !taken.includes(n))),
    });
    next.people = [...next.people, sibling];
    next = addLog(next, 'rodina', `${sibGender === 'm' ? 'Narodil se ti bratr' : 'Narodila se ti sestra'}. Rodiče vybrali jméno ${sibling.firstName}.`);
  }
  if (fx.vykon && next.job) {
    const vykon = clamp(next.job.vykon + fx.vykon);
    const delta = vykon - next.job.vykon;
    next.job = { ...next.job, vykon };
    if (delta) changes.push({ label: EFFECT_LABELS.vykon, delta });
  }
  if (fx.plat && next.job) {
    next.job = { ...next.job, plat: Math.round((next.job.plat * (1 + fx.plat / 100)) / 100) * 100 };
    changes.push({ label: 'Plat', delta: fx.plat, percent: true });
  }
  if (fx.vyhazov !== undefined) next = endJob(next, `Tvoje místo ve firmě ${next.job ? JOBS[next.job.id].firma : ''} zaniklo.`, fx.vyhazov);
  if (fx.odmitnuto) next.yearly = { ...next.yearly, pohovory: [...next.yearly.pohovory, fx.odmitnuto] };
  if (fx.prace) {
    if (next.job) next = endJob(next, `Končíš v dosavadní práci (${JOBS[next.job.id].firma}).`);
    next.job = { id: fx.prace, level: 0, plat: JOBS[fx.prace].plat, roky: 0, letNaPozici: 0, vykon: 50, approach: null };
  }
  if (fx.prace && !JOBS[fx.prace].brigada) next.kariera = fx.prace;
  if (fx.odebrat) next.flags = next.flags.filter((f) => f !== fx.odebrat);
  if ((fx.nastup || (fx.nastupVs && !fx.dalkove)) && pracuje(next)) next = endJob(next, 'Kvůli dennímu studiu opouštíš zaměstnání.');
  if (fx.nastupVs) next.school = { ...PRAZDNA_SKOLA, stage: 'vs', program: fx.nastupVs, prospech: clamp(next.stats.inteligence - (fx.dalkove ? 12 : 8)), dalkove: Boolean(fx.dalkove) };
  if (fx.flag && !next.flags.includes(fx.flag)) next.flags = [...next.flags, fx.flag];
  if (fx.flag === 'pes' && !next.mazlicci.some((m) => m.rizek)) next.mazlicci = [...next.mazlicci, { id: newId(), druh: 'pes', jmeno: 'Řízek', vek: 1, vztah: 75, zdravi: 95, rizek: true }];
  if (fx.odebrat === 'pes') next.mazlicci = next.mazlicci.filter((m) => !m.rizek);
  if (fx.nastup) {
    next.school = { stage: 'ss', program: fx.nastup, year: 1, prospech: clamp(next.school.prospech || next.stats.inteligence), approach: null, attempts: 0 };
  }
  if (fx.obor && next.school.stage === 'ss') next.school = { ...next.school, program: fx.obor };
  if (fx.dalsi) next.fronta = [...next.fronta, fx.dalsi];
  if (fx.nastup === null) next.school = { ...PRAZDNA_SKOLA };
  if (fx.slozenaZkouska) {
    const { exam } = getProgram(next.school.program);
    if (EDUCATION_RANK[exam] > EDUCATION_RANK[next.education]) next.education = exam;
    if (next.school.stage === 'ss' && !next.stredni.includes(next.school.program)) next.stredni = [...next.stredni, next.school.program];
    if (next.school.stage === 'vs') next.degrees = [...next.degrees, next.school.program];
    next.school = { ...PRAZDNA_SKOLA };
  }
  if (fx.neslozenaZkouska) {
    next.school.attempts += 1;
    if (next.school.attempts >= 3) {
      next = addLog(next, 'skola', fill('Vyčerpal{|a} jsi všechny opravné termíny. Škola pro tebe končí bez závěrečné zkoušky.', next));
      next.school = { ...PRAZDNA_SKOLA };
    }
  }
  next = applySystemEffects(next, fx, changes);
  return { g: next, changes };
}

function checkDeath(g) {
  if (g.dead || g.stats.zdravi > 0) return g;
  const worst = [...g.nemoci].sort((a, b) => ILLNESSES[b].ubytek - ILLNESSES[a].ubytek)[0];
  const cause = worst ? ILLNESSES[worst].label.toLowerCase() : 'podlomené zdraví';
  return addLog({ ...g, dead: { age: g.age, cause } }, 'smrt', `Tvoje tělo to vzdalo. Příčina: ${cause}.`);
}

const gradeAverage = (prospech) => 1 + (100 - prospech) / 25;
const formatGrade = (prospech) => gradeAverage(prospech).toFixed(1).replace('.', ',');

function reportCard(prospech) {
  const avg = formatGrade(prospech);
  const v = gradeAverage(prospech);
  const comment = v <= 1.5 ? pick(['Vyznamenání! Babička posílá pětistovku.', 'Samé vyznamenání. Babička posílá pětistovku a chlubí se v samoobsluze.'])
    : v <= 2.5 ? pick(['Slušný výkon.', 'Rodiče spokojeně pokývali.', 'Na lednici visí hned vedle magnetu z Itálie.'])
      : v <= 3.5 ? pick(['Rodiče vzdychli, ale podepsali.', 'Zlatá střední cesta, spíš ta střední.', 'Táta prohlásil, že on to měl stejně.'])
        : pick(['Doma jsi ho „zapomněl{|a} ve škole“.', 'Rodiče ho četli dvakrát a potichu.', 'Aspoň z tělocviku je to jednička.', 'Pes ho bohužel nesežral.']);
  return `Vysvědčení: průměr ${avg}. ${comment}`;
}

function uniReport(prospech) {
  const v = gradeAverage(prospech);
  const comment = v <= 1.5 ? 'Prospěchové stipendium 12 000 Kč!' : v <= 2.6 ? 'Všechny zápočty včas.' : v <= 3.5 ? 'Dvě zkoušky až na třetí pokus.' : 'Studijní oddělení si tě uložilo do oblíbených.';
  return `Zkouškové: průměr ${formatGrade(prospech)}. ${comment}`;
}

function advanceSchool(g) {
  let next = g;
  if (next.age === 6) {
    const prospech = clamp(Math.round(next.stats.inteligence * 0.7 + rand(15, 35)));
    next = { ...next, school: { stage: 'zs', program: null, year: 1, prospech, approach: null, attempts: 0 } };
    return addLog(next, 'skola', fill('Nastoupil{|a} jsi na základní školu {vmeste}. Kornout sladkostí je větší než ty a aktovka těžší.', next));
  }
  if (next.school.stage === 'zadna') return next;

  if (next.school.stage === 'vs' && next.school.year === 0) return { ...next, school: { ...next.school, year: 1, approach: null } };

  const { prospech } = next.school;
  next = addLog(next, 'skola', fill(next.school.stage === 'vs' ? uniReport(prospech) : reportCard(prospech), next));
  if (gradeAverage(prospech) <= 1.5 && next.school.stage !== 'vs') next = { ...next, money: next.money + 500 };
  if (gradeAverage(prospech) <= 1.5 && next.school.stage === 'vs') next = { ...next, money: next.money + 12000 };
  if (next.school.stage === 'vs' && prospech < 24 && nahoda() < 0.55) {
    next = applyEffects({ ...next, school: { ...PRAZDNA_SKOLA } }, { stesti: -13, otec: -4, matka: -4 }).g;
    return addLog(next, 'skola', fill('Nesplnil{|a} jsi podmínky studia. Fakulta se s tebou rozloučila dopisem o třech řádcích.', next));
  }
  const drifted = clamp(prospech + (next.stats.inteligence - prospech) * 0.2 + rand(-4, 4));

  if (next.school.stage === 'zs' && next.school.year >= 9) {
    next = { ...next, education: 'zakladni', school: { ...next.school, year: 9, prospech: drifted, approach: null } };
    next = addLog(next, 'skola', fill('Dokončil{|a} jsi základní školu. Na rozloučenou jste zpívali a nikdo neplakal, jen třídní.', next));
    return { ...next, pending: { eventId: 'vyber-stredni', result: null } };
  }

  next = { ...next, school: { ...next.school, year: next.school.year + 1, prospech: drifted, approach: null } };
  if (next.school.stage !== 'zs') {
    const program = getProgram(next.school.program);
    const examId = program.exam === 'vysoka' ? 'statnice' : program.exam === 'maturita' ? 'zkouska-maturita' : 'zkouska-vyucen';
    if (next.school.year >= program.years) {
      next = addLog(next, 'skola', next.school.attempts ? 'Čeká tě opravný termín závěrečné zkoušky.' : `Poslední ročník (${program.label}). Před tebou: ${program.exam === 'vysoka' ? 'státnice' : program.exam === 'maturita' ? 'maturita' : 'závěrečná zkouška'}.`);
      return { ...next, pending: { eventId: examId, result: null } };
    }
  }
  return next;
}

function advancePeople(g) {
  let next = { ...g, people: g.people.map((p) => (p.alive ? { ...p, age: p.age + 1, relation: clamp(p.relation + rand(-2, 1) + (p.rys && nahoda() < 0.5 ? RYSY[p.rys].vztah : 0)) } : p)) };
  next.people.forEach((p) => {
    if (!p.alive || p.age < 62) return;

    if (nahoda() < ((p.age - 60) / 100) ** 1.6) {
      next = { ...next, people: next.people.map((q) => (q.id === p.id ? { ...q, alive: false } : q)), stats: { ...next.stats, stesti: clamp(next.stats.stesti - (p.role === 'ex' ? 4 : p.role === 'partner' ? 28 : 18)) } };
      next = addLog(next, 'smrt', `${ROLE_LABELS[p.role](p)} ${p.firstName} ${p.lastName}: smutná zpráva, úmrtí ve věku ${yearsGen(p.age)}.`);
    }
  });
  if (g.age >= 18 && maRodice(g) && !maRodice(next)) next = doFronty(next, zijici(next, 'sibling').length ? 'pozustalost' : 'pozustalost-sam');
  return next;
}

function advanceStats(g) {
  const s = { ...g.stats };
  s.stesti = clamp(Math.round(s.stesti + (55 - s.stesti) * 0.14 + rand(-4, 3)));
  if (g.age < 18) {
    s.zdravi = clamp(s.zdravi + rand(-3, 2) + (s.zdravi < 50 ? 2 : 0));
    s.inteligence = clamp(s.inteligence + rand(-2, 1));
    s.vzhled = clamp(s.vzhled + rand(-2, 2));
  } else if (g.age < 45) {
    s.zdravi = clamp(s.zdravi + rand(-2, 1));
    s.vzhled = clamp(s.vzhled + rand(-2, 1));
  } else if (g.age < 65) {
    s.zdravi = clamp(s.zdravi + rand(-3, 1));
    s.vzhled = clamp(s.vzhled + rand(-3, 0));
  } else {
    s.zdravi = clamp(s.zdravi - rand(1, 5));
    s.vzhled = clamp(s.vzhled - rand(1, 3));
    if (g.age > 80) s.inteligence = clamp(s.inteligence - rand(0, 2));
  }
  if (g.flags.includes('koureni')) {
    s.zdravi = clamp(s.zdravi - rand(1, 2));
    s.vzhled = clamp(s.vzhled - 1);
  }
  if (g.flags.includes('fotbal') && g.age < 19) s.zdravi = clamp(s.zdravi + 1);
  if (g.flags.includes('sachy') && g.age < 19) s.inteligence = clamp(s.inteligence + 1);
  return { ...g, stats: s };
}

/* --- Práce, studium a peníze --- */
const maRodice = (g) => g.people.some((p) => (p.role === 'father' || p.role === 'mother') && p.alive);
const getProgram = (key) => PROGRAMS[key] || VS_PROGRAMS[key];
const schoolActions = (g) => (g.school.stage === 'vs' ? STUDY_ACTIONS_VS : SCHOOL_ACTIONS);
const studentDenni = (g) => g.school.stage !== 'zadna' && !g.school.dalkove;
const bydliSam = (g) => g.housing !== 'rodice';

function jobTitle(g, job = g.job) {
  const step = JOBS[job.id].zebricek[job.level];
  return step[g.gender === 'm' ? 0 : 1];
}

const academicTitle = (g) => { const obory = g.degrees.filter((d) => d !== 'doktorat'); return obory.length ? VS_PROGRAMS[obory[obory.length - 1]].title : ''; };
const zaJmenem = (g) => (g.degrees.includes('doktorat') ? ', Ph.D.' : '');
const fullName = (g) => `${academicTitle(g)} ${g.firstName} ${g.lastName}${zaJmenem(g)}`.trim();

// Roční čistá mzda a odvody z hrubé měsíční mzdy
function yearlyPay(jobId, grossMonthly) {
  const gross = grossMonthly * 12;
  if (JOBS[jobId].brigada) return { gross, tax: 0, net: gross };
  const income = Math.min(gross, TAX.hranice) * TAX.sazba + Math.max(0, gross - TAX.hranice) * TAX.vyssiSazba;
  const tax = Math.round(gross * TAX.pojisteni + Math.max(0, income - TAX.sleva));
  return { gross, tax, net: gross - tax };
}

const hrubaMzda = (g) => Math.round(g.job.plat * (g.cizina ? mzdaVenku(g) : mesto(g).mzda));
const monthlyNet = (g) => (g.job ? Math.round(yearlyPay(g.job.id, hrubaMzda(g)).net / 12) : 0);
const rentOf = (g, key) => Math.round((HOUSING[key].najem * (key === 'kolej' ? 1 : g.cizina ? nakladyVenku(g) : najemMesta(g.city.name))) / 100) * 100;

// Důvod, proč na práci nejde dosáhnout. Prázdný výsledek znamená, že se hráč může hlásit.
function jobBlocker(g, id) {
  const job = JOBS[id];
  const minAge = job.minAge || (job.brigada ? 15 : job.minEdu === 'vyucen' ? 17 : 18);
  if (g.job && g.job.id === id) return 'Tady už pracuješ';
  if (g.age >= RETIREMENT_AGE) return 'Jsi v důchodu';
  if (g.vezeni) return 'Jsi ve vězení';
  if (plnaFunkce(g)) return 'Nejdřív musíš složit funkci';
  if (job.praxe && !g.zazil.includes(`praxe-${job.praxe}`)) return job.praxeText;
  if (g.cizina && ['vojak', 'policista'].includes(id)) return 'Nejdřív se vrať domů';
  if (job.mesto && !jeVeMeste(g, job.mesto)) return g.cizina ? 'Nejdřív se vrať domů' : `Jen tady: ${popisMest(job.mesto)}`;
  if (job.maxAge && g.age > job.maxAge) return `Nábor jen do ${job.maxAge} let`;
  if (g.flags.includes('trestany') && JOBS_BEZ_ZAZNAMU.includes(id)) return 'Vyžaduje čistý rejstřík';
  if (g.age < minAge) return `Až od ${minAge} let`;
  if (!job.brigada && studentDenni(g)) return 'Při denním studiu to nejde';
  if (EDUCATION_RANK[g.education] < EDUCATION_RANK[job.minEdu]) return `Chybí vzdělání: ${EDUCATION_LABELS[job.minEdu].toLowerCase()}`;
  if (chybiKvalifikace(g, id)) return chybiKvalifikace(g, id);
  if (job.obory && !job.obory.some((o) => g.degrees.includes(o)) && !(job.obejit && g.stats.inteligence >= job.obejit)) {
    return `Chybí obor ${VS_PROGRAMS[job.obory[0]].label}${job.obejit ? ` nebo inteligence ${job.obejit} %` : ''}`;
  }
  if (g.stats.inteligence < job.minInt) return `Chybí inteligence ${job.minInt} %`;
  if (job.minZdravi && g.stats.zdravi < job.minZdravi) return `Chybí zdraví ${job.minZdravi} %`;
  if (job.minVzhled && g.stats.vzhled < job.minVzhled) return `Chybí vzhled ${job.minVzhled} %`;
  if (job.flag && !g.flags.includes(job.flag)) return 'Chybí řidičák';
  if (g.yearly.pohovory.includes(id)) return 'Letos už tě odmítli';
  return '';
}

// Pohovory a přijímačky se skládají za běhu, ale chovají se jako každá jiná událost
function interviewEvent(id) {
  const job = JOBS[id];
  if (job.plat >= 50000) {
    const sance = (g) => clamp(58 + bonusPohovoru(g) + (g.stats.inteligence - job.minInt) / 4 + (g.procestovano.length >= 3 || g.zazil.includes('cizina') ? 8 : 0), 12, 94);
    const vyhra = [`Vzali tě! ${job.firma} má novou posilu a ty nástupní plat ${formatKc(job.plat)} hrubého.`, { stesti: 9, prace: id }];
    const prohra = ['Personalistka zavřela desky a řekla: „My se vám ozveme.“ Telefon mlčí dodnes.', { stesti: -5, odmitnuto: id }];
    return {
      id: `pohovor:${id}`, hra: 'pohovor', title: 'Pohovor', stitek: job.firma, text: `O místo „{${job.zebricek[0][0]}|${job.zebricek[0][1]}}“ stojí dvanáct lidí. Personalistka zapíná stopky, protože má v poledne tenis.`,
      choices: [volba('Zvládnuto', vysledek(1, ...vyhra)), volba('Nevyšlo to', vysledek(1, ...prohra)), volba('Ponecháno náhodě', vysledek(sance, ...vyhra), vysledek((g) => 100 - sance(g), ...prohra))],
    };
  }
  return {
    id: `pohovor:${id}`, title: 'Pohovor', stitek: `${job.firma}`, text: `Hlásíš se na pozici „{${job.zebricek[0][0]}|${job.zebricek[0][1]}}“. Personalistka se nakloní přes stůl: ${job.otazka}`,
    choices: job.odpovedi.map(([label, chance]) => volba(label,
      vysledek((g) => clamp(chance + bonusPohovoru(g) + (g.stats.inteligence - job.minInt) / 5 - 5 + (g.procestovano.length >= 3 || g.zazil.includes('cizina') ? 8 : 0), 5, 97), `Vzali tě! ${job.firma} má novou posilu a ty nástupní plat ${formatKc(job.plat)} hrubého.`, { stesti: 8, prace: id }),
      vysledek((g) => 100 - clamp(chance + bonusPohovoru(g) + (g.stats.inteligence - job.minInt) / 5 - 5 + (g.procestovano.length >= 3 || g.zazil.includes('cizina') ? 8 : 0), 5, 97), 'Personalistka si něco zapsala, usmála se a řekla: „My se vám ozveme.“ Neozvali se.', { stesti: -5, odmitnuto: id }))),
  };
}

function admissionEvent(key) {
  const [obor, forma] = key.split('-');
  const prog = VS_PROGRAMS[obor];
  const chance = (bonus) => (g) => clamp(50 + (g.stats.inteligence - prog.minInt) * 2.2 + bonus, 4, 97);
  const outcomes = (bonus, luck) => [
    vysledek(chance(bonus), `Přijali tě! Obor ${prog.label}${forma ? ' při práci' : ''}, začínáš v září.${luck}`, { stesti: 11, nastupVs: obor, dalkove: forma === 'dalkove' }),
    vysledek((g) => 100 - chance(bonus)(g), 'Nepřijali tě. Chyběly body, kterých měli jiní víc. Za rok to jde zkusit znovu.', { stesti: -9 }),
  ];
  return {
    id: `prijimacky:${key}`, title: 'Přijímačky na vysokou', stitek: prog.label, text: prog.text,
    choices: [
      { label: 'Učit se od Vánoc', outcomes: outcomes(18, ' Zákoutí mozku, o kterých jsi {nevěděl|nevěděla}, se rozsvítila.').map((o) => ({ ...o, fx: { ...o.fx, inteligence: 2, zdravi: -2 } })) },
      { label: 'Zaplatit přípravný kurz', outcomes: outcomes(28, ' Kurz se vyplatil.').map((o) => ({ ...o, fx: { ...o.fx, penize: -8000 } })) },
      { label: 'Přijít a improvizovat', outcomes: outcomes(-12, ' {Sám|Sama} nechápeš jak.') },
    ],
  };
}

function getEvent(id) {
  const [kind, key] = id.split(':');
  if (kind === 'hra') return hraEvent(key);
  if (kind === 'spor' && SPORY[key.split('-')[0]]) return sporEvent(key);
  if (kind === 'vysetrovani' && key) return investigationEvent(key);
  if (kind === 'pripad' && PRIPADY[key]) return caseEvent(key);
  if (kind === 'mise' && MISE[key]) return vojenskaMise(key);
  if (kind === 'kandidatura' && VOLBY[key]) return campaignEvent(key);
  if (kind === 'porod') return birthEvent(key);
  if (kind === 'soud' && CRIMES[key]) return trialEvent(key);
  if (kind === 'pohovor' && JOBS[key]) return interviewEvent(key);
  if (kind === 'prijimacky' && VS_PROGRAMS[key.split('-')[0]]) return admissionEvent(key);
  return EVENT_INDEX[id];
}

const isFree = (g) => !g.dead && !g.pending;

function applyForJob(g, id) {
  if (!isFree(g) || jobBlocker(g, id)) return g;
  return { ...g, pending: { eventId: `pohovor:${id}`, result: null } };
}

function vsBlocker(g, key) {
  if (EDUCATION_RANK[g.education] < EDUCATION_RANK.maturita) return 'Chybí maturita';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.school.stage !== 'zadna') return 'Už studuješ';
  if (g.cizina) return 'Nejdřív se vrať domů';
  if (g.degrees.includes(key)) return 'Vystudováno';
  if (key === 'doktorat' && !g.degrees.length) return 'Nejdřív dokonči jinou vysokou';
  if (g.age > 60) return 'Přijímají do 60 let';
  if (g.yearly.prijimacky) return 'Letos už jsi přijímačky zkusil{|a}';
  return '';
}

function applyToUniversity(g, key, dalkove = false) {
  if (!isFree(g) || vsBlocker(g, key)) return g;
  return { ...g, yearly: { ...g.yearly, prijimacky: true }, pending: { eventId: `prijimacky:${key}${dalkove ? '-dalkove' : ''}`, result: null } };
}

const canExtend = (g) => !g.vezeni && g.education === 'vyucen' && g.school.stage === 'zadna' && g.age < 60;
function startExtension(g) {
  if (!isFree(g) || !canExtend(g)) return g;
  const next = addLog(g, 'skola', 'Nastupuješ na dvouletou nástavbu. Na konci čeká maturita.');
  return applyEffects(next, { nastup: 'nastavba' }).g;
}

function doWorkAction(g, key) {
  if (!isFree(g) || !g.job || g.job.approach) return g;
  const outcome = pickWeighted(WORK_ACTIONS[key].outcomes, g);
  const next = applyEffects(addLog(g, 'prace', fill(outcome.text, g)), outcome.fx).g;
  return { ...next, job: { ...next.job, approach: key } };
}

const canBePromoted = (g) => Boolean(g.job) && !povyseniBrzda(g) && g.job.level < JOBS[g.job.id].zebricek.length - 1;

function promote(g) {
  const { zebricek } = JOBS[g.job.id];
  const level = g.job.level + 1;
  const plat = Math.round((g.job.plat * (zebricek[level][2] / zebricek[level - 1][2])) / 100) * 100;
  let next = { ...g, job: { ...g.job, level, plat, letNaPozici: 0, vykon: 55 }, stats: { ...g.stats, stesti: clamp(g.stats.stesti + 10) } };
  next = addLog(next, 'prace', `Povýšení! Tvoje nová pozice: ${jobTitle(next)}. Hrubá mzda ${formatKc(plat)} měsíčně.`);
  return next;
}

function askPromotion(g) {
  if (!isFree(g) || !canBePromoted(g) || g.yearly.povyseni) return g;
  const next = { ...g, yearly: { ...g.yearly, povyseni: true } };
  if (g.job.letNaPozici < 1) return applyEffects(addLog(next, 'prace', 'Šéf se zasmál: „Vždyť jste tu sotva od rána.“ Na povýšení si ještě chvíli počkej.'), { stesti: -2 }).g;
  const chance = (g.kurzy.includes('retorika') ? 1.2 : 1) * ((g.job.vykon - 25) / 90) * Math.min(1, 0.5 + g.job.letNaPozici * 0.2) * (getSef(g) ? 0.75 + getSef(g).relation / 200 : 1);
  if (nahoda() < chance) return promote(next);
  return applyEffects(addLog(next, 'prace', pick(['Šéf řekl, že na povýšení „teď není ten správný kvartál“.', 'Povýšení nevyšlo. Místo něj máš novou zodpovědnost za skartovačku.'])), { stesti: -6, vykon: -4 }).g;
}

function endJob(g, text, severance = 0) {
  if (!g.job) return g;
  const amount = Math.round((monthlyNet(g) * severance) / 100) * 100;
  let next = { ...g, lastPlat: JOBS[g.job.id].brigada ? g.lastPlat : g.job.plat, job: null, money: g.money + amount };
  if (['vojak', 'policista'].includes(g.job.id) && g.job.roky >= 3) next = zazil(next, `praxe-${g.job.id}`);
  if (text) next = addLog(next, 'prace', text);
  if (['vojak', 'policista'].includes(g.job.id) && g.job.roky >= 15) {
    const vysluha = Math.round((g.job.plat * Math.min(0.5, 0.2 + (g.job.roky - 15) * 0.02)) / 100) * 100;
    if (vysluha > next.vysluha) next = addLog({ ...next, vysluha }, 'penize', `Za léta ve službě máš nárok na výsluhu ${formatKc(vysluha)} měsíčně.`);
  }
  if (amount) next = addLog(next, 'penize', `Na odstupném jsi ${g.gender === 'm' ? 'dostal' : 'dostala'} ${formatKc(amount)}.`);
  return next;
}

const quitJob = (g) => (isFree(g) && g.job ? endJob(g, fill(`{Dal|Dala} jsi výpověď (${JOBS[g.job.id].firma}). Kolegové ti podepsali přání s kočkou.`, g)) : g);

function housingBlocker(g, key) {
  if (g.housing === key) return 'Tady bydlíš';
  if (key === 'vlastni') return 'Vyžaduje vlastní nemovitost';
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.cizina && ['rodice', 'kolej', 'senior'].includes(key)) return 'Nejdřív se vrať domů';
  if (g.yearly.stehovani) return 'Letos už ses {stěhoval|stěhovala}';
  if (key === 'rodice' && !maRodice(g)) return 'Rodiče už nežijí';
  if (key === 'kolej' && g.school.stage !== 'vs') return 'Jen pro studenty VŠ';
  if (key === 'senior' && g.age < 70) return 'Až od 70 let';
  if (g.money < rentOf(g, key)) return `Chybí na kauci ${formatKc(rentOf(g, key))}`;
  return '';
}

function moveTo(g, key) {
  if (!isFree(g) || housingBlocker(g, key)) return g;
  const deposit = rentOf(g, key);
  const next = { ...g, housing: key, domov: null, money: g.money - deposit, yearly: { ...g.yearly, stehovani: true } };
  return addLog(hlidejMisto(next), 'penize', key === 'senior' ? 'Stěhuješ se do domova Podzimní slunce. Pokoj s výhledem na park a soused s výhledem na tebe.' : key === 'rodice'
    ? 'Stěhuješ se zpátky k rodičům. Plyšáci tam pořád sedí na posteli.'
    : `Stěhování! Nové bydlení: ${HOUSING[key].label.toLowerCase()}. ${key === 'kolej' ? 'První platba' : 'Kauce'} ${formatKc(deposit)}.`);
}

// Sestaví roční bilanci: seznam příjmů a výdajů, kladná čísla v obou sloupcích
function computeBudget(g) {
  const prijmy = [];
  const vydaje = [];
  const parents = g.people.filter((p) => (p.role === 'father' || p.role === 'mother') && p.alive);
  const student = studentDenni(g);
  const round = (n) => Math.round(n / 10) * 10;

  if (g.age >= 6 && (g.age <= 18 || (student && g.age <= 26))) {
    const base = parents.reduce((sum, p) => sum + (p.allowance * p.relation) / 100, 0) / 2;
    const amount = g.age <= 18 ? round(base * (0.35 + g.age / 14)) : round(base * 12);
    if (amount > 0) prijmy.push([g.age <= 18 ? 'Kapesné' : 'Podpora od rodičů', amount]);
  }
  let net = 0;
  if (g.job) {
    const pay = yearlyPay(g.job.id, hrubaMzda(g));
    net = pay.net;
    prijmy.push(['Hrubá mzda', pay.gross]);
    if (pay.tax) vydaje.push(['Daň a pojištění', pay.tax]);
  } else if (g.pension && !g.vezeni) {
    net = g.pension * 12;
    prijmy.push(['Důchod', net]);
  } else if (g.age > 18 && !student && !g.vezeni && !maPrijem(g)) {
    prijmy.push(['Dávky z úřadu práce', 78000]);
  }
  const vedle = [
    ['Plat z funkce', g.politika.funkce ? FUNKCE[g.politika.funkce].plat : 0], ['Příjmy ze slávy', prijemSlavy(g)], ['Zisk firmy', g.firma && g.firma.zisk > 0 ? Math.round(g.firma.zisk * 0.75) : 0],
    ['Výsluha', g.vezeni ? 0 : g.vysluha * 12], ['Příplatky ve službě', jeVojak(g) && g.armada.utvar !== 'pechota' ? 48000 : jePolicista(g) && g.policie.specializace === 'zasahovka' ? 60000 : 0],
  ].filter(([, n]) => n > 0);
  if (rentaZFirmy(g)) vedle.push(['Renta z rodinné firmy', rentaZFirmy(g)]);
  if (g.age > 18 && g.zahrada.uroven >= 40) vedle.push(['Úroda ze zahrady', 9000]);
  vedle.forEach(([label, n]) => { prijmy.push([label, n]); net += n; });
  if (g.pasivni.length) prijmy.push(['Pasivní příjmy', pasivniRocne(g)]);
  if (g.school.dalkove) vydaje.push(['Školné', SKOLNE_DALKOVE]);
  if (g.firma && g.firma.zisk < 0) vydaje.push(['Ztráta firmy', -g.firma.zisk]);
  if (g.age > 18 && g.politika.vlada && !g.vezeni) {
    const { text, castka } = STRANY[g.politika.vlada].vlada;
    (castka > 0 ? prijmy : vydaje).push([text, Math.abs(castka)]);
  }
  if (g.age > 18 && g.mazlicci.length) vydaje.push(['Krmivo a veterinář', g.mazlicci.reduce((sum, m) => sum + MAZLICCI[m.druh].rocne, 0)]);
  Object.keys(POJISTENI).filter((key) => maPojisteni(g, key) && g.age > 18).forEach((key) => vydaje.push([POJISTENI[key].label, POJISTENI[key].cena(g)]));
  if (prijemGangu(g)) prijmy.push(['Podíl z party', prijemGangu(g)]);
  const shared = partnerShare(g);
  if (shared && !g.vezeni) prijmy.push(['Příspěvek partnera', shared]);
  const letted = najmyRocne(g);
  if (letted) prijmy.push(['Od nájemníků', letted]);
  const payments = g.nemovitosti.reduce((sum, n) => sum + (n.hypoteka ? n.hypoteka.splatka : 0), 0);
  if (payments) vydaje.push(['Splátky hypotéky', payments]);
  if (cenaSpravce(g)) vydaje.push(['Správce nemovitostí', cenaSpravce(g)]);
  const zPozemku = g.pozemky.reduce((sum, p) => sum + vynosPozemku(p), 0);
  if (zPozemku) prijmy.push(['Výnos z pozemků', zPozemku]);
  const zaPozemky = g.pozemky.reduce((sum, p) => sum + p.najem, 0) + g.nemovitosti.reduce((sum, n) => sum + (n.najemPozemku || 0), 0);
  if (zaPozemky) vydaje.push(['Nájem pozemků', zaPozemky]);
  const uroky = Math.round(g.pozemky.reduce((sum, p) => sum + (p.stavba ? p.stavba.dluh : 0), 0) * MORTGAGE.sazba);
  if (uroky) vydaje.push(['Úroky ze stavebního úvěru', uroky]);
  if (g.nemovitosti.length) vydaje.push(['Energie a údržba domu', g.nemovitosti.reduce((sum, n) => sum + (n.pronajem ? round(provozDomu(n) * 0.3) : provozDomu(n)), 0)]);
  if (g.auta.length) vydaje.push(['Provoz aut', g.auta.reduce((sum, c) => sum + CARS[c.model].provoz, 0)]);
  const kids = zijici(g, 'child').filter((p) => p.age < 19);
  const alimony = kids.filter((p) => p.vyzivne).length;
  if (kids.length - alimony) vydaje.push(['Péče o děti', (kids.length - alimony) * 58000]);
  if (alimony) vydaje.push(['Výživné', alimony * 66000]);

  if (g.age > 18 && !g.vezeni) {
    const rent = rentOf(g, g.housing) * 12;
    if (rent) vydaje.push([g.housing === 'kolej' ? 'Kolej' : g.housing === 'senior' ? 'Domov pro seniory' : 'Nájem', rent]);
    if (bydliSam(g) || !student) vydaje.push(['Jídlo a domácnost', zivobyti(g) * 12]);
    if (net > 0) vydaje.push(['Oblečení, zábava a nerozum', round(net * 0.22)]);
    if (g.money < 0) vydaje.push(['Úroky z dluhu', round(-g.money * 0.09)]);
  }
  const sum = (list) => list.reduce((total, [, n]) => total + n, 0);
  return { prijmy, vydaje, celkem: sum(prijmy) - sum(vydaje) };
}

function advanceFinance(g) {
  const bilance = computeBudget(g);
  let next = { ...g, money: g.money + bilance.celkem, bilance };
  if (g.age < 6) return next;
  if (g.age <= 18 && !g.job) {
    return bilance.celkem > 0 ? addLog(next, 'penize', `Na kapesném ti rodiče za rok dali ${formatKc(bilance.celkem)}.`) : next;
  }
  next = addLog(next, 'penize', `Roční bilance: ${bilance.celkem >= 0 ? 'zbylo ti' : 'chybělo ti'} ${formatKc(Math.abs(bilance.celkem))}.`);
  if (next.money < 0 && vsechnyInvestice(next) > 0) {
    // Chybějící peníze se nejdřív doberou z investic, od nejjistějších
    ['sporeni', 'akcie', 'krypto', 'stryc'].forEach((key) => {
      const vyber = Math.min(next.investice[key], Math.max(0, -next.money));
      next = { ...next, money: next.money + vyber, investice: { ...next.investice, [key]: next.investice[key] - vyber } };
    });
    next = addLog(next, 'penize', 'Účet spadl do minusu, díru zalepily peníze z investic.');
  }
  if (next.money < -400000 && (next.auta.length || next.nemovitosti.length || next.pozemky.length || next.firma)) next = forcedSale(next);
  if (next.money < -400000) {
    next = applyEffects({ ...next, money: 0, domov: null, cizina: null, housing: maRodice(next) ? 'rodice' : 'pokoj' }, { stesti: -25, zdravi: -5, flag: 'insolvence' }).g;
    return addLog(next, 'penize', 'Dluhy přerostly přes hlavu. Soud schválil oddlužení, přišel exekutor a odnesl i toustovač. Začínáš od nuly.');
  }
  if (next.money < 0) next = applyEffects(next, { stesti: -5 }).g;
  return next;
}

function advanceHousing(g) {
  if (g.vezeni || g.cizina) return g;
  let next = hlidejMisto(g);
  if ((next.housing === 'kolej' && next.school.stage !== 'vs') || (next.housing === 'rodice' && !maRodice(next) && next.age >= 18)) {
    const target = maRodice(next) ? 'rodice' : 'pokoj';
    next = addLog({ ...next, housing: target }, 'penize', `${next.housing === 'kolej' ? 'Na koleji ti skončil nárok na pokoj' : 'V bytě po rodičích nejde zůstat'}. Nové bydlení: ${HOUSING[target].label.toLowerCase()}.`);
  }
  if (next.age > 18) {
    const bonus = HOUSING[next.housing].pohoda + mesto(next).pohoda + radostDoplnku(next) - (next.housing === 'rodice' && next.age > 28 ? 3 : 0);
    next = { ...next, stats: { ...next.stats, stesti: clamp(next.stats.stesti + bonus) } };
  }
  return next;
}

function advanceWork(g) {
  if (g.age >= RETIREMENT_AGE && !g.pension) {
    const base = g.job && !JOBS[g.job.id].brigada ? g.job.plat : g.lastPlat;
    const pension = Math.round(clamp(9000 + base * 0.27, 14500, 48000) / 100) * 100;
    const next = g.job ? endJob(g, 'Poslední den v práci. Dort, hodinky a slib, že se budete vídat.') : g;
    return addLog({ ...next, pension }, 'prace', `Odcházíš do důchodu. Měsíčně budeš brát ${formatKc(pension)}.`);
  }
  if (!g.job) {
    if (g.age <= 18 || g.pension || g.vezeni || studentDenni(g) || maPrijem(g)) return g;
    return { ...g, stats: { ...g.stats, stesti: clamp(g.stats.stesti - 4) } };
  }
  const { job } = g;
  const vykon = clamp(Math.round(job.vykon + (45 - job.vykon) * 0.12 + (g.stats.inteligence - 50) / 20 + rand(-4, 4)));
  const plat = Math.round((job.plat * (1.004 + vykon / 8000) * svetKoef(g, 'mzdy')) / 100) * 100;
  const next = { ...g, job: { ...job, vykon, plat, roky: job.roky + 1, letNaPozici: job.letNaPozici + 1, approach: null } };
  if (vykon < 22 && nahoda() < 0.55) {
    return zazil(applyEffects(endJob(next, `${JOBS[job.id].firma} se s tebou rozloučila. Důvod: „nesoulad s tempem firmy“.`, 1), { stesti: -12 }).g, 'vyhozen');
  }
  if (!['vojak', 'policista', 'lekar'].includes(job.id) && nahoda() < svetPlus(g, 'vyhazov') * (1.6 - vykon / 100)) {
    return zazil(applyEffects(endJob(next, `${JOBS[job.id].firma} kvůli těžkým časům ruší místa. Mezi nimi i to tvoje.`, 3), { stesti: -11 }).g, 'vyhozen');
  }
  if (canBePromoted(next) && vykon >= 72 && next.job.letNaPozici >= 3 && nahoda() < 0.3) return promote(next);
  return next;
}

const availableEvents = (g) => EVENTS.filter((e) => g.age >= e.min && g.age <= e.max && Boolean(e.vezeni) === Boolean(g.vezeni) && (!e.dite || zijici(g, 'child').some(e.dite)) && (!g.usedEvents.includes(e.id) || (e.opakovat && g.age - (g.eventAges[e.id] ?? g.age) >= e.opakovat)) && (!e.navaz || (g.stopy[e.navaz] !== undefined && g.age - g.stopy[e.navaz] >= e.po)) && (!e.svet || g.svet.udalost === e.svet) && (!e.mesto || jeVeMeste(g, e.mesto)) && (!e.cond || e.cond(g)));

// Povinné události (porod, soud, rozvod) čekají ve frontě a otevírají se jedna po druhé
function openNext(g) {
  const [prvni, ...fronta] = g.fronta;
  const [eventId, kdo = null] = prvni.split('@');
  if ((kdo && !najdiOsobu(g, kdo) && !g.pozemky.some((p) => p.id === kdo) && !g.nemovitosti.some((n) => n.id === kdo)) || (eventId === 'rozvod' && !getPartner(g)) || (eventId === 'krach' && !g.firma) || (eventId === 'kauza' && !g.politika.funkce) || (eventId.startsWith('spor:') && (!g.spor || g.vezeni)) || (eventId === 'hra:utek' && !g.vezeni) || (eventId.startsWith('vysetrovani:') && (g.vezeni || !g.policie.vysetrovani))) return otevriFrontu({ ...g, fronta });
  return { ...g, fronta, pending: { eventId, result: null, kdo } };
}

function ageUp(g) {
  if (g.dead || g.pending) return g;
  let next = { ...g, age: g.age + 1, loni: g.yearly.kroky.length ? g.yearly.kroky : g.loni, opakovani: [], hlasLoni: g.yearly.hlas, yearly: novyRok() };
  next = { ...next, log: [...next.log, { age: next.age, items: [] }] };
  next = advanceWorld(next);
  next = advancePeople(next);
  next = advanceOthers(next);
  next = advanceZnami(next);
  next = advanceRelations(next);
  next = advanceStats(next);
  next = advanceAddictions(next);
  next = advanceHealth(next);
  next = advanceBusiness(next);
  next = advanceInvestments(next);
  next = advanceNajemnici(next);
  next = advancePasivni(advanceFinance(next));
  next = advanceStavby(next);
  next = advanceLoans(next);
  next = advanceAssets(next);
  next = advanceWork(next);
  next = advancePolitics(next);
  next = advanceArmy(next);
  next = advanceFame(next);
  next = advancePets(next);
  next = advanceGang(next);
  next = advancePolice(next);
  next = advanceAbroad(next);
  next = advanceDisputes(next);
  next = advanceParta(next);
  next = advanceVnoucata(next);
  next = advanceRod(next);
  next = advanceSchool(next);
  next = advanceHousing(next);
  next = advancePrison(next);
  next = checkDeath(next);
  if (!next.dead && next.age > 65 && nahoda() < ((next.age - 60) / 60) ** 3) {
    next = addLog({ ...next, dead: { age: next.age, cause: 'stáří' }, pending: null }, 'smrt', fill('Usnul{|a} jsi v křesle u televize a už ses neprobudil{|a}. Příčina: stáří.', next));
  }
  if (next.dead) return { ...next, pending: null };
  if (next.pending) return next;
  if (next.fronta.length) next = openNext(next);
  if (next.pending) return next;

  // Lidé kolem občas udělají první krok sami
  next = srovnejLidi(next);
  const lide = nahoda() < 0.17 && vyberLidi(next);
  if (lide) return { ...next, pending: { eventId: lide.eventId, result: null, kdo: lide.kdo } };
  const iniciativa = nahoda() < 0.19 && vyberIniciativu(next);
  if (iniciativa) return { ...next, pending: { eventId: iniciativa.eventId, result: null, kdo: iniciativa.kdo } };

  const pool = availableEvents(next);
  if (pool.length && nahoda() < EVENT_CHANCE) {
    // Návraty dávných rozhodnutí a události kolem kariéry mají přednost před všedním dnem
    const navraty = pool.filter((e) => e.navaz);
    const oborove = pool.filter((e) => e.obor);
    const los = nahoda();
    const event = pick(navraty.length && los < 0.6 ? navraty : oborove.length && los < 0.35 ? oborove : pool);
    return { ...next, pending: { eventId: event.id, result: null, kdo: event.dite ? pick(zijici(next, 'child').filter(event.dite)).id : null } };
  }
  if (next.vezeni) return next;
  const group = QUIET_YEARS.find((q) => next.age >= q.min && next.age <= q.max);
  next = addLog(next, 'klid', fill(pick(group.lines), next));
  return next;
}

const KIND_PREFIXY = [['hra:houby', 'aktivita'], ['hra:gril', 'aktivita'], ['hra:tanec', 'aktivita'], ['me-', 'mesto'], ['by-', 'majetek'], ['ro-', 'rod'], ['dedicove', 'rod'], ['hra:utek', 'zlocin'], ['hra:zamek', 'zlocin'], ['hra:vyslech', 'policie'], ['hra:ridicak', 'majetek'], ['hra:penalty', 'slava'], ['w-', 'svet'], ['g-', 'gang'], ['o-', 'rodina'], ['lide-', 'lide'], ['nj-', 'majetek'], ['sb-', 'majetek'], ['hra:urad', 'majetek'], ['z-', 'cesty'], ['d-', 'zdravi'], ['j-', 'soud'], ['spor:', 'soud'], ['opatrovnictvi', 'soud'], ['pol-', 'policie'], ['pripad:', 'policie'], ['vysetrovani:', 'policie'], ['pl-', 'politika'], ['kandidatura', 'politika'], ['kauza', 'politika'], ['a-', 'armada'], ['mise:', 'armada'], ['sl-', 'slava'], ['f-', 'firma'], ['krach', 'firma'], ['m-', 'mazlicek']];

function resolveChoice(g, choiceIndex) {
  if (!g.pending || g.pending.result) return g;
  const event = getEvent(g.pending.eventId);
  const choice = event.choices[choiceIndex];
  const outcome = pickWeighted(choice.outcomes, g);
  const text = fill(outcome.text, g);
  const kind = event.navaz ? 'ozvena' : KIND_PREFIXY.find(([prefix]) => event.id.startsWith(prefix)) ? KIND_PREFIXY.find(([prefix]) => event.id.startsWith(prefix))[1] : event.id.startsWith('pohovor:') ? 'prace' : /^(soud:|zlocin-)/.test(event.id) ? 'zlocin' : event.id.startsWith('porod:') ? 'rodina' : 'udalost';
  let next = addLog(g, kind, `${event.title}${/[?!]$/.test(event.title) ? '' : ':'} ${text}`);
  const applied = applyEffects(next, outcome.fx);
  next = applied.g;
  next = {
    ...next,
    decisions: g.decisions + 1,
    usedEvents: EVENTS.includes(event) && !g.usedEvents.includes(event.id) ? [...g.usedEvents, event.id] : g.usedEvents,
    eventAges: EVENTS.includes(event) || event.osoba || event.misto ? { ...g.eventAges, [event.id]: g.age } : g.eventAges,
    pending: { ...g.pending, ...(event.osoba && osobaUdalosti(g) ? { duch: osobaUdalosti(g) } : {}), result: { choice: fill(choice.label, g), text, changes: applied.changes } },
  };
  if (event.navaz) next = { ...next, zazil: [...next.zazil, 'ozvena'] };
  next = zapisVrchol(next, event, text, applied.changes);
  return checkDeath(next);
}

function closeEvent(g) {
  if (!g.pending || !g.pending.result) return g;
  const next = srovnejLidi({ ...g, pending: null });
  if (next.dead) return next;
  return pokracujVOpakovani(next.fronta.length ? openNext(next) : next);
}

function doSchoolAction(g, actionKey) {
  if (g.dead || g.pending || g.school.stage === 'zadna' || g.school.approach) return g;
  const outcome = pickWeighted(schoolActions(g)[actionKey].outcomes, g);
  let next = applyEffects(addLog(g, 'skola', fill(outcome.text, g)), outcome.fx).g;
  next = { ...next, school: { ...next.school, approach: actionKey } };
  if (actionKey === 'zaskolu' && next.school.stage === 'ss' && next.school.prospech < 25 && nahoda() < 0.4) {
    next = addLog(next, 'skola', fill('Ředitel ti s lítostí v hlase oznámil vyloučení ze školy. Lítost byla hraná.', next));
    next = { ...next, school: { ...PRAZDNA_SKOLA } };
  }
  return next;
}

function dropOut(g) {
  if (g.dead || g.pending || !['ss', 'vs'].includes(g.school.stage)) return g;
  const next = addLog(g, 'skola', fill(g.school.stage === 'vs' ? 'Ukončil{|a} jsi vysokou školu. Index sis {nechal|nechala} jako podtácek.' : 'Ukončil{|a} jsi střední školu. Vrátný ti zamával a řekl, že se tam za rok stejně vrátíš.', g));
  return applyEffects(next, { otec: -10, matka: -10, stesti: 4, nastup: null }).g;
}

const canReturnToSchool = (g) => !g.vezeni && g.school.stage === 'zadna' && g.education === 'zakladni' && g.age >= 15;
const returnToSchool = (g) => (canReturnToSchool(g) && !g.pending && !g.dead 
  ? { ...g, school: { ...g.school, prospech: g.stats.inteligence }, pending: { eventId: 'vyber-stredni', result: null } } : g);

/* --- Vztahy --- */
const zijici = (g, role) => g.people.filter((p) => p.role === role && p.alive);
const getPartner = (g) => g.people.find((p) => p.role === 'partner' && p.alive);
const vztahPartner = (g) => (getPartner(g) ? getPartner(g).relation : 0);
const spolu = (g) => Boolean(getPartner(g)) && getPartner(g).status !== 'chodime';
const tvar = (p, m, f) => (p.gender === 'm' ? m : f);
const updatePerson = (g, id, change) => {
  const zmen = (list) => list.map((p) => (p.id === id ? { ...p, ...change } : p));
  if (g.people.some((p) => p.id === id)) return { ...g, people: zmen(g.people) };
  if (najdiNajemnika(g, id)) return { ...g, nemovitosti: g.nemovitosti.map((n) => (n.najemnik && n.najemnik.id === id ? { ...n, najemnik: { ...n.najemnik, ...change } } : n)) };
  return { ...g, znami: zmen(g.znami) };
};
const fillPerson = (text, p) => text.replace(/\{jmeno\}/g, p.firstName).replace(/\[([^\]|]*)\|([^\]|]*)\]/g, (_, m, f) => (p.gender === 'm' ? m : f));

function randomCareer(gender) {
  const job = pick(PARENT_JOBS);
  return { job: job[gender === 'm' ? 0 : 1], plat: 21000 + job[2] * 11 };
}

function interactionBlocker(g, person, key) {
  const used = g.yearly.interakce[person.id] || [];
  if (used.includes(key)) return 'Letos už proběhlo';
  if (g.vezeni && key !== 'cas' && key !== 'hadka') return 'Z vězení to nejde';
  if (key === 'darek' && g.money < giftCost(g)) return `Chybí ${formatKc(giftCost(g))}`;
  if (key === 'penize' && g.age < 8) return 'Až od 8 let';
  return '';
}

const giftCost = (g) => (g.age < 12 ? 80 : g.age < 18 ? 300 : 1500);
const canInteract = (person) => person.alive && !(person.role === 'ex' && person.relation <= 0);
const markInteraction = (g, person, key) => ({
  ...g, yearly: { ...g.yearly, interakce: { ...g.yearly.interakce, [person.id]: [...(g.yearly.interakce[person.id] || []), key] } },
});

function interact(g, personId, key) {
  const person = g.people.find((p) => p.id === personId);
  if (!isFree(g) || !person || !canInteract(person) || interactionBlocker(g, person, key)) return g;
  let next = markInteraction(g, person, key);
  const change = (delta) => { next = updatePerson(next, person.id, { relation: clamp(person.relation + delta) }); };

  if (key === 'penize') {
    if (nahoda() * 100 < person.relation - 25) {
      const amount = Math.max(50, Math.round((person.allowance * (g.age < 18 ? 0.4 : 3) * (0.6 + nahoda())) / 50) * 50);
      change(-4);
      return addLog({ ...next, money: next.money + amount }, 'penize', fillPerson(`{jmeno} ti [dal|dala] ${formatKc(amount)} se slovy „ale je to naposledy“.`, person));
    }
    change(-6);
    return addLog(next, 'rodina', fillPerson('{jmeno} místo peněz [nabídl|nabídla] přednášku o tom, že peníze nerostou na stromech.', person));
  }
  if (key === 'rande') {
    change(rand(4, 13));
    next = applyEffects(next, { stesti: 6, penize: -1800 }).g;
    return addLog(next, 'laska', fillPerson(pick(DATE_TEXTS), person));
  }
  const def = INTERACTIONS[key];
  change(rand(def.vztah[0], def.vztah[1]));
  next = applyEffects(next, key === 'darek' ? { ...def.fx, penize: -giftCost(g) } : def.fx).g;
  return addLog(next, 'rodina', fillPerson(pick(def.texts), person));
}

/* Seznamka */
function datingBlocker(g) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Ve vězení není signál';
  if (getPartner(g)) return 'Už někoho máš';
  return '';
}

function openDating(g, hleda) {
  if (!isFree(g) || datingBlocker(g)) return g;
  if (g.yearly.seznamka && g.hleda === hleda) return g;
  const candidates = [0, 1, 2].map(() => {
    const gender = hleda === 'oba' ? pick(['m', 'f']) : hleda;
    const age = clamp(g.age + rand(-6, 6), 18, 99);
    return createPerson('partner', gender, pick(SURNAMES), age, rand(35, 60), {
      firstName: pick(FIRST_NAMES[gender]), status: 'chodime', povaha: pick(PERSONALITIES), vzhled: rand(20, 98), inteligence: rand(20, 98), ...randomCareer(gender),
    });
  });
  return { ...g, hleda, yearly: { ...g.yearly, seznamka: candidates } };
}

const matchChance = (g, p) => clamp(Math.round(55 + (g.stats.vzhled - p.vzhled) * 0.5 + (g.stats.inteligence - p.inteligence) * 0.15 + (g.stats.stesti - 50) * 0.15), 8, 95);

function askOut(g, candidateId) {
  const person = (g.yearly.seznamka || []).find((c) => c.id === candidateId);
  if (!isFree(g) || datingBlocker(g) || !person) return g;
  const rest = { ...g, yearly: { ...g.yearly, seznamka: g.yearly.seznamka.filter((c) => c.id !== candidateId) } };
  if (nahoda() * 100 < matchChance(g, person)) {
    const next = { ...rest, people: [...rest.people, person] };
    return addLog(applyEffects(next, { stesti: 12 }).g, 'laska', fillPerson(`První schůzka se protáhla do rána. {jmeno} ${person.lastName} a ty teď tvoříte pár.`, person));
  }
  return addLog(applyEffects(rest, { stesti: -5 }).g, 'laska', fillPerson(pick(['{jmeno} si [odskočil|odskočila] a už se [nevrátil|nevrátila]. Zákusek byl aspoň dvakrát.', '{jmeno} [napsal|napsala], že si tě [představoval|představovala] vyšší. Tebe i tvoje boty.']), person));
}

function partnerBlocker(g, key) {
  const p = getPartner(g);
  if (!p) return 'Nemáš partnera';
  if (g.vezeni && key !== 'rozchod') return 'Z vězení to nejde';
  if (key === 'rande') return interactionBlocker(g, p, 'rande') || (g.money < 1800 ? 'Chybí 1 800 Kč' : '');
  if (key === 'zasnuby') return interactionBlocker(g, p, 'zasnuby');
  if (key === 'svatba') return interactionBlocker(g, p, 'svatba') || (g.money < 18000 ? `Chybí ${formatKc(18000)}` : '');
  if (key === 'dite') return interactionBlocker(g, p, 'dite') || babyBlocker(g);
  return '';
}

function babyBlocker(g) {
  const p = getPartner(g);
  if (g.fronta.some((id) => id.startsWith('porod:')) || g.tehotenstvi) return 'Miminko už je na cestě';
  if (g.gender === p.gender) return 'Zkuste adopci';
  if ((g.gender === 'f' ? g.age : p.age) > 47) return 'Na miminko už je pozdě';
  return '';
}

function startPartnerStep(g, key) {
  const p = getPartner(g);
  if (!isFree(g) || partnerBlocker(g, key)) return g;
  const next = markInteraction(g, p, key);
  if (key === 'rande') return interact(g, p.id, 'rande');
  if (key === 'dite') {
    const motherAge = g.gender === 'f' ? g.age : p.age;
    const chance = motherAge < 30 ? 0.75 : motherAge < 35 ? 0.6 : motherAge < 40 ? 0.4 : 0.15;
    if (nahoda() < chance) return addLog(applyEffects({ ...next, tehotenstvi: { druhyRodic: p.id } }, { stesti: 12, partner: 6 }).g, 'laska', 'Dvě čárky na testu! Příští rok vás bude víc.');
    return addLog(applyEffects(next, { stesti: -3 }).g, 'laska', 'Letos to s miminkem nevyšlo. Zkusíte to znovu.');
  }
  return { ...next, pending: { eventId: key, result: null } };
}

function endRelationship(g, text) {
  const p = getPartner(g);
  if (!p) return g;
  const next = updatePerson(g, p.id, { role: 'ex', status: null, relation: clamp(p.relation - 25, 5, 100) });
  return addLog(applyEffects(next, { stesti: -13 }).g, 'laska', fillPerson(text, p));
}

function breakUp(g) {
  const p = getPartner(g);
  if (!isFree(g) || !p) return g;
  if (p.status === 'manzele') return { ...g, pending: { eventId: 'rozvod', result: null } };
  return endRelationship(g, '{jmeno} a ty jste se rozešli. Vrátili jste si klíče, svetr a jednu zapomenutou cédulku.');
}

function divorce(g, share) {
  const p = getPartner(g);
  if (!p) return g;
  const payout = Math.max(0, Math.round((netWorth(g) * share) / 1000) * 1000);
  let next = { ...g, money: g.money - payout };
  next = { ...next, people: next.people.map((c) => (c.role === 'child' && c.druhyRodic === p.id && c.age < 18 ? { ...c, vyzivne: true } : c)) };
  if (next.people.some((c) => c.role === 'child' && c.alive && c.druhyRodic === p.id && c.age < 18)) next = doFronty(next, 'opatrovnictvi');
  next = endRelationship(next, '{jmeno} a ty jste oficiálně rozvedení.');
  return payout ? addLog(next, 'penize', `Majetkové vyrovnání tě stálo ${formatKc(payout)}.`) : next;
}

/* Děti */
function createChild(g, gender, firstName, otherId, age = 0) {
  const other = g.people.find((p) => p.id === otherId);
  const blend = (mine, theirs) => clamp(Math.round((mine + (theirs ?? rand(20, 90))) / 2 + rand(-18, 18)), 5, 100);
  const child = createPerson('child', gender, g.surnamePair, age, 80, {
    firstName, druhyRodic: otherId || null, inteligence: blend(g.stats.inteligence, other?.inteligence), vzhled: blend(g.stats.vzhled, other?.vzhled), vzdelani: 'zadne', obor: null, jobId: null, vyzivne: false,
  });
  const from = other && nahoda() < 0.5 ? other.look : g.look;
  return otherId ? { ...child, look: { ...child.look, skin: from.skin, hair: from.hair, eyes: from.eyes, tvar: podoba(from).tvar, nos: podoba(from).nos, pihy: podoba(from).pihy } } : child;
}

const pickChildNames = (g, gender) => {
  const taken = g.people.map((p) => p.firstName).concat(g.firstName);
  const nahodne = [...FIRST_NAMES[gender]].sort(() => nahoda() - 0.5);
  return [...nahodne.filter((n) => !taken.includes(n)), ...nahodne.filter((n) => taken.includes(n))].slice(0, 3);
};

function birthEvent(key) {
  const [gender, ...names] = key.split('-');
  return {
    id: `porod:${key}`, title: gender === 'm' ? 'Je to kluk!' : 'Je to holka!', stitek: 'Porodnice',
    text: 'Tři a půl kila, hlas jako siréna a zaťaté pěstičky. Sestřička drží propisku nad kartičkou a čeká na jméno.',
    choices: names.map((name) => volba(name, vysledek(1, `Na kartičce stojí ${name}. Od teď spíš po dvaceti minutách a nikdy jsi {nebyl|nebyla} šťastnější.`, { stesti: 20, zdravi: -2, partner: 10, narozeni: { gender, name } }))),
  };
}

function adoptionBlocker(g) {
  if (g.age < 25) return 'Až od 25 let';
  if (g.age > 55) return 'Jen do 55 let';
  if (g.vezeni || g.flags.includes('trestany')) return 'Vyžaduje čistý trestní rejstřík';
  if (!g.job) return 'Vyžaduje stálý příjem';
  if (g.yearly.adopce) return 'Letos už žádost běžela';
  if (g.money < ADOPTION_COST) return `Chybí ${formatKc(ADOPTION_COST)}`;
  return '';
}

function adopt(g) {
  if (!isFree(g) || adoptionBlocker(g)) return g;
  let next = { ...g, money: g.money - ADOPTION_COST, yearly: { ...g.yearly, adopce: true } };
  if (nahoda() > 0.55 + (spolu(g) ? 0.15 : 0)) return addLog(applyEffects(next, { stesti: -7 }).g, 'rodina', 'Adopční řízení letos nevyšlo. Úřednice řekla, ať to nevzdáváš.');
  const gender = pick(['m', 'f']);
  const partner = spolu(g) ? getPartner(g) : null;
  const child = { ...createChild(g, gender, pickChildNames(g, gender)[0], null, rand(1, 7)), druhyRodic: partner ? partner.id : null, relation: 60 };
  next = applyEffects({ ...next, people: [...next.people, child] }, { stesti: 18 }).g;
  return addLog(next, 'rodina', fillPerson(`Rodina se rozrostla! {jmeno} (${yearsLabel(child.age)}) si do nového pokoje [přinesl|přinesla] plyšového slona.`, child));
}

// Školy a práce dětí běží na pozadí a využijí se, když hráč pokračuje za potomka
function growChild(g, child) {
  let c = child;
  let text = null;
  if (c.age === 6) text = '{jmeno} [nastoupil|nastoupila] do první třídy. Kornout byl větší než aktovka.';
  if (c.age === 15) c = { ...c, vzdelani: 'zakladni' };
  if (c.age === 19) {
    const maturita = c.inteligence >= 38;
    c = { ...c, vzdelani: maturita ? 'maturita' : 'vyucen', vyzivne: false };
    const fields = Object.keys(VS_PROGRAMS).filter((k) => k !== 'doktorat' && c.inteligence >= VS_PROGRAMS[k].minInt);
    if (maturita && fields.length && nahoda() < 0.75) {
      c = { ...c, obor: pick(fields) };
      text = `{jmeno} [odmaturoval|odmaturovala] a jde studovat vysokou školu, obor ${VS_PROGRAMS[c.obor].label}.`;
    } else {
      c = { ...c, jobId: pick(maturita ? ['urednik', 'ucetni', 'policista', 'makler', 'grafik', 'pokladni', 'recepcni', 'strojvedouci', 'vychovatel', 'knihovnik', 'sestra', 'straznik'] : ['kuchar', 'automechanik', 'instalater', 'skladnik', 'cisnik', 'truhlar', 'kadernik', 'elektrikar', 'hasic', 'lesnik']) };
      text = `{jmeno} má po škole a nastupuje do práce: ${JOBS[c.jobId].zebricek[0][c.gender === 'm' ? 0 : 1].toLowerCase()}.`;
    }
  }
  if (c.obor && !c.jobId && c.age >= 25) {
    const match = Object.keys(JOBS).filter((id) => JOBS[id].minEdu === 'vysoka' && oboryPrace(id).includes(c.obor));
    c = { ...c, vzdelani: 'vysoka', jobId: match[0] || 'manazer' };
    text = `{jmeno} má diplom a první opravdovou práci: ${JOBS[c.jobId].zebricek[0][c.gender === 'm' ? 0 : 1].toLowerCase()}.`;
  }
  return { child: c, text: text && fillPerson(text, c) };
}

function personJob(p) {
  if (p.role === 'child' || p.role === 'grandchild' || p.jobId) {
    if (p.jobId) return JOBS[p.jobId].zebricek[0][p.gender === 'm' ? 0 : 1].toLowerCase();
    if (p.obor) return tvar(p, 'student', 'studentka');
    return p.age >= 6 && p.age < 19 ? tvar(p, 'školák', 'školačka') : '';
  }
  if (!p.job) return '';
  return p.age >= RETIREMENT_AGE ? 'v důchodu' : p.job;
}

function advanceRelations(g) {
  let next = g;
  g.people.filter((p) => p.role === 'child' && p.alive).forEach((p) => {
    const { child, text } = growChild(next, p);
    next = updatePerson(next, p.id, child);
    if (text) next = addLog(next, 'rodina', text);
  });
  g.people.filter((p) => (p.role === 'sibling' || p.role === 'friend') && p.alive && p.age === 21 && !p.job).forEach((p) => { next = updatePerson(next, p.id, randomCareer(p.gender)); });
  const partner = getPartner(next);
  if (partner) {
    const relation = clamp(partner.relation + rand(-6, 1) - (next.vezeni ? 8 : 0));
    next = updatePerson(next, partner.id, { relation, letSpolu: (partner.letSpolu || 0) + 1 });
    if (relation < 18 && nahoda() < 0.5) {
      next = partner.status === 'manzele'
        ? { ...next, fronta: [...next.fronta, 'rozvod'] }
        : endRelationship(next, '{jmeno} [odešel|odešla]. Na stole zůstal lístek a půlka bábovky.');
    }
  }
  if (next.tehotenstvi) {
    const gender = pick(['m', 'f']);
    next = { ...next, fronta: [...next.fronta, `porod:${gender}-${pickChildNames(next, gender).join('-')}`] };
  }
  return next;
}

/* --- Majetek --- */
const cityPrice = (g, key) => Math.round((PROPERTIES[key].cena * cenyMesta(g.city.name) * svetKoef(g, 'byty') * (1 + 0.012 * Math.max(0, g.age - 18))) / 10000) * 10000;
const carValue = (car) => Math.round((CARS[car.model].cena * car.zachovalost * (0.35 + (0.65 * car.stav) / 100)) / 1000) * 1000;
const propertyValue = (n) => Math.round((n.hodnota * (0.7 + (0.3 * n.stav) / 100)) / 1000) * 1000;
const equity = (n) => propertyValue(n) - (n.hypoteka ? n.hypoteka.zbyva : 0);

function netWorth(g) {
  return g.money + g.auta.reduce((sum, c) => sum + carValue(c), 0) + g.nemovitosti.reduce((sum, n) => sum + equity(n), 0) + g.pozemky.reduce((sum, p) => sum + cenaPozemku(p), 0) + vsechnyInvestice(g) + hodnotaFirmy(g.firma) + g.pasivni.reduce((sum, p) => sum + cenaPasivni(p), 0);
}

function makeCarOffers() {
  const used = ['felicie', 'fabie', 'octavie', 'dodavka', 'superb', 'suv'].sort(() => nahoda() - 0.5).slice(0, 3);
  return used.map((model) => ({ id: newId(), model, stav: rand(28, 88), zachovalost: rand(35, 75) / 100, roky: rand(4, 16) }));
}
const newCarOffers = () => Object.keys(CARS).filter((m) => m !== 'felicie' && m !== 'fabie').map((model) => ({ id: `novy-${model}`, model, stav: 100, zachovalost: 1, roky: 0 }));

function carBlocker(g, offer) {
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
  if (!g.flags.includes('ridicak')) return 'Chybí řidičák';
  if (g.money < carValue(offer)) return `Chybí ${formatKc(carValue(offer) - g.money)}`;
  return '';
}

function buyCar(g, offer) {
  if (!isFree(g) || carBlocker(g, offer)) return g;
  const price = carValue(offer);
  const next = { ...g, money: g.money - price, auta: [...g.auta, { ...offer, id: newId() }], yearly: { ...g.yearly, bazar: g.yearly.bazar.filter((c) => c.id !== offer.id) } };
  return addLog(applyEffects(next, { stesti: 5 + CARS[offer.model].radost }).g, 'majetek', `Nové auto v rodině: ${CARS[offer.model].label} za ${formatKc(price)}. ${offer.stav < 50 ? 'Prodejce si při podpisu podezřele mnul ruce.' : 'Voní po stromečku.'}`);
}

const repairCost = (car) => Math.max(1000, Math.round((CARS[car.model].cena * 0.22 * (100 - car.stav)) / 100 / 500) * 500);

function repairCar(g, id) {
  const car = g.auta.find((c) => c.id === id);
  if (!isFree(g) || !car || car.stav >= 95 || g.money < repairCost(car)) return g;
  const next = { ...g, money: g.money - repairCost(car), auta: g.auta.map((c) => (c.id === id ? { ...c, stav: 95 } : c)) };
  return addLog(next, 'majetek', `${CARS[car.model].label}: servis za ${formatKc(repairCost(car))}. Mechanik vrátil auto, klíčky a igelitku se starými díly.`);
}

function sellCar(g, id) {
  const car = g.auta.find((c) => c.id === id);
  if (!isFree(g) || !car) return g;
  const price = Math.round((carValue(car) * 0.9) / 100) * 100;
  return addLog({ ...g, money: g.money + price, auta: g.auta.filter((c) => c.id !== id) }, 'majetek', `${CARS[car.model].label}: prodáno za ${formatKc(price)}.`);
}

function drivingBlocker(g) {
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
  if (g.yearly.autoskola) return 'Letos už jsi to zkusil{|a}';
  if (g.money < DRIVING_SCHOOL_COST) return `Chybí ${formatKc(DRIVING_SCHOOL_COST - g.money)}`;
  return '';
}

function takeDrivingSchool(g) {
  if (!isFree(g) || drivingBlocker(g) || g.flags.includes('ridicak')) return g;
  const next = { ...g, money: g.money - DRIVING_SCHOOL_COST, yearly: { ...g.yearly, autoskola: true } };
  return { ...next, pending: { eventId: 'hra:ridicak', result: null } };
}

// Splátka hypotéky (anuita, ročně)
function yearlyPayment(principal, years) {
  const r = MORTGAGE.sazba;
  return Math.round((principal * r) / (1 - (1 + r) ** -years));
}

const householdNet = (g) => (g.job ? yearlyPay(g.job.id, hrubaMzda(g)).net : g.pension * 12) + partnerShare(g);
const partnerShare = (g) => (spolu(g) ? Math.round(((getPartner(g).age >= RETIREMENT_AGE ? 14000 : (getPartner(g).plat || 26000) * 0.78) * 12 * 0.55) / 100) * 100 : 0);
const mortgageYears = (g) => Math.min(MORTGAGE.roky, MORTGAGE.maxVek - g.age);

function propertyBlocker(g, key, onCredit) {
  const price = cityPrice(g, key);
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
  if (PROPERTIES[key].jenStavba) return 'Tohle si musíš postavit';
  if (g.cizina) return 'Kupovat jde až po návratu domů';
  if (!onCredit) return g.money < price ? `Hotově chybí ${formatKc(price - g.money)}` : '';
  if (mortgageYears(g) < 5) return 'Na hypotéku už je pozdě';
  if (g.flags.includes('insolvence')) return 'Banka si pamatuje oddlužení';
  if (!pracuje(g)) return 'Banka chce stálé zaměstnání';
  if (g.money < price * MORTGAGE.akontace) return `Na akontaci chybí ${formatKc(Math.ceil(price * MORTGAGE.akontace - g.money))}`;
  const others = g.nemovitosti.reduce((sum, n) => sum + (n.hypoteka ? n.hypoteka.splatka : 0), 0);
  if (yearlyPayment(price * (1 - MORTGAGE.akontace), mortgageYears(g)) + others > householdNet(g) * MORTGAGE.maxPodil) return 'Na splátky nestačí příjem';
  return '';
}

function buyProperty(g, key, onCredit) {
  if (!isFree(g) || propertyBlocker(g, key, onCredit)) return g;
  const price = cityPrice(g, key);
  const down = onCredit ? Math.round(price * MORTGAGE.akontace) : price;
  const loan = price - down;
  const years = mortgageYears(g);
  const property = { id: newId(), typ: key, hodnota: price, stav: 100, pronajem: false, vybaveni: [], mesto: key === 'chalupa' ? null : g.city.name, hypoteka: onCredit ? { zbyva: loan, splatka: yearlyPayment(loan, years), roky: years } : null };
  let next = { ...g, money: g.money - down, nemovitosti: [...g.nemovitosti, property] };
  if (['dum', 'vila'].includes(key)) next = zazil(next, 'dum');
  next = addLog(applyEffects(next, { stesti: 14 }).g, 'majetek', `Klíče v ruce! ${PROPERTIES[key].label} za ${formatKc(price)}${onCredit ? `, z toho hypotéka ${formatKc(loan)} na ${yearsLabel(years)}` : ' na dřevo'}.`);
  return g.domov ? next : { ...next, housing: 'vlastni', domov: property.id };
}

const updateProperty = (g, id, change) => ({ ...g, nemovitosti: g.nemovitosti.map((n) => (n.id === id ? { ...n, ...change } : n)) });

function leaveHome(g) {
  return { ...g, domov: null, housing: maRodice(g) && g.age < 30 ? 'rodice' : 'pokoj' };
}

function moveIntoProperty(g, id) {
  if (!isFree(g) || g.vezeni || g.cizina || g.domov === id) return g;
  const cil = g.nemovitosti.find((n) => n.id === id);
  if (cil.pronajem) return g;
  const jinam = cil.mesto && cil.mesto !== g.city.name;
  if (jinam && ['zastupitel', 'starosta'].includes(g.politika.funkce)) return g;
  const zaklad = { ...updateProperty(g, id, { pronajem: false }), housing: 'vlastni', domov: id, ...(jinam ? { city: najdiMesto(cil.mesto), rodneMesto: g.rodneMesto || g.city.name } : {}) };
  return addLog(hlidejMisto(zaklad), 'majetek', `Stěhuješ se do vlastního: ${PROPERTIES[g.nemovitosti.find((n) => n.id === id).typ].label.toLowerCase()}.`);
}

const renovationCost = (n) => Math.max(5000, Math.round((n.hodnota * 0.12 * (100 - n.stav)) / 100 / 1000) * 1000);

function renovate(g, id, kdo = 'osvedceni') {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || n.stav >= 95 || g.money < cenaOpravy(n, kdo)) return g;
  const popis = PROPERTIES[n.typ].label;
  const zaplaceno = { ...g, money: g.money - cenaOpravy(n, kdo) };
  if (kdo === 'svepomoci') return addLog(applyEffects(updateProperty(zaplaceno, id, { stav: clamp(n.stav + rand(18, 38)) }), { stesti: 5, zdravi: -3 }).g, 'majetek', `${popis}: oprava vlastníma rukama. ${pick(['Polička je rovně, dům se jí přizpůsobil.', 'Zbylo sedm šroubů. Nikdo se neptá odkud.', 'Zeď drží. Obraz na ní drží zeď.'])}`);
  if (kdo === 'vopicka') {
    const los = nahoda();
    const stav = los < 0.55 ? 92 : los < 0.85 ? clamp(n.stav + 18) : clamp(n.stav - 9, 1);
    return addLog(updateProperty(zaplaceno, id, { stav }), 'majetek', `${popis}: ${los < 0.55 ? 'pan Vopička se překonal. Synovec taky, dokonce uklidil.' : los < 0.85 ? 'pan Vopička udělal půlku a na druhou má prý sílu od března.' : 'pan Vopička našel vodu. Hledal elektřinu.'} Zaplaceno ${formatKc(cenaOpravy(n, kdo))}.`);
  }
  return addLog(updateProperty(zaplaceno, id, { stav: 100 }), 'majetek', `${popis}: rekonstrukce za ${formatKc(cenaOpravy(n, kdo))}. Řemeslníci přišli dokonce ve stejném měsíci, který slíbili.`);
}
function sellProperty(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n) return g;
  const gain = Math.round(equity(n) - propertyValue(n) * SALE_FEE);
  let next = { ...g, money: g.money + gain, nemovitosti: g.nemovitosti.filter((x) => x.id !== id) };
  if (g.domov === id) next = leaveHome(next);
  return addLog(next, 'majetek', `${PROPERTIES[n.typ].label}: prodáno. Po splacení hypotéky a provizi ti zbylo ${formatKc(gain)}.`);
}

const homeLabel = (g) => (g.vezeni ? 'Cela číslo 14' : g.housing === 'vlastni' ? `${PROPERTIES[g.nemovitosti.find((n) => n.id === g.domov).typ].label} (vlastní)` : HOUSING[g.housing].label);

function advanceAssets(g) {
  let next = g;
  g.auta.forEach((car) => {
    const wear = rand(Math.round(CARS[car.model].poruchy * 0.5), Math.round(CARS[car.model].poruchy * 1.6));
    const stav = clamp(car.stav - wear);
    next = { ...next, auta: next.auta.map((c) => (c.id === car.id ? { ...c, stav, roky: c.roky + 1, zachovalost: Math.max(0.08, c.zachovalost * 0.9) } : c)) };
    if (stav <= 0) {
      next = addLog({ ...next, auta: next.auta.filter((c) => c.id !== car.id), money: next.money + 3000 }, 'majetek', `${CARS[car.model].label}: konec cesty. Vrakoviště dalo 3 000 Kč a minutu ticha.`);
    } else if (stav < 25 && car.stav >= 25) {
      next = addLog(next, 'majetek', `${CARS[car.model].label} jede už jen silou vůle. Bez servisu brzy skončí na vrakovišti.`);
    }
  });
  g.nemovitosti.forEach((n) => {
    const change = { stav: clamp(n.stav - rand(1, 4)), hodnota: Math.round(n.hodnota * (1 + rand(-1, 5) / 100)) };
    if (n.hypoteka) {
      const zbyva = Math.round(n.hypoteka.zbyva * (1 + MORTGAGE.sazba) - n.hypoteka.splatka);
      change.hypoteka = n.hypoteka.roky <= 1 || zbyva <= 0 ? null : { ...n.hypoteka, zbyva, roky: n.hypoteka.roky - 1 };
      if (!change.hypoteka) next = addLog(applyEffects(next, { stesti: 15 }).g, 'majetek', `${PROPERTIES[n.typ].label}: hypotéka je splacená! Banka ti poslala dopis bez jediného čísla.`);
      if (!change.hypoteka) next = zazil(next, 'splaceno');
    }
    next = updateProperty(next, n.id, change);
  });
  const joy = Math.max(0, ...next.auta.map((c) => Math.round(CARS[c.model].radost / 3)), 0) + (next.domov ? Math.round(PROPERTIES[next.nemovitosti.find((n) => n.id === next.domov).typ].radost / 2) + radostVybaveni(next.nemovitosti.find((n) => n.id === next.domov)) : 0);
  return joy && !next.vezeni ? { ...next, stats: { ...next.stats, stesti: clamp(next.stats.stesti + joy) } } : next;
}

// Při velkých dluzích se nejdřív prodá majetek. Až když nestačí, přichází oddlužení.
function forcedSale(g) {
  const gain = g.auta.reduce((sum, c) => sum + carValue(c) * 0.7, 0) + g.nemovitosti.reduce((sum, n) => sum + equity(n) - propertyValue(n) * 0.1, 0) + g.pozemky.reduce((sum, p) => sum + cenaPozemku(p) * 0.85, 0);
  let next = { ...g, auta: [], nemovitosti: [], pozemky: [], spravce: false, firma: null, money: Math.round(g.money + gain + hodnotaFirmy(g.firma) * 0.7) };
  if (g.domov) next = leaveHome(next);
  return addLog(next, 'majetek', 'Exekutor prodal tvůj majetek v dražbě. Nejvíc se přihazovalo na lustr.');
}

/* --- Aktivity a zdraví --- */
function activityBlocker(g, key) {
  const a = ACTIVITIES[key];
  if (g.age < a.min) return `Až od ${a.min} let`;
  if (g.yearly.aktivity.includes(key)) return 'Letos už máš hotovo';
  const price = activityCost(g, key);
  if (g.money < price) return `Chybí ${formatKc(price - g.money)}`;
  return '';
}
const activityCost = (g, key) => (g.age < 18 ? Math.round(ACTIVITIES[key].cena / 5 / 10) * 10 : ACTIVITIES[key].cena);

function doActivity(g, key) {
  if (!isFree(g) || g.vezeni || activityBlocker(g, key)) return g;
  const outcome = pickWeighted(ACTIVITIES[key].outcomes, g);
  const next = { ...g, money: g.money - activityCost(g, key), yearly: { ...g.yearly, aktivity: [...g.yearly.aktivity, key] } };
  return applyEffects(addLog(next, 'aktivita', fill(outcome.text, g)), outcome.fx).g;
}

function doctorBlocker(g, id) {
  if (g.yearly.lekar.includes(id)) return 'Letos už léčba proběhla';
  if (g.money < cenaLeku(g, id)) return `Chybí ${formatKc(cenaLeku(g, id) - g.money)}`;
  return '';
}

function seeDoctor(g, id) {
  if (!isFree(g) || !g.nemoci.includes(id) || doctorBlocker(g, id)) return g;
  const ill = ILLNESSES[id];
  let next = { ...g, yearly: { ...g.yearly, lekar: [...g.yearly.lekar, id] }, money: g.money - cenaLeku(g, id) };
  if (nahoda() * 100 < ill.lecba + (maPojisteni(g, 'zdravotni') ? 14 : 0) - Math.max(0, g.age - 65) * 0.8) {
    next = { ...next, nemoci: next.nemoci.filter((n) => n !== id) };
    return addLog(applyEffects(next, { zdravi: 8, stesti: 6 }).g, 'zdravi', `${ill.label}: léčba zabrala. Lékařka ti podala ruku a jako vždy se dívala do monitoru.`);
  }
  return addLog(applyEffects(next, { stesti: -5 }).g, 'zdravi', `${ill.label}: léčba zatím nezabrala. Za rok to jde zkusit znovu.`);
}

function checkup(g) {
  if (!isFree(g) || g.yearly.lekar.includes('prohlidka')) return g;
  const next = { ...g, yearly: { ...g.yearly, lekar: [...g.yearly.lekar, 'prohlidka'] } };
  return addLog(applyEffects(next, { zdravi: g.stats.zdravi < 50 ? 5 : 2 }).g, 'zdravi', pick(['Preventivka hotová. „Méně soli,“ řekla lékařka a sáhla po tyčinkách.', 'Prohlídka v pořádku. Čekárna trvala déle než dětství.']));
}

function advanceHealth(g) {
  let next = g;
  g.nemoci.forEach((id) => { next = applyEffects(next, { zdravi: -Math.max(1, Math.round(rand(Math.ceil(ILLNESSES[id].ubytek * 0.6), ILLNESSES[id].ubytek) * obt(g).nemoc)), stesti: -2 }).g; });
  const risk = 0.03 + Math.max(0, g.age - 35) * 0.0028 + (100 - g.stats.zdravi) * 0.0008 + (g.flags.includes('koureni') ? 0.05 : 0);
  if (nahoda() < risk * obt(g).nemoc * svetKoef(g, 'nemoc')) {
    const pool = Object.keys(ILLNESSES).filter((id) => g.age >= ILLNESSES[id].min && !g.nemoci.includes(id));
    if (pool.length) {
      const id = pickWeighted(pool.map((key) => ({ w: ILLNESSES[key].vaha, key })), g).key;
      next = addLog({ ...next, nemoci: [...next.nemoci, id] }, 'zdravi', `Diagnóza: ${ILLNESSES[id].label.toLowerCase()}. Bez léčby bude zdraví každý rok klesat. Lékaře najdeš v Aktivitách.`);
    }
  }
  return next;
}

function lotteryBlocker(g, key) {
  const l = LOTTERY[key];
  if (g.age < l.min) return `Až od ${l.min} let`;
  if ((g.yearly.loterie[key] || 0) >= l.limit) return 'Pro letošek stačilo';
  if (g.money < l.cena) return `Chybí ${formatKc(l.cena - g.money)}`;
  return '';
}

function playLottery(g, key) {
  if (!isFree(g) || g.vezeni || lotteryBlocker(g, key)) return g;
  const l = LOTTERY[key];
  let next = { ...g, money: g.money - l.cena, yearly: { ...g.yearly, loterie: { ...g.yearly.loterie, [key]: (g.yearly.loterie[key] || 0) + 1 } } };
  let roll = nahoda();
  const win = l.vyhry.find(([p]) => { roll -= p; return roll < 0; });
  next = applyEffects(next, { automaty: 1 }).g;
  if (!win) return addLog(next, 'loterie', `${l.label}: ${pick(['nic. Ani jedno číslo.', 'těsně vedle. Jako vždycky.', 'výhra se vyhnula o dvě trafiky.'])}`);
  next = applyEffects({ ...next, money: next.money + win[1] }, { stesti: win[1] >= 250000 ? 35 : win[1] >= 4000 ? 8 : 2 }).g;
  return addLog(next, 'loterie', win[1] >= 250000 ? `${l.label}: VÝHRA ${formatKc(win[1])}! Paní v trafice si musela sednout.` : `${l.label}: výhra ${formatKc(win[1])}.`);
}

/* --- Zločin, soud a vězení --- */
function crimeBlocker(g, key) {
  if (CRIMES[key].skryty) return 'Tohle se neplánuje';
  if (g.age < CRIMES[key].min) return `Až od ${CRIMES[key].min} let`;
  if (g.yearly.zlocin) return 'Letos raději sekej dobrotu';
  return '';
}

function startCrime(g, key) {
  if (!isFree(g) || g.vezeni || crimeBlocker(g, key)) return g;
  return { ...g, yearly: { ...g.yearly, zlocin: true }, pending: { eventId: `zlocin-${key}`, result: null } };
}

function trialEvent(key) {
  const crime = CRIMES[key];
  const sentence = (factor) => crime.trest.map((n) => Math.max(1, Math.round(n * factor)));
  const result = (bonus, factor, extra = {}) => [
    vysledek((g) => Math.max(1, crime.osvobozeni + bonus - g.zlociny * 4), 'Soudkyně zavřela spis: pro nedostatek důkazů jsi {osvobozen|osvobozena}. Venku svítí slunce nějak jinak.', { stesti: 14, ...extra }),
    vysledek((g) => (g.policie.podminka ? 0 : Math.max(0, crime.podminka + bonus / 2 - g.zlociny * 6)), 'Podmínka. Zůstáváš na svobodě, ale rejstřík už čistý není.', { stesti: 2, flag: 'trestany', podminka: 3, ...extra }),
    vysledek(Math.max(10, 70 - bonus), '{Vinen|Vinna} v plném rozsahu. Klíče, tkaničky a volnost necháváš na vrátnici.', { stesti: -20, flag: 'trestany', vezeni: sentence(factor), ...extra }),
  ];
  return {
    id: `soud:${key}`, title: 'Soud', stitek: crime.label,
    text: 'Všichni povstali. Soudkyně si nasadila brýle, zapisovatelka natáhla prsty a státní zástupce se usmál. Jak se budeš hájit?',
    choices: [
      { label: 'Obhájce ex offo', outcomes: result(0, 1) },
      { label: 'Drahý advokát (120 000 Kč)', outcomes: result(32, 0.8, { penize: -120000 }) },
      { label: 'Přiznat se a litovat', outcomes: [vysledek((g) => (key === 'banka' || g.policie.podminka ? 5 : 60), 'Soudkyně ocenila lítost. Odcházíš s podmínkou a slibem.', { stesti: 3, flag: 'trestany', podminka: 3 }), vysledek(50, 'Lítost trest zkrátila, ale nezrušila.', { stesti: -15, flag: 'trestany', vezeni: sentence(0.5) })] },
      { label: 'Hájit se {sám|sama}', outcomes: [vysledek((g) => g.stats.inteligence * 0.45, 'Závěrečná řeč rozplakala i státního zástupce. {Osvobozen|Osvobozena}!', { stesti: 18 }), vysledek(65, 'Citoval{|a} jsi zákon ze seriálu. Amerického.', { stesti: -21, flag: 'trestany', vezeni: sentence(1.2) })] },
    ],
  };
}

function imprison(g, years) {
  const zbyva = g.age < 18 ? Math.max(1, Math.round(years / 2)) : years;
  let next = g;
  if (next.job) next = endJob(next, `Zaměstnavatel (${JOBS[next.job.id].firma}) se s tebou rozloučil dopisem do cely.`);
  if (next.school.stage !== 'zadna') next = { ...next, school: { ...PRAZDNA_SKOLA } };
  if (next.housing !== 'vlastni') next = { ...next, housing: maRodice(next) ? 'rodice' : 'pokoj' };
  // Rozjednaná zkouška nebo přihláška ve vězení propadá
  next = { ...next, pending: null, vysluha: 0, politika: { ...next.politika, funkce: null, mandatDo: null }, armada: { ...next.armada, zaloha: false }, cizina: null, vezeni: { zbyva, celkem: zbyva, chovani: 40 }, flags: next.flags.filter((f) => f !== 'uprchlik') };
  return addLog(next, 'zlocin', `Trest odnětí svobody: ${yearsLabel(zbyva)}.`);
}

function release(g, text) {
  return addLog(applyEffects({ ...g, vezeni: null }, { stesti: 22 }).g, 'zlocin', text);
}

function advancePrison(g) {
  if (g.vezeni) {
    const zbyva = g.vezeni.zbyva - 1;
    const next = { ...g, trestLet: g.trestLet + 1, vezeni: { ...g.vezeni, zbyva, chovani: clamp(g.vezeni.chovani - 4) }, stats: { ...g.stats, stesti: clamp(g.stats.stesti - 6) } };
    if (zbyva <= 0) return release(next, 'Trest je odpykaný. Za branou čeká autobus, který jezdí jednou za hodinu, a celý svět.');
    if (g.vezeni.chovani >= 75 && next.vezeni.zbyva <= g.vezeni.celkem / 2) return release(next, 'Podmínečné propuštění za vzorné chování! Dozorce ti zamával.');
    return addLog(next, 'zlocin', `Další rok za mřížemi. Zbývá ${yearsLabel(zbyva)}.`);
  }
  if (g.flags.includes('uprchlik') && nahoda() < 0.25) {
    return imprison(addLog({ ...g }, 'zlocin', 'Zazvonil soused pro vajíčka. Nebyl to soused. Útěk skončil.'), rand(3, 6));
  }
  return g;
}

function doPrisonAction(g, key) {
  if (!isFree(g) || !g.vezeni || g.yearly.vezeni.includes(key)) return g;
  const next = { ...g, yearly: { ...g.yearly, vezeni: [...g.yearly.vezeni, key] } };
  if (key === 'utek') return { ...next, pending: { eventId: 'hra:utek', result: null } };
  const outcome = pickWeighted(PRISON_ACTIONS[key].outcomes, g);
  return applyEffects(addLog(next, 'zlocin', fill(outcome.text, g)), outcome.fx).g;
}

/* --- Konec života a dědictví --- */
const getRibbon = (g) => {
  const r = RIBBONS.find((x) => x.test(g));
  return { label: g.gender === 'f' && r.zena ? r.zena : r.label, text: fill(r.text, g) };
};
const inheritanceOf = (g) => {
  const worth = netWorth(g) + plneni(g);
  const tax = Math.max(0, Math.round(worth * INHERITANCE_TAX));
  return { worth, tax, net: worth - tax };
};

function continueAsChild(g, childId) {
  const child = g.people.find((p) => p.id === childId && p.role === 'child' && p.alive);
  if (!g.dead || !child) return g;
  const { worth, tax, net } = inheritanceOf(g);
  const age = child.age;
  const other = g.people.find((p) => p.id === child.druhyRodic);
  const podil = dedickyPodil(g, childId);
  const asParent = (p) => ({ ...p, role: p.gender === 'm' ? 'father' : 'mother', status: null, allowance: Math.round(Math.max(300, ((p.plat || 26000) - 21000) / 11)) });
  const people = [
    ...(other ? [asParent(other)] : []),
    { id: newId(), role: g.gender === 'm' ? 'father' : 'mother', gender: g.gender, firstName: g.firstName, lastName: g.lastName, age: g.age, relation: child.relation, alive: false, job: null, allowance: 0, rys: pick(Object.keys(RYSY)), look: g.look },
    ...g.people.filter((p) => p.role === 'child' && p.id !== childId).map((p) => ({ ...p, role: 'sibling', relation: clamp(p.relation + podil.vztah), firma: null })),
    ...g.people.filter((p) => p.role === 'grandchild' && p.rodic === childId).map((p) => ({ ...p, role: 'child', relation: 80, druhyRodic: null })),
  ];
  const accepts = worth >= 0;
  const base = createCharacter();
  let next = {
    ...base, gender: child.gender, firstName: child.firstName, lastName: child.lastName, surnamePair: g.surnamePair, city: g.city, look: child.look, age, people,
    stats: { stesti: rand(35, 60), zdravi: clamp(rand(78, 100) - Math.max(0, age - 35)), inteligence: child.inteligence, vzhled: clamp(child.vzhled - Math.max(0, Math.round((age - 45) / 2))) },
    obtiznost: g.obtiznost, svet: g.svet,
    money: accepts ? Math.round((g.money + plneni(g) - tax + (podil.veci && (age < 18 || child.firma) ? hodnotaFirmy(g.firma) : 0)) * (g.money + plneni(g) - tax > 0 ? podil.cast : 1)) : 0,
    auta: accepts && podil.veci ? g.auta : [], nemovitosti: accepts && podil.veci ? g.nemovitosti : [], pozemky: accepts && podil.veci ? g.pozemky : [], spravce: accepts && podil.veci ? g.spravce : false, domov: null,
    rod: { povest: clamp(Math.round(g.rod.povest * 0.9 + (g.zlociny >= 4 ? -6 : 4))), sidlo: accepts && podil.veci ? g.rod.sidlo : null, vlastnosti: [...g.rod.vlastnosti, ...(novaVlastnost(g) ? [novaVlastnost(g).id] : [])].slice(-3) },
    education: age < 15 ? 'zadne' : child.vzdelani === 'zadne' ? 'zakladni' : child.vzdelani, degrees: child.vzdelani === 'vysoka' && child.obor ? [child.obor] : [],
    stredni: age < 19 ? [] : [child.jobId && JOBS[child.jobId].kval && (JOBS[child.jobId].kval.skoly || [])[0] ? JOBS[child.jobId].kval.skoly[0] : child.vzdelani === 'vyucen' ? 'uciliste' : 'gymnazium'], pasivni: accepts && podil.veci ? g.pasivni : [],
    flags: age >= 19 && nahoda() < 0.7 ? ['ridicak'] : [], generace: g.generace + 1,
    predci: [...g.predci, { jmeno: fullName(g), vek: g.age, stuha: getRibbon(g).label, jmeni: worth, look: g.look, gender: g.gender, narozen: g.rokNarozeni,
      partner: g.people.filter((p) => p.role === 'partner').map((p) => `${p.firstName} ${p.lastName}`)[0] || '', deti: g.people.filter((p) => p.role === 'child').map((p) => p.firstName) }],
    rokNarozeni: rok(g) - age, politika: { ...base.politika, vlada: g.politika.vlada, preference: g.politika.preference, podpora: Math.round(g.politika.podpora / 3) },
    mazlicci: g.mazlicci.map((m) => ({ ...m, rizek: false })), firma: child.firma || (accepts && podil.veci && age >= 18 ? g.firma : null), investice: accepts && podil.veci ? g.investice : base.investice,
    log: [{ age, items: [] }],
  };
  if (age >= 6 && age < 15) next.school = { ...PRAZDNA_SKOLA, stage: 'zs', year: Math.min(9, age - 5), prospech: child.inteligence };
  if (age >= 15 && age < 19) next.school = { ...PRAZDNA_SKOLA, stage: 'ss', program: child.inteligence >= 60 ? 'gymnazium' : 'prumyslovka', year: Math.min(3, age - 14), prospech: child.inteligence };
  if (age >= 19 && child.obor && !child.jobId) next.school = { ...PRAZDNA_SKOLA, stage: 'vs', program: child.obor, year: Math.min(4, age - 18), prospech: child.inteligence };
  if (child.jobId && age < RETIREMENT_AGE) {
    const { zebricek, plat } = JOBS[child.jobId];
    const roky = Math.max(0, age - (child.obor ? 25 : 19));
    const level = Math.min(zebricek.length - 2, Math.floor(roky / 10));
    next.job = { id: child.jobId, level, plat: Math.round((plat * zebricek[level][2] * 1.01 ** roky) / 100) * 100, roky, letNaPozici: roky % 10, vykon: 55, approach: null };
    next.kariera = child.jobId;
  }
  next.housing = age >= 25 || !maRodice(next) ? 'pokoj' : 'rodice';
  if (age < 18) next.housing = 'rodice';
  const homes = next.nemovitosti.filter((n) => !n.pronajem);
  if (homes.length && age >= 18) next = { ...next, housing: 'vlastni', domov: homes[0].id };
  next = { ...next, znami: g.znami.filter((p) => jeVanek(p) && p.alive).map((p) => ({ ...p, pamet: [], zasluhy: Math.sign(p.zasluhy), relation: clamp(Math.round((p.relation + 50) / 2)) })), drby: [], okoli: { trida: null, pracoviste: null, adresa: null } };
  next = srovnejLidi(hlidejMisto(next));
  const rival = g.znami.filter((p) => p.zasluhy <= -2 && !jeVanek(p)).sort((a, b) => a.zasluhy - b.zasluhy)[0];
  const spoluzak = rival && next.znami.find((p) => p.druh === 'spoluzak' && p.aktivni);
  if (spoluzak) next = updatePerson(next, spoluzak.id, { lastName: rival.gender === spoluzak.gender ? rival.lastName : spoluzak.lastName, relation: 24, zasluhy: -1, pamet: [{ vek: age, nazev: 'to mezi našimi rodiči', n: -1 }] });
  next = addLog(next, 'narozeni', `${yearsLabel(age)}, ${next.generace}. generace. Od teď žiješ jako ${next.firstName} ${next.lastName}.`);
  next = addLog(next, 'smrt', `Rozloučení s rodičem: ${fullName(g)}, ${yearsLabel(g.age)}.`);
  next = addLog(next, 'penize', accepts ? `Dědictví ${formatKc(worth)}, z toho daň ${formatKc(tax)}. Čistě dědíš ${formatKc(net)}.` : 'Po rodiči zůstaly jen dluhy, dědictví proto odmítáš.');
  if (accepts && podil.text) next = addLog(next, 'rod', podil.text);
  if (accepts && podil.cast < 1) next = addLog(next, 'penize', `Na tvůj účet dorazilo ${formatKc(next.money)}.${podil.veci ? '' : ' Domy, auta a firma šly jinam.'}`);
  const nova = novaVlastnost(g);
  if (nova) next = addLog(next, 'rod', `V rodině se teď dědí: ${nova.label.toLowerCase()}. ${nova.text}`);
  next.rod.vlastnosti.forEach((id) => { next = applyEffects(next, VLASTNOSTI.find((v) => v.id === id).start).g; });
  if (accepts && podil.spor && age >= 18 && worth > 100000) next = { ...next, pending: { eventId: 'dedicove', result: null } };
  if (age < 18 && !maRodice(next)) next = addLog(next, 'rodina', 'Do plnoletosti tě vychovává teta. Má přísná pravidla a výborné buchty.');
  return next;
}

/* =====================================================================================
   LOGIKA ROZŠÍŘENÝCH SYSTÉMŮ
   ===================================================================================== */

const rok = (g) => g.rokNarozeni + g.age;
const maHotovo = (g, key) => g.yearly.hotovo.includes(key);
const oznac = (g, key) => ({ ...g, yearly: { ...g.yearly, hotovo: [...g.yearly.hotovo, key] } });
const zazil = (g, key) => (g.zazil.includes(key) ? g : { ...g, zazil: [...g.zazil, key] });
const doFronty = (g, id) => (g.fronta.includes(id) ? g : { ...g, fronta: [...g.fronta, id] });
const plnaFunkce = (g) => Boolean(g.politika.funkce) && Boolean(FUNKCE[g.politika.funkce].plny);
const nazevFunkce = (g) => FUNKCE[g.politika.funkce][g.gender];
const maPrijem = (g) => plnaFunkce(g) || Boolean(g.firma) || g.slava.popularita >= 15 || g.vysluha > 0 || Boolean(g.gang);

/* --- Dopady rozšířených systémů ---
   Každý klíč z fx má jednu funkci (stav, hodnota) => { g, zmena }. spatne = růst je pro hráče nepříjemný. */
function posun(g, cast, klic, n, label, spatne = false) {
  const before = g[cast][klic];
  const after = clamp(Math.round(before + n));
  return { g: { ...g, [cast]: { ...g[cast], [klic]: after } }, zmena: after === before ? null : { label, delta: after - before, percent: true, spatne } };
}
const nejslabsiMazel = (g) => [...g.mazlicci].sort((a, b) => a.zdravi - b.zdravi)[0];
function upravMazla(g, klic, n, label) {
  const mazel = nejslabsiMazel(g);
  if (!mazel) return { g };
  return { g: { ...g, mazlicci: g.mazlicci.map((m) => (m.id === mazel.id ? { ...m, [klic]: clamp(m[klic] + n, 1) } : m)) }, zmena: { label: `${mazel.jmeno}: ${label}`, delta: n, percent: true } };
}
const upravFirmu = (klic, label) => (g, n) => (g.firma ? posun(g, 'firma', klic, n, label) : { g });

const FX_SYSTEMY = {
  podezreni: (g, n) => posun(g, 'policie', 'podezreni', n, 'Podezření', true),
  podezreniTise: (g, n) => ({ g: { ...g, policie: { ...g.policie, podezreni: clamp(g.policie.podezreni + n), spis: g.policie.spis || 'korupce' } } }),
  dukazy: (g, n) => {
    if (!g.policie.vysetrovani) return { g };
    const { vysetrovani } = g.policie;
    return { g: { ...g, policie: { ...g.policie, vysetrovani: { ...vysetrovani, dukazy: clamp(vysetrovani.dukazy + n) } } }, zmena: { label: 'Důkazy proti tobě', delta: n, percent: true, spatne: true } };
  },
  informator: (g) => ({ g: { ...g, policie: { ...g.policie, informator: true } } }),
  uplatek: (g) => ({ g: { ...g, policie: { ...g.policie, spis: 'korupce' } } }),
  udani: (g) => ({ g: doFronty({ ...g, policie: { ...g.policie, podezreni: 0, vysetrovani: null } }, `soud:${g.policie.spis}`) }),
  vysetrovat: (g, zlocin) => ({ g: { ...g, policie: { ...g.policie, spis: zlocin, podezreni: clamp(g.policie.podezreni + 45) } } }),
  podminka: (g, n) => ({ g: { ...g, policie: { ...g.policie, podminka: n } } }),
  body: (g, n) => {
    const body = clamp(g.policie.body + n, 0, 12);
    let next = { ...g, policie: { ...g.policie, body } };
    if (body >= 12) {
      next = { ...next, flags: next.flags.filter((f) => f !== 'ridicak'), policie: { ...next.policie, body: 0 } };
      next = addLog(next, 'policie', 'Dvanáct trestných bodů. Řidičák putuje do trezoru na úřadě a ty na autobus.');
    }
    return { g: next, zmena: { label: 'Trestné body', delta: body - g.policie.body, spatne: true } };
  },
  vyreseno: (g) => ({
    g: { ...g, policie: { ...g.policie, vyreseno: g.policie.vyreseno + 1 }, money: g.money + (g.policie.specializace === 'kriminalka' ? 20000 : 0) }, zmena: { label: 'Vyřešené případy', delta: 1 },
  }),
  podpora: (g, n) => posun(g, 'politika', 'podpora', n, 'Podpora voličů'),
  kauza: (g, n) => posun(g, 'politika', 'kauza', n, 'Riziko kauzy', true),
  zvolen: (g, typ) => ({ g: nastupDoFunkce(g, typ) }),
  povolan: (g, funkce) => ({ g: nastavFunkci(g, funkce, g.politika.mandatDo) }),
  konecFunkce: (g) => ({ g: { ...g, politika: { ...g.politika, funkce: null, mandatDo: null } } }),
  vycvik: (g, n) => posun(g, 'armada', 'vycvik', n, 'Výcvik'),
  zaloha: (g, v) => ({ g: { ...g, armada: { ...g.armada, zaloha: v } } }),
  mise: (g) => ({ g: { ...g, armada: { ...g.armada, mise: g.armada.mise + 1 } } }),
  medaile: (g) => (g.armada.medaile >= MEDAILE.length ? { g } : { g: { ...g, armada: { ...g.armada, medaile: g.armada.medaile + 1 } }, zmena: { label: MEDAILE[g.armada.medaile], jenText: true } }),
  popularita: (g, n) => {
    if (!g.slava.obor) return { g };
    // Čím větší hvězda, tím těžší je další fanoušek
    const r = posun(g, 'slava', 'popularita', n > 0 ? Math.max(1, n * Math.max(0.3, 1.2 - g.slava.popularita / 100)) : n, 'Popularita');
    return { ...r, g: { ...r.g, slava: { ...r.g.slava, vrchol: Math.max(r.g.slava.vrchol, r.g.slava.popularita) } } };
  },
  penizeSlava: (g, n) => {
    const castka = Math.round((n * Math.max(5, g.slava.popularita)) / 1000) * 1000;
    return { g: { ...g, money: g.money + castka }, zmena: { label: 'Honorář', delta: castka, money: true } };
  },
  povest: upravFirmu('povest', 'Pověst firmy'),
  kvalita: upravFirmu('kvalita', 'Kvalita'),
  lide: (g, n) => (g.firma ? { g: { ...g, firma: { ...g.firma, lide: Math.max(0, g.firma.lide + n) } }, zmena: g.firma.lide + n < 0 ? null : { label: 'Zaměstnanci', delta: n } } : { g }),
  pobocky: (g, n) => (g.firma ? { g: { ...g, firma: { ...g.firma, pobocky: g.firma.pobocky + n } } } : { g }),
  konecFirmy: (g) => ({ g: { ...g, firma: null } }),
  mazel: (g, n) => upravMazla(g, 'vztah', n, 'vztah'),
  mazelZdravi: (g, n) => upravMazla(g, 'zdravi', n, 'zdraví'),
  novyKamarad: (g) => ({ g: poznejKamarada(g) }),
  stopa: (g, key) => ({ g: { ...g, stopy: { ...g.stopy, [key]: g.age } }, zmena: { label: 'Tohle se ti ještě ozve', jenText: true } }),
  zazil: (g, key) => ({ g: zazil(g, key) }),
  rodina: (g, n) => ({
    g: { ...g, people: g.people.map((p) => (p.alive && !['ex', 'friend'].includes(p.role) ? { ...p, relation: clamp(p.relation + n) } : p)) }, zmena: { label: 'Vztahy v rodině', delta: n },
  }),
  chalupa: (g) => {
    const hodnota = cityPrice(g, 'chalupa');
    return { g: { ...g, nemovitosti: [...g.nemovitosti, { id: newId(), typ: 'chalupa', hodnota, stav: 55, pronajem: false, vybaveni: [], mesto: null, hypoteka: null }] }, zmena: { label: 'Zděděná chalupa', jenText: true } };
  },
  dedictvi: (g, podil) => {
    const castka = Math.round((g.people.filter((p) => ['father', 'mother'].includes(p.role)).reduce((sum, p) => sum + p.allowance, 0) * 130 * podil) / (1 + zijici(g, 'sibling').length) / 1000) * 1000;
    return { g: { ...g, money: g.money + castka }, zmena: castka ? { label: 'Dědictví', delta: castka, money: true } : null };
  },
};

function applySystemEffects(g, fx, changes) {
  return Object.keys(fx).reduce((next, key) => {
    if (!FX_SYSTEMY[key]) return next;
    const r = FX_SYSTEMY[key](next, fx[key]);
    if (r.zmena) changes.push(r.zmena);
    return r.g;
  }, g);
}

/* --- Akce --- */
const cenaAkce = (g, key) => (typeof AKCE[key].cena === 'function' ? AKCE[key].cena(g) : AKCE[key].cena || 0);
const viditelneAkce = (g, skupina) => Object.keys(AKCE).filter((key) => AKCE[key].skupina === skupina && (!AKCE[key].kdy || AKCE[key].kdy(g)));

function akceBlocker(g, key) {
  const a = AKCE[key];
  if (g.vezeni) return 'Jsi ve vězení';
  if (a.kdy && !a.kdy(g)) return 'Teď to nejde';
  if (a.min && g.age < a.min) return `Až od ${a.min} let`;
  if (maHotovo(g, key)) return 'Letos už máš hotovo';
  const duvod = a.blok ? a.blok(g) : '';
  if (duvod) return duvod;
  return g.money < cenaAkce(g, key) ? `Chybí ${formatKc(cenaAkce(g, key) - g.money)}` : '';
}

const otevriFrontu = (g) => (!g.pending && !g.dead && g.fronta.length ? openNext(g) : g);

function doAkce(g, key) {
  if (!isFree(g) || !AKCE[key] || akceBlocker(g, key)) return g;
  const a = AKCE[key];
  const outcome = pickWeighted(a.outcomes, g);
  if (a.skupina === 'privydelek') return doPrivydelek(g, key);
  const next = oznac({ ...g, money: g.money - cenaAkce(g, key) }, key);
  return otevriFrontu(applyEffects(addLog(next, a.ikona, fill(outcome.text, g)), outcome.fx).g);
}

/* --- Policie --- */
const FAZE = {
  1: {
    title: 'Výslech', text: 'Lampa, dva hrnky kávy a kriminalista, který mlčí déle, než je slušné. „Tak nám to povězte.“',
    choices: [
      volba('Mlčet a zavolat advokátku', vysledek(1, 'Advokátka přišla, položila kabelku na stůl a výslech skončil.', { dukazy: -14, penize: -30000 })),
      volba('Vymyslet si alibi', vysledek(1, 'Kriminalista si naslinil prst a otočil na čistou stránku. „Tak znovu a pomalu.“', { hra: 'vyslech' })),
      volba('Říct pravdu', vysledek(1, 'Kriminalista sklopil lampu. „To jsem dlouho neslyšel,“ řekl. Spis bude tenčí i trest.', { dukazy: 30, stesti: 5, podezreni: -20 })),
      volba('Nabídnout úplatek', vysledek(25, 'Obálka zmizela v šuplíku a s ní i polovina spisu.', { dukazy: -40, penize: -90000 }), vysledek(75, 'Obálku dal do sáčku na důkazy. I s tvým otiskem.', { dukazy: 35, penize: -90000, stesti: -9 })),
    ],
  },
  2: {
    title: 'Domovní prohlídka', text: 'Šest ráno, bouchání na dveře. Čtyři policisté, jeden pes a papír s razítkem.',
    choices: [
      volba('Pustit je a uvařit kávu', vysledek(2, 'Našli jen tvoji sbírku pivních tácků. Pes usnul na koberci.', { dukazy: -10, stesti: -3 }), vysledek(1, 'Pes si sedl před skříň a odmítl se hnout.', { dukazy: 20, stesti: -8 })),
      volba('Schovat krabici k sousedovi', vysledek((g) => 20 + g.stats.inteligence / 2, 'Soused krabici vzal a nic se neptal. Vánoce máš u něj.', { dukazy: -25 }), vysledek(50, 'Soused byl ten, kdo policii zavolal.', { dukazy: 30, stesti: -10 })),
      volba('Utéct oknem', vysledek((g) => g.stats.zdravi / 2, 'Přes pavlač, přes dvůr a pryč. Od téhle chvíle tě hledají.', { flag: 'uprchlik', stesti: -6, dukazy: -100 }), vysledek(60, 'Okno bylo v přízemí a pod ním stál pátý policista.', { dukazy: 32, zdravi: -4, stesti: -10 })),
    ],
  },
};

function investigationEvent(key) {
  const [zlocin, faze] = key.split('-');
  return { id: `vysetrovani:${key}`, ...FAZE[faze], stitek: `Vyšetřování: ${CRIMES[zlocin].label.toLowerCase()}` };
}

function caseEvent(id) {
  const c = PRIPADY[id];
  return {
    id: `pripad:${id}`, title: c.title, stitek: 'Policejní případ', text: `${c.text} Koho zatkneš?`,
    choices: c.podezreli.map(([kdo, text, pachatel]) => volba(kdo, vysledek(1, text, pachatel ? { vyreseno: 1, vykon: 16, stesti: 9, penize: 15000, inteligence: 1 } : { vykon: -9, stesti: -6 }))),
  };
}

const volnyPripad = (g) => {
  const zbyva = Object.keys(PRIPADY).filter((id) => !g.policie.pripady.includes(id));
  return pick(zbyva.length ? zbyva : Object.keys(PRIPADY));
};
const pripadBlocker = (g) => (!jePolicista(g) && !(g.job && g.job.id === 'detektiv') ? 'Jen pro policisty a detektivy' : maHotovo(g, 'pripad') ? 'Další spis přijde za rok' : '');
function vezmiPripad(g) {
  if (!isFree(g) || pripadBlocker(g)) return g;
  const id = volnyPripad(g);
  const pripady = g.policie.pripady.includes(id) ? [id] : [...g.policie.pripady, id];
  return { ...oznac(g, 'pripad'), policie: { ...g.policie, pripady }, pending: { eventId: `pripad:${id}`, result: null } };
}

function specializaceBlocker(g, key) {
  if (!jePolicista(g)) return 'Jen pro policisty';
  if (g.policie.specializace === key) return 'Tady sloužíš';
  if (maHotovo(g, 'specializace')) return 'Letos už proběhl přestup';
  if (key === 'zasahovka' && g.stats.zdravi < 75) return 'Vyžaduje zdraví 75 %';
  return '';
}
function zvolSpecializaci(g, key) {
  if (!isFree(g) || specializaceBlocker(g, key)) return g;
  return addLog({ ...oznac(g, 'specializace'), policie: { ...g.policie, specializace: key } }, 'policie', `Nové zařazení: ${SPECIALIZACE[key].label.toLowerCase()}.${key === 'psovod' ? ' Tvůj parťák má čtyři nohy a služební průkaz.' : ''}`);
}

function advancePolice(g) {
  const p = g.policie;
  let next = { ...g, policie: { ...p, podezreni: clamp(p.podezreni - (g.vezeni ? 20 : 6)), body: Math.max(0, p.body - 2), podminka: Math.max(0, p.podminka - 1) } };
  if (jePolicista(g) && p.specializace === 'psovod') next = applyEffects(next, { stesti: 3 }).g;
  if (jePolicista(g) && p.specializace === 'dopravka') next = { ...next, job: { ...next.job, vykon: clamp(next.job.vykon + 4) } };
  if (jePolicista(g) && p.specializace === 'zasahovka') next = applyEffects(next, { zdravi: -rand(0, 3) }).g;
  if (g.vezeni || g.flags.includes('uprchlik')) return { ...next, policie: { ...next.policie, vysetrovani: null } };
  if (p.vysetrovani) {
    if (p.vysetrovani.faze === 1) {
      next = { ...next, policie: { ...next.policie, vysetrovani: { ...p.vysetrovani, faze: 2 } } };
      return doFronty(next, `vysetrovani:${p.vysetrovani.zlocin}-2`);
    }
    const obzaloba = nahoda() * 100 < p.vysetrovani.dukazy;
    next = { ...next, policie: { ...next.policie, vysetrovani: null, spis: null, podezreni: 5 } };
    if (obzaloba) return doFronty(addLog(next, 'policie', 'Státní zástupce podal obžalobu. Obálka má pruh a ty žaludek na vodě.'), `soud:${p.vysetrovani.zlocin}`);
    return zazil(addLog(applyEffects(next, { stesti: 9 }).g, 'policie', 'Vyšetřování odložili pro nedostatek důkazů. Kriminalista ti přesto na ulici kývne.'), 'odlozeno');
  }
  if (p.spis && p.podezreni >= 15 && nahoda() < p.podezreni / 150) {
    next = { ...next, policie: { ...next.policie, vysetrovani: { zlocin: p.spis, faze: 1, dukazy: clamp(Math.round(p.podezreni * 0.6) + rand(0, 20)) } } };
    return doFronty(addLog(next, 'policie', `Policie zahájila vyšetřování. Zajímá ji ${CRIMES[p.spis].label.toLowerCase()} a hlavně ty.`), `vysetrovani:${p.spis}-1`);
  }
  return next;
}

/* --- Volby a politika --- */
const PORADI_FUNKCI = Object.keys(FUNKCE);
const volbyLetos = (y) => Object.keys(VOLBY).filter((typ) => y % VOLBY[typ].perioda === VOLBY[typ].zbytek);
const pristiVolby = (y, typ) => { let r = y + 1; while (r % VOLBY[typ].perioda !== VOLBY[typ].zbytek) r += 1; return r; };
const novePreference = () => vyrovnej(Object.fromEntries(Object.keys(STRANY).map((s) => [s, rand(8, 26)])));
function vyrovnej(pref) {
  const sum = Object.values(pref).reduce((a, b) => a + b, 0);
  return Object.fromEntries(Object.entries(pref).map(([k, v]) => [k, Math.round((v / sum) * 1000) / 10]));
}

function nastavFunkci(g, funkce, mandatDo) {
  let next = g;
  if (FUNKCE[funkce].plny && next.job) next = endJob(next, 'Kvůli funkci opouštíš zaměstnání. Kolegové si nechali tvůj hrnek na památku.');
  next = zazil({ ...next, politika: { ...next.politika, funkce, mandatDo, sluzba: next.politika.sluzba + 1, nejvyssi: PORADI_FUNKCI.indexOf(funkce) > PORADI_FUNKCI.indexOf(next.politika.nejvyssi) ? funkce : next.politika.nejvyssi } }, 'funkce');
  return addLog(next, 'politika', `Tvoje nová funkce: ${FUNKCE[funkce][g.gender].toLowerCase()}.`);
}

// Obhájený mandát prodlouží i vyšší funkci, která na něm stojí
function nastupDoFunkce(g, typ) {
  const zaklad = VOLBY[typ].funkce;
  const { funkce } = g.politika;
  const drzi = (typ === 'snemovna' && ['ministr', 'premier'].includes(funkce)) || (typ === 'obec' && funkce === 'starosta') ? funkce : zaklad;
  const next = typ === 'prezident' ? { ...g, politika: { ...g.politika, obdobiNaHrade: g.politika.obdobiNaHrade + 1 } } : g;
  return zazil(nastavFunkci(next, drzi, rok(g) + FUNKCE[zaklad].delka), 'zvolen');
}

function volebniSance(g, typ) {
  const p = g.politika;
  const pref = p.preference[p.strana] || 0;
  const zaklad = { obec: 22 + p.podpora * 0.7, snemovna: p.podpora * 0.7 + pref * 0.8 - 8, senat: p.podpora * 0.85 - 12, prezident: p.podpora * 0.95 - 42 + g.slava.popularita * 0.1 }[typ] + g.slava.popularita * 0.12 + g.armada.medaile * 3 + (g.rod.povest - 45) * 0.1;
  const tema = p.tema ? TEMATA[p.tema].bonus[typ] || 0 : 0;
  return clamp(Math.round(zaklad + tema - p.kauza * 0.25 - (g.flags.includes('trestany') ? 8 : 0)), 3, 92);
}

function kandidaturaBlocker(g, typ) {
  const p = g.politika;
  if (!volbyLetos(rok(g)).includes(typ)) return `Další volby v roce ${pristiVolby(rok(g), typ)}`;
  if (g.cizina) return 'Z ciziny kandidovat nejde';
  if (g.age < VOLBY[typ].min) return `Až od ${VOLBY[typ].min} let`;
  if (g.vezeni) return 'Jsi ve vězení';
  if (typ === 'prezident' && p.obdobiNaHrade >= 2) return 'Víc než dvě období ústava nedovolí';
  if (!p.strana) return 'Nejdřív vstup do strany';
  if (maHotovo(g, `kandidatura:${typ}`)) return 'Letos už máš po volbách';
  if (p.funkce && PORADI_FUNKCI.indexOf(p.funkce) > PORADI_FUNKCI.indexOf(VOLBY[typ].funkce)) {
    const obhajoba = (typ === 'snemovna' && ['ministr', 'premier'].includes(p.funkce)) || (typ === 'obec' && p.funkce === 'starosta');
    if (!obhajoba) return 'Už máš vyšší funkci';
  }
  return p.funkce && p.mandatDo > rok(g) && PORADI_FUNKCI.indexOf(p.funkce) >= PORADI_FUNKCI.indexOf(VOLBY[typ].funkce) ? `Tvůj mandát trvá do roku ${p.mandatDo}` : '';
}

function kandiduj(g, typ) {
  if (!isFree(g) || kandidaturaBlocker(g, typ)) return g;
  return { ...oznac(g, `kandidatura:${typ}`), pending: { eventId: `kandidatura:${typ}`, result: null } };
}

function campaignEvent(typ) {
  const v = VOLBY[typ];
  const cesta = (label, bonus, extra) => volba(label,
    vysledek((g) => clamp(volebniSance(g, typ) + bonus, 2, 95), 'Sčítání skončilo ve tři ráno. {Zvolen|Zvolena}! Štáb skáče po stolech a někdo ti nalil dětské šampaňské.', { stesti: 20, podpora: 5, ...extra, zvolen: typ }),
    vysledek((g) => 100 - clamp(volebniSance(g, typ) + bonus, 2, 95), 'Voliči rozhodli jinak. Chlebíčky z volebního štábu budete jíst do úterý.', { stesti: -11, podpora: -3, ...extra }));
  return {
    id: `kandidatura:${typ}`, title: v.label, stitek: 'Finále kampaně', text: 'Do voleb zbývá týden. Plakáty visí, hlas ti odchází a štáb čeká na poslední pokyn.',
    choices: [cesta('Zůstat u poctivého programu', 0, { kauza: -5 }), cesta('Slíbit všem všechno', 11, { kauza: 16 }), cesta('Billboardy na dluh (300 000 Kč)', 15, { penize: -300000 }), cesta('Ostrý útok na soupeře', 7, { kauza: 8 })],
  };
}

function stranaBlocker(g, key) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.politika.strana === key) return 'Tady jsi členem';
  return maHotovo(g, 'strana') ? 'Letos už proběhl přestup' : '';
}
function vstupDoStrany(g, key) {
  if (!isFree(g) || stranaBlocker(g, key)) return g;
  const prestup = Boolean(g.politika.strana);
  const next = { ...oznac(g, 'strana'), politika: { ...g.politika, strana: key, podpora: clamp(g.politika.podpora + (prestup ? -15 : 5)) } };
  return addLog(next, 'politika', `${prestup ? 'Převlékáš dres' : 'Máš stranickou legitimaci'}: ${STRANY[key].label}. Heslo zní „${STRANY[key].heslo}“.`);
}
const zvolTema = (g, key) => (isFree(g) ? { ...g, politika: { ...g.politika, tema: key } } : g);

function hlasujBlocker(g) {
  if (g.age < 18) return 'Volit můžeš od 18 let';
  return '';
}
function hlasuj(g, typ, komu) {
  if (!isFree(g) || hlasujBlocker(g) || g.politika.hlasy[typ] || !volbyLetos(rok(g)).includes(typ)) return g;
  const next = { ...g, politika: { ...g.politika, hlasy: { ...g.politika.hlasy, [typ]: komu } } };
  const jmeno = STRANY[komu] ? STRANY[komu].label : komu;
  return addLog(applyEffects(next, { stesti: 2, flag: 'volby' }).g, 'politika', `${VOLBY[typ].label}: tvůj hlas dostává ${jmeno}. Výsledky budou příští rok.`);
}

// Sečte volby z minulého roku, posune nálady ve společnosti a hlídá konec mandátů
function advancePolitics(g) {
  const y = rok(g) - 1;
  let next = g;
  const pref = vyrovnej(Object.fromEntries(Object.entries(g.politika.preference).map(([s, v]) => [s, clamp(v + rand(-4, 4) + (s === g.politika.vlada ? -1 : 0) + (s === g.politika.strana && plnaFunkce(g) ? 1 : 0), 3, 45)])));
  next = { ...next, politika: { ...next.politika, preference: pref, podpora: clamp(next.politika.podpora - (next.politika.podpora > 20 ? rand(2, 5) : 0)), kauza: clamp(next.politika.kauza - 4), hlasy: {} } };
  volbyLetos(y).forEach((typ) => {
    const strany = typ === 'obec' || typ === 'snemovna';
    const vysledky = strany ? Object.entries(pref).map(([s, v]) => [s, v + rand(-5, 5)]) : OSOBNOSTI.map((o) => [o, rand(20, 60)]);
    vysledky.sort((a, b) => b[1] - a[1]);
    let vitez = vysledky[0][0];
    const hlas = g.politika.hlasy[typ];
    const jedenHlas = Boolean(hlas) && hlas !== vitez && nahoda() < 0.03;
    if (jedenHlas) vitez = hlas;
    if (typ === 'snemovna') next = { ...next, politika: { ...next.politika, vlada: vitez } };
    if (g.age < 15) return;
    const jmeno = strany ? STRANY[vitez].label : vitez;
    if (typ === 'snemovna' || hlas) next = addLog(next, 'politika', `${VOLBY[typ].label} ${y}: vyhrává ${jmeno}.${typ === 'snemovna' ? ` Nová vláda zavádí: ${STRANY[vitez].vlada.text.toLowerCase()}.` : ''}${jedenHlas ? ' Rozhodl jediný hlas. Ten tvůj!' : ''}`);
    if (jedenHlas) next = zazil(next, 'hlas');
    if (hlas) next = applyEffects(next, { stesti: hlas === vitez ? 4 : -2 }).g;
  });
  const p = next.politika;
  if (p.funkce && p.mandatDo < rok(g)) next = addLog({ ...next, politika: { ...p, funkce: null, mandatDo: null } }, 'politika', `Mandát vypršel. ${nazevFunkce({ ...g, politika: p })} končí a kancelář voní cizím parfémem.`);
  else if (['ministr', 'premier'].includes(p.funkce) && p.vlada !== p.strana) next = addLog({ ...next, politika: { ...p, funkce: 'poslanec' } }, 'politika', 'Tvoje strana končí ve vládě. Z ministerského křesla se stěhuješ zpátky do poslanecké lavice.');
  else if (p.funkce && p.kauza >= 30 && nahoda() < p.kauza / 220) next = doFronty(next, 'kauza');
  const letos = volbyLetos(rok(g)).filter((typ) => g.age >= VOLBY[typ].min || (g.age >= 18 && typ !== 'senat'));
  if (letos.length && g.age >= 18 && !g.vezeni) next = addLog(next, 'politika', `Letos se volí: ${letos.map((typ) => VOLBY[typ].label.toLowerCase()).join(', ')}. Volební místnost najdeš v Aktivitách pod Veřejným životem.`);
  return next;
}

/* --- Armáda --- */
function vojenskaMise(id) {
  const m = MISE[id];
  const sance = (zaklad) => (g) => clamp(zaklad + (g.armada.vycvik - 50) / 2.5 + (g.armada.utvar === 'vysadkari' ? 6 : 0) + (g.armada.utvar === 'zeniste' && ['povodne', 'most'].includes(id) ? 15 : 0), 8, 95);
  return {
    id: `mise:${id}`, title: m.title, stitek: 'Nasazení', text: m.text,
    choices: m.volby.map(([label, zaklad, text]) => volba(label,
      vysledek((g) => sance(zaklad)(g) * 0.7, text, { mise: 1, vykon: 14, vycvik: 5, stesti: 7, penize: [90000, 170000] }),
      vysledek((g) => sance(zaklad)(g) * 0.3, `${text} Na nástupu ti připnuli vyznamenání.`, { mise: 1, vykon: 20, vycvik: 5, stesti: 14, penize: [110000, 190000], medaile: 1, podpora: 4 }),
      vysledek((g) => 100 - sance(zaklad)(g), 'Nevyšlo to podle plánu. Vrátil{|a} ses po svých, s jizvou a historkou, kterou doma nevyprávíš.', { mise: 1, zdravi: [-30, -9], stesti: -11, vykon: 4, penize: [70000, 110000] }))),
  };
}
function miseBlocker(g) {
  if (!jeVojak(g)) return 'Jen pro vojáky z povolání';
  if (maHotovo(g, 'mise')) return 'Letos už máš nasazení za sebou';
  if (g.armada.vycvik < 25) return 'Nejdřív výcvik 25 %';
  return g.stats.zdravi < 45 ? 'Vyžaduje zdraví 45 %' : '';
}
function naMisi(g) {
  if (!isFree(g) || miseBlocker(g)) return g;
  const id = pick(Object.keys(MISE).filter((key) => !MISE[key].narocna || g.job.level >= 2));
  return { ...oznac(g, 'mise'), pending: { eventId: `mise:${id}`, result: null } };
}
function utvarBlocker(g, key) {
  const u = UTVARY[key];
  if (!jeVojak(g)) return 'Jen pro vojáky z povolání';
  if (g.armada.utvar === key) return 'Tady sloužíš';
  if (g.armada.vycvik < u.minVycvik) return `Vyžaduje výcvik ${u.minVycvik} %`;
  if (u.minInt && g.stats.inteligence < u.minInt) return `Vyžaduje inteligenci ${u.minInt} %`;
  return maHotovo(g, 'utvar') ? 'Letos už proběhlo převelení' : '';
}
function prevelet(g, key) {
  if (!isFree(g) || utvarBlocker(g, key)) return g;
  return addLog({ ...oznac(g, 'utvar'), armada: { ...g.armada, utvar: key } }, 'armada', `Převelení: ${UTVARY[key].label}. Nový odznak, staré ponožky.`);
}
function advanceArmy(g) {
  if (!jeVojak(g) && !g.armada.zaloha) return g;
  const next = { ...g, armada: { ...g.armada, vycvik: clamp(g.armada.vycvik - rand(2, 5)), zaloha: g.armada.zaloha && !jeVojak(g) && g.age <= 60 } };
  if (jeVojak(g) && g.armada.utvar === 'kyber') return applyEffects(next, { inteligence: 1 }).g;
  return next;
}
// Vyšší hodnosti nestačí odsloužit
function povyseniBrzda(g) {
  if (!jeVojak(g)) return '';
  if (g.job.level === 2 && EDUCATION_RANK[g.education] < EDUCATION_RANK.maturita) return 'Důstojníkem se bez maturity stát nejde.';
  if (g.job.level === 3 && g.armada.mise < 1) return 'Pro hodnost kapitána potřebuješ aspoň jedno nasazení.';
  if (g.job.level === 4 && (g.armada.mise < 2 || g.degrees.length === 0)) return 'Plukovník potřebuje vysokou školu a dvě nasazení.';
  if (g.job.level === 5 && g.armada.medaile < 2) return 'Generálské hvězdy chtějí aspoň dvě vyznamenání.';
  return '';
}

/* --- Sláva --- */
function slavaBlocker(g, key) {
  const o = SLAVA[key];
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.slava.obor === key) return 'Tady už jsi';
  if (g.age < o.min) return `Až od ${o.min} let`;
  if (g.age > o.max) return `Začít jde jen do ${o.max} let`;
  if (g.stats[o.stat] < o.potreba) return `Chybí ${EFFECT_LABELS[o.stat].toLowerCase()} ${o.potreba} %`;
  return maHotovo(g, 'obor') ? 'Letos už jsi začátek zkusil{|a}' : '';
}
function zacniSlavu(g, key) {
  if (!isFree(g) || slavaBlocker(g, key)) return g;
  const popularita = Math.max(rand(4, 12), Math.round(g.slava.popularita * 0.5));
  const next = { ...oznac(g, 'obor'), slava: { ...g.slava, obor: key, popularita, roky: 0, vrchol: Math.max(g.slava.vrchol, popularita) } };
  return addLog(applyEffects(next, { stesti: 6 }).g, 'slava', `Nová dráha: ${SLAVA[key][g.gender].toLowerCase()}. První fanoušek je tvoje teta.`);
}
const ukonciSlavu = (g) => (isFree(g) && g.slava.obor ? addLog({ ...g, slava: { ...g.slava, obor: null, popularita: Math.round(g.slava.popularita * 0.4) } }, 'slava', 'Odcházíš ze světel reflektorů. Ticho je zvláštní a docela příjemné.') : g);
const prijemSlavy = (g) => (g.slava.obor && !g.vezeni ? Math.round((SLAVA[g.slava.obor].prijem * (g.slava.popularita / 100) ** 1.8 * obt(g).prijem * svetKoef(g, 'slava')) / 1000) * 1000 : 0);
function advanceFame(g) {
  const s = g.slava;
  if (!s.obor) return s.popularita ? { ...g, slava: { ...s, popularita: clamp(s.popularita - 6) } } : g;
  if (s.obor === 'hokejista' && s.roky >= 4) g = zazil(g, 'praxe-hokejista');
  const next = { ...g, slava: { ...s, roky: s.roky + 1, popularita: clamp(s.popularita - rand(2, 5) - Math.round(s.popularita / 20) - (g.vezeni ? 10 : 0)) } };
  if (SLAVA[s.obor].konec && g.age >= SLAVA[s.obor].konec) return addLog({ ...next, slava: { ...next.slava, obor: null } }, 'slava', 'Kolena rozhodla za tebe. Dres s tvým číslem visí pod stropem a ty končíš na vrcholu, nebo kousek pod ním.');
  if (s.popularita >= 65) return applyEffects(next, { stesti: -2 }).g;
  return next;
}

/* --- Podnikání --- */
function ziskFirmy(f, nahoda = 1) {
  const t = FIRMY[f.typ];
  const poptavka = (t.trh + f.pobocky * 2) * (0.45 + f.povest / 140);
  const obslouzi = Math.min(f.lide + 1, poptavka);
  return Math.round((obslouzi * t.vykon * (0.75 + f.kvalita / 250) * CENIK[f.cenik].nasobek * nahoda - f.lide * t.mzda - t.fix * (1 + f.pobocky * 0.35)) / 1000) * 1000;
}
const hodnotaFirmy = (f) => (f ? Math.max(0, Math.round((FIRMY[f.typ].vklad * (0.4 + f.pobocky * 0.5) + Math.max(0, ziskFirmy(f)) * 1.8) / 1000) * 1000) : 0);
function firmaBlocker(g, typ) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.firma) return 'Jednu firmu už máš';
  if (FIRMY[typ].praxe && !g.zazil.includes(`praxe-${FIRMY[typ].praxe}`)) return FIRMY[typ].praxeText;
  if (g.flags.includes('insolvence') && g.money < FIRMY[typ].vklad * 1.5) return 'Po oddlužení chtějí dodavatelé vyšší zálohu';
  return g.money < FIRMY[typ].vklad ? `Chybí ${formatKc(FIRMY[typ].vklad - g.money)}` : '';
}
function zalozFirmu(g, typ) {
  if (!isFree(g) || firmaBlocker(g, typ)) return g;
  const next = { ...g, money: g.money - FIRMY[typ].vklad, firma: { typ, lide: 0, povest: rand(30, 45), kvalita: rand(45, 60), cenik: 'bezne', pobocky: 0, roky: 0, zisk: null, ztraty: 0 } };
  return addLog(applyEffects(next, { stesti: 12 }).g, 'firma', `${FIRMY[typ].jmeno} otevírá! Počáteční vklad ${formatKc(FIRMY[typ].vklad)} a první zákazník hledal poštu.`);
}
const nastavCenik = (g, key) => (isFree(g) && g.firma ? { ...g, firma: { ...g.firma, cenik: key } } : g);
function prodejFirmu(g) {
  if (!isFree(g) || !g.firma) return g;
  const cena = hodnotaFirmy(g.firma);
  return addLog({ ...g, money: g.money + cena, firma: null }, 'firma', `${FIRMY[g.firma.typ].jmeno} má nového majitele. Na účet přišlo ${formatKc(cena)} a do očí smítko.`);
}
function advanceBusiness(g) {
  if (!g.firma) return g;
  const f = g.firma;
  const zisk = Math.round((odhadFirmy(g, rand(84, 116) / 100) - (g.vezeni ? 150000 : 0)) / 1000) * 1000;
  const ztraty = zisk < 0 ? f.ztraty + 1 : 0;
  const povest = clamp(Math.round(f.povest + (45 - f.povest) * 0.1 + CENIK[f.cenik].povest + (f.kvalita - 50) / 10 + rand(-4, 4)));
  let next = { ...g, firma: { ...f, zisk, ztraty, povest, kvalita: clamp(f.kvalita - rand(3, 7)), roky: f.roky + 1 } };
  next = addLog(next, 'firma', `${FIRMY[f.typ].jmeno}: ${zisk >= 0 ? 'zisk' : 'ztráta'} ${formatKc(Math.abs(zisk))} za rok.`);
  if (f.roky + 1 === 10) next = zazil(next, 'firma10');
  return (ztraty >= 2 && g.money < 60000) || ztraty >= 4 ? doFronty(next, 'krach') : next;
}

/* --- Investice --- */
const vsechnyInvestice = (g) => Object.values(g.investice).reduce((a, b) => a + b, 0);
function investuj(g, key, castka) {
  if (!isFree(g) || g.age < 18 || !INVESTICE[key]) return g;
  const zmena = castka > 0 ? Math.min(castka, Math.max(0, g.money)) : Math.max(castka, -g.investice[key]);
  if (!zmena) return g;
  return { ...g, money: g.money - zmena, investice: { ...g.investice, [key]: g.investice[key] + zmena } };
}
function advanceInvestments(g) {
  let next = g;
  Object.keys(INVESTICE).forEach((key) => {
    const vklad = g.investice[key];
    if (!vklad) return;
    if (key === 'stryc') {
      const los = nahoda();
      const nove = los < 0.5 ? 0 : los < 0.82 ? vklad : vklad * 3;
      next = { ...next, investice: { ...next.investice, stryc: nove } };
      next = addLog(next, 'penize', nove === 0 ? 'Strýcův tip: firma na sušený sníh zkrachovala. Strýc už má další nápad.' : nove === vklad ? 'Strýcův tip: zatím nic. Strýc říká, že to musí uzrát.' : `Strýcův tip vyšel! Z vkladu je ${formatKc(nove)} a strýc to říkal celou dobu.`);
      if (nove > vklad) next = zazil(applyEffects(next, { stesti: 12 }).g, 'stryc');
      return;
    }
    const vynos = Math.round((vklad * (rand(INVESTICE[key].vynos[0] * 10, INVESTICE[key].vynos[1] * 10) + (['akcie', 'krypto'].includes(key) ? svetPlus(g, 'akcie') * 10 : 0))) / 1000);
    next = { ...next, investice: { ...next.investice, [key]: Math.max(0, vklad + vynos) } };
    if (Math.abs(vynos) >= 100) next = addLog(next, 'penize', `${INVESTICE[key].label}: ${vynos >= 0 ? 'výnos' : 'ztráta'} ${formatKc(Math.abs(vynos))}.`);
    if (key === 'krypto' && vynos >= 1000000) next = zazil(next, 'krypto');
  });
  return next;
}

/* --- Mazlíčci --- */
function mazlicekBlocker(g, druh) {
  if (g.age < 5) return 'Až od 5 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.mazlicci.length >= MAX_MAZLICKU) return 'Víc zvířat se domů nevejde';
  const cena = g.age < 18 ? 0 : MAZLICCI[druh].cena;
  return g.money < cena ? `Chybí ${formatKc(cena - g.money)}` : maHotovo(g, 'mazlicek') ? 'Letos už jedno nové máš' : '';
}
function porid(g, druh) {
  if (!isFree(g) || mazlicekBlocker(g, druh)) return g;
  const m = MAZLICCI[druh];
  let next = oznac(g, 'mazlicek');
  if (g.age < 18 && nahoda() * 100 > 30 + (rodic(g, 'mother') + rodic(g, 'father')) / 3) return addLog(applyEffects(next, { stesti: -5 }).g, 'mazlicek', 'Rodiče řekli, že se o zvíře nakonec budou starat oni. Mají pravdu, ale stejně.');
  const taken = g.mazlicci.map((x) => x.jmeno);
  const jmeno = pick(m.jmena.filter((n) => !taken.includes(n)));
  next = { ...next, money: next.money - (g.age < 18 ? 0 : m.cena), mazlicci: [...next.mazlicci, { id: newId(), druh, jmeno, vek: rand(0, 2), vztah: rand(45, 65), zdravi: rand(80, 100) }] };
  return addLog(applyEffects(next, { stesti: 10 }).g, 'mazlicek', `Nový člen domácnosti: ${m.label.toLowerCase()}, jméno ${jmeno}. Zabral si nejlepší místo dřív, než se zavřely dveře.`);
}
const PECE = {
  hrat: { label: 'Pohrát si', cena: 0, texts: ['{m}: hodina hry a dva zničené polštáře. Oba spokojení.', '{m} dnes vyhrává na body. Ty se válíš na koberci.'] },
  cvicit: { label: 'Něco naučit', cena: 0, texts: ['{m} umí nový trik: ignorovat tě na povel.', '{m} se učí rychle. Hlavně otevírat lednici.'] },
  veterinar: { label: 'Veterinář', cena: 1800, texts: ['{m} má čisté uši, nová očkování a ukřivděný pohled.', '{m} dostává vitamíny. Lékařka dostává škrábnutí.'] },
};
function peceBlocker(g, id, key) {
  if (maHotovo(g, `${id}:${key}`)) return 'Letos už máš hotovo';
  return g.age >= 18 && g.money < PECE[key].cena ? `Chybí ${formatKc(PECE[key].cena - g.money)}` : '';
}
function pecuj(g, id, key) {
  const m = g.mazlicci.find((x) => x.id === id);
  if (!isFree(g) || g.vezeni || !m || peceBlocker(g, id, key)) return g;
  const zmena = { hrat: { vztah: rand(7, 13) }, cvicit: { vztah: rand(3, 9) }, veterinar: { zdravi: rand(14, 28), vztah: -4 } }[key];
  const next = { ...oznac(g, `${id}:${key}`), money: g.money - (g.age >= 18 ? PECE[key].cena : 0), mazlicci: g.mazlicci.map((x) => (x.id === id ? { ...x, vztah: clamp(x.vztah + (zmena.vztah || 0)), zdravi: clamp(x.zdravi + (zmena.zdravi || 0)) } : x)) };
  return addLog(applyEffects(next, { stesti: key === 'hrat' ? 4 : 2 }).g, 'mazlicek', pick(PECE[key].texts).replace('{m}', m.jmeno));
}
function advancePets(g) {
  let next = g;
  g.mazlicci.forEach((m) => {
    const { zivot, radost } = MAZLICCI[m.druh];
    const vek = m.vek + 1;
    const zdravi = clamp(m.zdravi - rand(1, 6) - (vek > zivot * 0.8 ? 5 : 0));
    // Řízek z útulku má vlastní rozloučení v události
    const chranen = m.rizek && g.age <= 36;
    if (!chranen && (zdravi <= 0 || (vek > zivot * 0.85 && nahoda() < 0.3))) {
      next = { ...next, mazlicci: next.mazlicci.filter((x) => x.id !== m.id), flags: m.rizek ? next.flags.filter((f) => f !== 'pes') : next.flags };
      next = addLog(applyEffects(next, { stesti: -11 }).g, 'mazlicek', `${m.jmeno} už není. ${vek > 12 ? 'Byl to dlouhý a dobrý život.' : 'Bylo to moc brzy.'} Pod jabloní je nový kamínek.`);
      return;
    }
    next = { ...next, mazlicci: next.mazlicci.map((x) => (x.id === m.id ? { ...x, vek, zdravi: Math.max(1, zdravi), vztah: clamp(x.vztah - rand(1, 5)) } : x)) };
    if (m.vztah >= 40 && !g.vezeni) next = { ...next, stats: { ...next.stats, stesti: clamp(next.stats.stesti + Math.ceil(radost / 2)) } };
  });
  return next;
}

/* --- Přátelé, půjčky, společné zážitky --- */
function poznejKamarada(g) {
  if (zijici(g, 'friend').length >= MAX_KAMARADU) return g;
  const gender = pick(['m', 'f']);
  const taken = g.people.map((p) => p.firstName);
  const age = Math.max(g.age < 18 ? 5 : 18, g.age + rand(-4, 4));
  const person = createPerson('friend', gender, pick(SURNAMES), age, rand(45, 70), { firstName: volneJmeno(gender, taken), ...(age >= 21 ? randomCareer(gender) : {}) });
  return addLog({ ...g, people: [...g.people, person] }, 'rodina', fillPerson(`{jmeno} ${person.lastName} je [tvůj nový kamarád|tvoje nová kamarádka].`, person));
}
const SPOLECNE = {
  vylet: { label: 'Společná dovolená', hint: 'Zážitek, na který se nezapomíná', cena: 16000, role: ['father', 'mother', 'sibling', 'friend', 'partner', 'child', 'grandchild'] },
  pujcit: { label: 'Půjčit 20 000 Kč', hint: 'Čím lepší vztah, tím spíš se vrátí', cena: 20000, role: ['sibling', 'friend'] },
};
function spolecneBlocker(g, person, key) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Z vězení to nejde';
  if ((g.yearly.interakce[person.id] || []).includes(key)) return 'Letos už proběhlo';
  if (key === 'pujcit' && person.age < 18) return 'Tahle osoba má ještě kapesné';
  if (key === 'pujcit' && g.pujcky.some((x) => x.kdo === person.id)) return 'Minulá půjčka se ještě nevrátila';
  return g.money < SPOLECNE[key].cena ? `Chybí ${formatKc(SPOLECNE[key].cena - g.money)}` : '';
}
function spolecne(g, personId, key) {
  const person = g.people.find((p) => p.id === personId);
  if (!isFree(g) || !person || !canInteract(person) || !SPOLECNE[key].role.includes(person.role) || spolecneBlocker(g, person, key)) return g;
  let next = { ...markInteraction(g, person, key), money: g.money - SPOLECNE[key].cena };
  if (key === 'pujcit') {
    next = updatePerson({ ...next, pujcky: [...next.pujcky, { kdo: person.id, castka: SPOLECNE.pujcit.cena, od: g.age }] }, person.id, { relation: clamp(person.relation + 6) });
    return addLog(next, 'penize', fillPerson('{jmeno} si od tebe [půjčil|půjčila] 20 000 Kč. Podpis je na ubrousku.', person));
  }
  next = updatePerson(next, person.id, { relation: clamp(person.relation + rand(10, 20)) });
  return addLog(applyEffects(next, { stesti: 8, zdravi: 1 }).g, 'rodina', fillPerson(pick(['{jmeno} a ty jste projeli Slovensko vlakem. Dvakrát tím samým směrem.', '{jmeno} a ty máte společnou fotku s velbloudem. Velbloud vypadá nejlíp.', '{jmeno} [ztratil|ztratila] na dovolené plavky. Víc se o tom nemluví.']), person));
}
function advanceLoans(g) {
  let next = g;
  g.pujcky.forEach((x) => {
    const person = g.people.find((p) => p.id === x.kdo);
    const pryc = () => { next = { ...next, pujcky: next.pujcky.filter((y) => y.kdo !== x.kdo) }; };
    if (!person || !person.alive) { pryc(); return; }
    if (nahoda() < 0.25 + person.relation / 200) {
      pryc();
      next = addLog({ ...next, money: next.money + x.castka }, 'penize', fillPerson(`{jmeno} ti [vrátil|vrátila] ${formatKc(x.castka)}. I s bábovkou.`, person));
    } else if (g.age - x.od >= 3) {
      pryc();
      next = addLog(updatePerson(next, person.id, { relation: clamp(person.relation - 22) }), 'penize', fillPerson('{jmeno} na půjčku zjevně [zapomněl|zapomněla]. Ty ne.', person));
    }
  });
  return next;
}

/* --- Sbírka: úspěchy, stuhy a výzvy napříč životy --- */
const PRAZDNA_SBIRKA = () => ({ uspechy: {}, stuhy: {}, vyzvy: {}, zivoty: 0, denni: {}, scenare: {}, tydny: {} });

function zapisDoSbirky(sbirka, g) {
  if (!g) return { sbirka, g, nove: [] };
  const nove = [];
  let s = sbirka;
  let next = g;
  USPECHY.forEach((u) => {
    if (s.uspechy[u.id] || !u.test(g)) return;
    s = { ...s, uspechy: { ...s.uspechy, [u.id]: { jmeno: `${g.firstName} ${g.lastName}`, vek: g.age } } };
    nove.push(`Úspěch: ${u.label}`);
  });
  if (g.vyzva && !g.vyzvaStav) {
    const v = VYZVY[g.vyzva];
    if (v.selhalo && v.selhalo(g)) {
      next = { ...next, vyzvaStav: 'nesplneno' };
      nove.push(`Výzva nevyšla: ${v.label}`);
    } else if (v.splneno(g)) {
      next = { ...next, vyzvaStav: 'splneno' };
      s = { ...s, vyzvy: { ...s.vyzvy, [g.vyzva]: (s.vyzvy[g.vyzva] || 0) + 1 } };
      nove.push(`Výzva splněna: ${v.label}`);
    }
  }
  if (g.scenar && !g.scenarStav && SCENARE[g.scenar.id]) {
    const { label, splneno, selhalo } = SCENARE[g.scenar.id];
    if (splneno(g)) {
      const { id, tyden } = g.scenar;
      next = { ...next, scenarStav: 'splneno' };
      s = { ...s, scenare: { ...s.scenare, [id]: (s.scenare[id] || 0) + 1 }, tydny: tyden ? { ...s.tydny, [tyden]: g.age } : s.tydny };
      nove.push(`Scénář splněn: ${label}`);
    } else if (g.dead || selhalo(g)) {
      next = { ...next, scenarStav: 'nesplneno' };
      nove.push(`Scénář nevyšel: ${label}`);
    }
  }
  if (g.dead && !g.zapsano) {
    const { label } = RIBBONS.find((r) => r.test(g));
    next = { ...next, zapsano: true };
    if (g.denni) {
      const body = skore(g);
      if (body > (s.denni[g.denni] || 0)) s = { ...s, denni: { ...s.denni, [g.denni]: body } };
    }
    s = { ...s, zivoty: s.zivoty + 1, stuhy: { ...s.stuhy, [label]: (s.stuhy[label] || 0) + 1 } };
  }
  return { sbirka: s, g: next, nove };
}

/* --- Vlastní postava --- */
// Z vlastního příjmení odvodí mužský i ženský tvar pro celou rodinu
function tvaryPrijmeni(text, gender) {
  const p = text.trim();
  const znamy = SURNAMES.find((pair) => pair.includes(p));
  if (znamy) return znamy;
  if (gender === 'f') return /ová$/.test(p) ? [p.slice(0, -3).replace(/([^aeiouyáéíóúůýě])([kc])$/, '$1e$2'), p] : /á$/.test(p) ? [`${p.slice(0, -1)}ý`, p] : [p, p];
  if (/ý$/.test(p)) return [p, `${p.slice(0, -1)}á`];
  if (/[ao]$/.test(p)) return [p, `${p.slice(0, -1)}ová`];
  if (/e[kc]$/.test(p)) return [p, `${p.slice(0, -2)}${p.slice(-1)}ová`];
  return /[bcčdďfghjklmnňpqrřsštťvwxzž]$/i.test(p) ? [p, `${p}ová`] : [p, p];
}

const ocistiJmeno = (text) => text.replace(/[^\p{L}\s'-]/gu, '').replace(/\s+/g, ' ').slice(0, 20);

function birthLog(g) {
  const [mother, father] = g.people;
  return [{
    age: 0,
    items: [
      { kind: 'narozeni', text: `${g.gender === 'm' ? 'Narodil ses' : 'Narodila ses'} ${g.city.where} jako ${g.firstName} ${g.lastName}. V porodnici tě sestřička označila za „${pick(['zdravého řvouna', 'nejhlasitější miminko směny', 'drobka s názorem', 'budoucí celebritu'])}“.` },
      { kind: 'rodina', text: `Tvoje matka je ${mother.firstName} ${mother.lastName}, ${mother.job} (${yearsLabel(mother.age)}).` },
      { kind: 'rodina', text: `Tvůj otec je ${father.firstName} ${father.lastName}, ${father.job} (${yearsLabel(father.age)}).` },
    ],
  }];
}

function upravPostavu(g, zmena) {
  let next = { ...g, look: { ...g.look, ...zmena.look } };
  if (zmena.gender && zmena.gender !== g.gender) next = { ...next, gender: zmena.gender, firstName: pick(FIRST_NAMES[zmena.gender]), lastName: g.surnamePair[zmena.gender === 'm' ? 0 : 1] };
  if (zmena.firstName !== undefined) next = { ...next, firstName: ocistiJmeno(zmena.firstName) };
  if (zmena.lastName !== undefined) {
    const lastName = ocistiJmeno(zmena.lastName);
    const surnamePair = tvaryPrijmeni(lastName, next.gender);
    next = { ...next, lastName, surnamePair, people: g.people.map((p) => ({ ...p, lastName: surnamePair[p.gender === 'm' ? 0 : 1] })) };
  }
  if (zmena.city) {
    const [name, where] = CITIES.find(([n]) => n === zmena.city);
    next = { ...next, city: { name, where } };
  }
  return next;
}

// Doplní prázdná jména a sepíše zápis o narození podle hotové postavy
function hotovaPostava(g, vyzva, obtiznost = 'normalni') {
  let next = { ...g, vyzva: vyzva || null, obtiznost, firstName: g.firstName.trim() || pick(FIRST_NAMES[g.gender]) };
  if (!g.lastName.trim()) next = upravPostavu(next, { lastName: pick(SURNAMES)[g.gender === 'm' ? 0 : 1] });
  next = { ...next, lastName: next.lastName.trim(), surnamePair: next.surnamePair.map((x) => x.trim()) };
  return { ...next, log: birthLog(next) };
}

/* =====================================================================================
   LOGIKA: OBTÍŽNOST, SVĚT, POVAHY, PODSVĚTÍ, CIZINA, ZÁVISLOSTI, SPORY, DENNÍ ŽIVOT
   ===================================================================================== */

const obt = (g) => OBTIZNOSTI[g.obtiznost];
const svetKoef = (g, key) => (g.svet.udalost && SVET[g.svet.udalost][key]) || 1;
const svetPlus = (g, key) => (g.svet.udalost && SVET[g.svet.udalost][key]) || 0;
const mzdaVenku = (g) => (g.cizina ? ZEME[g.cizina.zeme].mzda : 1);
const nakladyVenku = (g) => (g.cizina ? ZEME[g.cizina.zeme].naklady : 1);
const zivobyti = (g) => Math.round((HOUSING[g.housing].zivobyti * obt(g).naklady * svetKoef(g, 'ceny') * (g.cizina ? nakladyVenku(g) : mesto(g).zivobyti)) / 10) * 10;
const mestoTed = (g) => (g.cizina ? ZEME[g.cizina.zeme].mesto : g.city.name);
// Po ziscích se mění podle obtížnosti a dění ve světě, ztráty zůstávají celé
const odhadFirmy = (g, nahodne = 1) => {
  const zisk = ziskFirmy(g.firma, nahodne) * svetKoef(g, 'firma');
  return Math.round((zisk > 0 ? zisk * obt(g).prijem : zisk) / 1000) * 1000;
};

/* --- Náhoda se semínkem --- pro stejný text vrátí vždy stejný sled čísel, používá ho denní život */
let nahoda = Math.random;
function seSeminkem(text, fn) {
  let a = 2166136261;
  for (let i = 0; i < text.length; i += 1) a = Math.imul(a ^ text.charCodeAt(i), 16777619);
  const puvodni = nahoda;
  nahoda = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return fn();
  } finally {
    nahoda = puvodni;
  }
}

/* --- Denní život --- */
const dnesniDatum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hezkeDatum = (text) => { const [y, m, d] = text.split('-').map(Number); return `${d}. ${m}. ${y}`; };
const denniPostava = (datum) => ({ ...seSeminkem(datum, createCharacter), denni: datum });

function skore(g) {
  const jmeni = netWorth(g);
  const body = g.age * 10 + (jmeni > 0 ? Math.log10(jmeni + 1) * 60 : -100) + deti(g).length * 40 + EDUCATION_RANK[g.education] * 35 + g.stats.stesti * 2
    + g.politika.sluzba * 45 + g.armada.medaile * 60 + g.slava.vrchol * 3 + g.policie.vyreseno * 30 + g.procestovano.length * 15 + new Set(g.zazil).size * 12 - g.trestLet * 15;
  return Math.max(0, Math.round(body * obt(g).skore));
}

/* --- Svět --- */
function advanceWorld(g) {
  const y = rok(g);
  if (g.svet.udalost && y < g.svet.konec) return svetDopad(g);
  const nova = () => {
    if (nahoda() > 0.26) return null;
    const pool = Object.keys(SVET).filter((key) => !g.svet.minule.includes(key));
    return pick(pool);
  };
  // V denním životě potká všechny hráče ve stejném roce totéž
  const udalost = g.denni ? seSeminkem(`${g.denni}-svet-${y}`, nova) : nova();
  if (!udalost) return { ...g, svet: { ...g.svet, udalost: null } };
  const s = SVET[udalost];
  let next = { ...g, svet: { udalost, konec: y + s.roky, minule: [...g.svet.minule, udalost].slice(-5) } };
  next = addLog(next, 'svet', `${s.label}: ${s.text}`);
  if (s.domStav && g.nemovitosti.length) next = applyEffects(next, { domStav: s.domStav }).g;
  if (udalost === 'krize') next = zazil(next, 'krize');
  return svetDopad(next);
}
function svetDopad(g) {
  const { stesti = 0, zdravi = 0 } = SVET[g.svet.udalost];
  return g.age < 3 ? g : { ...g, stats: { ...g.stats, stesti: clamp(g.stats.stesti + stesti), zdravi: clamp(g.stats.zdravi + zdravi, 1) } };
}

/* --- Lidé kolem žijí vlastní život --- */
const rysLabel = (p) => (p.rys ? RYSY[p.rys][p.gender] : '');
const najdiNajemnika = (g, id) => { const n = g.nemovitosti.find((x) => x.najemnik && x.najemnik.id === id); return n && n.najemnik; };
const najdiOsobu = (g, id) => g.people.find((p) => p.id === id) || g.znami.find((p) => p.id === id) || najdiNajemnika(g, id);
// Kdo se z události odstěhuje, zůstane v ní vidět do zavření okna
const osobaUdalosti = (g) => g.pending && g.pending.kdo && (najdiOsobu(g, g.pending.kdo) || g.pending.duch);

function vyberIniciativu(g) {
  if (g.vezeni) return null;
  const pary = [];
  INICIATIVY.forEach((e) => {
    if (g.age < e.min || g.age > e.max || (g.eventAges[e.id] !== undefined && g.age - g.eventAges[e.id] < 7)) return;
    g.people.forEach((p) => {
      if (!p.alive || !e.osoba.includes(p.role) || p.age < (e.vek || 0) || p.age > (e.vekDo || 120) || (e.kdy && !e.kdy(g, p))) return;
      pary.push({ w: e.rys && p.rys === e.rys ? 5 : 1, eventId: e.id, kdo: p.id });
    });
  });
  return pary.length ? pickWeighted(pary, g) : null;
}

function advanceOthers(g) {
  const lide = g.people.filter((p) => p.alive && ['sibling', 'friend'].includes(p.role) && p.age >= 20 && p.age < 85);
  if (!lide.length || nahoda() > 0.22) return g;
  const p = pick(lide);
  const [text, zmena] = pick(ZPRAVY_O_LIDECH);
  return addLog(updatePerson(g, p.id, { relation: clamp(p.relation + zmena) }), 'rodina', fillPerson(text, p));
}

/* --- Podsvětí --- */
const gangTitul = (g) => GANG_HODNOSTI[g.gang.hodnost][g.gender];
const prijemGangu = (g) => (g.gang && !g.vezeni ? Math.round(((GANG_HODNOSTI[g.gang.hodnost].prijem + g.gang.uzemi * 70000) * (0.5 + g.gang.respekt / 100)) / 1000) * 1000 : 0);
function advanceGang(g) {
  if (!g.gang) return g;
  const respekt = clamp(g.gang.respekt - rand(2, 5) - (g.vezeni ? 5 : 0));
  let next = { ...g, gang: { ...g.gang, respekt, roky: g.gang.roky + 1 } };
  if (g.vezeni) return next;
  const stopa = Math.round((5 + g.gang.hodnost * 2 + g.gang.uzemi) * (g.firma ? 0.5 : 1));
  next = { ...next, policie: { ...next.policie, podezreni: clamp(next.policie.podezreni + stopa), spis: 'vydirani' } };
  if (respekt < 8 && g.gang.roky >= 3 && nahoda() < 0.5) {
    next = addLog(applyEffects({ ...next, gang: null }, { zdravi: -10, stesti: -6 }).g, 'gang', 'Parta tě vyškrtla ze seznamu. Naštěstí jen z toho na chlebíčky, ale domů už tě nikdo nepustil.');
  }
  return next;
}

/* --- Cizina --- */
function cizinaBlocker(g, key) {
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
  if (g.cizina) return g.cizina.zeme === key ? 'Tady žiješ' : 'Nejdřív se vrať domů';
  if (maHotovo(g, 'cizina')) return 'Letos už ses {stěhoval|stěhovala}';
  if (g.politika.funkce) return 'Funkce tě drží doma';
  if (jeVojak(g) || jePolicista(g)) return 'Se služebním poměrem to nejde';
  if (!pracuje(g)) return 'Vyžaduje stálé zaměstnání';
  if (g.flags.includes('uprchlik')) return 'Na hranicích visí tvoje fotka';
  if (g.stats.inteligence < ZEME[key].minInt) return `Vyžaduje inteligenci ${ZEME[key].minInt} %`;
  return g.money < 60000 ? `Chybí ${formatKc(60000 - g.money)}` : '';
}
function odstehujSe(g, key) {
  if (!isFree(g) || cizinaBlocker(g, key)) return g;
  let next = { ...oznac(g, 'cizina'), money: g.money - 60000, housing: 'garsonka', domov: null, cizina: { zeme: key, roky: 0, stesk: 15 } };
  next = zazil(next, 'cizina');
  if (g.gang) next = { ...next, gang: null };
  return addLog(applyEffects(next, { stesti: 9 }).g, 'cesty', `Stěhuješ se: ${ZEME[key].label}. Dva kufry, jedna pánev a lístek s číslem na velvyslanectví.${g.gang ? ' Parta zůstala doma.' : ''}`);
}
function vratSeDomu(g, text = 'Zpátky doma! První cesta vedla na svíčkovou, druhá na úřad.') {
  if (!g.cizina) return g;
  const domek = g.nemovitosti.find((n) => !n.pronajem);
  const next = hlidejMisto({ ...oznac(g, 'cizina'), cizina: null, housing: domek ? 'vlastni' : 'pokoj', domov: domek ? domek.id : null });
  return addLog(applyEffects(next, { stesti: Math.round(4 + g.cizina.stesk / 8) }).g, 'cesty', text);
}
const navratDomu = (g) => (isFree(g) && g.cizina && !maHotovo(g, 'cizina') ? vratSeDomu(g) : g);
function advanceAbroad(g) {
  if (!g.cizina) return g;
  const { zeme, roky, stesk } = g.cizina;
  const vic = clamp(stesk + ZEME[zeme].stesk + rand(-3, 4) - Math.min(8, roky));
  let next = { ...g, cizina: { zeme, roky: roky + 1, stesk: vic } };
  next = { ...next, people: next.people.map((p) => (p.alive && !['ex', 'partner', 'child'].includes(p.role) ? { ...p, relation: clamp(p.relation - 2) } : p)) };
  if (roky + 1 === 1) next = applyEffects(next, { inteligence: 4 }).g;
  if (vic >= 60) next = addLog(applyEffects(next, { stesti: -7 }).g, 'cesty', `${ZEME[zeme].mesto}: v noci se ti zdálo o rohlíku. Obyčejném, za tři koruny.`);
  return next;
}

/* --- Závislosti --- */
function advanceAddictions(g) {
  const { alkohol, automaty } = g.zavislost;
  const dolu = (v) => (v >= 60 ? v + rand(0, 3) : v - rand(3, 6));
  let next = { ...g, zavislost: { alkohol: g.vezeni ? Math.round(alkohol / 2) : clamp(alkohol ? dolu(alkohol) : 0), automaty: g.vezeni ? Math.round(automaty / 2) : clamp(automaty ? dolu(automaty) : 0) } };
  if (g.vezeni) return next;
  if (alkohol >= 45) {
    next = applyEffects(next, { zdravi: alkohol >= 75 ? -5 : -3, vykon: -8, partner: -5 }).g;
    if (alkohol >= 60) next = addLog(next, 'zdravi', 'Skleničky už nikdo nepočítá, jen ráno. Pomoc najdeš v Aktivitách pod Zdravím.');
  }
  if (automaty >= 45 && g.age >= 18) {
    const ztrata = Math.round(Math.min(Math.max(g.money * 0.12, 15000), 900000) / 1000) * 1000;
    next = addLog({ ...applyEffects(next, { stesti: -4 }).g, money: next.money - ztrata }, 'penize', `Automaty letos spolkly ${formatKc(ztrata)}. Děkovný dopis neposlaly.`);
  }
  return next;
}

/* --- Zdraví: varování před rokem, který nemusíš přežít --- */
const ubytekNemoci = (g) => g.nemoci.reduce((sum, id) => sum + ILLNESSES[id].ubytek, 0) * obt(g).nemoc;
const nejhorsiNemoc = (g) => [...g.nemoci].sort((a, b) => ILLNESSES[b].ubytek - ILLNESSES[a].ubytek)[0];
const hroziSmrt = (g) => !g.dead && g.stats.zdravi - ubytekNemoci(g) - (g.age >= 65 ? 5 : 3) - (g.zavislost.alkohol >= 45 ? 5 : 0) <= 0;

/* --- Pojištění --- */
const maPojisteni = (g, key) => Boolean(g.pojisteni[key]);
function prepniPojisteni(g, key) {
  if (!isFree(g) || g.age < 18) return g;
  const nove = !g.pojisteni[key];
  return addLog({ ...g, pojisteni: { ...g.pojisteni, [key]: nove } }, 'penize', nove ? `${POJISTENI[key].label} sjednaná. Smlouva má 64 stran a jeden vtip na straně 40.` : `${POJISTENI[key].label} zrušená. Pan pojišťovák ti přesto popřál k svátku.`);
}
const cenaLeku = (g, id) => (g.age < 18 || maPojisteni(g, 'zdravotni') ? 0 : ILLNESSES[id].cena);
const plneni = (g) => (g.dead && maPojisteni(g, 'zivotni') && g.age < 70 ? ZIVOTNI_PLNENI : 0);

/* --- Spory --- */
function sporBlocker(g, typ) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.spor) return 'Jeden spor už vedeš';
  if (maHotovo(g, 'spor')) return 'Letos už máš soudů dost';
  if (!SPORY[typ].kdy(g)) return SPORY[typ].kdyText;
  return g.money < 8000 ? 'Chybí na soudní poplatek 8 000 Kč' : '';
}
function zazaluj(g, typ) {
  if (!isFree(g) || sporBlocker(g, typ)) return g;
  return addLog({ ...oznac(g, 'spor'), money: g.money - 8000, spor: { typ, strana: 'zaluju', dukazy: 40, faze: 0 } }, 'soud', `Žaloba podaná: ${SPORY[typ].label.toLowerCase()}. Protistrana: ${SPORY[typ].proti}. Příští rok začíná líčení.`);
}
function sporEvent(key) {
  const [typ, faze] = key.split('-');
  const s = SPORY[typ];
  const dukazy = (g) => (g.spor ? g.spor.dukazy : 50);
  if (faze === '1') {
    return {
      id: `spor:${key}`, title: s.label, stitek: `Líčení, protistrana: ${s.proti}`, text: `${s.text} Soudkyně si tě prohlíží přes brýle. Jak povedeš svou věc?`,
      choices: [
        volba('Věcně, bod po bodu', vysledek((g) => 30 + g.stats.inteligence, 'Soudkyně si dělala poznámky. Dokonce i na suchou stranu papíru.', { sporDukazy: 18 }), vysledek(45, 'U bodu sedm sis {uvědomil|uvědomila}, že bod čtyři mluví proti tobě.', { sporDukazy: -8 })),
        volba('Zavolat svědka', vysledek(2, 'Paní Boženka viděla všechno. Od okna, od roku 1993, i s časy.', { sporDukazy: 22 }), vysledek(1, 'Svědek si spletl soudní síň a svědčil u rozvodu.', { sporDukazy: -6 })),
        volba('Hrát na city', vysledek((g) => g.stats.vzhled, 'Zapisovatelce ukápla slza na klávesnici. Písmeno S od té doby drhne.', { sporDukazy: 14, stesti: 3 }), vysledek(55, 'Soudkyně podala kapesník a zamítla námitku.', { sporDukazy: -12 })),
        volba('Navrhnout smír', vysledek(1, 'Podali jste si ruce. Každý trochu jinou.', { sporKonec: 'smir', stesti: 5 }), vysledek(1, `${s.proti} se zasmál tak, až zhasla lampička.`, { sporDukazy: -3 })),
      ],
    };
  }
  return {
    id: `spor:${key}`, title: 'Rozsudek', stitek: s.label, text: 'Spis má čtyři kila. Soudkyně vstala, všichni vstali a pan z protistrany si upravil kravatu.',
    choices: [
      volba('Vyslechnout rozsudek', vysledek(dukazy, 'Soud ti dal za pravdu ve všech bodech. I v tom o jabloni.', { sporKonec: 'vyhra', stesti: 15 }), vysledek((g) => 100 - dukazy(g), 'Soud ti za pravdu nedal. Zato účet za řízení ano.', { sporKonec: 'prohra', stesti: -13 })),
      volba('Zašeptat na poslední chvíli „smír“', vysledek(3, 'Soudkyně si s úlevou sedla. Půl na půl a jdeme na oběd.', { sporKonec: 'smir', stesti: 2 }), vysledek(1, 'Zašeptal{|a} jsi moc potichu. Rozsudek zazněl proti tobě.', { sporKonec: 'prohra', stesti: -11 })),
    ],
  };
}
function advanceDisputes(g) {
  if (!g.spor || g.vezeni) return g;
  const faze = g.spor.faze + 1;
  return doFronty({ ...g, spor: { ...g.spor, faze: Math.min(2, faze) } }, `spor:${g.spor.typ}-${Math.min(2, faze)}`);
}

/* =====================================================================================
   LOGIKA: MĚSTA, BYDLENÍ, PARTA, ROD, STÁŘÍ, SCÉNÁŘE, NEKROLOG A RYCHLÉ OVLÁDÁNÍ
   ===================================================================================== */

/* --- Města --- */
const typMesta = (name) => POVAHA_MEST[name] || 'krajske';
const mesto = (g) => TYPY_MEST[typMesta(g.city.name)];
const jeVeMeste = (g, seznam) => !g.cizina && seznam.some((m) => m === g.city.name || m === typMesta(g.city.name));
const najemMesta = (name) => RENT_FACTOR[name] || TYPY_MEST[typMesta(name)].najem;
const cenyMesta = (name) => CITY_PRICES[name] || TYPY_MEST[typMesta(name)].ceny;
const najdiMesto = (name) => { const [n, where] = CITIES.find(([x]) => x === name); return { name: n, where }; };
const popisMest = (seznam) => seznam.map((m) => (TYPY_MEST[m] ? TYPY_MEST[m].label.toLowerCase() : m)).join(' nebo ');
const kauceVeMeste = (name) => Math.round((HOUSING.pokoj.najem * najemMesta(name)) / 100) * 100;

function prestehovaniBlocker(g, name) {
  if (g.city.name === name) return 'Tady žiješ';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
  if (g.cizina) return 'Nejdřív se vrať domů';
  if (g.yearly.stehovani) return 'Letos už ses {stěhoval|stěhovala}';
  if (['zastupitel', 'starosta'].includes(g.politika.funkce)) return 'Nejdřív dokonči mandát v obci';
  if (g.school.stage !== 'zadna') return 'Nejdřív dokonči školu';
  const cena = PRESTEHOVANI + kauceVeMeste(name);
  return g.money < cena ? `Chybí ${formatKc(cena - g.money)}` : '';
}
// Práce vázaná na místo skončí, když se město změní
function hlidejMisto(g) {
  let next = g;
  const domek = next.housing === 'vlastni' && next.nemovitosti.find((n) => n.id === next.domov);
  if (domek && domek.mesto && domek.mesto !== next.city.name && !next.cizina) next = { ...next, city: najdiMesto(domek.mesto), rodneMesto: next.rodneMesto || next.city.name };
  if (next.housing === 'rodice' && next.rodneMesto && next.rodneMesto !== next.city.name) next = addLog({ ...next, city: najdiMesto(next.rodneMesto) }, 'mesto', `Zpátky v rodném městě: ${next.rodneMesto}. Zmenšilo se, nebo máš větší boty.`);
  if (next.job && JOBS[next.job.id].mesto && !next.cizina && !jeVeMeste(next, JOBS[next.job.id].mesto)) next = endJob(next, 'Tahle práce se s sebou odvézt nedá. V novém městě hledáš jinou.');
  return next;
}
function prestehuj(g, name) {
  if (!isFree(g) || !CITIES.some(([n]) => n === name) || prestehovaniBlocker(g, name)) return g;
  const domek = g.nemovitosti.find((n) => n.mesto === name && !n.pronajem);
  let next = { ...g, money: g.money - PRESTEHOVANI - (domek ? 0 : kauceVeMeste(name)), rodneMesto: g.rodneMesto || g.city.name, city: najdiMesto(name), housing: domek ? 'vlastni' : 'pokoj', domov: domek ? domek.id : null, yearly: { ...g.yearly, stehovani: true } };
  next = { ...next, people: next.people.map((p) => (p.alive && ['father', 'mother', 'sibling', 'friend'].includes(p.role) ? { ...p, relation: clamp(p.relation - 4) } : p)) };
  next = zazil(addLog(next, 'mesto', `Nová adresa: ${name}. ${pick(['Krabice s nápisem „důležité“ se ztratila první.', 'První noc jsi {spal|spala} na matraci mezi krabicemi a bylo to skvělé.', 'Sousedka přinesla bábovku a čtrnáct otázek.'].map((t) => fill(t, g)))}`), 'stehovani');
  return hlidejMisto(applyEffects(next, { stesti: 6 }).g);
}

/* --- Vybavení domova a řemeslníci --- */
const vybaveniDomu = (n) => n.vybaveni || [];
const radostVybaveni = (n) => Math.min(4, Math.round(vybaveniDomu(n).reduce((sum, key) => sum + VYBAVENI[key].radost, 0) / 4));
const provozDomu = (n) => Math.round((PROPERTIES[n.typ].provoz * (vybaveniDomu(n).includes('solar') ? 0.75 : 1)) / 100) * 100;
function maZahradu(g) { return !g.vezeni && !g.cizina && g.nemovitosti.some((n) => ['dum', 'domek', 'chalupa', 'chata', 'vila'].includes(n.typ) && !n.pronajem); }
function vDomove(g) { return g.housing === 'senior' && !g.vezeni; }

function vybavBlocker(g, id, key) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!n || !VYBAVENI[key].kam.includes(n.typ)) return 'Sem se to nehodí';
  if (vybaveniDomu(n).includes(key)) return 'Už tu je';
  if (g.vezeni) return 'Jsi ve vězení';
  return g.money < VYBAVENI[key].cena ? `Chybí ${formatKc(VYBAVENI[key].cena - g.money)}` : '';
}
function vybav(g, id, key) {
  if (!isFree(g) || vybavBlocker(g, id, key)) return g;
  const n = g.nemovitosti.find((x) => x.id === id);
  const next = { ...updateProperty(g, id, { vybaveni: [...vybaveniDomu(n), key], hodnota: n.hodnota + Math.round(VYBAVENI[key].cena * 0.4) }), money: g.money - VYBAVENI[key].cena };
  return addLog(applyEffects(next, { stesti: VYBAVENI[key].radost * 2 }).g, 'majetek', `${PROPERTIES[n.typ].label}: ${VYBAVENI[key].label.toLowerCase()}. ${VYBAVENI[key].text}`);
}
const doplnekBlocker = (g, key) => (g.doplnky.includes(key) ? 'Už máš' : g.vezeni ? 'Jsi ve vězení' : g.age < 15 ? 'Až od 15 let' : g.money < DOPLNKY[key].cena ? `Chybí ${formatKc(DOPLNKY[key].cena - g.money)}` : '');
function kupDoplnek(g, key) {
  if (!isFree(g) || doplnekBlocker(g, key)) return g;
  return addLog(applyEffects({ ...g, money: g.money - DOPLNKY[key].cena, doplnky: [...g.doplnky, key] }, { stesti: DOPLNKY[key].radost * 2 }).g, 'majetek', `${DOPLNKY[key].label}. ${DOPLNKY[key].text}`);
}
const radostDoplnku = (g) => Math.round(g.doplnky.reduce((sum, key) => sum + DOPLNKY[key].radost, 0) / 6);
const cenaOpravy = (n, kdo) => Math.max(3000, Math.round((renovationCost(n) * REMESLNICI[kdo].koef) / 1000) * 1000);

/* --- Dětská parta --- */
function advanceParta(g) {
  if (!g.parta) return g;
  const drzi = clamp(g.parta.drzi - rand(2, 8));
  if (g.age >= 19 || drzi <= 4) {
    const pevna = g.parta.drzi >= 60;
    const next = addLog({ ...g, parta: null }, 'rodina', g.age >= 19 ? `${g.parta.jmeno} se rozjeli do světa. ${pevna ? 'Slib zní: jednou se zase sejdeme za garážemi.' : 'Heslo už si nikdo přesně nepamatuje.'}` : `${g.parta.jmeno} se rozpadli. Bunkr převzaly kočky.`);
    return pevna && g.age >= 19 ? zazil(next, 'parta') : next;
  }
  return { ...g, parta: { ...g.parta, drzi, roky: g.parta.roky + 1 } };
}

/* --- Vnoučata --- */
const vnoucata = (g) => g.people.filter((p) => p.role === 'grandchild');
function advanceVnoucata(g) {
  let next = g;
  vnoucata(g).forEach((p) => { if (p.alive) next = updatePerson(next, p.id, growChild(next, p).child); });
  zijici(g, 'child').forEach((p) => {
    const uz = vnoucata(next).filter((v) => v.rodic === p.id).length;
    if (p.age < 23 || p.age > 43 || uz >= 3 || nahoda() > (uz ? 0.07 : 0.1)) return;
    const gender = pick(['m', 'f']);
    const obsazena = next.people.map((x) => x.firstName);
    const dite = createChild(next, gender, volneJmeno(gender, obsazena), null, 0);
    const inteligence = clamp(Math.round((p.inteligence + rand(20, 90)) / 2 + rand(-15, 15)), 5, 100);
    next = { ...next, people: [...next.people, { ...dite, role: 'grandchild', rodic: p.id, relation: rand(60, 80), inteligence, lastName: p.gender === 'm' ? next.surnamePair[gender === 'm' ? 0 : 1] : dite.lastName, look: { ...dite.look, skin: p.look.skin, hair: p.look.hair, eyes: p.look.eyes } }] };
    next = addLog(applyEffects(next, { stesti: 12 }).g, 'rodina', fillPerson(`Máš [vnuka|vnučku]! {jmeno} má tvoje uši a rodič ${p.firstName} už týden nespí.`, dite));
  });
  return next;
}

/* --- Závěť a dědické řízení --- */
const zavetBlocker = (g) => (g.vezeni ? 'Jsi ve vězení' : g.age < 50 ? 'Až od 50 let' : maHotovo(g, 'zavet') ? 'Letos už notářka razítkovala' : g.money < ZAVET_CENA ? `Chybí ${formatKc(ZAVET_CENA - g.money)}` : '');
const popisZaveti = (g) => {
  if (!g.zavet) return 'zatím žádná';
  if (g.zavet.komu === 'rovne') return 'všem dětem stejně';
  if (g.zavet.komu === 'utulek') return 'všechno kočičímu útulku';
  const p = g.people.find((x) => x.id === g.zavet.komu);
  return p ? `všechno dostane ${p.firstName}` : 'zatím žádná';
};
function sepisZavet(g, komu) {
  if (!isFree(g) || zavetBlocker(g)) return g;
  if (!['rovne', 'utulek'].includes(komu) && !zijici(g, 'child').some((p) => p.id === komu)) return g;
  const next = oznac({ ...g, zavet: { komu }, money: g.money - ZAVET_CENA }, 'zavet');
  return addLog(next, 'rod', `Závěť je u notářky: ${popisZaveti(next)}. ${komu === 'utulek' ? 'Kočky o tom zatím nevědí.' : 'Příborník se nezmiňuje, aby byl klid.'}`);
}
// Jaký díl hotovosti a jestli i věci dostane potomek, za kterého se pokračuje
function dedickyPodil(g, childId) {
  const sourozenci = zijici(g, 'child').filter((p) => p.id !== childId).length;
  const komu = g.zavet && (['rovne', 'utulek'].includes(g.zavet.komu) || zijici(g, 'child').some((p) => p.id === g.zavet.komu)) ? g.zavet.komu : null;
  if (!komu) return { cast: 1, veci: true, vztah: 0, spor: sourozenci > 0, text: '' };
  if (komu === childId) return { cast: 1, veci: true, vztah: -14, spor: false, text: 'Podle závěti dědíš všechno. Sourozenci si to zapamatovali.' };
  if (komu === 'rovne') return { cast: 1 / (sourozenci + 1), veci: true, vztah: sourozenci ? 14 : 0, spor: false, text: sourozenci ? 'Závěť rozdělila úspory rovným dílem. Nikdo nekřičel, notářka si toho všimla.' : 'Závěť zněla na rovný díl. Dělit nebylo s kým.' };
  if (komu === 'utulek') return { cast: 0.4, veci: true, vztah: 4, spor: false, text: 'Většinu úspor dostal kočičí útulek. Na tebe zbyl povinný díl a fotka kocoura.' };
  return { cast: 0.4, veci: false, vztah: -4, spor: false, text: 'Závěť zvýhodnila někoho jiného. Zbyl na tebe povinný díl.' };
}

/* --- Rod --- */
const posunRod = (g, n) => ({ ...g, rod: { ...g.rod, povest: clamp(Math.round(g.rod.povest + n)) } });
const jmenoBonus = (g) => Math.round((g.rod.povest - 50) / 8);
const rentaZFirmy = (g) => (g.vezeni ? 0 : zijici(g, 'child').reduce((sum, p) => sum + (p.firma ? Math.max(0, Math.round((ziskFirmy(p.firma) * obt(g).prijem * 0.2) / 1000) * 1000) : 0), 0));
function sidloBlocker(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!n || n.typ === 'garsoniera') return 'Na rodové sídlo je to malé';
  return g.rod.sidlo === id ? 'Tohle je sídlo rodu' : '';
}
function zvolSidlo(g, id) {
  if (!isFree(g) || sidloBlocker(g, id)) return g;
  const n = g.nemovitosti.find((x) => x.id === id);
  return zazil(addLog({ ...posunRod(g, g.rod.sidlo ? 0 : 6), rod: { ...posunRod(g, g.rod.sidlo ? 0 : 6).rod, sidlo: id } }, 'rod', `${PROPERTIES[n.typ].label} je odteď sídlem rodu. V předsíni visí portrét a pod ním miska na klíče.`), 'sidlo');
}
function predaniBlocker(g, childId) {
  const p = zijici(g, 'child').find((x) => x.id === childId);
  if (!g.firma || !p) return 'Není co předat';
  if (g.age < 45) return 'Předat firmu jde od 45 let';
  if (p.age < 21) return fillPerson('{jmeno} ještě není [dospělý|dospělá] dost', p);
  if (p.firma) return 'Jednu firmu už vede';
  return p.relation < 35 ? 'Vztah je na to moc studený' : '';
}
function predejFirmu(g, childId) {
  if (!isFree(g) || predaniBlocker(g, childId)) return g;
  const p = g.people.find((x) => x.id === childId);
  const zauceni = p.zauceni || 0;
  const firma = { ...g.firma, povest: clamp(g.firma.povest + (zauceni >= 2 ? 10 : -14)), kvalita: clamp(g.firma.kvalita + (zauceni >= 2 ? 6 : -8)), roky: 0, ztraty: 0 };
  let next = updatePerson({ ...g, firma: null }, childId, { firma, relation: clamp(p.relation + 20) });
  next = zazil(posunRod(next, 9), 'predani');
  return addLog(applyEffects(next, { stesti: 11 }).g, 'rod', fillPerson(`${FIRMY[firma.typ].jmeno} má [nového šéfa|novou šéfku]: {jmeno}. ${zauceni >= 2 ? 'Zaučování se vyplatilo, provoz si ničeho nevšiml.' : 'Bez zaučení to první rok bude jízda.'} Tobě zůstává renta a židle v kuchyňce.`, p));
}
function advanceRod(g) {
  let d = (45 - g.rod.povest) * 0.1;
  if (g.vezeni) d -= 5;
  if (g.gang) d -= 2;
  if (g.politika.funkce) d += 2;
  if (g.firma && g.firma.povest >= 65) d += 1.5;
  if (g.slava.popularita >= 60) d += 1.5;
  if (g.job && g.job.level >= JOBS[g.job.id].zebricek.length - 1 && g.job.level > 0) d += 1;
  let next = posunRod(g, d);
  if (next.rod.sidlo && !next.nemovitosti.some((n) => n.id === next.rod.sidlo)) next = addLog({ ...posunRod(next, -12), rod: { ...posunRod(next, -12).rod, sidlo: null } }, 'rod', 'Rodové sídlo patří někomu jinému. Portrét z předsíně stojí v kumbálu.');
  zijici(next, 'child').filter((p) => p.firma).forEach((p) => {
    const f = { ...p.firma, roky: p.firma.roky + 1, povest: clamp(p.firma.povest + rand(-6, 7)), kvalita: clamp(p.firma.kvalita + rand(-5, 5)) };
    const krach = f.povest < 14 && nahoda() < 0.5;
    next = updatePerson(next, p.id, { firma: krach ? null : f });
    if (krach) next = addLog(posunRod(next, -8), 'rod', fillPerson(`${FIRMY[f.typ].jmeno} zavřela. {jmeno} [přišel|přišla] vrátit klíče a [zůstal|zůstala] na večeři.`, p));
  });
  next.rod.vlastnosti.forEach((id) => {
    const v = VLASTNOSTI.find((x) => x.id === id);
    if (next.age >= 6 && nahoda() < 0.3) next = applyEffects(next, next.age < 18 && v.rocne.penize ? { stesti: 1 } : v.rocne).g;
  });
  return { ...next, zahrada: { uroven: maZahradu(next) ? clamp(next.zahrada.uroven - rand(5, 12)) : 0 } };
}
const novaVlastnost = (g) => VLASTNOSTI.find((v) => !g.rod.vlastnosti.includes(v.id) && v.test(g)) || null;

/* --- Dopady nových systémů --- */
Object.assign(FX_SYSTEMY, {
  partaNova: (g) => {
    if (g.parta) return { g };
    const jmeno = pick(PARTY_JMENA);
    return { g: addLog({ ...g, parta: { jmeno, drzi: rand(45, 65), roky: 0 }, stopy: { ...g.stopy, parta: g.age } }, 'rodina', `Parta má jméno: ${jmeno}. Heslo je tajné a zapomněli ho dva lidé z pěti.`), zmena: { label: 'Nová parta', jenText: true } };
  },
  parta: (g, n) => (g.parta ? posun(g, 'parta', 'drzi', n, 'Soudržnost party') : { g }),
  prvniLaska: (g) => {
    const gender = nahoda() < 0.88 ? tvar(g, 'f', 'm') : g.gender;
    const jmeno = pick(FIRST_NAMES[gender].filter((n) => n !== g.firstName));
    return { g: addLog({ ...g, prvniLaska: { jmeno, gender } }, 'laska', `První láska se jmenuje ${jmeno}. Nikomu to neříkej, ví to jen celá škola.`), zmena: { label: 'První láska', jenText: true } };
  },
  povestRodu: (g, n) => posun(g, 'rod', 'povest', n, 'Pověst rodu'),
  zahrada: (g, n) => (maZahradu(g) ? posun(g, 'zahrada', 'uroven', n, 'Zahrada') : { g }),
  zavetRovne: (g) => ({ g: { ...g, zavet: { komu: 'rovne' } }, zmena: { label: 'Závěť sepsaná', jenText: true } }),
  dedictviDil: (g, dil) => {
    const castka = Math.max(0, Math.round(g.money * dil));
    return { g: { ...g, money: g.money - castka }, zmena: castka ? { label: 'Sourozencům', delta: -castka, money: true } : null };
  },
  sourozenci: (g, n) => ({ g: { ...g, people: g.people.map((p) => (p.role === 'sibling' && p.alive ? { ...p, relation: clamp(p.relation + n) } : p)) }, zmena: zijici(g, 'sibling').length ? { label: 'Vztahy se sourozenci', delta: n } : null }),
  zauceni: (g) => {
    const p = zijici(g, 'child').filter((x) => x.age >= 15 && !x.firma).sort((a, b) => b.relation - a.relation)[0];
    return p ? { g: updatePerson(g, p.id, { zauceni: (p.zauceni || 0) + 1, relation: clamp(p.relation + 5) }), zmena: { label: `${p.firstName}: zaučení`, delta: 1 } } : { g };
  },
});

/* --- Nové akce --- */
Object.assign(AKCE, {
  partaZalozit: {
    skupina: 'parta', ikona: 'rodina', label: 'Založit partu', hint: 'Jméno, heslo a bunkr', min: 7, kdy: (g) => g.age <= 16 && !g.parta,
    outcomes: [{ w: 1, text: 'Přísaha proběhla za garážemi. Podpis kečupem, protože krev nikdo nechtěl.', fx: { partaNova: true, stesti: 9, kamaradNovy: true } }],
  },
  partaVyprava: {
    skupina: 'parta', ikona: 'rodina', label: 'Výprava do neznáma', hint: 'Za poslední zastávku autobusu', kdy: (g) => Boolean(g.parta),
    outcomes: [
      { w: 3, text: 'Našli jste opuštěný mlýn, mapu a půlku svačiny. Mapa byla z letáku na pizzu.', fx: { parta: 13, stesti: 8, zdravi: 2 } },
      { w: 1, text: 'Zabloudili jste. Domů vás dovezl traktor a vy jste mávali jako prezidenti.', fx: { parta: 17, stesti: 9, otec: -4, matka: -4 } },
    ],
  },
  partaLumparna: {
    skupina: 'parta', ikona: 'rodina', label: 'Vymyslet lumpárnu', hint: 'Smích, nebo domácí vězení', kdy: (g) => Boolean(g.parta),
    outcomes: [
      { w: 2, text: 'Školní zvonek hrál celý den koledu. V květnu. Pachatel neznámý, podle učitelů geniální.', fx: { parta: 14, stesti: 11, prospech: -2 } },
      { w: 1, text: 'Sádrový trpaslík pana Vopičky cestoval po celé čtvrti a posílal pohledy. Pan Vopička si je nechal.', fx: { parta: 14, stesti: 10 } },
      { w: 1, text: 'Chytili vás všechny. Zametali jste školní dvůr do Vánoc a bylo to vlastně fajn.', fx: { parta: 8, stesti: -2, matka: -6, otec: -6 } },
    ],
  },
  partaPomoc: {
    skupina: 'parta', ikona: 'rodina', label: 'Sběr papíru', hint: 'Peníze do společné kasy', kdy: (g) => Boolean(g.parta),
    outcomes: [{ w: 1, text: 'Dvě stě kilo novin a jeden omylem odevzdaný telefonní seznam po babičce.', fx: { parta: 7, penize: [120, 480], zdravi: 2 } }],
  },
  naHouby: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Jít na houby', hint: 'Minihra: poznáš, co patří do košíku?', min: 8,
    outcomes: [{ w: 1, text: 'Pět ráno, košík, nožík a mlha. V lese je přesto už plno.', fx: { hra: 'houby' } }],
  },
  grilovacka: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Grilovačka pro celou ulici', hint: 'Minihra: sundej klobásy včas', cena: 900, min: 15,
    outcomes: [{ w: 1, text: 'Uhlí žhne, soused radí a na roštu leží šest klobás.', fx: { hra: 'gril' } }],
  },
  parket: {
    skupina: 'tradice', ikona: 'aktivita', label: 'Taneční soutěž', hint: 'Minihra: kroky do rytmu', cena: 800, min: 16,
    outcomes: [{ w: 1, text: 'Kulturní dům, naleštěné parkety a kapela, která zná tři písničky.', fx: { hra: 'tanec' } }],
  },
  zahradaOkopat: {
    skupina: 'zahrada', ikona: 'majetek', label: 'Okopávat a zalévat', hint: 'Zahrada kvete, záda méně', kdy: maZahradu,
    outcomes: [
      { w: 3, text: 'Mrkve stojí v řadě jako na přehlídce. Plevel se odstěhoval k Vaňkovi.', fx: { zahrada: [14, 22], zdravi: 1, stesti: 3 } },
      { w: 1, text: 'Vyplel{|a} jsi i to, co se plet nemělo. Jahody příští rok.', fx: { zahrada: [3, 8], zdravi: 2 } },
    ],
  },
  zahradaVysadba: {
    skupina: 'zahrada', ikona: 'majetek', label: 'Vysadit stromy a záhony', hint: 'Velký skok vpřed', cena: 6500, kdy: maZahradu,
    outcomes: [{ w: 1, text: 'Tři jabloně, dvě švestky a jeden keř, o kterém prodavač tvrdil, že je to borůvka.', fx: { zahrada: [20, 30], stesti: 6 } }],
  },
  zahradaDyne: {
    skupina: 'zahrada', ikona: 'majetek', label: 'Soutěž o největší dýni', hint: 'Vyžaduje zahradu na 50 %', kdy: maZahradu, blok: (g) => (g.zahrada.uroven < 50 ? 'Zahrada musí mít aspoň 50 %' : ''),
    outcomes: [
      { w: (g) => g.zahrada.uroven, text: 'Dvě stě deset kilo! Dýni vezl jeřáb a Vaněk přestal dýchat nosem.', fx: { stesti: 14, penize: 8000, povestRodu: 4, zazil: 'dyne' } },
      { w: 45, text: 'Druhé místo. Vítězná dýně měla prý v papírech řepku.', fx: { stesti: 5, penize: 1500 } },
    ],
  },
  zahradaSlavnost: {
    skupina: 'zahrada', ikona: 'majetek', label: 'Zahradní slavnost', hint: 'Rodina, přátelé a lampiony', cena: 7000, kdy: maZahradu,
    outcomes: [{ w: 1, text: 'Lampiony, bramborový salát a kytara. Poslední host odešel, až když ho vystřídala snídaně.', fx: { rodina: 7, kamarad: 7, stesti: 10, zahrada: -6 } }],
  },
  zauceni: {
    skupina: 'firma', ikona: 'firma', label: 'Zaučit potomka ve firmě', hint: 'Dvakrát zaučený nástupce firmu udrží', kdy: (g) => Boolean(g.firma) && zijici(g, 'child').some((p) => p.age >= 15 && !p.firma),
    outcomes: [
      { w: 2, text: 'Celé léto v provozu. Naučili jste se navzájem dvě věci: jak se to dělá a jak se to dělat nemá.', fx: { zauceni: true, kvalita: 3, stesti: 5 } },
      { w: 1, text: 'První den spadl regál, druhý den tržba stoupla. Souvislost se hledá.', fx: { zauceni: true, povest: 3, stesti: 4 } },
    ],
  },
  srazRodu: {
    skupina: 'rod', ikona: 'rod', label: 'Uspořádat sraz rodu', hint: 'Vztahy v rodině a pověst', cena: 15000, min: 25,
    outcomes: [
      { w: 3, text: 'Sjelo se čtyřicet lidí. Tři z nich do rodiny nepatřili, ale nikdo si nebyl jistý kteří.', fx: { rodina: 9, povestRodu: 5, stesti: 9 } },
      { w: 1, text: 'Strejda vytáhl kroniku z roku 1968 a teta odešla. Vrátila se kvůli dortu.', fx: { rodina: 3, povestRodu: 3, stesti: 4 } },
    ],
  },
  kronika: {
    skupina: 'rod', ikona: 'rod', label: 'Sepsat rodinnou kroniku', hint: 'Zadarmo, jen to chce trpělivost', min: 30,
    outcomes: [{ w: 1, text: 'Čtyřicet stran a sedm verzí toho, jak se děda seznámil s babičkou. Žádná nesedí.', fx: { povestRodu: 4, inteligence: 2, stesti: 5 } }],
  },
  kaplicka: {
    skupina: 'rod', ikona: 'rod', label: 'Opravit kapličku na návsi', hint: 'Jméno rodu na mosazném štítku', cena: 65000, min: 25,
    outcomes: [{ w: 1, text: 'Kaplička září, zvonek zvoní a na štítku je v příjmení jen jedna chyba.', fx: { povestRodu: 11, stesti: 7, podpora: 4 } }],
  },
  portret: {
    skupina: 'rod', ikona: 'rod', label: 'Nechat si namalovat portrét', hint: 'Do předsíně rodového sídla', cena: 28000, kdy: (g) => Boolean(g.rod.sidlo),
    outcomes: [{ w: 1, text: 'Malíř ti ubral deset let a přidal koně. Koně nemáš, ale vypadá dobře.', fx: { povestRodu: 5, vzhled: 2, stesti: 8 } }],
  },
  bingo: {
    skupina: 'stari', ikona: 'aktivita', label: 'Bingo v klubu', hint: 'Hraje se o kávu a o čest', cena: 150, min: 62,
    outcomes: [
      { w: 2, text: 'Bingo! Výhra: balíček kávy a nenávist celého stolu číslo tři.', fx: { stesti: 11 } },
      { w: 3, text: 'Chyběla dvaadvacítka. Vždycky chybí dvaadvacítka.', fx: { stesti: 4 } },
      { w: 1, text: 'Vykřikl{|a} jsi bingo o číslo dřív. V klubu se o tom bude mluvit do jara.', fx: { stesti: -2, inteligence: -1 } },
    ],
  },
  petanque: {
    skupina: 'stari', ikona: 'aktivita', label: 'Pétanque v parku', hint: 'Zdraví a čerstvé drby', min: 62,
    outcomes: [{ w: 1, text: 'Koule zastavila dva centimetry od košonku. Měřilo se krejčovským metrem a hodinu se o tom diskutovalo.', fx: { zdravi: 2, stesti: 5 } }],
  },
  vyletSVnoucaty: {
    skupina: 'stari', ikona: 'rodina', label: 'Výlet s vnoučaty', hint: 'Zoo, zmrzlina a tři ztracené čepice', cena: 1800, kdy: (g) => vnoucata(g).some((p) => p.alive && p.age >= 2 && p.age <= 16),
    outcomes: [{ w: 1, text: 'Zoo, zmrzlina a lachtan, který tě pocákal přesně podle plánu. Čepice se našly dvě.', fx: { stesti: 14, zdravi: 1, vnouce: 10 } }],
  },
  pametni: {
    skupina: 'stari', ikona: 'aktivita', label: 'Besedovat ve škole', hint: 'Děti se ptají na dinosaury', min: 68,
    outcomes: [{ w: 1, text: '„A to už byla elektřina?“ Beseda trvala dvě hodiny a obědvali jste spolu v jídelně.', fx: { stesti: 9, inteligence: 2, povestRodu: 2 } }],
  },
});
FX_SYSTEMY.vnouce = (g, n) => ({ g: { ...g, people: g.people.map((p) => (p.role === 'grandchild' && p.alive ? { ...p, relation: clamp(p.relation + n) } : p)) }, zmena: { label: 'Vztahy s vnoučaty', delta: n } });

/* --- Vrcholy a přehmaty --- pro nekrolog se pamatuje nejlepší a nejhorší rozhodnutí života */
const SMUTNE = ['m-nemoc', 'pozustalost', 'pozustalost-sam', 'dedicove'];
function zapisVrchol(g, event, text, changes) {
  const dojem = changes.reduce((sum, c) => sum + (c.jenText ? 0 : c.money ? clamp(c.delta / 15000, -30, 30) : Math.sign(c.delta) * Math.min(25, Math.abs(c.delta)) * (c.spatne ? -1 : 1)), 0);
  const zapis = { titulek: event.title, text, vek: g.age, dojem };
  let next = g;
  if (dojem >= 8 && !SMUTNE.includes(event.id) && (!g.triumf || dojem > g.triumf.dojem)) next = { ...next, triumf: zapis };
  if (dojem <= -5 && (!g.prehmat || dojem < g.prehmat.dojem)) next = { ...next, prehmat: zapis };
  return next;
}

/* --- Nekrolog --- stejný život dá vždy stejný text */
function nekrolog(g) {
  return seSeminkem(`${fullName(g)}-${g.dead.age}-${g.decisions}`, () => {
    const F = (text) => fill(text, g);
    const partneri = g.people.filter((p) => ['partner', 'ex'].includes(p.role));
    const laska = [...partneri].sort((a, b) => (b.letSpolu || 0) + b.relation / 10 - (a.letSpolu || 0) - a.relation / 10)[0];
    const potomci = deti(g).length;
    const vnuci = vnoucata(g).length;
    const mladi = g.age < 18;
    const odstavce = [];
    odstavce.push(F(`${pick(['S lehkým povzdechem a těžkým srdcem oznamujeme', 'S lítostí a s chlebíčky oznamujeme', 'Celá ulice ztichla, když se rozneslo'])}, že nás ve věku ${yearsGen(g.dead.age)} {opustil|opustila} ${fullName(g)}, {rodák|rodačka} z místa ${g.rodneMesto || g.city.name}.`));

    const role = g.politika.nejvyssi ? `v nejlepších letech ${tvar(g, 'zastával', 'zastávala')} funkci „${FUNKCE[g.politika.nejvyssi][g.gender].toLowerCase()}“` : g.zazil.includes('kmotr') ? `v jistých kruzích ${tvar(g, 'mu', 'jí')} nikdo neřekl ne` : g.slava.vrchol >= 40 ? `jméno ${tvar(g, 'měl', 'měla')} na plakátech: ${SLAVA[g.slava.obor] ? SLAVA[g.slava.obor][g.gender].toLowerCase() : 'hvězda'}`
      : g.kariera ? `živobytí obstarala profese ${JOBS[g.kariera].zebricek[0][g.gender === 'm' ? 0 : 1].toLowerCase()}` : g.zazil.includes('firma10') || g.firma ? `${tvar(g, 'vedl', 'vedla')} vlastní podnik a ${tvar(g, 'znal', 'znala')} každého zákazníka jménem` : 'stálému zaměstnání se podařilo úspěšně vyhnout';
    if (mladi) odstavce.push(F('Stihl{|a} toho málo, ale pořádně. Aktovka zůstala viset za dveřmi a na lavici je dodnes vyryté „byl jsem tady“.'));
    else odstavce.push(F(`Za život {se protloukal|se protloukala} po svém: ${role}.${g.degrees.length > 1 ? ' Tituly se na zvonek nevešly.' : ''}${g.trestLet ? ` Nějaký čas {strávil|strávila} i na státní útraty, dohromady ${yearsLabel(g.trestLet)}.` : ''}${g.procestovano.length >= 3 ? ` Viděl{|a} ${g.procestovano.length} ${g.procestovano.length < 5 ? 'cizí země' : 'cizích zemí'} a všude ${tvar(g, 'hledal', 'hledala')} rohlík.` : ''}`));

    if (laska && (laska.letSpolu || 0) >= 3) odstavce.push(F(`Největší láskou ${tvar(g, 'jeho', 'jejího')} života ${tvar(laska, 'byl', 'byla')} ${laska.firstName} ${laska.lastName}. Vydrželo to ${yearsLabel(laska.letSpolu)}${laska.role === 'ex' ? ' a pak ještě chvíli po rozchodu, jen to nikdo nepřiznal' : ' a jednu společnou rekonstrukci koupelny'}.`));
    else if (g.prvniLaska) odstavce.push(`Na první lásku se nezapomíná: ${g.prvniLaska.jmeno}, papírek v penále a kino v sobotu. Nic lepšího už pak nepřišlo.`);
    else if (!mladi) odstavce.push(F(`Velkou lásku ${tvar(g, 'nehledal', 'nehledala')}. Přátelé tvrdí, že jí byla svíčková.`));
    if (potomci) odstavce.push(`Zůstává po ${tvar(g, 'něm', 'ní')} ${childrenLabel(potomci)}${vnuci ? (vnuci === 1 ? ', jedno vnouče' : `, ${vnuci < 5 ? `${vnuci} vnoučata` : `${vnuci} vnoučat`}`) : ''} a příborník, o který bude ještě řeč.`);
    if (g.prehmat) odstavce.push(`Za největší přehmat se považuje „${g.prehmat.titulek}“ ve věku ${yearsGen(g.prehmat.vek)}. V deníku o tom stojí: „${g.prehmat.text.replace(/[„“]/g, '')}“`);
    if (g.triumf) odstavce.push(`Naopak nejradši ${tvar(g, 'vzpomínal', 'vzpomínala')} na kapitolu „${g.triumf.titulek}“ (${yearsLabel(g.triumf.vek)}). ${pick(['Vyprávěla se na každé oslavě, pokaždé o kus delší.', 'Verze z posledních let už obsahovala i velblouda.', 'Svědci potvrzují aspoň polovinu.'])}`);
    odstavce.push(pick(['Místo květin prosí rodina o vrácení půjčených hrnců.', 'Rozloučení proběhne v sobotu, guláš podáváme od jedenácti.', `Na přání ${tvar(g, 'zesnulého', 'zesnulé')} zazní jako poslední skladba znělka večerníčku.`, 'Smuteční hosté ať vezmou deštník a dobrou historku.']));

    const vanek = [
      [g.zlociny >= 2, 'Vždycky slušně pozdravil{|a}. A pak mi zmizela sekačka.'], [Boolean(g.zazil.includes('spor-vyhra')), 'O ten plot mě obral{|a} před soudem. Stojí rovně, to musím uznat.'], [g.politika.nejvyssi, 'Volil jsem někoho jiného. Ale ten chodník máme pěkný.'],
      [g.zavislost.alkohol >= 45, 'Domů {trefil|trefila} pokaždé. Většinou ke mně.'], [g.flags.includes('insolvence'), 'Dluží mi vrtačku. Od roku nula.'], [g.zazil.includes('dyne'), 'Ta dýně byla podvod a já to jednou dokážu.'], [g.slava.vrchol >= 50, 'Talent nevím. Ale fotografové mi pošlapali tulipány.'],
      [g.mazlicci.length >= 3, 'Kolik těch zvířat bylo? Já přestal počítat u té želvy.'], [g.age >= 90, 'Čekal jsem, že budu první. Zase mě předběhl{|a}.'], [netWorth(g) >= 15000000, 'Měl{|a} peněz jak želez a žebřík si {půjčoval|půjčovala} ode mě.'], [mladi, 'Míč mám pořád schovaný. Kdyby náhodou.'],
    ].filter(([plati]) => plati).map(([, text]) => text);
    const citat = F(pick(vanek.length ? vanek : ['Hodný člověk. Jen ta hudba v neděli ráno.', 'Nikdy jsme si nevykali. Vlastně jsme spolu nikdy nemluvili.', 'Ten plot stál o deset centimetrů vedle. Ale chybět mi bude.', `Půjčil jsem ${tvar(g, 'mu', 'jí')} žebřík. Teď už ho asi neuvidím.`]));
    const pevne = (text) => text.replace(/(\d) /g, '$1\u00a0').replace(/(^|[ („])([vszkouiaVSZKOUIA]) /g, '$1$2\u00a0');
    return { titulek: pick(['Odešla legenda ulice', 'Poslední zápis v deníku', 'Ulice bude tišší', 'Židle u okna zůstala prázdná']), odstavce: odstavce.map(pevne), vanek: pevne(citat) };
  });
}

/* --- Rychlé ovládání --- krok = jeden zopakovatelný skutek: { t: druh, k: klíč, id: člověk } */
const BLIZCI = ['father', 'mother', 'sibling', 'partner', 'child', 'grandchild', 'friend'];
const naNavstevu = (g) => g.people.filter((p) => p.alive && BLIZCI.includes(p.role) && !interactionBlocker(g, p, 'cas'));
function casSeVsemi(g) {
  const lide = isFree(g) ? naNavstevu(g) : [];
  if (!lide.length) return g;
  let next = g;
  lide.forEach((p) => { next = updatePerson(markInteraction(next, p, 'cas'), p.id, { relation: clamp(p.relation + rand(5, 11)) }); });
  const jmena = lide.slice(0, 3).map((p) => p.firstName).join(', ');
  return addLog(applyEffects(next, { stesti: Math.min(6, 2 + lide.length) }).g, 'rodina', `Čas s blízkými: ${jmena}${lide.length > 3 ? ` a další (${lide.length - 3})` : ''}. ${pick(['Kávy bylo moc, řečí akorát.', 'Nic zvláštního, a přesně proto to bylo hezké.', 'Všichni mluvili najednou a všichni si rozuměli.'])}`);
}
const KROKY = {
  skola: { ikona: 'skola', popis: (g, { k }) => schoolActions(g)[k].label, blok: (g) => (g.school.stage === 'zadna' ? 'Teď nejsi ve škole' : g.school.approach ? 'Pro letošek už je vybráno' : ''), udelej: (g, { k }) => doSchoolAction(g, k) },
  prace: { ikona: 'prace', popis: (g, { k }) => WORK_ACTIONS[k].label, blok: (g) => (!g.job ? 'Teď nemáš práci' : g.job.approach ? 'Pro letošek už je vybráno' : ''), udelej: (g, { k }) => doWorkAction(g, k) },
  akce: { ikona: null, popis: (g, { k }) => AKCE[k].label, blok: (g, { k }) => akceBlocker(g, k), udelej: (g, { k }) => doAkce(g, k) },
  aktivita: { ikona: 'aktivita', popis: (g, { k }) => ACTIVITIES[k].label, blok: (g, { k }) => (g.vezeni ? 'Jsi ve vězení' : activityBlocker(g, k)), udelej: (g, { k }) => doActivity(g, k) },
  prohlidka: { ikona: 'zdravi', popis: () => 'Prohlídka u lékaře', blok: (g) => (g.yearly.lekar.includes('prohlidka') ? 'Letos už máš hotovo' : g.vezeni ? 'Jsi ve vězení' : ''), udelej: (g) => checkup(g) },
  lekar: { ikona: 'zdravi', popis: () => 'Léčit všechny nemoci', blok: (g) => (g.nemoci.some((id) => !doctorBlocker(g, id)) ? '' : g.nemoci.length ? doctorBlocker(g, g.nemoci[0]) : 'Nic ti není'), udelej: (g) => g.nemoci.reduce((next, id) => (isFree(next) && !doctorBlocker(next, id) ? seeDoctor(next, id) : next), g) },
  blizci: { ikona: 'rodina', popis: () => 'Čas se všemi blízkými', blok: (g) => (naNavstevu(g).length ? '' : 'Letos už proběhlo'), udelej: casSeVsemi },
  rande: { ikona: 'laska', popis: () => 'Rande s partnerem', blok: (g) => (getPartner(g) ? partnerBlocker(g, 'rande') : 'Teď nikoho nemáš'), udelej: (g) => startPartnerStep(g, 'rande') },
  vztah: {
    ikona: 'rodina', popis: (g, { k, id }) => { const p = g.people.find((x) => x.id === id); return `${INTERACTIONS[k].label}: ${p ? p.firstName : 'někdo blízký'}`; },
    blok: (g, { k, id }) => { const p = g.people.find((x) => x.id === id); return p && canInteract(p) ? interactionBlocker(g, p, k) : 'Tenhle člověk tu není'; }, udelej: (g, { k, id }) => interact(g, id, k),
  },
};
const klicKroku = (krok) => [krok.t, krok.k, krok.id].filter(Boolean).join(':');
const znamyKrok = (krok) => Boolean(krok && KROKY[krok.t]) && (krok.t !== 'akce' || Boolean(AKCE[krok.k])) && (krok.t !== 'aktivita' || Boolean(ACTIVITIES[krok.k]));
const krokBlocker = (g, krok) => (g.dead ? 'Už je pozdě' : KROKY[krok.t].blok(g, krok));
function udelejKrok(g, krok) {
  if (!isFree(g) || !znamyKrok(krok) || krokBlocker(g, krok)) return g;
  const next = KROKY[krok.t].udelej(g, krok);
  return next === g ? g : { ...next, yearly: { ...next.yearly, kroky: [...next.yearly.kroky, krok] } };
}
// Dojede rozdělané opakování. Když některý krok otevře událost, zbytek počká na její zavření.
function pokracujVOpakovani(g) {
  let next = g;
  while (next.opakovani.length && isFree(next)) {
    const [krok, ...opakovani] = next.opakovani;
    next = udelejKrok({ ...next, opakovani }, krok);
  }
  return next.dead ? { ...next, opakovani: [] } : next;
}
const zopakovatelne = (g) => g.loni.filter((krok) => znamyKrok(krok) && !krokBlocker(g, krok));
const zopakujRok = (g) => (isFree(g) && zopakovatelne(g).length ? pokracujVOpakovani({ ...g, opakovani: zopakovatelne(g) }) : g);

/* --- Týdenní scénáře --- */
function tydenText(d = new Date()) {
  const den = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  den.setUTCDate(den.getUTCDate() + 4 - (den.getUTCDay() || 7));
  return `${den.getUTCFullYear()}-T${String(Math.ceil(((den - Date.UTC(den.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7)).padStart(2, '0')}`;
}
const poradiTydne = (d = new Date()) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) + 3 * 86400000) / TYDEN_MS);
const scenarTydne = (d = new Date()) => Object.keys(SCENARE)[poradiTydne(d) % Object.keys(SCENARE).length];
function scenarovaPostava(id, tyden = null) {
  const s = SCENARE[id];
  const pripravit = () => {
    let g = createCharacter();
    if (s.mesto) g = { ...g, city: najdiMesto(s.mesto) };
    g = { ...g, log: birthLog(g) };
    const { start } = s;
    g = {
      ...g, age: s.vek, scenar: { id, tyden }, money: start.money, education: start.education, degrees: start.degrees || [], housing: start.housing, flags: start.flags || [], trestLet: start.trestLet || 0, zlociny: start.zlociny || 0,
      pension: start.pension || 0, kariera: start.kariera || null, stats: { ...g.stats, stesti: rand(48, 66), zdravi: rand(72, 92), inteligence: Math.max(45, g.stats.inteligence), ...start.stats }, zavislost: { ...g.zavislost, ...start.zavislost }, slava: { ...g.slava, ...start.slava },
      people: g.people.map((p) => ({ ...p, age: p.age + s.vek, alive: p.age + s.vek < 84 })),
    };
    if (start.job) {
      const [jobId, level] = start.job;
      g = { ...g, kariera: jobId, job: { id: jobId, level, plat: Math.round((JOBS[jobId].plat * JOBS[jobId].zebricek[level][2]) / 100) * 100, roky: level * 5, letNaPozici: 1, vykon: 55, approach: null } };
    }
    if (start.firma) g = { ...g, firma: { cenik: 'bezne', pobocky: 0, roky: 0, zisk: null, ztraty: 0, ...start.firma } };
    if (start.zvirata) g = { ...g, mazlicci: start.zvirata.map((druh) => ({ id: newId(), druh, jmeno: pick(MAZLICCI[druh].jmena), vek: 2, vztah: 75, zdravi: 90 })) };
    if (g.housing === 'rodice' && !maRodice(g)) g = { ...g, housing: 'pokoj' };
    return { ...g, log: [...g.log, { age: s.vek, items: [{ kind: 'udalost', text: fill(s.zacatek, g) }, { kind: 'ozvena', text: `Cíl: ${s.cil}` }] }] };
  };
  return tyden ? seSeminkem(`scenar-${id}-${tyden}`, pripravit) : pripravit();
}

/* --- Kvalifikace, kurzy, přivýdělky a pasivní příjmy --- */
const seznamNebo = (seznam) => (seznam.length < 2 ? seznam.join('') : `${seznam.slice(0, -1).join(', ')} nebo ${seznam[seznam.length - 1]}`);
const oboryPrace = (id) => [...(JOBS[id].obory || []), ...((JOBS[id].kval && JOBS[id].kval.obory) || [])];
// K některým povoláním vede víc cest: střední škola, kurz nebo obor na vysoké
function chybiKvalifikace(g, id) {
  const { kval } = JOBS[id];
  if (!kval) return '';
  const { skoly = [], kurzy = [], obory = [] } = kval;
  if (skoly.some((k) => g.stredni.includes(k)) || kurzy.some((k) => g.kurzy.includes(k)) || obory.some((k) => g.degrees.includes(k))) return '';
  return `Chce: ${seznamNebo([...kurzy.map((k) => KURZY[k].label.toLowerCase()), ...skoly.map((k) => PROGRAMS[k].label.toLowerCase()), ...obory.map((k) => `VŠ ${VS_PROGRAMS[k].label.toLowerCase()}`)])}`;
}
const bonusPohovoru = (g) => jmenoBonus(g) + g.yearly.protekce + (g.kurzy.includes('anglictina') ? 5 : 0) + (g.kurzy.includes('retorika') ? 6 : 0);

function kurzBlocker(g, key) {
  const k = KURZY[key];
  if (g.kurzy.includes(key)) return 'Hotovo';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < k.min) return `Až od ${k.min} let`;
  if (g.age > 75) return 'Přijímají do 75 let';
  if (g.yearly.kurz) return 'Jeden kurz za rok stačí';
  if (k.ridicak && !g.flags.includes('ridicak')) return 'Chybí řidičák';
  if (k.minInt && g.stats.inteligence < k.minInt) return `Chybí inteligence ${k.minInt} %`;
  if (k.minZdravi && g.stats.zdravi < k.minZdravi) return `Chybí zdraví ${k.minZdravi} %`;
  return g.money < k.cena ? `Chybí ${formatKc(k.cena - g.money)}` : '';
}
function udelejKurz(g, key) {
  if (!isFree(g) || kurzBlocker(g, key)) return g;
  const k = KURZY[key];
  const next = { ...g, money: g.money - k.cena, kurzy: [...g.kurzy, key], yearly: { ...g.yearly, kurz: true } };
  return applyEffects(addLog(next, 'skola', fill(`${k.label}: ${k.text}`, g)), k.fx).g;
}

const klicPrivydelku = (key) => `v-${key}`;
const praxePrivydelku = (g, key) => 1 + Math.min(10, g.praxeVedle[key] || 0) * 0.08;
const castkaPrivydelku = (g, key) => PRIVYDELKY[key].castka.map((n) => Math.round((n * praxePrivydelku(g, key)) / 100) * 100);
const privydelkuLetos = (g) => g.yearly.hotovo.filter((k) => k.startsWith('v-')).length;
function privydelekBlocker(g, key) {
  const p = PRIVYDELKY[key];
  if (p.kdy && !p.kdy(g)) return p.proc;
  if (g.age > p.max) return `Jen do ${p.max} let`;
  if (p.minInt && g.stats.inteligence < p.minInt) return `Chybí inteligence ${p.minInt} %`;
  if (p.minVzhled && g.stats.vzhled < p.minVzhled) return `Chybí vzhled ${p.minVzhled} %`;
  if (p.minZdravi && g.stats.zdravi < p.minZdravi) return `Chybí zdraví ${p.minZdravi} %`;
  return privydelkuLetos(g) >= PRIVYDELKU_ZA_ROK ? 'Letos už máš dost práce' : '';
}
function doPrivydelek(g, akce) {
  const key = akce.slice(2);
  const p = PRIVYDELKY[key];
  const smula = Boolean(p.smula) && nahoda() < (p.riziko || 0.16);
  const start = { ...oznac(g, akce), money: g.money - (p.naklad || 0), praxeVedle: { ...g.praxeVedle, [key]: (g.praxeVedle[key] || 0) + 1 } };
  if (smula) return otevriFrontu(applyEffects(addLog(start, 'penize', fill(p.smula[0], g)), p.smula[1]).g);
  const [od, do_] = castkaPrivydelku(g, key);
  const castka = Math.round(rand(od, do_) / 100) * 100;
  const next = addLog({ ...start, money: start.money + castka }, 'penize', fill(`${pick(p.texty)} Výdělek ${formatKc(castka)}.`, g));
  return otevriFrontu(applyEffects(next, { stesti: p.stesti || -1, ...p.fx }).g);
}
// Přivýdělek je obyčejná akce, takže umí i rychlou lištu a zopakování loňského roku
Object.entries(PRIVYDELKY).forEach(([key, p]) => {
  AKCE[klicPrivydelku(key)] = { skupina: 'privydelek', ikona: 'penize', label: p.label, hint: p.hint, min: p.min, cena: p.naklad || 0, blok: (g) => privydelekBlocker(g, key), outcomes: [{ w: 1, text: p.texty[0], fx: {} }] };
});

const jmenoPasivni = (key) => PASIVNI[key].jmeno || PASIVNI[key].label;
const vynosPasivni = (p) => Math.round((PASIVNI[p.key].vynos * (1 - PASIVNI[p.key].pokles / 100) ** p.roky) / 100) * 100;
const pasivniRocne = (g) => g.pasivni.reduce((sum, p) => sum + vynosPasivni(p), 0);
const cenaPasivni = (p) => Math.round((PASIVNI[p.key].cena * (PASIVNI[p.key].prodej || 0)) / 1000) * 1000;
function pasivniBlocker(g, key) {
  const p = PASIVNI[key];
  if (g.pasivni.some((x) => x.key === key)) return 'Už vydělává';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < p.min) return `Až od ${p.min} let`;
  if (p.kdy && !p.kdy(g)) return p.proc;
  if (p.minInt && g.stats.inteligence < p.minInt) return `Chybí inteligence ${p.minInt} %`;
  return g.money < p.cena ? `Chybí ${formatKc(p.cena - g.money)}` : '';
}
function poridPasivni(g, key) {
  if (!isFree(g) || pasivniBlocker(g, key)) return g;
  const next = { ...g, money: g.money - PASIVNI[key].cena, pasivni: [...g.pasivni, { key, roky: 0 }] };
  return applyEffects(addLog(next, 'majetek', fill(PASIVNI[key].hotovo, g)), { stesti: 6 }).g;
}
function zrusPasivni(g, key) {
  const p = g.pasivni.find((x) => x.key === key);
  if (!isFree(g) || !p) return g;
  return addLog({ ...g, money: g.money + cenaPasivni(p), pasivni: g.pasivni.filter((x) => x !== p) }, 'majetek', `${jmenoPasivni(key)}: prodáno za ${formatKc(cenaPasivni(p))}.`);
}
function advancePasivni(g) {
  const zije = g.pasivni.map((p) => ({ ...p, roky: p.roky + 1 })).filter((p) => vynosPasivni(p) >= 2000 && (p.key !== 'vcely' || maZahradu(g)) && (p.key !== 'solary' || PASIVNI.solary.kdy(g)));
  const konec = g.pasivni.filter((p) => !zije.some((x) => x.key === p.key));
  return konec.reduce((next, p) => addLog(next, 'penize', `${jmenoPasivni(p.key)}: letos naposledy něco káplo, příště už nic.`), { ...g, pasivni: zije });
}

/* --- Živý svět: kdo je kolem tebe, co ho potkalo a co si pamatuje --- */
const jeVanek = (p) => p.vanek === true;
const najdiZnameho = (g, id) => g.znami.find((p) => p.id === id);
const zasluhyOsoby = (g) => { const p = osobaUdalosti(g); return p ? p.zasluhy || 0 : 0; };
const titulZnameho = (p) => (jeVanek(p) ? 'Věčný soused' : (p.aktivni ? DRUHY_LIDI : DRUHY_BYVALYCH)[p.druh][p.gender]);
const kruhZnameho = (p) => (p.aktivni ? DRUHY_LIDI[p.druh].kruh : 'drive');
const vKruhu = (g, kruh) => g.znami.filter((p) => p.alive && kruhZnameho(p) === kruh).sort((a, b) => Number(b.druh === 'sef') - Number(a.druh === 'sef') || Number(jeVanek(b)) - Number(jeVanek(a)) || b.relation - a.relation);
const getSef = (g) => g.znami.find((p) => p.alive && p.aktivni && p.druh === 'sef');
const jakSeMaji = (p) => (p.uspech >= 80 ? 'Daří se skvěle' : p.uspech >= 60 ? 'Daří se dobře' : p.uspech >= 38 ? 'Žije si normálně' : p.uspech >= 18 ? 'Moc se nedaří' : 'Sotva se drží nad vodou');

// Povolání podle vloh, stejné názvy jako v nabídce práce
function kariera(p) {
  const kandidati = Object.keys(JOBS).filter((id) => !JOBS[id].brigada && !JOBS[id].praxe && (p.vlohy >= 62 ? JOBS[id].minInt >= 40 && JOBS[id].minInt <= p.vlohy + 12 : JOBS[id].minInt <= p.vlohy + 5 && JOBS[id].minEdu !== 'vysoka'));
  return { povolani: pick(kandidati.length ? kandidati : ['kuchar']), uroven: 0 };
}
const nazevPrace = (p) => JOBS[p.povolani].zebricek[p.uroven][p.gender === 'm' ? 0 : 1].toLowerCase();
const sPraci = (p) => (p.povolani ? { ...p, job: nazevPrace(p), plat: Math.round(JOBS[p.povolani].plat * JOBS[p.povolani].zebricek[p.uroven][2]) } : p);

function vytvorZnameho(g, druh, vek, extra = {}) {
  const gender = extra.gender || pick(['m', 'f']);
  const obsazena = [...g.people, ...g.znami].filter((p) => p.alive).map((p) => p.firstName).concat(g.firstName);
  const vlohy = rand(15, 95);
  const zaklad = createPerson('znamy', gender, extra.prijmeni || pick(SURNAMES), vek, rand(38, 62), { firstName: volneJmeno(gender, obsazena) });
  const zbytek = { ...extra };
  delete zbytek.prijmeni;
  const p = { ...zaklad, druh, aktivni: true, vlohy, uspech: clamp(Math.round(vlohy * 0.6 + rand(5, 35))), zasluhy: 0, pamet: [], novinka: '', povolani: null, uroven: 0, rodina: vek >= 30 && nahoda() < 0.6, ...zbytek };
  return sPraci(vek >= 21 && !p.povolani ? { ...p, ...kariera(p) } : p);
}
const vytvorVanka = (g, vek, zasluhy = 0) => vytvorZnameho(g, 'soused', vek, { gender: 'm', prijmeni: ['Vaněk', 'Vaňková'], vanek: true, zasluhy, rys: 'upovidany', vlohy: 50, uspech: 50, rodina: true });
const kolegaJakoTy = (g, druh, vek) => {
  const { id } = g.job;
  return vytvorZnameho(g, druh, vek, { povolani: id, uroven: druh === 'sef' ? JOBS[id].zebricek.length - 1 : Math.min(g.job.level, JOBS[id].zebricek.length - 1), uspech: druh === 'sef' ? rand(55, 85) : rand(30, 65) });
};

// Srovná okolí se skutečností: nová třída, nová práce nebo nová adresa přivedou nové lidi
function srovnejLidi(g) {
  if (g.dead || g.vezeni) return g;
  let next = g;
  const pridej = (p) => { next = { ...next, znami: [...next.znami, p] }; };
  const odejdou = (kdo) => { next = { ...next, znami: next.znami.map((p) => (kdo(p) && p.aktivni ? { ...p, aktivni: false } : p)) }; };
  const { trida, pracoviste, adresa } = g.okoli;
  const novaTrida = g.school.stage;
  const novePracoviste = g.job ? g.job.id : null;
  const novaAdresa = g.cizina ? `cizina-${g.cizina.zeme}` : `${g.city.name}-${g.housing}-${g.domov || ''}`;
  if (trida === novaTrida && pracoviste === novePracoviste && adresa === novaAdresa && (!g.job || getSef(g)) && g.znami.length <= MAX_ZNAMYCH && g.znami.some((p) => jeVanek(p) && p.alive)) return g;
  if (trida !== novaTrida) {
    // Jeden spolužák ze základky obvykle zamíří na stejnou školu
    const vernak = trida === 'zs' && novaTrida === 'ss' ? [...next.znami].filter((p) => p.aktivni && p.alive && p.druh === 'spoluzak').sort((a, b) => b.relation - a.relation)[0] : null;
    odejdou((p) => p.druh === 'spoluzak' && p !== vernak);
    for (let i = 0; i < ({ zs: 5, ss: 4, vs: 3 }[novaTrida] || 0); i += 1) pridej(vytvorZnameho(next, 'spoluzak', Math.max(5, novaTrida === 'zs' ? g.age : g.age + rand(-1, 1))));
  }
  if (pracoviste !== novePracoviste) {
    odejdou((p) => p.druh === 'kolega' || p.druh === 'sef');
    if (g.job) for (let i = 0; i < (JOBS[g.job.id].brigada ? 1 : 3); i += 1) pridej(kolegaJakoTy(next, 'kolega', clamp(g.age + rand(-8, 14), 18, 63)));
  }
  if (next.job && !getSef(next)) pridej(kolegaJakoTy(next, 'sef', clamp(g.age + rand(4, 22), 28, 64)));
  if (adresa !== novaAdresa) {
    odejdou((p) => p.druh === 'soused' && !(jeVanek(p) && !g.cizina));
    if (!g.cizina) next = { ...next, znami: next.znami.map((p) => (jeVanek(p) && p.alive ? { ...p, aktivni: true } : p)) };
    if (adresa && g.age >= 18 && !g.cizina && next.znami.some((p) => jeVanek(p) && p.alive)) next = addLog(next, 'lide', pick(['Vedle bydlí Vaněk. Taky se stěhoval, prý náhodou.', 'Zvoní nový soused. Je to Vaněk. S metrem.', 'Stěhováci u vedlejších dveří nesou plot. Vaněk už je tady.']));
    pridej(vytvorZnameho(next, 'soused', rand(24, 70)));
  }
  if (!next.znami.some((p) => jeVanek(p) && p.alive)) {
    const stary = next.znami.find(jeVanek);
    const mlady = vytvorVanka(next, stary ? clamp(stary.age - 27, 24, 62) : rand(28, 40), stary ? Math.sign(stary.zasluhy) : 0);
    next = { ...next, znami: next.znami.filter((p) => !jeVanek(p)) };
    pridej({ ...mlady, aktivni: !g.cizina });
    if (stary) next = addLog(next, 'lide', `Dům vedle zdědil ${mlady.firstName} Vaněk. V ruce drží otcův metr a rozhlíží se po plotě.`);
  }
  next = { ...next, okoli: { trida: novaTrida, pracoviste: novePracoviste, adresa: novaAdresa } };
  if (next.znami.length > MAX_ZNAMYCH) {
    const cena = (p) => (p.aktivni || jeVanek(p) ? 1000 : 0) + (p.alive ? 40 : 0) + Math.abs(p.zasluhy) * 25 + Math.abs(p.relation - 50) + (p.slavny || p.politik ? 30 : 0);
    const zustanou = new Set([...next.znami].sort((a, b) => cena(b) - cena(a)).slice(0, MAX_ZNAMYCH).map((p) => p.id));
    next = { ...next, znami: next.znami.filter((p) => zustanou.has(p.id)) };
  }
  return next;
}

// Rok v životě ostatních: práce, svatby, pády, úmrtí
function advanceZnami(g) {
  let novinek = 0;
  let next = g;
  g.znami.filter((p) => p.alive).forEach((stary) => {
    const p = { ...stary, age: stary.age + 1, relation: clamp(stary.relation + (stary.aktivni ? rand(-2, 2) : stary.zasluhy ? 0 : (nahoda() < 0.35 ? Math.sign(50 - stary.relation) : 0))), uspech: clamp(stary.uspech + rand(-2, 2)) };
    if (!p.povolani && p.age >= 19 && p.age < 60 && (p.age >= 24 || nahoda() < 0.35)) Object.assign(p, kariera(p));
    if (p.age >= 62 && nahoda() < ((p.age - 60) / 100) ** 1.6) {
      next = updatePerson(next, p.id, { ...p, alive: false });
      next = { ...next, drby: [{ vek: g.age, kdo: p.id, jmeno: `${p.firstName} ${p.lastName}`, text: 'už mezi námi není.' }, ...next.drby].slice(0, 14) };
      if (p.aktivni || p.relation >= 60) next = applyEffects(addLog(next, 'lide', `${titulZnameho(p)} ${p.firstName} ${p.lastName}: smutná zpráva, úmrtí ve věku ${yearsGen(p.age)}.${jeVanek(p) ? ' Na plotě někdo nechal metr a svíčku.' : ''}`), { stesti: -4 }).g;
      return;
    }
    const osudy = p.age >= 18 && novinek < 3 && nahoda() < 0.13 ? OSUDY.filter((o) => p.age >= o.min && p.age <= o.max && (!o.kdy || o.kdy(p))) : [];
    if (osudy.length) {
      const o = pickWeighted(osudy, g);
      novinek += 1;
      if (o.povyseni) p.uroven += 1;
      Object.assign(p, o.zmena, { uspech: clamp(p.uspech + o.uspech), novinka: `${fillPerson(o.text, p)}.` });
      next = { ...next, drby: [{ vek: g.age, kdo: p.id, jmeno: `${p.firstName} ${p.lastName}`, text: p.novinka }, ...next.drby].slice(0, 14) };
      if (Math.abs(o.uspech) >= 12 && (p.aktivni || Math.abs(p.relation - 50) >= 22)) next = addLog(next, 'lide', `${p.firstName} ${p.lastName} ${p.novinka}`);
    }
    next = updatePerson(next, p.id, sPraci(p));
  });
  return srovnejLidi(next);
}

// Vzpomínka, na kterou by se u toho člověka dalo navázat: dost stará a se správným znaménkem
const vzpominka = (g, p, znamenko) => [...p.pamet].filter((v) => g.age - v.vek >= 4 && Math.sign(v.n) === znamenko).sort((a, b) => Math.abs(b.n) - Math.abs(a.n))[0];
function vyberLidi(g) {
  if (g.vezeni || g.cizina) return null;
  const pary = [];
  LIDE_UDALOSTI.forEach((e) => {
    if (g.age < e.min || g.age > e.max || (g.eventAges[e.id] !== undefined && g.age - g.eventAges[e.id] < (e.vraci ? 6 : 9))) return;
    g.znami.forEach((p) => {
      if (!p.alive || !e.druh.includes(p.druh) || (e.vanek && !jeVanek(p)) || (e.kdy && !e.kdy(g, p))) return;
      if (e.vraci ? Math.sign(p.zasluhy) !== e.vraci || !vzpominka(g, p, e.vraci) : !p.aktivni && !p.slavny && !p.politik && !(e.id === 'lide-spolecnost')) return;
      pary.push({ w: (e.vaha || 1) * (e.vraci ? Math.abs(p.zasluhy) : 1), eventId: e.id, kdo: p.id });
    });
  });
  return pary.length ? pickWeighted(pary, g) : null;
}

// Zapíše skutek do paměti toho člověka
const zapamatuj = (g, p, n, nazev) => updatePerson(g, p.id, { zasluhy: clamp((p.zasluhy || 0) + n, -6, 6), pamet: [...(p.pamet || []), { vek: g.age, nazev, n }].slice(-6) });

const akceZnameho = (g, p) => Object.keys(LIDE_AKCE).filter((key) => ({
  omluva: p.zasluhy < 0, laskavost: g.age >= 18, doporuceni: g.age >= 18 && Boolean(p.povolani) && p.age < RETIREMENT_AGE,
  pritel: !jeVanek(p), rande: !jeVanek(p) && g.age >= 18 && p.age >= 18 && !p.rodina && !getPartner(g) && Math.abs(p.age - g.age) <= 15, naschval: p.aktivni, drb: g.age >= 10,
}[key] ?? true));
function lideBlocker(g, p, key) {
  const a = LIDE_AKCE[key];
  if (g.vezeni) return 'Z vězení to nejde';
  if (g.age < a.min) return `Až od ${a.min} let`;
  if ((g.yearly.interakce[p.id] || []).includes(key)) return 'Letos už proběhlo';
  if (key === 'laskavost' && p.zasluhy < 1 && p.relation < 72) return 'Nejdřív něco udělej ty';
  if (key === 'doporuceni' && p.zasluhy < 1 && p.relation < 60) return 'Zatím tě nezná dost dobře';
  if (key === 'pritel') return p.relation < 68 ? 'Vztah aspoň 68 %' : zijici(g, 'friend').length >= MAX_KAMARADU ? 'Na víc přátel nemáš židle' : '';
  return '';
}
function podnikni(g, id, key) {
  const p = najdiZnameho(g, id);
  if (!isFree(g) || !p || !p.alive || !akceZnameho(g, p).includes(key) || lideBlocker(g, p, key)) return g;
  let next = { ...g, yearly: { ...g.yearly, interakce: { ...g.yearly.interakce, [id]: [...(g.yearly.interakce[id] || []), key] } } };
  const zmen = (z) => { next = updatePerson(next, id, z); };
  const vztah = (n) => clamp(p.relation + n);
  const zapis = (text) => { next = addLog(next, 'lide', fill(fillPerson(text, p), g)); };
  const fx = (f) => { next = applyEffects(next, f).g; };
  const text = LIDE_AKCE[key].texty && pick(LIDE_AKCE[key].texty);
  if (key === 'cas') { zmen({ relation: vztah(rand(5, 11)) }); fx({ stesti: 2 }); zapis(text); }
  if (key === 'pomoc') { zmen({ relation: vztah(rand(6, 12)) }); next = zapamatuj(next, { ...p, relation: vztah(8) }, 1, 'pomoc zadarmo'); fx({ stesti: -1, zdravi: 1 }); zapis(text); }
  if (key === 'naschval') { zmen({ relation: vztah(rand(-24, -12)) }); next = zapamatuj(next, p, -1, 'ten naschvál'); fx({ stesti: 5 }); zapis(text); }
  if (key === 'drb') {
    if (nahoda() < 0.6) { zmen({ uspech: clamp(p.uspech - 9) }); fx({ stesti: 4 }); zapis('Pošeptal{|a} jsi to u kávy jen dvěma lidem. {jmeno} teď musí celému městu vysvětlovat ty plameňáky.'); } else {
      zmen({ relation: vztah(-22) }); next = zapamatuj(next, p, -2, 'ty pomluvy'); fx({ stesti: -4 }); zapis('{jmeno} [stál|stála] celou dobu za tebou. S bábovkou, kterou ti [nesl|nesla].');
    }
  }
  if (key === 'omluva') {
    if (nahoda() * 100 < 35 + p.relation / 2 + (g.kurzy.includes('retorika') ? 15 : 0)) { zmen({ relation: vztah(18), zasluhy: 0, pamet: p.pamet.filter((v) => v.n > 0) }); next = zazil(next, 'smireni'); fx({ stesti: 6 }); zapis('{jmeno} omluvu [přijal|přijala]. Prý na ni [čekal|čekala] i s vychladlou kávou.'); } else { zmen({ relation: vztah(4) }); fx({ stesti: -2 }); zapis('{jmeno} [řekl|řekla], že si to rozmyslí. Písemně a do třiceti dnů.'); }
  }
  if (key === 'laskavost') {
    const sektor = p.povolani && Object.keys(SEKTORY).find((s) => SEKTORY[s].jobs.includes(p.povolani));
    const [co, dopad] = LASKAVOSTI[sektor || 'brigady'];
    zmen({ zasluhy: Math.max(0, p.zasluhy - 1), relation: vztah(-3) }); fx(dopad); zapis(co);
  }
  if (key === 'doporuceni') { zmen({ zasluhy: Math.max(0, p.zasluhy - 1) }); next = { ...next, yearly: { ...next.yearly, protekce: next.yearly.protekce + 16 } }; zapis('{jmeno} za tebe [ztratil|ztratila] slovo. Na letošních pohovorech o tobě už budou vědět.'); }
  if (key === 'pritel') { next = { ...next, znami: next.znami.filter((x) => x.id !== id), people: [...next.people, { ...p, role: 'friend', relation: vztah(4) }] }; fx({ stesti: 8 }); zapis('{jmeno} a ty jste to vyslovili nahlas: jste přátelé. Zapili jste to malinovkou.'); }
  if (key === 'rande') {
    if (nahoda() * 100 < p.relation * 0.6 + g.stats.vzhled * 0.25 + p.zasluhy * 6) {
      next = { ...next, znami: next.znami.filter((x) => x.id !== id), people: [...next.people, { ...p, role: 'partner', status: 'chodime', relation: clamp(Math.max(55, p.relation)), povaha: pick(PERSONALITIES), vzhled: rand(30, 95), inteligence: p.vlohy }] };
      fx({ stesti: 14 }); next = addLog(next, 'laska', fillPerson('{jmeno} [řekl|řekla] ano dřív, než zazněla otázka. Jste pár.', p));
    } else { zmen({ relation: vztah(-7) }); fx({ stesti: -5 }); next = addLog(next, 'laska', fillPerson('{jmeno} [byl|byla] tak [milý|milá]. Tak hrozně kamarádsky [milý|milá].', p)); }
  }
  return next;
}

/* --- Kde stojíš proti spolužákům --- */
const uspechHrace = (g) => clamp(Math.round(18 + Math.min(34, Math.max(0, netWorth(g) / 400000)) + (g.job ? 10 + g.job.level * 8 : 0) + (g.degrees.length ? 8 : 0) + g.slava.popularita * 0.2 + (g.politika.funkce ? 14 : 0) + (getPartner(g) ? 5 : 0) + Math.min(3, zijici(g, 'child').length) * 2 - (g.flags.includes('trestany') ? 8 : 0)));
function zebricekTridy(g) {
  const oni = g.znami.filter((p) => p.alive && p.druh === 'spoluzak').map((p) => ({ jmeno: `${p.firstName} ${p.lastName}`, uspech: p.uspech, p }));
  return [...oni, { jmeno: 'Ty', uspech: uspechHrace(g), ja: true }].sort((a, b) => b.uspech - a.uspech);
}
function textSrazu(g) {
  const poradi = zebricekTridy(g);
  if (poradi.length < 3) return 'Salónek hospody, jmenovky a bývalý třídní premiant, který teď prodává bazény. Všichni se ptají, co děláš.';
  const ostatni = poradi.filter((x) => !x.ja);
  const popis = (x) => `${x.jmeno}${x.p.job && x.p.age < RETIREMENT_AGE ? ` (${x.p.job})` : ''}`;
  return `Salónek, jmenovky a chlebíčky. Nejlíp to ${tvar(ostatni[0].p, 'dotáhl', 'dotáhla')} ${popis(ostatni[0])}. ${popis(ostatni[ostatni.length - 1])} mluví radši o počasí. Podle šeptandy jsi na ${poradi.findIndex((x) => x.ja) + 1}. místě z ${poradi.length}.`;
}

Object.assign(FX_SYSTEMY, {
  skutek: (g, n) => {
    const p = osobaUdalosti(g);
    if (!p || !p.alive) return { g };
    return { g: zapamatuj(g, p, n, `‚${fill(getEvent(g.pending.eventId).title, g).replace(/[?!…]+$/, '')}‘`), zmena: { label: n > 0 ? 'Bude na to vzpomínat' : 'Tohle ti nezapomene', delta: n, jenText: true } };
  },
  splaceno: (g) => { const p = osobaUdalosti(g); return p ? { g: updatePerson(zazil(g, 'ozvena-dobra'), p.id, { zasluhy: Math.max(0, p.zasluhy - 1) }), zmena: { label: 'Dobro se vrátilo', jenText: true } } : { g }; },
  smireni: (g) => { const p = osobaUdalosti(g); return p ? { g: updatePerson(zazil(g, 'smireni'), p.id, { zasluhy: 0, pamet: p.pamet.filter((v) => v.n > 0) }), zmena: { label: 'Stará křivda je pryč', jenText: true } } : { g }; },
  uspechOsoby: (g, n) => { const p = osobaUdalosti(g); return { g: p ? updatePerson(g, p.id, { uspech: clamp(p.uspech + n) }) : g }; },
  protekce: (g, n) => ({ g: { ...g, yearly: { ...g.yearly, protekce: g.yearly.protekce + n } }, zmena: { label: 'Letošní pohovory', delta: n, percent: true } }),
  sraz: (g) => ({ g: zebricekTridy(g).length >= 5 && zebricekTridy(g)[0].ja ? zazil(g, 'sraz-prvni') : g }),
});

/* --- Pozemky: nabídka, koupě, nájem a využití --- */
const zdrazovani = (g) => 1 + 0.012 * Math.max(0, g.age - 18);
const nazevPozemku = (p) => POZEMKY[p.typ].label;
const cenaNabidky = (g, n) => Math.round((POZEMKY[n.typ].cena * cenyMesta(g.city.name) * n.koef * zdrazovani(g) * svetKoef(g, 'byty')) / 10000) * 10000;
const najemNabidky = (g, n) => Math.round((cenaNabidky(g, n) * NAJEM_POZEMKU) / 1000) * 1000;
const nabidkaPozemku = (g) => g.yearly.pozemky.filter((n) => !(POZEMKY[n.typ].mesto && typMesta(g.city.name) === 'vesnice'));
const zmenPozemek = (g, id, zmena) => ({ ...g, pozemky: g.pozemky.map((p) => (p.id === id ? { ...p, ...zmena } : p)) });
const zmenStavbu = (g, id, zmena) => ({ ...g, pozemky: g.pozemky.map((p) => (p.id === id ? { ...p, stavba: { ...p.stavba, ...zmena } } : p)) });
const jmenoTypu = (key) => STAVBY[key].label;
const stavbaBezi = (p) => Boolean(p.stavba && p.stavba.zpusob);
const cenaPozemku = (p) => (p.vlastni ? p.hodnota : 0) + (p.stavba ? Math.round(p.stavba.zaplaceno * 0.7) - p.stavba.dluh : 0);
function pozemekBlocker(g, n, najem) {
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.cizina) return 'Až po návratu domů';
  if (g.pozemky.length >= 4) return 'Čtyři pozemky jsou až dost';
  const cena = najem ? najemNabidky(g, n) : cenaNabidky(g, n);
  return g.money < cena ? `Chybí ${formatKc(cena - g.money)}` : '';
}
function ziskejPozemek(g, id, najem) {
  const n = g.yearly.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !n || pozemekBlocker(g, n, najem)) return g;
  const hodnota = cenaNabidky(g, n);
  const cena = najem ? najemNabidky(g, n) : hodnota;
  const pozemek = { id: n.id, typ: n.typ, mesto: g.city.name, hodnota, vlastni: !najem, najem: najem ? cena : 0, vyuziti: null, stavba: null };
  const next = { ...g, money: g.money - cena, pozemky: [...g.pozemky, pozemek], yearly: { ...g.yearly, pozemky: g.yearly.pozemky.filter((x) => x.id !== id) } };
  return zazil(addLog(applyEffects(next, { stesti: 6 }).g, 'majetek', `${POZEMKY[n.typ].label}: ${najem ? `pronájem na dlouho za ${formatKc(cena)} ročně` : `koupeno za ${formatKc(cena)}`}. ${pick(['Kolíky jsou zatlučené a krtek podal námitku.', 'Obešlo se to dokola třikrát. Pokaždé to vyšlo jinak dlouhé.', 'Katastr potvrdil, že je to opravdu tam.'])}`), 'pozemek');
}
function prodejPozemek(g, id) {
  const p = g.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !p) return g;
  const zisk = Math.round(cenaPozemku(p) - (p.vlastni ? p.hodnota * SALE_FEE : 0));
  const next = { ...g, money: g.money + zisk, pozemky: g.pozemky.filter((x) => x.id !== id) };
  return addLog(next, 'majetek', p.vlastni ? `${nazevPozemku(p)}: prodáno${stavbaBezi(p) ? ' i s rozestavěným snem' : ''}. Po provizi ${zisk < 0 ? 'zbyl dluh' : 'zbylo'} ${formatKc(Math.abs(zisk))}.` : `${nazevPozemku(p)}: nájem ukončen. Krtci zůstávají.`);
}
function vyuzitiBlocker(g, p, key) {
  if (p.stavba) return 'Stojí tu stavba';
  if (p.vyuziti === key) return 'Tohle tu už je';
  return g.money < VYUZITI[key].cena ? `Chybí ${formatKc(VYUZITI[key].cena - g.money)}` : '';
}
function vyuzij(g, id, key) {
  const p = g.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !p || g.vezeni) return g;
  if (key === null) return addLog(zmenPozemek(g, id, { vyuziti: null }), 'majetek', `${nazevPozemku(p)}: zase jen tráva a klid.`);
  if (!VYUZITI[key].kde.includes(p.typ) || vyuzitiBlocker(g, p, key)) return g;
  return addLog(zmenPozemek({ ...g, money: g.money - VYUZITI[key].cena }, id, { vyuziti: key }), 'majetek', `${nazevPozemku(p)}, nové využití: ${VYUZITI[key].label.toLowerCase()}. ${VYUZITI[key].text}`);
}
const vynosPozemku = (p) => (p.vyuziti ? VYUZITI[p.vyuziti].vynos : 0);

/* --- Stavba: plán, povolení, zedníci a splátky --- */
const umiStavet = (p) => ['zednik', 'elektrikar', 'instalater', 'truhlar', 'svarec', 'architekt'].includes(p.povolani || p.jobId);
const znaStavare = (g) => [...g.people, ...g.znami].some((p) => p.alive && umiStavet(p) && p.relation >= 60);
const pomocnici = (g) => [...g.people, ...g.znami].filter((p) => p.alive && p.age >= 16 && p.age < 70 && p.relation >= 65 && p.role !== 'ex');
const cenaStavby = (g, p, typ, styl, zpusob) => Math.round((PROPERTIES[typ].cena * STAVBY[typ].podil * (0.35 + 0.65 * cenyMesta(p.mesto)) * STYLY[styl].cena * ZPUSOBY[zpusob].cena * zdrazovani(g) * (znaStavare(g) ? 0.92 : 1) + POZEMKY[p.typ].site) / 10000) * 10000;
const hodnotaStavby = (g, p, typ, styl, kvalita) => Math.round((PROPERTIES[typ].cena * cenyMesta(p.mesto) * zdrazovani(g) * POZEMKY[p.typ].koef * STYLY[styl].hodnota * (0.72 + kvalita / 270) * (p.vlastni ? 1 : 0.6)) / 10000) * 10000;
const letStavby = (styl, zpusob) => Math.max(1, Math.ceil(100 / (ZPUSOBY[zpusob].tempo * (STYLY[styl].rychle || 1))));
function planBlocker(g, p, typ) {
  if (!POZEMKY[p.typ].muze.includes(typ)) return 'Sem se to nevejde nebo nesmí';
  if (!p.vlastni && !STAVBY[typ].najata) return 'Na pronajaté půdě jde jen chata';
  return '';
}
function naplanuj(g, id, typ, styl) {
  const p = g.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !p || stavbaBezi(p) || g.vezeni || planBlocker(g, p, typ) || !STYLY[styl]) return g;
  const stejne = p.stavba && p.stavba.povoleni && p.stavba.typ === typ;
  return zmenPozemek(g, id, { stavba: { typ, styl, zpusob: null, povoleni: Boolean(stejne), cerna: false, postup: 0, kvalita: 0, cena: 0, zaplaceno: 0, dluh: 0, uver: false, stoji: false } });
}
const zrusPlan = (g, id) => { const p = g.pozemky.find((x) => x.id === id); return isFree(g) && p && p.stavba && !stavbaBezi(p) ? zmenPozemek(g, id, { stavba: null }) : g; };
const znamyNaUrade = (g) => [...g.znami, ...g.people].filter((p) => p.alive && ((p.povolani || p.jobId) === 'urednik' || p.politik) && ((p.zasluhy || 0) >= 1 || p.relation >= 72)).sort((a, b) => b.relation - a.relation)[0];
const cenaProjektanta = (typ) => (typ === 'chata' ? 45000 : typ === 'bytovka' || typ === 'vila' ? PROJEKTANT * 2 : PROJEKTANT);
function povoleniBlocker(g, p, jak) {
  if (!p.stavba || p.stavba.povoleni || stavbaBezi(p)) return 'Povolení teď není potřeba';
  if (g.vezeni) return 'Jsi ve vězení';
  if (jak === 'urad') return g.yearly.urad ? 'Letos už úřední den byl' : '';
  const cena = jak === 'projektant' ? cenaProjektanta(p.stavba.typ) : jak === 'obalka' ? OBALKA_URAD : 0;
  return g.money < cena ? `Chybí ${formatKc(cena - g.money)}` : '';
}
function vyridPovoleni(g, id, jak) {
  const p = g.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !p || povoleniBlocker(g, p, jak)) return g;
  const mam = (next) => zmenStavbu(next, id, { povoleni: true });
  if (jak === 'urad') return otevriFrontu(doFronty({ ...g, yearly: { ...g.yearly, urad: id } }, 'hra:urad'));
  if (jak === 'projektant') return addLog(mam({ ...g, money: g.money - cenaProjektanta(p.stavba.typ) }), 'majetek', `Stavební povolení je na světě. Vyřídil ho projektant, který zná na úřadě i kytky jménem. Zaplaceno ${formatKc(cenaProjektanta(p.stavba.typ))}.`);
  if (jak === 'obalka') {
    const next = { ...g, money: g.money - OBALKA_URAD };
    if (nahoda() < 0.7) return zazil(addLog(mam(applyEffects(next, { podezreni: 5 }).g), 'majetek', 'Obálka zůstala na stole a povolení leželo vedle ní. Nikdo nic neviděl, ani ta kytka.'), 'obalka-urad');
    return addLog(applyEffects(next, { podezreni: 26, stesti: -6 }).g, 'policie', 'Úřednice obálku otevřela nahlas. Povolení nemáš, zato máš spis.');
  }
  if (jak === 'znamy') {
    const k = znamyNaUrade(g);
    if (!k) return g;
    return addLog(updatePerson(mam(g), k.id, { ...(k.zasluhy > 0 ? { zasluhy: k.zasluhy - 1 } : {}), relation: clamp(k.relation - 3) }), 'majetek', fillPerson('{jmeno} [položil|položila] tvou žádost navrch hromádky. Povolení přišlo dřív než účet za kávu.', k));
  }
  return g;
}
const uverBlocker = (g, p, zpusob) => {
  if (!p.vlastni) return 'Na pronajaté půdě banka nepůjčí';
  if (g.flags.includes('insolvence')) return 'Banka si pamatuje oddlužení';
  if (!pracuje(g)) return 'Banka chce stálé zaměstnání';
  if (mortgageYears(g) < 5) return 'Na úvěr už je pozdě';
  const jine = g.nemovitosti.reduce((sum, n) => sum + (n.hypoteka ? n.hypoteka.splatka : 0), 0);
  return yearlyPayment(cenaStavby(g, p, p.stavba.typ, p.stavba.styl, zpusob) * UVER_PODIL, mortgageYears(g)) + jine > householdNet(g) * MORTGAGE.maxPodil ? 'Na splátky nestačí příjem' : '';
};
function stavbaBlocker(g, p, zpusob, uver) {
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.cizina) return 'Ze zahraničí stavět nejde';
  if (zpusob === 'parta' && pomocnici(g).length < 3) return `Chce to tři blízké lidi, máš ${pomocnici(g).length}`;
  if (uver && uverBlocker(g, p, zpusob)) return uverBlocker(g, p, zpusob);
  const prvni = Math.round(cenaStavby(g, p, p.stavba.typ, p.stavba.styl, zpusob) * (uver ? (1 - UVER_PODIL) * 0.4 : 0.25));
  return g.money < prvni ? `Do začátku chybí ${formatKc(prvni - g.money)}` : '';
}
const zrucnost = (g) => (g.job && umiStavet({ povolani: g.job.id }) ? 14 : 0) + ['truhlar', 'elektro', 'svarec'].filter((k) => g.kurzy.includes(k)).length * 6 + (g.nemovitosti.some((n) => vybaveniDomu(n).includes('dilna')) ? 6 : 0);
function zacniStavet(g, id, zpusob, uver) {
  const p = g.pozemky.find((x) => x.id === id);
  if (!isFree(g) || !p || !p.stavba || stavbaBezi(p) || stavbaBlocker(g, p, zpusob, uver)) return g;
  const cena = cenaStavby(g, p, p.stavba.typ, p.stavba.styl, zpusob);
  const kvalita = clamp(ZPUSOBY[zpusob].kvalita + rand(-8, 8) + (zpusob === 'sam' ? zrucnost(g) : 0));
  const next = zmenPozemek(zmenStavbu(g, id, { zpusob, uver: Boolean(uver), cena, kvalita, cerna: !p.stavba.povoleni }), id, { vyuziti: null });
  return addLog(applyEffects(next, { stesti: 7 }).g, 'majetek', `První výkop! ${jmenoTypu(p.stavba.typ)}, rozpočet ${formatKc(cena)}.${p.stavba.povoleni ? '' : ' Povolení nikde, plachta přes plot stačit nemusí.'} ${{ sam: 'Lopata má nálepku s cenou.', parta: 'Všichni přišli. Někteří i s nářadím.', levna: 'Zálohu vzali v hotovosti a s úsměvem.', firma: 'Mistr přinesl vlastní kávu.' }[zpusob]}`);
}
function dokonciStavbu(g, p) {
  const s = p.stavba;
  const id = p.id;
  const hodnota = hodnotaStavby(g, p, s.typ, s.styl, s.kvalita);
  const roky = Math.max(5, Math.min(MORTGAGE.roky, mortgageYears(g)));
  const hypoteka = s.dluh > 0 ? { zbyva: s.dluh, splatka: yearlyPayment(s.dluh, roky), roky } : null;
  const dum = {
    id, typ: s.typ, hodnota, stav: clamp(70 + Math.round(s.kvalita * 0.3)), pronajem: s.typ === 'bytovka', najemnik: null, vybaveni: [], mesto: p.mesto, hypoteka, vlastni: true, styl: s.styl,
    ...(s.typ === 'bytovka' ? { obsazeno: 2, uroven: 'bezne' } : {}), ...(p.vlastni ? {} : { najemPozemku: p.najem }), ...(s.cerna ? { cerna: true } : {}),
  };
  let next = { ...g, pozemky: g.pozemky.filter((x) => x.id !== id), nemovitosti: [...g.nemovitosti, dum] };
  next = zazil(zazil(next, 'postaveno'), `postaveno-${s.zpusob}`);
  if (['dum', 'vila', 'domek'].includes(s.typ)) next = zazil(next, 'dum');
  return addLog(applyEffects(next, { stesti: 18, zdravi: s.zpusob === 'sam' ? -2 : 0 }).g, 'majetek', `Hotovo! ${jmenoTypu(s.typ)} (${nazevPozemku(p).toLowerCase()}) stojí a má hodnotu ${formatKc(hodnota)}. ${s.kvalita >= 80 ? 'Dveře se dovírají samy a potichu.' : s.kvalita >= 55 ? 'Jedna zeď je do oblouku. Říká se tomu charakter.' : 'Míček se po podlaze rozjede sám. Děti jsou nadšené.'}`);
}
// Jeden rok na stavbě: zaplatit, kus postavit, případně čekat na peníze
function advanceStavby(g) {
  let next = g;
  g.pozemky.forEach((puvodni) => {
    const hodnota = Math.round(puvodni.hodnota * (1 + rand(-1, 6) / 100));
    next = zmenPozemek(next, puvodni.id, { hodnota });
    const p = { ...puvodni, hodnota };
    if (!stavbaBezi(p)) return;
    const s = p.stavba;
    if ((next.vezeni || next.cizina) && s.zpusob !== 'firma') { next = addLog(zmenStavbu(next, p.id, { stoji: true }), 'majetek', `${jmenoTypu(s.typ)}: stavba stojí. Bez tebe se tu jen střídají holubi.`); return; }
    const tempo = Math.min(100 - s.postup, Math.max(8, Math.round((ZPUSOBY[s.zpusob].tempo + rand(-6, 8)) * (STYLY[s.styl].rychle || 1))));
    const cast = Math.round((s.cena * tempo) / 100);
    const hotove = s.uver ? Math.round(cast * (1 - UVER_PODIL)) : cast;
    if (next.money < hotove) { next = addLog(zmenStavbu(next, p.id, { stoji: true }), 'majetek', `${jmenoTypu(s.typ)}: stavba stojí, letos chybí ${formatKc(hotove - next.money)}. Z míchačky je hnízdo.`); return; }
    const postup = s.postup + tempo;
    next = zmenStavbu({ ...next, money: next.money - hotove }, p.id, { postup, zaplaceno: s.zaplaceno + cast, dluh: s.dluh + (cast - hotove), stoji: false });
    if (s.zpusob === 'sam') next = applyEffects(next, { zdravi: -2, stesti: 2 }).g;
    if (s.zpusob === 'parta') { const k = pick(pomocnici(next).length ? pomocnici(next) : [null]); if (k) next = updatePerson(next, k.id, { relation: clamp(k.relation + 3) }); }
    if (postup >= 100) next = dokonciStavbu(next, next.pozemky.find((x) => x.id === p.id));
    else next = addLog(next, 'majetek', `${jmenoTypu(s.typ)}: hotovo ${postup} %. Letos to stálo ${formatKc(hotove)}. ${pick(['Už je vidět, kde budou dveře.', 'Na lešení roste mech.', 'Soused chválí, ale jen omylem.', 'V obýváku zatím prší.'])}`);
  });
  if (next.fronta.length || next.dead || next.vezeni || next.cizina) return next;
  const pary = [];
  STAVBA_UDALOSTI.forEach((e) => next.pozemky.forEach((p) => {
    if (next.eventAges[e.id] !== undefined && next.age - next.eventAges[e.id] < (e.pozemek ? 8 : e.vaha > 5 ? 2 : 6)) return;
    if ((e.pozemek ? true : stavbaBezi(p)) && (!e.kdy || e.kdy(next, p))) pary.push({ w: e.vaha || 1, id: `${e.id}@${p.id}` });
  }));
  if (pary.length && nahoda() < (next.pozemky.some(stavbaBezi) ? 0.45 : 0.12)) next = doFronty(next, pickWeighted(pary, next).id);
  // Načerno postavený dům úřad jednou najde
  const cerny = next.nemovitosti.find((n) => n.cerna);
  if (cerny && !next.fronta.length && nahoda() < 0.09) {
    const pokuta = Math.round((cerny.hodnota * 0.07) / 1000) * 1000;
    next = addLog(updateProperty({ ...next, money: next.money - pokuta }, cerny.id, { cerna: false }), 'policie', `Úřad si na leteckém snímku všiml, že máš o dům víc. Pokuta ${formatKc(pokuta)} a povolení zpětně. Vaněk o ničem neví. Prý.`);
    next = applyEffects(next, { stesti: -6, podezreni: 4 }).g;
  }
  return next;
}

/* --- Úřad: pět razítek, osm hodin a vždycky aspoň jedna cesta --- */
function rozvrhUradu(los) {
  const cele = (a, b) => a + Math.floor(los() * (b - a + 1));
  const poradi = Object.keys(PREPAZKY).filter((k) => k !== 'stavebni').sort(() => los() - 0.5).concat('stavebni');
  const hodiny = [];
  let volno = 2;
  let cas = 8;
  poradi.forEach((_, i) => {
    const pauza = volno > 0 && los() < 0.5 ? 1 : 0;
    volno -= pauza;
    cas += i === 0 ? pauza : 1 + pauza;
    hodiny.push(cas);
  });
  return poradi.map((key, i) => {
    const sirka = los() < 0.45 ? cele(4, 6) : cele(1, 2);
    const od = Math.max(8, hodiny[i] - cele(0, sirka - 1));
    return { key, od, do: Math.min(16, od + sirka), chce: i > 0 && (key === 'stavebni' || los() < 0.35) ? poradi[key === 'stavebni' ? i - 1 : cele(0, i - 1)] : null };
  }).sort((a, b) => Object.keys(PREPAZKY).indexOf(a.key) - Object.keys(PREPAZKY).indexOf(b.key));
}
const prepazkaBlocker = (p, cas, mam) => (mam.includes(p.key) ? 'Hotovo' : cas < p.od ? 'Ještě zavřeno' : cas >= p.do ? 'Už zavřeno' : p.chce && !mam.includes(p.chce) ? `Chybí ${PREPAZKY[p.chce].razitko}` : '');
const uradJde = (prepazky, cas, mam) => mam.length === prepazky.length || (cas < 16 && (prepazky.some((p) => !prepazkaBlocker(p, cas, mam) && uradJde(prepazky, cas + 1, [...mam, p.key])) || uradJde(prepazky, cas + 1, mam)));

// Kdo jde bezhlavě na první otevřené okénko, ten to nestihne. Takové dny se vybírají schválně.
function bezhlave(prepazky) {
  let mam = [];
  for (let cas = 8; cas < 16; cas += 1) { const p = prepazky.find((x) => !prepazkaBlocker(x, cas, mam)); if (p) mam = [...mam, p.key]; }
  return mam.length === prepazky.length;
}
function vytvorUrad(los = Math.random) {
  let den = rozvrhUradu(los);
  for (let i = 0; i < 80 && bezhlave(den); i += 1) den = rozvrhUradu(los);
  return den;
}

/* --- Nájemníci: kdo se hlásí, jak platí a jak se chová --- */
const povahaNajemnika = (g) => { const p = osobaUdalosti(g); return p && p.poctivost !== undefined ? p.poctivost : 50; };
const pronajemKoef = (n) => (n.typ === 'bytovka' ? (CENY_NAJMU[n.uroven || 'bezne'].koef * n.obsazeno) / BYTU * 1.35 : n.najemnik ? n.najemnik.cenaKoef : CENY_NAJMU.bezne.koef);
const plnyNajem = (n) => Math.round((propertyValue(n) * 0.038 * pronajemKoef(n)) / 12 / 100) * 100 * 12;
const rentIncome = (n) => Math.round((plnyNajem(n) * (n.najemnik && n.najemnik.neplati ? 0.5 : 1)) / 1200) * 1200;
const pronajate = (g) => g.nemovitosti.filter((n) => n.pronajem);
const najmyRocne = (g) => pronajate(g).reduce((sum, n) => sum + rentIncome(n), 0);
const cenaSpravce = (g) => (g.spravce ? Math.round((najmyRocne(g) * SPRAVCE_PODIL) / 100) * 100 : 0);
function vytvorZajemce(g, vzor) {
  const gender = vzor ? vzor.gender : pick(['m', 'f']);
  const poctivost = vzor ? clamp(55 + (vzor.zasluhy || 0) * 9 + rand(-12, 18)) : rand(8, 98);
  const p = createPerson('najemnik', gender, pick(SURNAMES), vzor ? vzor.age : rand(20, 66), 55, { ...randomCareer(gender), ...(vzor ? { firstName: vzor.firstName, lastName: vzor.lastName, look: vzor.look, job: vzor.job || (vzor.gender === 'm' ? 'student' : 'studentka'), rys: vzor.rys } : {}), poctivost, spokojenost: rand(50, 70), roky: 0, neplati: false, cenaKoef: 1 });
  return { ...p, dojem: fillPerson(vzor ? `Znáte se odjinud: ${titulZnameho(vzor).toLowerCase()}.` : pick(DOJMY[poctivost >= 65 ? 'dobry' : poctivost >= 35 ? 'stredni' : 'spatny']), p) };
}
function hledejNajemnika(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || n.pronajem || g.domov === id || g.yearly.zajemci[id] || g.vezeni) return g;
  const znamost = nahoda() < 0.4 ? pick([...g.znami.filter((p) => p.alive && p.age >= 20 && !jeVanek(p)), null]) : null;
  const zajemci = [vytvorZajemce(g), vytvorZajemce(g), vytvorZajemce(g, znamost)];
  return { ...g, yearly: { ...g.yearly, zajemci: { ...g.yearly.zajemci, [id]: zajemci } } };
}
function nastehujNajemnika(g, id, kdo, uroven = 'bezne') {
  const n = g.nemovitosti.find((x) => x.id === id);
  const p = (g.yearly.zajemci[id] || []).find((x) => x.id === kdo);
  if (!isFree(g) || !n || n.pronajem || g.domov === id || !p) return g;
  const { dojem, ...osoba } = p;
  const najemnik = { ...osoba, cenaKoef: CENY_NAJMU[uroven].koef, spokojenost: clamp(osoba.spokojenost + CENY_NAJMU[uroven].nalada * 2), prvniDojem: dojem };
  const next = updateProperty({ ...g, yearly: { ...g.yearly, zajemci: { ...g.yearly.zajemci, [id]: [] } } }, id, { pronajem: true, najemnik });
  const kauce = Math.round(plnyNajem({ ...n, najemnik }) / 12);
  return addLog(zazil(next, 'najemnik'), 'majetek', fillPerson(`${PROPERTIES[n.typ].label}: nastěhoval se nový člověk, {jmeno}. Nájem ${formatKc(kauce)} měsíčně, klíče [převzal|převzala] s úklonou.`, p));
}
function ukonciNajem(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || !n.najemnik) return g;
  return addLog(updateProperty(g, id, { pronajem: false, najemnik: null }), 'majetek', fillPerson(`${PROPERTIES[n.typ].label}: {jmeno} se [odstěhoval|odstěhovala]. V bytě zůstala ozvěna a jedna ponožka.`, n.najemnik));
}
function nastavNajem(g, id, uroven) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || n.typ !== 'bytovka' || !CENY_NAJMU[uroven]) return g;
  return updateProperty(g, id, { uroven });
}
const prepniSpravce = (g) => (isFree(g) && (g.spravce || pronajate(g).length) ? addLog({ ...g, spravce: !g.spravce }, 'majetek', g.spravce ? 'Správce se loučí. Klíče od všeho leží v krabici od bot.' : 'O domy se teď stará správce. Má svazek klíčů, který je slyšet o tři ulice dál.') : g);
// Starší uložené hry mají dům pronajatý, ale nikdo v něm nebydlí
const doplnNajemniky = (g) => (g.nemovitosti.some((n) => n.pronajem && !n.najemnik && n.typ !== 'bytovka') ? { ...g, nemovitosti: g.nemovitosti.map((n) => { if (!n.pronajem || n.najemnik || n.typ === 'bytovka') return n; const { dojem, ...osoba } = vytvorZajemce(g); return { ...n, najemnik: { ...osoba, prvniDojem: dojem } }; }) } : g);

function advanceNajemnici(g) {
  let next = g;
  const pary = [];
  g.nemovitosti.forEach((n) => {
    if (n.typ === 'bytovka') {
      const obsazeno = clamp(n.obsazeno + (nahoda() < 0.55 - (n.uroven === 'draze' ? 0.25 : 0) + (n.uroven === 'levne' ? 0.25 : 0) ? 1 : 0) - (nahoda() < (n.uroven === 'draze' ? 0.4 : 0.16) + (n.stav < 45 ? 0.25 : 0) ? 1 : 0), 0, BYTU);
      next = updateProperty(next, n.id, { obsazeno, stav: clamp(n.stav - 1) });
      if (obsazeno > 0) NAJEM_UDALOSTI.filter((e) => e.bytovka).forEach((e) => pary.push({ w: 1, e, kdo: n.id }));
      return;
    }
    if (!n.najemnik) return;
    const stary = n.najemnik;
    const neplati = nahoda() < Math.max(0, 62 - stary.poctivost) / (g.spravce ? 260 : 130);
    const p = { ...stary, age: stary.age + 1, roky: stary.roky + 1, neplati, relation: clamp(Math.round((stary.relation * 2 + stary.spokojenost) / 3)), spokojenost: clamp(stary.spokojenost + rand(-4, 5) + (stary.cenaKoef > 1.1 ? -4 : stary.cenaKoef < 0.95 ? 3 : 0) + (n.stav < 45 ? -9 : 0)) };
    if (p.age >= 84 || nahoda() < (p.spokojenost < 25 ? 0.5 : 0.05)) {
      next = addLog(updateProperty(next, n.id, { pronajem: false, najemnik: null }), 'majetek', fillPerson(`${PROPERTIES[n.typ].label}: {jmeno} [dal|dala] výpověď. ${p.age >= 84 ? 'Stěhuje se za dětmi a za klidem.' : p.spokojenost < 25 ? 'Důvodů bylo jedenáct, očíslovaných.' : 'Našla se láska a větší kuchyň.'}`, p));
      return;
    }
    if (p.roky >= 10) next = zazil(next, 'najemnik-10');
    next = updateProperty(next, n.id, { najemnik: p, stav: clamp(n.stav - (p.poctivost < 40 ? rand(1, 4) : 0)) });
    const dum = { ...n, najemnik: p };
    NAJEM_UDALOSTI.filter((e) => !e.bytovka && (e.id === 'nj-neplati' ? neplati : !e.kdy || e.kdy(next, dum))).forEach((e) => pary.push({ w: e.id === 'nj-neplati' ? 14 : 1, e, kdo: p.id }));
  });
  const mozne = pary.filter(({ e }) => e.id === 'nj-neplati' || next.eventAges[e.id] === undefined || next.age - next.eventAges[e.id] >= 7);
  if (!mozne.length || next.fronta.length || next.vezeni || next.cizina || next.dead) return next;
  if (nahoda() > (mozne.some(({ e }) => e.id === 'nj-neplati') ? 0.75 : 0.3) * (next.spravce ? 0.4 : 1)) return next;
  const vybrana = pickWeighted(mozne, next);
  return doFronty(next, `${vybrana.e.id}@${vybrana.kdo}`);
}

const mistoUdalosti = (g) => { const id = g.pending && g.pending.kdo; return id ? g.nemovitosti.find((n) => n.id === id || (n.najemnik && n.najemnik.id === id)) : undefined; };
const pozemekUdalosti = (g) => { const id = g.pending && g.pending.kdo; return id ? g.pozemky.find((p) => p.id === id) : undefined; };
Object.assign(FX_SYSTEMY, {
  najemne: (g, cast) => {
    const n = mistoUdalosti(g);
    if (!n || !n.najemnik) return { g };
    const castka = Math.round((plnyNajem(n) * 0.5 * cast) / 100) * 100;
    return { g: updateProperty({ ...g, money: g.money + castka }, n.id, { najemnik: { ...n.najemnik, neplati: false } }), zmena: { label: 'Nájem', delta: castka, money: true } };
  },
  najemnik: (g, { pryc, spokojenost = 0, poctivost = 0, zdrazit = 1 }) => {
    const n = mistoUdalosti(g);
    if (!n || !n.najemnik) return { g };
    if (pryc) return { g: updateProperty(g, n.id, { pronajem: false, najemnik: null }), zmena: { label: 'Dům je volný', jenText: true } };
    const po = clamp(n.najemnik.spokojenost + spokojenost);
    return { g: updateProperty(g, n.id, { najemnik: { ...n.najemnik, spokojenost: po, relation: clamp(n.najemnik.relation + Math.round(spokojenost / 2)), poctivost: clamp(n.najemnik.poctivost + poctivost), cenaKoef: Math.min(1.6, n.najemnik.cenaKoef * zdrazit) } }), zmena: po === n.najemnik.spokojenost ? null : { label: 'Spokojenost v domě', delta: po - n.najemnik.spokojenost, percent: true } };
  },
  najemnikDum: (g, o) => { const n = mistoUdalosti(g); return n ? { g: updateProperty(g, n.id, { stav: clamp(n.stav + o, 1) }), zmena: { label: EFFECT_LABELS.domStav, delta: o, percent: true } } : { g }; },
  obsazeno: (g, o) => { const n = mistoUdalosti(g); return n && n.typ === 'bytovka' ? { g: updateProperty(g, n.id, { obsazeno: clamp(n.obsazeno + o, 0, BYTU) }), zmena: { label: o > 0 ? 'V domě přibyli lidé' : 'V domě ubyli lidé', jenText: true } } : { g }; },
  prodejNajemnikovi: (g, koef) => {
    const n = mistoUdalosti(g);
    if (!n || !n.najemnik) return { g };
    const zisk = Math.round((propertyValue(n) * koef - (n.hypoteka ? n.hypoteka.zbyva : 0)) / 1000) * 1000;
    return { g: { ...g, money: g.money + zisk, nemovitosti: g.nemovitosti.filter((x) => x.id !== n.id) }, zmena: { label: 'Prodej', delta: zisk, money: true } };
  },
  stavba: (g, { postup = 0, kvalita = 0, drazeni = 0, zpusob, povolit }) => {
    const p = pozemekUdalosti(g);
    if (!p || !p.stavba) return { g };
    const s = p.stavba;
    const novy = clamp(s.postup + postup, 0, 96);
    const next = zmenStavbu(g, p.id, { postup: novy, kvalita: clamp(s.kvalita + kvalita), cena: Math.round((s.cena * (1 + drazeni)) / 1000) * 1000, ...(zpusob ? { zpusob } : {}), ...(povolit ? { povoleni: true, cerna: false } : {}) });
    const zmena = povolit ? { label: 'Povolení v ruce', jenText: true } : novy !== s.postup ? { label: 'Postup stavby', delta: novy - s.postup, percent: true } : drazeni ? { label: 'Rozpočet', delta: Math.round(drazeni * 100), percent: true, spatne: true } : kvalita ? { label: 'Kvalita stavby', delta: kvalita, percent: true } : null;
    return { g: next, zmena };
  },
  povoleni: (g, dostal) => (dostal && g.pozemky.some((p) => p.id === g.yearly.urad && p.stavba) ? { g: zazil(zmenStavbu(g, g.yearly.urad, { povoleni: true }), 'urad'), zmena: { label: 'Stavební povolení', jenText: true } } : { g }),
  vanek: (g, o) => { const p = g.znami.find((x) => jeVanek(x) && x.alive); return p ? { g: updatePerson(g, p.id, { relation: clamp(p.relation + o) }), zmena: { label: 'Vztah: Vaněk', delta: o, percent: true } } : { g }; },
  pozemek: (g, koef) => { const p = pozemekUdalosti(g); return p ? { g: zmenPozemek(g, p.id, { hodnota: Math.round((p.hodnota * koef) / 1000) * 1000 }), zmena: { label: 'Cena pozemku', delta: Math.round((koef - 1) * 100), percent: true } } : { g }; },
  pozemekNajem: (g, koef) => { const p = pozemekUdalosti(g); return p ? { g: zmenPozemek(g, p.id, { najem: Math.round((p.najem * koef) / 1000) * 1000 }), zmena: { label: 'Nájem pozemku', delta: Math.round((koef - 1) * 100), percent: true, spatne: true } } : { g }; },
  pozemekKoupit: (g) => { const p = pozemekUdalosti(g); return p ? { g: zmenPozemek({ ...g, money: g.money - p.hodnota }, p.id, { vlastni: true, najem: 0 }), zmena: { label: 'Odkup', delta: -p.hodnota, money: true } } : { g }; },
  pozemekPryc: (g) => { const p = pozemekUdalosti(g); return p ? { g: { ...g, pozemky: g.pozemky.filter((x) => x.id !== p.id) }, zmena: { label: 'Pozemek vrácen', jenText: true } } : { g }; },
});

/* =====================================================================================
   VELKÉ CHVÍLE A VNITŘNÍ HLAS
   ===================================================================================== */

/* --- Vnitřní hlas --- nápady, které umí samy přesvědčit. Krok se rovnou provede, okno se jen otevře.
   Vyšší váha znamená naléhavější nápad, duvod říká hráči, co z toho bude mít. */
const NAPADY = {
  pozemek: { okno: 'majetek:pozemky', kdy: (g) => g.age >= 23 && g.money > 600000 && !g.pozemky.length && !g.cizina && !g.nemovitosti.some((n) => n.vlastni), vaha: () => 9, akce: 'Podívat se na pozemky', duvod: 'Vlastní dům jde postavit levněji než koupit', texty: ['Co kdyby ten dům měl okna přesně tam, kde je chceš mít? Nejdřív ale kus země pod něj.'] },
  stavba: { okno: 'majetek:pozemky', kdy: (g) => g.age >= 20 && !g.cizina && g.pozemky.some((p) => !stavbaBezi(p)) && g.money > 300000, vaha: () => 11, akce: 'Vrátit se ke stavbě', duvod: 'Na pozemku zatím nic neroste', texty: ['Na tvém pozemku už rok bydlí jen krtek. Možná by ocenil sousedy.'] },
  najem: { okno: 'majetek:bydleni', kdy: (g) => g.age >= 20 && !g.cizina && g.nemovitosti.some((n) => !n.pronajem && n.id !== g.domov && !g.yearly.zajemci[n.id]), vaha: () => 12, akce: 'Najít nájemníka', duvod: 'Prázdný byt jen stojí peníze', texty: ['V prázdném bytě svítí jen dioda na bojleru. Někdo by tam mohl bydlet. A platit.'] },
  lide: { okno: 'vztahy:sousedi', kdy: (g) => g.age >= 16 && !g.cizina && vKruhu(g, 'sousedi').some((p) => p.relation < 45), vaha: () => 7, akce: 'Zajít k sousedům', duvod: 'Dobrý soused se jednou bude hodit', texty: ['Soused se dívá přes plot. Buď něco chce, nebo něco ví. Obojí stojí za kávu.'] },
  omluva: { okno: 'vztahy:drive', kdy: (g) => g.age >= 18 && vKruhu(g, 'drive').some((p) => p.zasluhy < 0), vaha: () => 9, akce: 'Zavolat starému známému', duvod: 'Staré křivdy se rády vracejí', texty: ['Někdo tam venku si pamatuje, co jsi {udělal|udělala}. Jeden telefonát by to mohl zkrátit.'] },
  kurz: { okno: 'skola:kurzy', kdy: (g) => g.age >= 18 && g.age < 58 && g.kurzy.length < 5 && Object.keys(KURZY).some((k) => !kurzBlocker(g, k)), vaha: (g) => 10 + (g.job ? 0 : 12), akce: 'Vybrat si kurz', duvod: 'Nová kvalifikace, nová místa', texty: ['Tři měsíce uběhnou tak jako tak. Můžeš je mít na papíře s razítkem.', 'Jednou se tě někdo zeptá, co umíš. Bylo by hezké se nadechnout a vyjmenovat to.'] },
  vedle: { okno: 'skola:vedle', kdy: (g) => g.age >= 12 && g.age < 75 && privydelkuLetos(g) === 0 && Object.keys(PRIVYDELKY).some((k) => !akceBlocker(g, klicPrivydelku(k))), vaha: (g) => 9 + (g.money < 50000 ? 12 : 0), akce: 'Přivydělat si', duvod: 'Peníze navíc ještě letos', texty: ['Ve sklepě stojí věci, za které někdo jiný zaplatí. Zatím jen zabírají místo na další.', 'Jedna sobota. A na účtu to bude vypadat, jako by jich bylo pět.'] },
  pasivni: { okno: 'majetek:prijmy', kdy: (g) => g.age >= 22 && g.pasivni.length < 3 && g.money >= 140000, vaha: () => 11, akce: 'Zařídit pasivní příjem', duvod: 'Vydělává, i když spíš', texty: ['Někde na nádraží právě teď někdo hází minci do automatu. Mohl být tvůj.', 'Spíš osm hodin denně. Peníze by mohly mít opačnou směnu.'] },
  lekar: { krok: { t: 'lekar' }, vaha: () => 90, akce: 'Jít k lékaři', duvod: 'Zdraví přestane klesat', texty: ['Tělo posílá upomínku. Druhá už bývá doporučeně.', 'Paní v čekárně má dneska čokoládu. A ty máš proč jít.'] },
  prohlidka: { krok: { t: 'prohlidka' }, kdy: (g) => g.age >= 25 && !g.nemoci.length, vaha: (g) => 8 + (100 - g.stats.zdravi) / 3, akce: 'Zajít na prohlídku', duvod: 'Zdarma, odhalí potíže včas', texty: ['Deset minut u doktora, nebo deset let hádání. Co je pohodlnější?', 'Je to zadarmo. A zadarmo se v téhle zemi neodmítá.'] },
  blizci: { krok: { t: 'blizci' }, vaha: (g) => 14 + (100 - (naNavstevu(g).reduce((sum, p) => sum + p.relation, 0) / Math.max(1, naNavstevu(g).length))) / 4, akce: 'Obejít blízké', duvod: 'Lepší vztahy s celou rodinou', texty: ['Mají uvařeno. Neřeknou ti to, ale kouknou se z okna pokaždé, když projede auto.', 'Jednou si řekneš, že bylo dost času. Teď ho zrovna je.', 'Stačí zazvonit. Zbytek obstará bábovka.'] },
  rande: { krok: { t: 'rande' }, kdy: (g) => Boolean(getPartner(g)), vaha: (g) => 12 + (100 - getPartner(g).relation) / 3, akce: 'Vyrazit na rande', duvod: 'Lepší vztah s partnerem', texty: ['Všimni si, že {partner} má dnes jiný svetr. A čeká, jestli si všimneš.', 'Láska prý vydrží všechno. Kromě třetího roku u televize.'] },
  studovat: { krok: { t: 'skola', k: 'studovat' }, vaha: (g) => 18 + (100 - g.school.prospech) / 3, akce: 'Letos se učit', duvod: 'Lepší prospěch a inteligence', texty: ['Polovina třídy se učí tajně. Ta druhá se pak diví.', 'Jen jedna kapitola. Uvidíš, že u ní nezůstane.'] },
  makat: { krok: { t: 'prace', k: 'makat' }, vaha: () => 17, akce: 'Zabrat v práci', duvod: 'Výkon rozhoduje o povýšení', texty: ['Tvoje jméno už na poradě padlo dvakrát. Potřetí se zapisuje.', 'Židle o patro výš se zrovna lakuje. Schne přesně rok.'] },
  povyseni: { okno: 'skola:prace', kdy: (g) => canBePromoted(g) && !g.yearly.povyseni && g.job.vykon >= 65 && g.job.letNaPozici >= 2, vaha: () => 30, akce: 'Říct si o povýšení', duvod: 'Výkon mluví za tebe', texty: ['Kdo si neřekne, tomu poděkují. Kdo si řekne, tomu přidají.', 'Šéf má dnes dobrou náladu. Vyhrála Sparta a káva nepřetekla.'] },
  prace: { okno: 'skola:nabidky', kdy: (g) => !g.job && g.age >= 18 && g.age < RETIREMENT_AGE && !studentDenni(g) && !g.firma && !plnaFunkce(g), vaha: () => 34, akce: 'Podívat se na nabídky', duvod: 'Pravidelný příjem', texty: ['Jen se podíváš. Podívat se ještě nikdy nikoho nezaměstnalo. Skoro.', 'Někde právě visí inzerát, který popisuje tebe. I s tou slabostí pro koláče.'] },
  brigada: { okno: 'skola:nabidky', kdy: (g) => !g.job && g.age >= 15 && g.age < 18, vaha: () => 12, akce: 'Najít si brigádu', duvod: 'Vlastní peníze', texty: ['První vlastní výplata voní jinak než kapesné. Trochu po hranolkách.'] },
  vysoka: { okno: 'skola:skola', kdy: (g) => g.education === 'maturita' && !studentDenni(g) && g.age <= 26, vaha: () => 30, akce: 'Vybrat vysokou', duvod: 'Lépe placená povolání', texty: ['Představ si zvonek s titulem. A teď ten samý zvonek bez něj. Vidíš?', 'Spolužáci přihlášku podali včera. Dnes je pořád ještě včas.'] },
  bydleni: { okno: 'majetek:bydleni', kdy: (g) => g.age >= 21 && g.age < 60 && g.housing === 'rodice' && g.money >= 25000, vaha: () => 22, akce: 'Najít vlastní bydlení', duvod: 'Vlastní klid, vlastní lednička', texty: ['Mamka ti pořád skládá ponožky. Oba víte, že je to na hraně.', 'Za vlastními dveřmi se tancuje jinak.'] },
  koupit: { okno: 'majetek:bydleni', kdy: (g) => g.age >= 25 && !g.nemovitosti.length && !g.cizina && g.money >= 600000, vaha: () => 20, akce: 'Prohlédnout nemovitosti', duvod: 'Nájem se nevrací, dům ano', texty: ['Každý měsíc kupuješ byt. Jen ne sobě.', 'Zítra bude dražší. To jediné realitky nikdy nepřehánějí.'] },
  sporeni: { okno: 'majetek:investice', kdy: (g) => g.age >= 18 && g.money >= 250000 && Object.values(g.investice).every((n) => n === 0), vaha: () => 18, akce: 'Uložit část peněz', duvod: 'Peníze začnou vydělávat', texty: ['Peníze na účtu spí. A trochu u toho hubnou.', 'Tvoje starší já ti právě mává. Má pěkný kabát.'] },
  ridicak: { okno: 'majetek:auta', kdy: (g) => g.age >= 18 && g.age < 70 && !g.flags.includes('ridicak') && g.money >= 25000 && !g.cizina, vaha: () => 16, akce: 'Udělat si řidičák', duvod: 'Otevře práce i vlastní auto', texty: ['Poslední autobus jede ve 22:14. Ty pojedeš, kdy budeš chtít.', 'Všichni tvrdí, že to dali napoprvé. Zjisti, kdo lže.'] },
  seznamka: { okno: 'vztahy', kdy: (g) => g.age >= 18 && g.age < 75 && !getPartner(g), vaha: (g) => 14 + (60 - g.stats.stesti) / 5, akce: 'Otevřít seznamku', duvod: 'Někdo na sdílení deky', texty: ['Někdo v tomhle městě taky večeří sám a taky neví, co s druhým knedlíkem.', 'Nemusíš nikoho hledat. Stačí se nechat najít.'] },
  svatba: { okno: 'vztahy', kdy: (g) => Boolean(getPartner(g)) && getPartner(g).status === 'zasnoubeni' && g.money >= 18000, vaha: () => 26, akce: 'Naplánovat svatbu', duvod: 'Společný život se vším všudy', texty: ['Teta už má klobouk. Bylo by nezdvořilé ji nechat čekat.'] },
  zasnuby: { okno: 'vztahy', kdy: (g) => Boolean(getPartner(g)) && getPartner(g).status === 'chodime' && getPartner(g).relation >= 75 && g.age >= 21, vaha: () => 17, akce: 'Promluvit si o budoucnosti', duvod: 'Vztah je na to připravený', texty: ['Teta se na oslavě zase zeptá, kdy to bude. Letos bys {mohl|mohla} mít odpověď.', 'Klenotník má do pátku slevu. Náhody neexistují.'] },
  firma: { okno: 'majetek:firma', kdy: (g) => g.age >= 22 && g.age < 62 && !g.firma && !g.cizina && !plnaFunkce(g) && Object.keys(FIRMY).some((typ) => !firmaBlocker(g, typ)), vaha: () => 12, akce: 'Zkusit vlastní podnik', duvod: 'Zisk jde do tvé kapsy', texty: ['Šéf, který tě chápe. Jen by ses jím musel{|a} stát.', 'Každá velká firma začala větou „to bych dělal líp“.'] },
  zauceni: { krok: { t: 'akce', k: 'zauceni' }, vaha: () => 14, akce: 'Zaučit nástupce', duvod: 'Firma předání ustojí', texty: ['Klíče se předávají snadno. To ostatní se učí za pochodu a pod tvým dohledem.'] },
  politika: { okno: 'aktivity:politika', kdy: (g) => g.age >= 25 && g.stats.inteligence >= 60 && !g.politika.strana && !g.flags.includes('trestany'), vaha: () => 7, akce: 'Nahlédnout do politiky', duvod: 'Vliv, plat a chlebíčky', texty: ['Pokaždé, když křičíš na televizi, by to jeden podpis pod přihláškou vyřešil.'] },
  mazlicek: { okno: 'aktivity:mazlicci', kdy: (g) => g.age >= 8 && !g.mazlicci.length && !g.cizina, vaha: (g) => 9 + (70 - g.stats.stesti) / 6, akce: 'Podívat se do útulku', duvod: 'Štěstí na čtyřech nohách', texty: ['Jen se podíváš. V útulku to říkal každý, kdo odcházel s vodítkem.', 'Někdo by tě vítal u dveří pokaždé. I když jdeš jen s košem.'] },
  cesta: { okno: 'aktivity:cesty', kdy: (g) => g.age >= 18 && !g.cizina && g.money >= 60000 && g.procestovano.length < 6, vaha: (g) => 9 + (60 - g.stats.stesti) / 5, akce: 'Vybrat dovolenou', duvod: 'Zážitky a dobrá nálada', texty: ['Zavři oči. Slyšíš moře? To je lednička. Moře zní líp.', 'Kufr na skříni si o tobě začíná něco myslet.'] },
  parta: { krok: { t: 'akce', k: 'partaZalozit' }, vaha: () => 26, akce: 'Založit partu', duvod: 'Kamarádi a společný bunkr', texty: ['Parta potřebuje jméno, heslo a někoho, kdo to rozjede. Podívej se do zrcadla.', 'Až ti bude čtyřicet, budeš vyprávět právě o tomhle létě.'] },
  vyprava: { krok: { t: 'akce', k: 'partaVyprava' }, vaha: () => 20, akce: 'Vyrazit s partou', duvod: 'Parta drží pohromadě', texty: ['Za poslední zastávkou autobusu prý něco je. Nikdo neví co. To je na tom to nejlepší.'] },
  knihovna: { krok: { t: 'aktivita', k: 'knihovna' }, vaha: (g) => 7 + (75 - g.stats.inteligence) / 4, akce: 'Zajít do knihovny', duvod: 'Inteligence', texty: ['V regálu u okna je kniha, kterou si nikdo nepůjčil osm let. Čeká na tebe déle než autobus.', 'Přečti jednu stránku. Vůbec nikdo se nedozví, že jich bylo tři sta.'] },
  beh: { krok: { t: 'aktivita', k: 'beh' }, vaha: (g) => 6 + (80 - g.stats.zdravi) / 3, akce: 'Vyběhnout do parku', duvod: 'Zdraví, zadarmo', texty: ['Obuj si jen boty. Boty už si poradí samy.', 'Soused Vaněk běhá od pondělí. Nechceš ho náhodou předběhnout?'] },
  posilovna: { krok: { t: 'aktivita', k: 'posilovna' }, vaha: (g) => 4 + (75 - g.stats.vzhled) / 4, akce: 'Koupit permanentku', duvod: 'Zdraví a vzhled', texty: ['V lednu tam bude plno. Ty už tou dobou budeš od stroje rozdávat rady.'] },
  meditace: { krok: { t: 'aktivita', k: 'meditace' }, vaha: (g) => 5 + (65 - g.stats.stesti) / 2.5, akce: 'Zkusit jógu', duvod: 'Štěstí a klid', texty: ['Nadechni se. Už jen za tohle bys na józe {dostal|dostala} pochvalu.'] },
  terapie: { krok: { t: 'akce', k: 'terapie' }, kdy: (g) => g.stats.stesti < 35 || g.zavislost.alkohol >= 40 || g.zavislost.automaty >= 40, vaha: () => 32, akce: 'Zajít na terapii', duvod: 'Štěstí a klidnější hlava', texty: ['Říct to nahlas trvá minutu. Nosit to v sobě trvá roky.', 'Křeslo je pohodlné a kapesníky jsou v ceně.'] },
  vylet: { krok: { t: 'aktivita', k: 'vylet' }, vaha: (g) => 6 + (70 - g.stats.stesti) / 5, akce: 'Vyrazit na hrad', duvod: 'Štěstí a trocha dějepisu', texty: ['Bílá paní má dnes službu jen do pěti.', 'Turistická známka z tohohle hradu ti ve sbírce chybí. Víš o tom.'] },
  houby: { krok: { t: 'akce', k: 'naHouby' }, vaha: () => 8, akce: 'Jít na houby', duvod: 'Minihra a smaženice', texty: ['V noci pršelo. Vaněk už stojí u dveří s košíkem a dělá, že jde pro noviny.'] },
  gril: { krok: { t: 'akce', k: 'grilovacka' }, vaha: () => 7, akce: 'Rozpálit gril', duvod: 'Minihra, sousedé a klobásy', texty: ['Celá ulice čeká, kdo letos začne. Uhlí voní nejlíp u toho prvního.'] },
  vanoce: { krok: { t: 'akce', k: 'vanoce' }, kdy: (g) => g.age >= 20, vaha: () => 9, akce: 'Uspořádat Vánoce', duvod: 'Vztahy s celou rodinou', texty: ['Kapr by si přál jinak, ale rodina se sejde ráda.'] },
  zahrada: { krok: { t: 'akce', k: 'zahradaOkopat' }, vaha: () => 12, akce: 'Jít na zahradu', duvod: 'Zahrada kvete a dává úrodu', texty: ['Plevel nemá dovolenou. A Vaněk se dívá přes plot.'] },
  sidlo: { okno: 'aktivity:rod', kdy: (g) => g.age >= 30 && !g.rod.sidlo && g.nemovitosti.some((n) => n.typ !== 'garsoniera'), vaha: () => 11, akce: 'Vybrat rodové sídlo', duvod: 'Pověst rodu', texty: ['Pravnuci se jednou budou ptát, odkud jsou. Ať mají kam ukázat.'] },
  sraz: { krok: { t: 'akce', k: 'srazRodu' }, vaha: () => 8, akce: 'Svolat celou rodinu', duvod: 'Vztahy a pověst rodu', texty: ['Naposledy jste byli pohromadě na pohřbu. Příště by to mohlo být kvůli dortu.'] },
  zavet: { okno: 'aktivity:stari', kdy: (g) => g.age >= 60 && !g.zavet && zijici(g, 'child').length > 0, vaha: () => 19, akce: 'Sepsat závěť', duvod: 'Děti se nepohádají o příborník', texty: ['Příborník mluvit neumí. Kdyby uměl, řekl by: rozhodni to ty.'] },
  bingo: { krok: { t: 'akce', k: 'bingo' }, vaha: () => 14, akce: 'Jít na bingo', duvod: 'Štěstí a balíček kávy', texty: ['Stůl číslo tři se včera chlubil. To přece nenecháš jen tak.'] },
  vnoucata: { krok: { t: 'akce', k: 'vyletSVnoucaty' }, vaha: () => 24, akce: 'Vzít vnoučata ven', duvod: 'Vztahy s vnoučaty', texty: ['Za deset let budou mít důležitější věci. Dneska jsi důležitější ty a zmrzlina.'] },
};
const NAPADU_ZA_ROK = 3;

function napadJde(g, key) {
  const n = NAPADY[key];
  if (!n || g.vezeni || g.dead || g.age < 4 || (n.kdy && !n.kdy(g))) return false;
  if (!n.krok) return true;
  if (n.krok.t === 'akce' && AKCE[n.krok.k].kdy && !AKCE[n.krok.k].kdy(g)) return false;
  return !krokBlocker(g, n.krok);
}
const cenaNapadu = (g, key) => { const { krok } = NAPADY[key]; return !krok ? 0 : krok.t === 'akce' ? cenaAkce(g, krok.k) : krok.t === 'aktivita' ? activityCost(g, krok.k) : 0; };
// Opakovaně odmítaný nápad se ozývá míň a příště začne z jiného konce
function textNapadu(g, key) {
  const { texty } = NAPADY[key];
  const ne = g.hlasNe[key] || 0;
  return fill(`${ne && key !== 'lekar' ? pick(['Vím, minule ne. Ale poslouchej. ', 'Já už mlčím. Jen tohle ještě. ', 'Zkusím to jinak. ']) : ''}${texty[(g.age + ne) % texty.length]}`, g);
}
function vyberNapady(g, pocet, prednost = [], bez = []) {
  return seSeminkem(`hlas-${g.firstName}-${g.generace}-${g.age}-${g.yearly.hlas.length}`, () => {
    const serazene = Object.keys(NAPADY).filter((key) => !bez.includes(key) && napadJde(g, key))
      .map((key) => [key, (Math.max(2, NAPADY[key].vaha(g)) * (0.75 + nahoda() * 0.5)) / (1 + (g.hlasNe[key] || 0) * 0.6) / (g.hlasLoni.includes(key) ? 3 : 1) + (prednost.includes(key) ? 200 - prednost.indexOf(key) * 10 : 0)])
      .sort((a, b) => b[1] - a[1]).slice(0, pocet);
    return serazene.map(([key]) => ({ key, text: textNapadu(g, key), cena: cenaNapadu(g, key) }));
  });
}
const hlasTed = (g) => (isFree(g) && !g.vezeni && g.yearly.hlas.length < NAPADU_ZA_ROK ? vyberNapady(g, 1, [], g.yearly.hlas)[0] || null : null);
function prijmiNapad(g, key) {
  if (!isFree(g) || !napadJde(g, key)) return g;
  const next = { ...g, yearly: { ...g.yearly, hlas: [...g.yearly.hlas, key] }, hlasNe: { ...g.hlasNe, [key]: 0 } };
  return NAPADY[key].krok ? udelejKrok(next, NAPADY[key].krok) : next;
}
const odmitniNapad = (g, key) => (isFree(g) && NAPADY[key] ? { ...g, yearly: { ...g.yearly, hlas: [...g.yearly.hlas, key] }, hlasNe: { ...g.hlasNe, [key]: (g.hlasNe[key] || 0) + 1 } } : g);

/* --- Velké chvíle --- porovná život před změnou a po ní a pozná, že se stalo něco, co si zaslouží vlastní okno.
   castice = co létá vzduchem, scena = doplněk kolem hlavy, napady = co hlas navrhne přednostně */
const bylaTam = (g, id) => g.people.some((p) => p.id === id);
const slaviVek = (vek) => (a, b) => a.age < vek && b.age === vek;
const CHVILE = {
  zs: { ikona: 'skola', castice: 'balonky', barva: 'modra', napady: ['parta', 'studovat', 'blizci'], kdy: (a, b) => a.school.stage !== 'zs' && b.school.stage === 'zs' && b.age <= 8, udaje: () => ({ nad: 'První školní den', titul: 'Aktovka větší než ty', text: 'Třída voní křídou a novými bačkorami. V kornoutu je víc bonbonů, než dovolila máma.' }) },
  zakladka: { ikona: 'skola', castice: 'konfety', barva: 'zluta', napady: [], kdy: (a, b) => a.education === 'zadne' && b.education === 'zakladni', udaje: (g) => ({ nad: 'Základní škola dokončena', titul: 'Devět let je za tebou', text: 'Lavice je počmáraná, přezůvky ztracené a třídní dojatá. Teď si poprvé vybereš cestu {sám|sama}.', fakta: [`Průměr ${gradeAverage(g.school.prospech).toFixed(1).replace('.', ',')}`] }) },
  vyucen: { ikona: 'prace', castice: 'konfety', barva: 'zluta', napady: ['prace', 'ridicak', 'bydleni'], kdy: (a, b) => a.education !== 'vyucen' && b.education === 'vyucen', udaje: () => ({ nad: 'Střední škola dokončena', titul: 'Máš výuční list!', text: 'Ruce umí to, co si ostatní hledají ve videích. Mistr ti podal ruku a tentokrát bez šmíru.', fakta: ['Střední s výučním listem'] }) },
  maturita: { ikona: 'skola', scena: 'cepice', castice: 'konfety', barva: 'zluta', napady: ['vysoka', 'prace', 'ridicak'], kdy: (a, b) => a.education !== 'maturita' && b.education === 'maturita', udaje: () => ({ nad: 'Střední škola dokončena', titul: 'Máš maturitu!', text: 'Komise si oddechla, ty taky. Čtyři roky se vešly do dvaceti minut a jednoho propoceného saka.', fakta: ['Střední s maturitou'] }) },
  vsStart: { ikona: 'skola', castice: 'jiskry', barva: 'modra', napady: ['studovat', 'seznamka', 'blizci'], kdy: (a, b) => a.school.stage !== 'vs' && b.school.stage === 'vs', udaje: (g) => ({ nad: 'Přijetí na vysokou', titul: 'Vzali tě na fakultu!', text: 'Na seznamu přijatých je tvoje jméno. Zkontroloval{|a} jsi ho čtyřikrát a pořád tam je.', fakta: [VS_PROGRAMS[g.school.program].label, yearsLabel(VS_PROGRAMS[g.school.program].years)] }) },
  vysoka: { ikona: 'skola', scena: 'cepice', castice: 'konfety', barva: 'zluta', napady: ['prace', 'povyseni', 'bydleni', 'koupit'], kdy: (a, b) => b.degrees.length > a.degrees.length, udaje: (g) => ({ nad: 'Vysoká škola dokončena', titul: `${academicTitle(g)} ${g.lastName}${zaJmenem(g)}`, text: 'Aula, latina a boty, které tlačí. Babička pláče a zvonek u dveří čeká na nový štítek.', fakta: [VS_PROGRAMS[g.degrees[g.degrees.length - 1]].label] }) },
  brigada: { jednou: true, ikona: 'penize', castice: 'mince', barva: 'zelena', napady: ['studovat', 'sporeni'], kdy: (a, b) => Boolean(b.job) && Boolean(JOBS[b.job.id].brigada) && !a.job, udaje: (g) => ({ nad: 'První brigáda', titul: 'Vlastní peníze!', text: 'Zástěra je o dvě čísla větší a šéf ti říká jménem někoho jiného. Výplata je ale na tvoje.', fakta: [jobTitle(g), `${formatKc(g.job.plat)} hrubého`] }) },
  prace: { ikona: 'prace', castice: 'konfety', barva: 'zelena', napady: ['makat', 'bydleni', 'sporeni', 'ridicak'], kdy: (a, b) => Boolean(b.job) && !JOBS[b.job.id].brigada && (!a.job || a.job.id !== b.job.id), udaje: (g, a) => ({ nad: a.kariera ? 'Nová práce' : 'První opravdová práce', titul: 'Vzali tě!', text: a.kariera ? 'Nová vizitka, nový hrnek a nové heslo do počítače. To staré si za týden stejně splete celé oddělení.' : 'Podepsáno. Máš vlastní židli, vlastní hrnek a poprvé v životě i dovolenou, o kterou musíš žádat.', fakta: [jobTitle(g), JOBS[g.job.id].firma, `${formatKc(g.job.plat)} hrubého`].filter(Boolean) }) },
  povyseni: { ikona: 'prace', castice: 'jiskry', barva: 'zluta', napady: ['koupit', 'sporeni', 'cesta', 'blizci'], kdy: (a, b) => Boolean(a.job && b.job) && a.job.id === b.job.id && b.job.level > a.job.level, udaje: (g, a) => ({ nad: 'Povýšení', titul: g.job.level === JOBS[g.job.id].zebricek.length - 1 ? 'Výš už to nejde' : 'O patro výš', text: g.job.level === JOBS[g.job.id].zebricek.length - 1 ? 'Dveře s tvým jménem, křeslo, které se houpe, a kávovar, u kterého nikdo nestojí frontu.' : 'Nové jméno na dveřích a stejný výtah. Kolegové gratulují a jeden z nich i upřímně.', fakta: [jobTitle(g), `Plat z ${formatKc(a.job.plat)} na ${formatKc(g.job.plat)}`] }) },
  duchod: { ikona: 'klid', castice: 'balonky', barva: 'modra', napady: ['vnoucata', 'bingo', 'cesta', 'blizci', 'zavet'], kdy: (a, b) => !a.pension && b.pension > 0, udaje: (g) => ({ nad: 'Odchod do důchodu', titul: 'Budík má padla', text: 'Dostal{|a} jsi hodinky. Přesně ve chvíli, kdy ti může být jedno, kolik je.', fakta: [`Důchod ${formatKc(g.pension)} měsíčně`] }) },
  dospelost: { ikona: 'klid', scena: 'klobouk', castice: 'balonky', barva: 'ruzova', napady: ['ridicak', 'prace', 'vysoka', 'seznamka'], kdy: slaviVek(18), udaje: () => ({ nad: 'Osmnácté narozeniny', titul: 'Jsi {dospělý|dospělá}!', text: 'Můžeš volit, řídit, podepisovat a vysvětlovat, proč jsi to {podepsal|podepsala}.' }) },
  padesat: { ikona: 'klid', scena: 'klobouk', castice: 'balonky', barva: 'zluta', napady: ['prohlidka', 'cesta', 'sraz', 'blizci'], kdy: slaviVek(50), udaje: () => ({ nad: 'Padesáté narozeniny', titul: 'Půlstoletí!', text: 'Dort měl padesát svíček. Hasiči říkali, že je to na hraně, ale zůstali na kávu.' }) },
  stovka: { ikona: 'klid', scena: 'klobouk', castice: 'konfety', barva: 'zluta', napady: ['blizci', 'vnoucata', 'bingo'], kdy: slaviVek(100), udaje: () => ({ nad: 'Sté narozeniny', titul: 'Sto let!', text: 'Přijel starosta, dechovka i televize. Na otázku, jak se to dělá, jsi {odpověděl|odpověděla}: „Dýchat.“' }) },
  prvniLaska: { ikona: 'laska', castice: 'srdce', barva: 'ruzova', napady: ['vyprava', 'studovat'], kdy: (a, b) => !a.prvniLaska && Boolean(b.prvniLaska), udaje: (g) => ({ nad: 'První láska', titul: g.prvniLaska.jmeno, text: 'V břiše jsou motýli a v hlavě dálnice. Domácí úkol z matiky má na okraji srdíčka.' }) },
  zasnuby: { ikona: 'laska', scena: 'dvojice', castice: 'srdce', barva: 'ruzova', napady: ['svatba', 'koupit', 'sporeni'], kdo: (a, b) => b.people.find((p) => p.role === 'partner' && p.status === 'zasnoubeni' && a.people.some((x) => x.id === p.id && x.status === 'chodime')), udaje: (g, a, p) => ({ nad: 'Zásnuby', titul: `${g.firstName} a ${p.firstName}`, text: 'Prsten sedí. Teta volala jako první, ještě než to kdokoli komukoli řekl.' }) },
  svatba: { ikona: 'laska', scena: 'dvojice', castice: 'srdce', barva: 'ruzova', napady: ['cesta', 'koupit', 'blizci'], kdo: (a, b) => b.people.find((p) => p.role === 'partner' && p.status === 'manzele' && a.people.some((x) => x.id === p.id && x.status !== 'manzele')), udaje: () => ({ nad: 'Svatba', titul: 'Jste svoji!', text: 'Talíř se rozbil na dvanáct kusů, polévka se jedla jednou lžící a strýc Milan ještě pořád tančí.' }) },
  dite: { ikona: 'narozeni', scena: 'osoba', castice: 'balonky', barva: 'modra', napady: ['blizci', 'koupit', 'sporeni', 'rande'], kdo: (a, b) => b.people.find((p) => p.role === 'child' && !bylaTam(a, p.id)), udaje: (g, a, p) => ({ nad: p.age > 1 ? 'Nový člen rodiny' : 'Narození dítěte', titul: p.age > 1 ? `Vítej doma, ${p.firstName}` : fillPerson('Je to [kluk|holka]!', p), text: p.age > 1 ? 'Kufřík, plyšák a jedna veliká otázka, jestli tu může zůstat napořád. Může.' : fillPerson(`{jmeno} má deset prstů, pevný stisk a hlasivky po celé rodině. Spát budete zase za tři roky.`, p), fakta: [`${p.firstName} ${p.lastName}`] }) },
  vnouce: { jednou: true, ikona: 'narozeni', scena: 'osoba', castice: 'balonky', barva: 'ruzova', napady: ['blizci', 'zavet', 'sraz'], kdo: (a, b) => b.people.find((p) => p.role === 'grandchild' && !bylaTam(a, p.id)), udaje: (g, a, p) => ({ nad: 'První vnouče', titul: 'Je z tebe {dědeček|babička}!', text: 'Můžeš rozmazlovat, krmit a večer vrátit rodičům. Je to nejlepší pracovní smlouva, jakou jsi kdy {měl|měla}.', fakta: [`${p.firstName} ${p.lastName}`] }) },
  ridicak: { ikona: 'cesty', castice: 'jiskry', barva: 'zelena', napady: ['cesta', 'rande', 'vylet'], kdy: (a, b) => !a.flags.includes('ridicak') && b.flags.includes('ridicak'), udaje: () => ({ nad: 'Řidičský průkaz', titul: 'Silnice jsou tvoje', text: 'Na fotce vypadáš jako hledaná osoba, ale platí to v celé Evropské unii.' }) },
  dum: { ikona: 'majetek', castice: 'konfety', barva: 'zelena', napady: ['sidlo', 'mazlicek', 'gril', 'blizci'], jednou: (g) => g.nemovitosti[g.nemovitosti.length - 1].typ, kdy: (a, b) => b.nemovitosti.length > a.nemovitosti.length, udaje: (g) => { const n = g.nemovitosti[g.nemovitosti.length - 1]; return { nad: 'Nová nemovitost', titul: 'Klíče jsou tvoje', text: n.hypoteka ? 'První krok přes práh je tvůj. Zbytek podlahy zatím patří bance, ale už jen na pár desítek let.' : 'Zaplaceno do koruny. Chodíš z místnosti do místnosti a rozsvěcíš jen proto, že můžeš.', fakta: [PROPERTIES[n.typ].label, formatKc(propertyValue(n))] }; } },
  firma: { ikona: 'firma', castice: 'konfety', barva: 'zelena', napady: ['blizci', 'prohlidka', 'zauceni'], kdy: (a, b) => !a.firma && Boolean(b.firma), udaje: (g) => ({ nad: 'Vlastní podnik', titul: `${FIRMY[g.firma.typ].jmeno} otevírá`, text: 'Přestřihl{|a} jsi pásku kuchyňskými nůžkami. První zákazník se ptal na cestu, druhý už opravdu nakoupil.' }) },
  funkce: { ikona: 'politika', castice: 'konfety', barva: 'modra', napady: ['blizci', 'prohlidka', 'cesta'], kdy: (a, b) => Boolean(b.politika.funkce) && b.politika.funkce !== a.politika.funkce, udaje: (g) => ({ nad: g.politika.funkce === 'prezident' ? 'Hlava státu' : 'Nová funkce', titul: nazevFunkce(g), text: g.politika.funkce === 'prezident' ? 'Trubači, koberec a výhled na celé město. Klíče od Hradu jsou menší, než bys {čekal|čekala}.' : 'Slib zazněl bez zakoktání. Na stole leží spis, který prý počká. Čeká už od roku 1994.' }) },
  milion: { ikona: 'penize', castice: 'mince', barva: 'zluta', napady: ['sporeni', 'koupit', 'cesta', 'firma'], jednou: true, kdy: (a, b) => netWorth(a) < 1000000 && netWorth(b) >= 1000000, udaje: (g) => ({ nad: 'První milion', titul: 'Šest nul za sebou', text: 'Díváš se na výpis a počítáš nuly prstem. Potom ještě jednou, protože to bylo hezké.', fakta: [`Jmění ${formatKc(netWorth(g))}`] }) },
  desetMilionu: { ikona: 'penize', castice: 'mince', barva: 'zluta', napady: ['cesta', 'sraz', 'sidlo', 'zavet'], jednou: true, kdy: (a, b) => netWorth(a) < 10000000 && netWorth(b) >= 10000000, udaje: (g) => ({ nad: 'Deset milionů', titul: 'Tomuhle se říká zajištění', text: 'V bance ti nabídli kávu, sušenku a křeslo. V tomhle pořadí ještě nikdy.', fakta: [`Jmění ${formatKc(netWorth(g))}`] }) },
  slava: { ikona: 'slava', castice: 'jiskry', barva: 'ruzova', napady: ['terapie', 'blizci', 'cesta'], jednou: true, kdy: (a, b) => a.slava.popularita < 50 && b.slava.popularita >= 50, udaje: () => ({ nad: 'Sláva', titul: 'Poznávají tě na ulici', text: 'Prodavačka chtěla fotku, řidič autobusu podpis a jeden pán tvrdí, že jste spolu chodili do školky.' }) },
  cizina: { ikona: 'cesty', castice: 'jiskry', barva: 'modra', napady: ['prace', 'seznamka'], kdy: (a, b) => !a.cizina && Boolean(b.cizina), udaje: (g) => ({ nad: 'Život v cizině', titul: mestoTed(g), text: 'Dva kufry, slovník a sklenice utopenců od mámy. Celník se ptal a radši neotevřel.' }) },
  kmotr: { ikona: 'gang', castice: 'jiskry', barva: 'cervena', napady: ['blizci', 'terapie'], jednou: true, kdy: (a, b) => Boolean(b.gang) && b.gang.hodnost === GANG_HODNOSTI.length - 1 && (!a.gang || a.gang.hodnost < b.gang.hodnost), udaje: (g) => ({ nad: 'Vrchol podsvětí', titul: gangTitul(g), text: 'Všichni vstanou, když vejdeš. I ti, kteří si zrovna objednávali.' }) },
  scenar: { ikona: 'udalost', castice: 'konfety', barva: 'zluta', napady: ['cesta', 'blizci'], jednou: true, kdy: (a, b) => a.scenarStav !== 'splneno' && b.scenarStav === 'splneno', udaje: (g) => ({ nad: 'Scénář splněn', titul: 'Dokázal{|a} jsi to!', text: `${SCENARE[g.scenar.id].label}. Splněno, zapsáno do sbírky a Vaněk nevěří.` }) },
  svoboda: { ikona: 'udalost', castice: 'jiskry', barva: 'modra', napady: ['prace', 'blizci', 'terapie'], kdy: (a, b) => Boolean(a.vezeni) && !b.vezeni, udaje: (g) => (g.flags.includes('uprchlik') ? { nad: 'Na útěku', titul: 'Za zdí', text: 'Vzduch voní svobodou a trochu kompostem. Někde v dálce štěká pes a doufáš, že jen tak.' } : { nad: 'Propuštění', titul: 'Brána se otevřela', text: 'Vrátili ti hodinky, tkaničky a lístek na tramvaj, který dávno neplatí.' }) },
  vezeni: { tise: true, ikona: 'zlocin', scena: 'mrize', barva: 'seda', napady: [], kdy: (a, b) => !a.vezeni && Boolean(b.vezeni), udaje: (g) => ({ nad: 'Vězení', titul: 'Mříže zaklaply', text: 'Pruhy ti zeštíhlují postavu. To je zatím jediná dobrá zpráva.', fakta: [`Trest ${yearsLabel(g.vezeni.zbyva)}`] }) },
  rozvod: { tise: true, ikona: 'laska', scena: 'osoba', castice: 'listi', barva: 'seda', napady: ['terapie', 'blizci', 'mazlicek', 'cesta'], kdo: (a, b) => b.people.find((p) => p.role === 'ex' && p.alive && a.people.some((x) => x.id === p.id && x.role === 'partner' && x.status === 'manzele')), udaje: (g, a, p) => ({ nad: 'Rozvod', titul: 'Každý svou cestou', text: `${p.firstName} má druhý klíč na stole. Rozdělit se dalo všechno, jen ne ty roky.` }) },
  oddluzeni: { tise: true, ikona: 'penize', castice: 'listi', barva: 'seda', napady: ['prace', 'terapie', 'blizci'], kdy: (a, b) => !a.flags.includes('insolvence') && b.flags.includes('insolvence'), udaje: () => ({ nad: 'Oddlužení', titul: 'Od nuly', text: 'Účty jsou prázdné a konečně i schránka. Horší už to být nemůže a lepší ano.' }) },
  umrti: { tise: true, ikona: 'svicka', scena: 'osoba', castice: 'listi', barva: 'seda', napady: ['blizci', 'terapie'], kdo: (a, b) => b.people.find((p) => !p.alive && ['father', 'mother', 'partner', 'child', 'sibling'].includes(p.role) && a.people.some((x) => x.id === p.id && x.alive)), udaje: (g, a, p) => ({ nad: 'Rozloučení', titul: `${p.firstName} ${p.lastName}`, text: { father: 'Hodinky po tátovi jdou pořád přesně. Nosíš je na druhé ruce, aby ses nedíval{|a} moc často.', mother: 'V lednici zůstala sklenice marmelády s jejím písmem. Neotevřeš ji ještě dlouho.', partner: 'Druhý hrnek zůstal viset vedle tvého. A ten tam zůstane.', child: 'Pro tohle čeština slovo nemá. Rodina je dnes u tebe a nikdo nemusí nic říkat.', sibling: 'Nikdo jiný už neví, kdo tehdy opravdu rozbil tu vázu. Teď to víš jen ty.' }[p.role], fakta: [`${ROLE_LABELS[p.role](p)}, ${yearsLabel(p.age)}`] }) },
};
const CHVIL_NAJEDNOU = 3;

function novaChvile(key, g, a, kdo = null) {
  const { nad, titul, text, fakta = [] } = CHVILE[key].udaje(g, a, kdo);
  return { id: newId(), key, vek: g.age, nad: fill(nad, g), titul: fill(titul, g), text: fill(text, g), fakta, kdo: kdo ? kdo.id : null };
}
function zachytChvile(a, b) {
  if (!b || b === a) return b;
  if (!a) return b.age === 0 ? { ...b, chvile: [{ id: newId(), key: 'narozeni', vek: 0, nad: `Rok ${rok(b)}`, titul: fill('{Narodil|Narodila} ses!', b), text: `${b.firstName} ${b.lastName}, ${b.city.name}. Celý život před tebou, zatím vleže a s dudlíkem.`, fakta: [], kdo: null }] } : b;
  if (b.dead) return b.chvile.length ? { ...b, chvile: [] } : b;
  if (a.generace !== b.generace) return { ...b, chvile: [{ id: newId(), key: 'generace', vek: b.age, nad: `${b.generace}. generace`, titul: 'Teď je řada na tobě', text: `Rodinu vede dál ${b.firstName}. Fotoalbum, příborník i všechny rozdělané spory jsou odteď tvoje.`, fakta: [yearsLabel(b.age), formatKc(b.money)], kdo: null }] };
  const nove = [];
  let videl = b.chvileVidel;
  Object.entries(CHVILE).forEach(([key, c]) => {
    const kdo = c.kdo ? c.kdo(a, b) : null;
    if (c.kdo ? !kdo : !c.kdy(a, b)) return;
    if (c.jednou) {
      const znacka = typeof c.jednou === 'function' ? `${key}-${c.jednou(b)}` : key;
      if (videl.includes(znacka)) return;
      videl = [...videl, znacka];
    }
    nove.push(novaChvile(key, b, a, kdo));
  });
  if (!nove.length) return b;
  // Smutné zprávy mají přednost, aby po nich nepřišly konfety až jako první
  const razene = [...nove].sort((x, y) => Number(Boolean(CHVILE[y.key].tise)) - Number(Boolean(CHVILE[x.key].tise)));
  return { ...b, chvile: [...b.chvile, ...razene.slice(0, CHVIL_NAJEDNOU)], chvileVidel: videl };
}
const vzhledChvile = (key) => CHVILE[key] || { narozeni: { ikona: 'narozeni', castice: 'balonky', barva: 'modra', napady: [] }, generace: { ikona: 'rod', castice: 'jiskry', barva: 'zluta', napady: ['blizci', 'prohlidka', 'prace'] } }[key];
const zavriChvili = (g) => ({ ...g, chvile: g.chvile.slice(1) });

/* --- Minihry --- volba 0 = výhra, 1 = prohra, 2 = rozhodne náhoda */
function hraEvent(key) {
  const def = {
    houby: {
      hra: 'houby', title: 'V lese', text: 'Jehličí křupe a košík je zatím prázdný. Pod smrkem se něco leskne.', sance: (g) => 38 + g.stats.inteligence * 0.4,
      vyhra: ['Plný košík a ani jedna podezřelá. Smaženice nakrmila celý barák.', { stesti: 11, zdravi: 2, zazil: 'houbar' }], prohra: ['Smaženice měla zajímavou barvu a noc dlouhé trvání. Na houby teď chodíš jen do obchodu.', { zdravi: -8, stesti: -4 }],
    },
    gril: {
      hra: 'gril', title: 'U grilu', text: 'Uhlí je rozpálené, soused radí a šest klobás čeká na svou chvíli.', sance: (g) => 42 + g.stats.stesti * 0.25,
      vyhra: ['Zlatá kůrka, potlesk a soused poprvé v životě mlčel.', { stesti: 10, kamarad: 6, zazil: 'gril' }], prohra: ['Půlka byla syrová, půlka uhel. Zachránil to chleba s hořčicí.', { stesti: -3, zdravi: -2 }],
    },
    tanec: {
      hra: 'tanec', title: 'Na parketu', text: 'Číslo na zádech, kapela naladěná. Mistr zvedl prst: „Raz, dva, tři…“', sance: (g) => 18 + g.stats.zdravi * 0.45,
      vyhra: ['První místo! Pohár je plastový, potlesk ne.', { stesti: 12, zdravi: 4, vzhled: 3, flag: 'tanecni', zazil: 'valcik' }], prohra: ['Šlápl{|a} jsi na všechno kromě parketu. Porota ocenila odvahu.', { stesti: 1, zdravi: 2, flag: 'tanecni' }],
    },
    utek: {
      hra: 'bludiste', title: 'Útěk', text: 'Je pár minut po půlnoci. Mříž povolila, chodby jsou tmavé a někde vepředu svítí nouzový východ.', sance: (g) => 8 + g.stats.inteligence * 0.14 + g.stats.zdravi * 0.1,
      vyhra: ['Koš na prádlo, dodávka a svoboda! Jsi venku. Policie to ale nevzdá.', { utek: true, stesti: 20, flag: 'uprchlik' }], prohra: ['Chodba vyústila v kanceláři ředitele. Zrovna pil čaj. Trest se prodlužuje.', { utekNevysel: [1, 3], stesti: -12, zdravi: -5 }],
    },
    ridicak: {
      hra: 'autoskola', title: 'Zkouška v autoškole', text: 'Komisař si sedl dozadu, zapnul pás a ještě ho zkontroloval. Nejdřív test.', sance: (g) => 50 + g.stats.inteligence / 2,
      vyhra: ['Řidičák v kapse! Instruktor popřál hodně štěstí tobě i ostatním řidičům.', { stesti: 9, flag: 'ridicak' }], prohra: ['Tentokrát to nevyšlo. Kužel, který to odnesl, se uzdravuje.', { stesti: -6 }],
    },
    vyslech: {
      hra: 'vypoved', title: 'Alibi pod lampou', text: 'Alibi je na světě. Teď si ho ještě pamatuj déle než kriminalista.', sance: (g) => g.stats.inteligence * 0.7,
      vyhra: ['Alibi sedí na minutu. Teta z Berouna ho potvrdila i s jídelníčkem.', { dukazy: -26, zazil: 'alibi' }], prohra: ['Podle výpovědi jsi {byl|byla} na dvou místech najednou. A na jednom z nich zavírají v pondělí.', { dukazy: 24, stesti: -6 }],
    },
    urad: {
      hra: 'urad', title: 'Úřední den', text: 'Je osm ráno, v ruce máš složku a v kapse svačinu. Dnes získáš povolení, nebo zkušenost.', sance: (g) => 30 + g.stats.inteligence * 0.45,
      vyhra: ['Pět razítek a ani jedno křivě. Paní u posledního okénka se dokonce usmála. Možná.', { povoleni: true, stesti: 9 }], prohra: ['Chybí jedno razítko a kopie kopie. Osobně to letos už nepůjde, projektant by ale uměl zázraky.', { stesti: -6 }],
    },
    zamek: {
      hra: 'zamek', title: 'Zámek od vily', text: 'Tři kolíky, tenký drátek a sousedova kočka, která tě sleduje z parapetu.', sance: (g) => 25 + g.stats.inteligence / 3,
      vyhra: ['Cvak. Šperky, příbory a ani jeden otisk. Kočka mlčí.', { penize: [110000, 260000], stesti: -4, zlocin: 'vloupani' }], prohra: ['Drátek praskl a alarm má krásný čistý zvuk.', { stesti: -14, zlocin: 'vloupani', zatceni: 'vloupani' }],
    },
    penalty: {
      hra: 'penalty', title: 'Penalty', text: 'Ticho. Brankář si plácl do rukavic a tribuna přestala žvýkat.', sance: (g) => 20 + g.stats.zdravi / 2,
      vyhra: ['Gól! Tribuna se zvedla i s párkem v rohlíku. Tvoje jméno zpívají ještě na parkovišti.', { stesti: 16, popularita: 12, vzhled: 2, zazil: 'penalta' }], prohra: ['Brankář skočil správně. V kabině je ticho a někdo ti beze slova podal čaj.', { stesti: -11, popularita: -6 }],
    },
  }[key];
  if (!def) return undefined;
  return {
    id: `hra:${key}`, hra: def.hra, title: def.title, text: def.text, stitek: 'Tohle je na tobě',
    choices: [
      volba('Zvládnuto', vysledek(1, ...def.vyhra)), volba('Nevyšlo to', vysledek(1, ...def.prohra)),
      volba('Ponecháno náhodě', vysledek(def.sance, ...def.vyhra), vysledek((g) => 100 - def.sance(g), ...def.prohra)),
    ],
  };
}

/* --- Dopady nových systémů --- */
const vysledekSporu = (g, jak) => {
  const { castka } = SPORY[g.spor.typ];
  if (jak === 'vyhra') return g.spor.strana === 'zaluju' ? castka : Math.round(castka * 0.3);
  if (jak === 'prohra') return g.spor.strana === 'zaluju' ? -Math.round(castka * 0.4) : -castka;
  return g.spor.strana === 'zaluju' ? Math.round(castka * 0.35) : -Math.round(castka * 0.35);
};
const upravZavislost = (klic, label) => (g, n) => posun(g, 'zavislost', klic, n, label, true);
Object.assign(FX_SYSTEMY, {
  osoba: (g, n) => {
    const p = osobaUdalosti(g);
    if (!p || !p.alive) return { g };
    const relation = clamp(p.relation + n);
    return { g: updatePerson(g, p.id, { relation }), zmena: relation === p.relation ? null : { label: `Vztah: ${p.firstName}`, delta: relation - p.relation } };
  },
  odejde: (g) => ({ g: getPartner(g) && getPartner(g).status === 'manzele' ? doFronty(g, 'rozvod') : endRelationship(g, '{jmeno} a ty už nejste pár. Klíče leží na botníku.') }),
  znovuSpolu: (g) => {
    const p = osobaUdalosti(g);
    return p && !getPartner(g) ? { g: updatePerson(g, p.id, { role: 'partner', status: 'chodime', relation: Math.max(58, p.relation) }), zmena: { label: 'Zase spolu', jenText: true } } : { g };
  },
  pujckaOsobe: (g, castka) => {
    const p = osobaUdalosti(g);
    return { g: { ...g, money: g.money - castka, pujcky: g.pujcky.some((x) => x.kdo === p.id) ? g.pujcky : [...g.pujcky, { kdo: p.id, castka, od: g.age }] }, zmena: { label: 'Půjčka', delta: -castka, money: true } };
  },
  hra: (g, key) => ({ g: { ...g, fronta: [`hra:${key}`, ...g.fronta] } }),
  utek: (g) => ({ g: { ...g, vezeni: null } }),
  utekNevysel: (g, n) => (g.vezeni ? { g: { ...g, vezeni: { zbyva: g.vezeni.zbyva + n, celkem: g.vezeni.celkem + n, chovani: 0 } }, zmena: { label: 'Trest v letech', delta: n, spatne: true } } : { g }),
  alkohol: upravZavislost('alkohol', 'Závislost na alkoholu'),
  automaty: upravZavislost('automaty', 'Závislost na hazardu'),
  spis: (g, key) => ({ g: { ...g, policie: { ...g.policie, spis: key } } }),
  vysetrovaniKonec: (g) => ({ g: { ...g, fronta: g.fronta.filter((id) => !id.startsWith('vysetrovani:')), policie: { ...g.policie, vysetrovani: null } } }),
  gangVstup: (g) => ({ g: { ...g, gang: { hodnost: 0, respekt: 18, uzemi: 0, roky: 0 } }, zmena: { label: 'Nový člen party', jenText: true } }),
  gangHodnost: (g) => {
    if (!g.gang) return { g };
    const next = { ...g, gang: { ...g.gang, hodnost: Math.min(GANG_HODNOSTI.length - 1, g.gang.hodnost + 1) } };
    return { g: next.gang.hodnost === GANG_HODNOSTI.length - 1 ? zazil(next, 'kmotr') : next, zmena: { label: gangTitul(next), jenText: true } };
  },
  gangKonec: (g) => ({ g: { ...g, gang: null } }),
  respekt: (g, n) => (g.gang ? posun(g, 'gang', 'respekt', n, 'Respekt') : { g }),
  uzemi: (g, n) => (g.gang ? { g: { ...g, gang: { ...g.gang, uzemi: clamp(g.gang.uzemi + n, 0, MAX_UZEMI) } }, zmena: { label: 'Území', delta: n } } : { g }),
  zeme: (g, key) => ({ g: g.procestovano.includes(key) ? g : { ...g, procestovano: [...g.procestovano, key] } }),
  stesk: (g, n) => (g.cizina ? posun(g, 'cizina', 'stesk', n, 'Stesk', true) : { g }),
  spor: (g, v) => ({ g: { ...g, spor: { typ: v.split(':')[0], strana: v.split(':')[1], dukazy: 45, faze: 0 } }, zmena: { label: 'Čeká tě soud', jenText: true } }),
  sporDukazy: (g, n) => (g.spor ? posun(g, 'spor', 'dukazy', n, 'Síla tvých důkazů') : { g }),
  sporKonec: (g, jak) => {
    if (!g.spor) return { g };
    const castka = vysledekSporu(g, jak);
    let next = { ...g, money: g.money + castka, spor: null };
    if (jak === 'vyhra') next = zazil(next, 'spor-vyhra');
    if (SPORY[g.spor.typ].rodina) next = { ...next, people: next.people.map((p) => (p.role === 'sibling' && p.alive ? { ...p, relation: clamp(p.relation + (jak === 'smir' ? 6 : -25)) } : p)) };
    return { g: next, zmena: { label: jak === 'smir' ? 'Vyrovnání' : 'Rozsudek', delta: castka, money: true } };
  },
  pece: (g, komu) => ({
    g: { ...g, people: g.people.map((p) => (p.role === 'child' && p.alive && p.age < 18 ? { ...p, vyzivne: komu === 'druha', relation: clamp(p.relation + { moje: 8, stridava: 3, druha: -12 }[komu]) } : p)) },
    zmena: { label: { moje: 'Děti jsou s tebou', stridava: 'Střídavá péče', druha: 'Děti o víkendech' }[komu], jenText: true },
  }),
});

/* --- Cesty do světa jsou obyčejné akce, jen se zapisují do pasu --- */
Object.entries(DESTINACE).forEach(([key, d]) => {
  AKCE[`cesta-${key}`] = {
    skupina: 'cesty', ikona: 'cesty', label: d.label, hint: '', cena: d.cena, min: 18, blok: (g) => (g.svet.udalost === 'pandemie' ? 'Hranice jsou zavřené' : maHotovo(g, 'cesta') ? 'Letos už dovolená proběhla' : g.flags.includes('uprchlik') ? 'Na hranicích visí tvoje fotka' : ''),
    outcomes: d.texts.map((text) => ({ w: 1, text, fx: { ...d.fx, zeme: key, dovolena: true } })),
  };
});
FX_SYSTEMY.dovolena = (g) => ({ g: oznac(g, 'cesta') });

/* --- Ukládání --- */
function nacti(key, vychozi) {
  try {
    return { ...vychozi, ...JSON.parse(window.localStorage.getItem(key)) };
  } catch (error) {
    return vychozi;
  }
}

function uloz(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* bez úložiště sbírka vydrží jen do zavření stránky */
  }
}

function loadGame() {
  try {
    const data = JSON.parse(window.localStorage.getItem(SAVE_KEY));
    if (!data || !data.stats || !Array.isArray(data.people) || !Array.isArray(data.log) || !data.school) return null;
    if (data.pending && !getEvent(data.pending.eventId)) data.pending = null;
    const nacteno = { ...NOVA_POLE(), flags: [], usedEvents: [], decisions: 0, dead: null, pending: null, ...data, yearly: { ...novyRok(), ...data.yearly }, kariera: data.kariera || (data.job && !JOBS[data.job.id].brigada ? data.job.id : null), version: SAVE_VERSION, loni: (data.loni || []).filter(znamyKrok), opakovani: [], people: data.people.map((p) => ({ ...p, rys: p.rys || pick(Object.keys(RYSY)) })), mazlicci: data.mazlicci || (data.flags && data.flags.includes('pes') ? [{ id: newId(), druh: 'pes', jmeno: 'Řízek', vek: 5, vztah: 75, zdravi: 85, rizek: true }] : []) };
    return doplnNajemniky(srovnejLidi(nacteno));
  } catch (error) {
    return null;
  }
}

function saveGame(g) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(g));
    return true;
  } catch (error) {
    return false;
  }
}

function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    /* úložiště není dostupné, není co mazat */
  }
}

/* =====================================================================================
   3) UI KOMPONENTY
   ===================================================================================== */

const GLOBAL_CSS = `
  html, body, #root { height: 100%; margin: 0; background: ${COLORS.pozadi}; }
  .zb-app { font-family: 'Geist', system-ui, -apple-system, 'Segoe UI', sans-serif; color-scheme: dark; font-variant-numeric: tabular-nums; -webkit-tap-highlight-color: transparent; }
  .zb-app button:focus-visible, .zb-app main:focus-visible { outline: 2px solid ${COLORS.text}; outline-offset: 2px; }
  .zb-app main:focus-visible { outline-offset: -2px; }
  .zb-app [tabindex="-1"]:focus { outline: none; }
  .zb-app .overflow-hidden { overflow: clip; }
  .zb-app h1, .zb-app h2 { letter-spacing: -.02em; text-wrap: balance; }
  .zb-app * { scrollbar-width: thin; scrollbar-color: ${COLORS.linka} transparent; }
  .zb-app li:last-child, .zb-app .zb-row:last-child { border-bottom-color: transparent; }
  @media (max-width: 389px) { .zb-stat { gap: 4px; font-size: 13px; } .zb-stat svg { display: none; } }
  @keyframes zb-up { from { transform: translateY(32px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-okno { from { transform: scale(.92); opacity: 0; } to { transform: none; opacity: 1; } }
  .zb-okno { animation: zb-okno .26s cubic-bezier(.2, .9, .3, 1.1); }
  @keyframes zb-fade { from { opacity: 0; } to { opacity: 1; } }
  .zb-up { animation: zb-up .3s cubic-bezier(.2, .8, .2, 1); }
  .zb-fade { animation: zb-fade .2s ease-out; }
  .zb-bar { transition: width .6s cubic-bezier(.2, .8, .2, 1), background-color .3s; }
  .zb-lista { scrollbar-width: none; }
  .zb-lista::-webkit-scrollbar { display: none; }
  .zb-press { transition: transform .12s, background-color .15s, opacity .15s; }
  .zb-press:active:not(:disabled) { transform: scale(.96); }
  @media (hover: hover) { .zb-press:hover:not(:disabled) { filter: brightness(1.12); } }
  @keyframes zb-radek { from { transform: translateY(12px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-slovo { from { transform: translateY(60%) rotate(5deg); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-skok { 0% { transform: scale(.4); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 80% { transform: scale(.97); } 100% { transform: none; opacity: 1; } }
  @keyframes zb-poskok { 0%, 100% { transform: none; } 35% { transform: scale(1.14) rotate(-4deg); } 65% { transform: scale(.96) rotate(2deg); } }
  @keyframes zb-cislo { from { transform: translateY(70%); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-prechod { 0% { transform: scale(.6); opacity: 0; } 30% { transform: none; opacity: .2; } 100% { transform: scale(1.35); opacity: 0; } }
  @keyframes zb-kruh { from { transform: scale(1); opacity: .5; } to { transform: scale(1.75); opacity: 0; } }
  @keyframes zb-tres { 0%, 100% { transform: none; } 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
  @keyframes zb-otaci { to { transform: rotate(360deg); } }
  @keyframes zb-dopadne { 0% { transform: translateY(-140px) rotate(-24deg); opacity: 0; } 60% { transform: translateY(5px) rotate(3deg); opacity: 1; } 100% { transform: none; opacity: 1; } }
  @keyframes zb-mrize { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
  @keyframes zb-vybuch { 0% { transform: translate(0, 0) scale(.2); opacity: 1; } 35% { transform: translate(var(--x), var(--y)) rotate(calc(var(--r) / 2)); opacity: 1; } 100% { transform: translate(calc(var(--x) * 1.2), calc(var(--y) + 420px)) rotate(var(--r)); opacity: 0; } }
  @keyframes zb-stoupa { 0% { transform: translateY(0); opacity: 0; } 12% { opacity: .6; } 80% { opacity: .5; } 100% { transform: translate(var(--x), -112vh); opacity: 0; } }
  @keyframes zb-pada { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .8; } 85% { opacity: .5; } 100% { transform: translate(var(--x), 108vh) rotate(var(--r)); opacity: 0; } }
  @keyframes zb-dycha { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
  .zb-radek { animation: zb-radek .4s cubic-bezier(.2, .8, .2, 1) backwards; }
  .zb-slovo { animation: zb-slovo .55s cubic-bezier(.2, .8, .2, 1) backwards; }
  .zb-skok { animation: zb-skok .6s cubic-bezier(.2, .8, .2, 1) backwards; }
  .zb-poskok { animation: zb-poskok .45s ease-out; }
  .zb-cislo { display: inline-block; animation: zb-cislo .35s cubic-bezier(.2, .8, .2, 1); }
  .zb-prechod { opacity: 0; animation: zb-prechod .8s ease-out; }
  .zb-kruh { opacity: 0; animation: zb-kruh .6s ease-out; }
  .zb-tres { animation: zb-tres .4s ease-out .1s; }
  .zb-paprsky { animation: zb-otaci 50s linear infinite; -webkit-mask-image: radial-gradient(closest-side, #000 25%, transparent); mask-image: radial-gradient(closest-side, #000 25%, transparent); }
  .zb-dopadne { animation: zb-dopadne .7s cubic-bezier(.3, .7, .3, 1) .35s backwards; }
  .zb-mrize { animation: zb-mrize .3s ease-in .45s backwards; }
  .zb-odznak { animation: zb-skok .5s cubic-bezier(.2, .8, .2, 1) .55s backwards; }
  .zb-vybuch, .zb-stoupa, .zb-pada { position: absolute; opacity: 0; }
  .zb-vybuch { top: 34%; animation: zb-vybuch linear; animation-timing-function: cubic-bezier(.15, .7, .5, 1); }
  .zb-stoupa { bottom: -80px; animation: zb-stoupa linear infinite; }
  .zb-pada { top: -40px; animation: zb-pada linear infinite; }
  .zb-hlas { animation: zb-up .5s cubic-bezier(.2, .8, .2, 1) .5s backwards; }
  .zb-dycha { animation: zb-dycha 2.6s ease-in-out infinite; }
  @media (prefers-reduced-motion: reduce) { .zb-app *, .zb-app *::before { animation: none !important; transition: none !important; } .zb-castice { display: none; } }
`;

const statColor = (v) => (v > 60 ? COLORS.zelena : v >= 30 ? COLORS.zluta : COLORS.cervena);

const UNIFORMY = {
  policista: { barva: '#1f3a5f', typ: 'uniforma' }, vojak: { barva: '#4d5a3a', typ: 'uniforma' }, lekar: { barva: '#eef2f4', typ: 'plast' }, kuchar: { barva: '#f1f1ee', typ: 'plast' },
  automechanik: { barva: '#31507a', typ: 'monterky' }, elektrikar: { barva: '#7a4a1f', typ: 'monterky' }, svarec: { barva: '#3d4148', typ: 'monterky' }, truhlar: { barva: '#5b4a2e', typ: 'monterky' }, zednik: { barva: '#6a6d73', typ: 'monterky' },
  hasic: { barva: '#7c2420', typ: 'uniforma' }, straznik: { barva: '#24485c', typ: 'uniforma' }, pilot: { barva: '#1b2436', typ: 'uniforma' }, strojvedouci: { barva: '#2b3a55', typ: 'uniforma' }, sestra: { barva: '#cfe6ea', typ: 'plast' }, zachranar: { barva: '#b5482f', typ: 'uniforma' }, lekarnik: { barva: '#eef2f4', typ: 'plast' }, veterinar: { barva: '#dcebdd', typ: 'plast' }, vedec: { barva: '#eef2f4', typ: 'plast' }, notar: { barva: '#24272e', typ: 'sako' },
  instalater: { barva: '#31507a', typ: 'monterky' }, manazer: { barva: '#2c3240', typ: 'sako' }, pravnik: { barva: '#24272e', typ: 'sako' }, makler: { barva: '#3a4356', typ: 'sako' },
};

function Avatar({ gender, age, look, mood = 70, dead = false, size = 64, prace = null, vezen = false }) {
  const uid = useRef(`av${newId()}`).current;
  const p = podoba(look);
  const male = gender === 'm';
  const stage = age < 3 ? 'baby' : age < 12 ? 'child' : age < 18 ? 'teen' : age < 64 ? 'adult' : 'senior';
  const dite = stage === 'baby' || stage === 'child';
  const seda = stage === 'senior' ? 1 : age > 44 ? (age - 44) / 26 : 0;
  const vlasy = seda >= 1 ? '#d6d5d1' : seda > 0.35 ? '#8f8b86' : p.hair;
  const vlasyTma = odstin(vlasy, -0.32);
  const vlasySvetlo = odstin(vlasy, 0.24);
  const kuze = p.skin;
  const kuzeTma = odstin(kuze, -0.2);
  const kuzeStin = odstin(kuze, -0.36);

  // Rozměry obličeje: t = temeno, b = brada, w = půl šířky lící, j = půl šířky čelisti, k = půl šířky brady
  const [w0, j0, k0] = [[18.6, 13.4, 5], [20.2, 16.6, 7.5], [19.2, 16.8, 8.5], [19.6, 11.8, 4]][p.tvar];
  const r = {
    baby: { t: 24, b: 77, w: 26, j: 24, k: 12 }, child: { t: 25, b: 71.5, w: w0 + 1.6, j: j0 + 2, k: k0 + 1.5 }, teen: { t: 23, b: 72.5, w: w0, j: j0 + (male ? 0.6 : -0.4), k: k0 },
    adult: { t: 21, b: 74, w: w0, j: j0 + (male ? 1.6 : -0.8), k: k0 + (male ? 1 : -0.6) }, senior: { t: 21.5, b: 74, w: w0, j: j0 + 1.2, k: k0 + 0.6 },
  }[stage];
  const ob = stage === 'baby' ? 14 : 9;
  const L = 50 - r.w;
  const R = 50 + r.w;
  const s = r.t + (r.b - r.t) * 0.46;
  const oblicej = `M50 ${r.t} C${50 + r.w * 0.72} ${r.t} ${R} ${r.t + ob} ${R} ${s} C${R} ${s + 12} ${50 + r.j + 2.5} ${r.b - 9} ${50 + r.k} ${r.b - 1.8} Q50 ${r.b + 1.4} ${50 - r.k} ${r.b - 1.8} C${50 - r.j - 2.5} ${r.b - 9} ${L} ${s + 12} ${L} ${s} C${L} ${r.t + ob} ${50 - r.w * 0.72} ${r.t} 50 ${r.t} Z`;
  const oy = stage === 'baby' ? s + 6.5 : stage === 'child' ? s + 3.4 : s + 2;
  const ox = stage === 'baby' ? 10.8 : dite ? 8.8 : 8;
  const ow = (stage === 'baby' ? 5.2 : dite ? 4.5 : 4.2) + (p.oci === 1 ? 0.4 : 0);
  const oh = (stage === 'baby' ? 5 : dite ? 3.9 : male ? 2.7 : 3.1) + (p.oci === 1 ? 0.5 : p.oci === 2 ? -0.4 : 0) - (stage === 'senior' ? 0.5 : 0);
  const ny = oy + (dite ? 7 : 9.6);
  const uy = ny + (stage === 'baby' ? 6 : dite ? 6.4 : 6.6);
  const smutny = mood < 30;
  const vesely = mood > 60;
  const nadseny = mood > 82;
  const id = (x) => `${uid}${x}`;
  const url = (x) => `url(#${uid}${x})`;

  /* --- Vlasy --- */
  const u = p.ucesNovy;
  const ples = stage === 'senior' && male && u % 2 === 1;
  const kudrny = (body, polomer) => body.map(([x, y, q = 1], i) => <circle key={i} cx={x} cy={y} r={polomer * q} />);
  const t = r.t;
  let vzadu = null;
  let vpredu = null;
  let prameny = '';
  if (stage === 'baby') {
    vpredu = <path d={`M${L + 7} ${t + 7} C${L + 12} ${t - 3} ${R - 12} ${t - 4} ${R - 7} ${t + 7} C58 ${t + 2} 56 ${t + 5} 51 ${t + 6} C47 ${t + 3} 42 ${t + 3} ${L + 7} ${t + 7} Z M48 ${t + 1} C43 ${t - 5} 49 ${t - 10} 54 ${t - 6} C57 ${t - 3} 53 ${t} 51 ${t - 2} C54 ${t + 1} 52 ${t + 3} 48 ${t + 1} Z`} />;
  } else if (male) {
    if (ples) {
      vpredu = <path d={`M${L - 1} ${s + 3} C${L - 3} ${s - 8} ${L} ${t + 11} ${L + 4} ${t + 9} C${L + 3} ${s - 6} ${L + 3} ${s - 2} ${L + 2} ${s + 3} Z M${R + 1} ${s + 3} C${R + 3} ${s - 8} ${R} ${t + 11} ${R - 4} ${t + 9} C${R - 3} ${s - 6} ${R - 3} ${s - 2} ${R - 2} ${s + 3} Z`} />;
    } else if (u === 0) {
      vpredu = <path d={`M${L - 1} ${s + 1} C${L - 4} ${t + 4} ${L + 6} ${t - 8} 49 ${t - 8} C${R - 4} ${t - 9} ${R + 5} ${t + 2} ${R + 1} ${s + 1} C${R - 1} ${s - 5} ${R - 2} ${t + 13} ${R - 5} ${t + 9} C${R - 14} ${t + 11} ${L + 17} ${t + 9} ${L + 10} ${t + 5} C${L + 5} ${t + 11} ${L + 2} ${s - 6} ${L - 1} ${s + 1} Z`} />;
      prameny = `M${L + 10} ${t + 4} C48 ${t - 4} 60 ${t - 4} ${R - 3} ${t + 5} M${L + 13} ${t + 1} C49 ${t - 6} 58 ${t - 6} ${R - 6} ${t} M${L + 2} ${t + 8} C${L + 4} ${t + 2} ${L + 7} ${t} ${L + 10} ${t - 1}`;
    } else if (u === 1) {
      vpredu = <path d={`M${L - 1} ${s + 1} C${L - 5} ${t + 8} ${L - 3} ${t} ${L + 2} ${t - 1} L${L + 1} ${t - 5} L${L + 8} ${t - 4} L${L + 10} ${t - 9} L46 ${t - 6} L52 ${t - 11} L56 ${t - 6} L64 ${t - 9} L${R - 3} ${t - 3} L${R + 3} ${t - 3} L${R + 1} ${t + 3} C${R + 4} ${t + 8} ${R + 2} ${s - 4} ${R + 1} ${s + 1} C${R - 1} ${s - 5} ${R - 2} ${t + 13} ${R - 4} ${t + 9} L${R - 9} ${t + 13} L57 ${t + 8} L51 ${t + 14} L46 ${t + 8} L40 ${t + 13} L${L + 5} ${t + 9} C${L + 2} ${t + 14} ${L + 1} ${s - 5} ${L - 1} ${s + 1} Z`} />;
      prameny = `M42 ${t - 4} L44 ${t + 5} M52 ${t - 6} L51 ${t + 6} M61 ${t - 4} L58 ${t + 4}`;
    } else if (u === 2) {
      vpredu = <g>{kudrny([[L + 1, s - 6, 0.8], [L + 1, t + 9], [L + 5, t + 2], [L + 12, t - 3], [50, t - 5, 1.05], [R - 12, t - 3], [R - 5, t + 2], [R - 1, t + 9], [R - 1, s - 6, 0.8], [L + 9, t + 6, 0.85], [45, t + 5, 0.9], [55, t + 5, 0.9], [R - 9, t + 6, 0.85]], 5.8)}</g>;
      prameny = `M${L + 4} ${t + 4} a4 4 0 0 1 6 -4 M44 ${t - 3} a5 5 0 0 1 8 -1 M58 ${t - 1} a4 4 0 0 1 6 3 M48 ${t + 6} a3 3 0 0 0 5 0`;
    } else if (u === 3) {
      vpredu = <path d={`M${L} ${s} C${L - 2} ${t + 12} ${L - 2} ${t + 4} ${L + 4} ${t + 1} C${L + 3} ${t - 8} 46 ${t - 14} 58 ${t - 11} C${R + 1} ${t - 9} ${R + 3} ${t + 2} ${R + 1} ${t + 8} C${R + 2} ${s - 6} ${R + 1} ${s - 3} ${R} ${s} C${R - 1} ${s - 6} ${R - 2} ${t + 11} ${R - 5} ${t + 7} C58 ${t + 5} 46 ${t + 7} ${L + 6} ${t + 7} C${L + 3} ${t + 12} ${L + 1} ${s - 6} ${L} ${s} Z`} />;
      prameny = `M${L + 7} ${t + 5} C${L + 9} ${t - 4} 50 ${t - 9} 60 ${t - 8} M44 ${t + 5} C46 ${t - 3} 56 ${t - 6} ${R - 4} ${t - 4} M54 ${t + 5} C57 ${t} 63 ${t - 1} ${R - 1} ${t + 2}`;
    } else if (u === 4) {
      vzadu = <path d={`M${L - 4} ${s} C${L - 5} ${t - 6} ${R + 5} ${t - 6} ${R + 4} ${s} C${R + 5} ${s + 12} ${R + 6} ${r.b - 6} ${R + 1} ${r.b} C${R - 6} ${r.b + 3} ${L + 6} ${r.b + 3} ${L - 1} ${r.b} C${L - 6} ${r.b - 6} ${L - 5} ${s + 12} ${L - 4} ${s} Z`} />;
      vpredu = <path d={`M${L - 3} ${s + 12} C${L - 7} ${t + 4} ${L + 5} ${t - 8} 50 ${t - 8} C${R - 5} ${t - 8} ${R + 7} ${t + 4} ${R + 3} ${s + 12} C${R - 1} ${s} ${R - 3} ${t + 12} 52 ${t + 3} C${L + 7} ${t + 9} ${L + 1} ${s - 4} ${L - 3} ${s + 12} Z`} />;
      prameny = `M52 ${t - 6} C${R - 9} ${t - 3} ${R - 1} ${t + 8} ${R + 1} ${s + 2} M49 ${t - 6} C${L + 9} ${t - 3} ${L + 1} ${t + 8} ${L - 1} ${s + 2} M51 ${t - 5} L52 ${t + 2}`;
    } else {
      vpredu = <path d={`M${L} ${s - 1} C${L - 3} ${t + 4} ${L + 7} ${t - 4} 50 ${t - 4} C${R - 7} ${t - 4} ${R + 3} ${t + 4} ${R} ${s - 1} C${R - 1} ${s - 7} ${R - 2} ${t + 12} ${R - 5} ${t + 8} C${R - 12} ${t + 6} ${L + 12} ${t + 6} ${L + 5} ${t + 8} C${L + 2} ${t + 12} ${L + 1} ${s - 7} ${L} ${s - 1} Z`} opacity=".93" />;
    }
  } else {
    const ofina = u === 1 || u === 4;
    if (u === 0) vzadu = <path d={`M${L - 4} ${s} C${L - 6} ${t - 8} ${R + 6} ${t - 8} ${R + 4} ${s} C${R + 6} ${s + 16} ${R + 6} ${r.b + 6} ${R + 4} 92 C${R - 4} 95 ${L + 4} 95 ${L - 4} 92 C${L - 6} ${r.b + 6} ${L - 6} ${s + 16} ${L - 4} ${s} Z`} />;
    if (u === 1) vzadu = <path d={`M${L - 4} ${s} C${L - 6} ${t - 8} ${R + 6} ${t - 8} ${R + 4} ${s} C${R + 6} ${s + 10} ${R + 6} ${r.b - 8} ${R + 4} ${r.b - 1} C${R - 2} ${r.b + 3} ${L + 2} ${r.b + 3} ${L - 4} ${r.b - 1} C${L - 6} ${r.b - 8} ${L - 6} ${s + 10} ${L - 4} ${s} Z`} />;
    if (u === 2) vzadu = <g><circle cx="50" cy={t - 9} r="8.5" /><path d={`M${L - 1} ${s} C${L - 3} ${t - 4} ${R + 3} ${t - 4} ${R + 1} ${s} C${R} ${s + 8} ${L} ${s + 8} ${L - 1} ${s} Z`} /></g>;
    if (u === 3) vzadu = <path d={`M${L - 4} ${s} C${L - 7} ${t - 9} ${R + 7} ${t - 9} ${R + 4} ${s} C${R + 10} ${s + 7} ${R + 2} ${s + 14} ${R + 8} ${s + 21} C${R + 12} ${s + 28} ${R + 5} ${s + 33} ${R + 9} ${dite ? 82 : 92} C${R} 96 ${L} 96 ${L - 9} ${dite ? 82 : 92} C${L - 5} ${s + 33} ${L - 12} ${s + 28} ${L - 8} ${s + 21} C${L - 2} ${s + 14} ${L - 10} ${s + 7} ${L - 4} ${s} Z`} />;
    if (u === 4) vzadu = dite ? <g><path d={`M${L + 1} ${s - 4} C${L - 14} ${s - 8} ${L - 15} ${s + 14} ${L - 7} ${s + 22} C${L - 6} ${s + 12} ${L - 1} ${s + 8} ${L + 1} ${s - 4} Z`} /><path d={`M${R - 1} ${s - 4} C${R + 14} ${s - 8} ${R + 15} ${s + 14} ${R + 7} ${s + 22} C${R + 6} ${s + 12} ${R + 1} ${s + 8} ${R - 1} ${s - 4} Z`} /></g>
      : <path d={`M${R - 8} ${t + 1} C${R + 12} ${t - 6} ${R + 16} ${s + 4} ${R + 9} ${s + 20} C${R + 8} ${s + 28} ${R + 4} ${s + 32} ${R + 2} ${s + 34} C${R + 5} ${s + 20} ${R + 3} ${s + 6} ${R - 8} ${t + 10} Z`} />;
    if (u === 5) vzadu = <g>{kudrny([[L - 3, s - 6], [L - 5, s + 3], [L - 5, s + 12], [L - 2, s + 20], [R + 3, s - 6], [R + 5, s + 3], [R + 5, s + 12], [R + 2, s + 20], [L + 4, t], [50, t - 5, 1.2], [R - 4, t]], 7.4)}</g>;
    if (u === 5) {
      vpredu = <g>{kudrny([[L + 2, t + 9], [L + 7, t + 3], [L + 14, t - 1], [50, t - 1, 1.05], [R - 14, t - 1], [R - 7, t + 3], [R - 2, t + 9], [45, t + 5, 0.8], [56, t + 5, 0.8]], 5.7)}</g>;
      prameny = `M${L + 5} ${t + 5} a4 4 0 0 1 6 -4 M45 ${t - 1} a5 5 0 0 1 8 -1 M59 ${t + 1} a4 4 0 0 1 6 3 M${L - 6} ${s + 4} a4 4 0 0 0 4 5 M${R + 6} ${s + 4} a4 4 0 0 1 -4 5`;
    } else if (ofina) {
      vpredu = <path d={`M${L - 2} ${s + 6} C${L - 6} ${t} ${L + 6} ${t - 7} 50 ${t - 7} C${R - 6} ${t - 7} ${R + 6} ${t} ${R + 2} ${s + 6} C${R} ${s} ${R - 1} ${t + 17} ${R - 4} ${t + 14} C${R - 11} ${t + 16.5} 58 ${t + 14} 54 ${t + 15.5} C49 ${t + 16.5} 45 ${t + 14} 41 ${t + 15.5} C38 ${t + 16} ${L + 7} ${t + 15} ${L + 4} ${t + 14} C${L + 1} ${t + 17} ${L} ${s} ${L - 2} ${s + 6} Z`} />;
      prameny = `M42 ${t - 5} C39 ${t + 2} 39 ${t + 9} 40 ${t + 14} M50 ${t - 6} C49 ${t + 2} 49 ${t + 9} 49 ${t + 15} M58 ${t - 5} C60 ${t + 2} 60 ${t + 9} 59 ${t + 14}`;
    } else if (u === 2) {
      vpredu = <path d={`M${L - 1} ${s} C${L - 4} ${t} ${L + 7} ${t - 6} 50 ${t - 6} C${R - 7} ${t - 6} ${R + 4} ${t} ${R + 1} ${s} C${R - 2} ${s - 8} ${R - 5} ${t + 9} 50 ${t + 5} C${L + 5} ${t + 9} ${L + 2} ${s - 8} ${L - 1} ${s} Z`} />;
      prameny = `M50 ${t - 4} C${L + 11} ${t} ${L + 4} ${t + 6} ${L + 2} ${s - 5} M50 ${t - 4} C${R - 11} ${t} ${R - 4} ${t + 6} ${R - 2} ${s - 5} M50 ${t - 5} V${t + 4} M46 ${t - 15} C51 ${t - 17} 55 ${t - 12} 54 ${t - 7}`;
    } else {
      vpredu = <path d={`M${L - 3} ${s + 13} C${L - 8} ${t + 2} ${L + 5} ${t - 8} 50 ${t - 8} C${R - 4} ${t - 8} ${R + 8} ${t + 2} ${R + 3} ${s + 13} C${R} ${s + 2} ${R - 2} ${t + 15} 57 ${t + 2} C49 ${t + 12} ${L + 5} ${t + 13} ${L + 2} ${s - 1} C${L} ${s + 4} ${L - 1} ${s + 8} ${L - 3} ${s + 13} Z`} />;
      prameny = `M57 ${t - 5} C48 ${t + 4} ${L + 8} ${t + 6} ${L + 1} ${s - 4} M53 ${t - 7} C44 ${t} ${L + 5} ${t + 3} ${L - 1} ${s + 1} M59 ${t - 5} C${R - 6} ${t + 1} ${R - 1} ${t + 10} ${R + 1} ${s + 3}`;
    }
  }

  /* --- Oblečení --- */
  const uniforma = !dead && !vezen && stage !== 'baby' && stage !== 'child' && UNIFORMY[prace];
  const typ = vezen ? 'vezen' : uniforma ? uniforma.typ : dite ? (p.odev === 2 ? 'mikina' : 'tricko') : stage === 'teen' ? ['tricko', 'mikina'][p.odev % 2] : ['tricko', 'kosile', 'mikina', 'svetr', 'sako'][p.odev];
  const latka = vezen ? '#d97a2b' : uniforma ? uniforma.barva : typ === 'sako' ? odstin(p.shirt, -0.55) : p.shirt;
  const sirka = stage === 'baby' ? 27 : stage === 'child' ? 31 : male ? 42 : 36;
  const ramena = `M${50 - sirka} 101 C${50 - sirka + 1} 88 ${50 - sirka * 0.72} 84 ${50 - sirka * 0.36} 80.5 C44 ${dite ? 79 : 78} 56 ${dite ? 79 : 78} ${50 + sirka * 0.36} 80.5 C${50 + sirka * 0.72} 84 ${50 + sirka - 1} 88 ${50 + sirka} 101 Z`;
  const krk = male && !dite ? 8.4 : dite ? 6.4 : 6.8;
  const usta = nadseny ? 'usmev' : vesely ? 'mirny' : smutny ? 'smutek' : 'klid';
  const rty = male || dite ? odstin(kuze, -0.33) : '#c4545a';
  const vrasky = stage === 'senior' ? 0.5 : age > 48 ? 0.26 : 0;
  const maVousy = male && age >= 20 && p.vousy > 0;

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Podobizna postavy" className="block rounded-full" style={{ flex: 'none', filter: dead ? 'grayscale(1)' : 'none' }}>
      <defs>
        <clipPath id={id('c')}><circle cx="50" cy="50" r="50" /></clipPath>
        <clipPath id={id('f')}><path d={oblicej} /></clipPath>
        <clipPath id={id('t')}><path d={ramena} /></clipPath>
        <linearGradient id={id('b')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={POZADI_HLAV[p.pozadi][0]} /><stop offset="1" stopColor={POZADI_HLAV[p.pozadi][1]} /></linearGradient>
        <linearGradient id={id('k')} x1="0.15" y1="0" x2="0.95" y2="0.9"><stop offset="0" stopColor={odstin(kuze, 0.16)} /><stop offset=".5" stopColor={kuze} /><stop offset="1" stopColor={kuzeTma} /></linearGradient>
        <linearGradient id={id('h')} x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stopColor={vlasySvetlo} /><stop offset=".42" stopColor={vlasy} /><stop offset="1" stopColor={vlasyTma} /></linearGradient>
        <linearGradient id={id('o')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={odstin(latka, 0.1)} /><stop offset="1" stopColor={odstin(latka, -0.28)} /></linearGradient>
        <radialGradient id={id('l')}><stop offset="0" stopColor="#e4574d" stopOpacity={dite ? 0.42 : male ? 0.16 : 0.27} /><stop offset="1" stopColor="#e4574d" stopOpacity="0" /></radialGradient>
      </defs>
      <g clipPath={url('c')}>
        <rect width="100" height="100" fill={url('b')} />
        {vzadu && <g fill={vlasyTma}>{vzadu}</g>}
        {/* krk a oblečení */}
        <path d={`M${50 - krk} ${r.b - 12} L${50 - krk - 0.6} 81 Q50 91 ${50 + krk + 0.6} 81 L${50 + krk} ${r.b - 12} Z`} fill={kuze} />
        <path d={`M${50 - krk} ${r.b - 7} Q50 ${r.b + 9} ${50 + krk} ${r.b - 7} L${50 + krk + 0.3} ${r.b + 4} Q50 ${r.b + 11} ${50 - krk - 0.3} ${r.b + 1} Z`} fill={kuzeStin} opacity=".5" />
        <path d={ramena} fill={url('o')} />
        <path d={`M${50 - krk - 2.5} 80 Q50 ${typ === 'sako' || typ === 'kosile' || typ === 'plast' ? 97 : 91} ${50 + krk + 2.5} 80 L${50 + krk} 77 L${50 - krk} 77 Z`} fill={kuze} />
        <path d={`M${50 - krk} 79 Q50 87 ${50 + krk} 79 L${50 + krk} 76 L${50 - krk} 76 Z`} fill={kuzeStin} opacity=".28" />
        <g clipPath={url('t')}>
          {typ === 'tricko' && <path d={`M${50 - krk - 3} 79.5 Q50 93 ${50 + krk + 3} 79.5`} fill="none" stroke={odstin(latka, -0.3)} strokeWidth="1.8" />}
          {typ === 'svetr' && <g fill="none" stroke={odstin(latka, 0.22)}><path d={`M${50 - krk - 3} 80 Q50 93 ${50 + krk + 3} 80`} strokeWidth="3.4" /><path d="M8 95 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3 l4 3 l4 -3" strokeWidth="1.3" opacity=".75" /></g>}
          {typ === 'mikina' && <g><path d={`M${50 - krk - 8} 83 C${50 - krk - 4} 77 ${50 - krk} 78 ${50 - krk - 1} 80 Q50 95 ${50 + krk + 1} 80 C${50 + krk} 78 ${50 + krk + 4} 77 ${50 + krk + 8} 83 Q50 103 ${50 - krk - 8} 83 Z`} fill={odstin(latka, -0.2)} /><path d="M45 91 V99 M55 91 V99" stroke="#f4f4f5" strokeWidth="1.2" strokeLinecap="round" /></g>}
          {(typ === 'kosile' || typ === 'monterky') && <g><path d={`M${50 - krk - 1.5} 78 L50 90 L43 96 L${50 - krk - 6} 82 Z M${50 + krk + 1.5} 78 L50 90 L57 96 L${50 + krk + 6} 82 Z`} fill={odstin(latka, 0.18)} stroke={odstin(latka, -0.3)} strokeWidth=".5" /><path d="M50 91 V101" stroke={odstin(latka, -0.34)} strokeWidth=".8" /><circle cx="50" cy="96" r=".9" fill={odstin(latka, 0.6)} />{typ === 'monterky' && <path d="M31 84 L35 101 M69 84 L65 101" stroke="#e8b93c" strokeWidth="3.4" />}</g>}
          {typ === 'sako' && <g><path d={`M${50 - krk - 1} 79 L50 97 L${50 + krk + 1} 79 L60 101 L40 101 Z`} fill="#f4f4f2" />{male && <path d="M48.3 91 L51.7 91 L53 101 L47 101 Z M48 88.5 L52 88.5 L51.5 91.5 L48.5 91.5 Z" fill={p.shirt} />}<path d={`M${50 - krk - 3} 79 L46 101 L32 101 L${50 - krk - 10} 85 Z M${50 + krk + 3} 79 L54 101 L68 101 L${50 + krk + 10} 85 Z`} fill={odstin(latka, 0.12)} stroke={odstin(latka, -0.4)} strokeWidth=".5" /></g>}
          {typ === 'plast' && <g><path d={`M${50 - krk - 1} 79 L50 96 L${50 + krk + 1} 79 L58 101 L42 101 Z`} fill="#8fb8cf" /><path d={`M${50 - krk - 3} 79 L47 101 L33 101 L${50 - krk - 9} 84 Z M${50 + krk + 3} 79 L53 101 L67 101 L${50 + krk + 9} 84 Z`} fill="#fff" stroke="#b9c3c9" strokeWidth=".6" />{prace === 'lekar' && <path d="M37 82 C35 96 43 98 43 92 M63 82 C65 94 60 97 60 99" fill="none" stroke="#3f4a52" strokeWidth="1.6" />}</g>}
          {typ === 'uniforma' && <g><path d={`M${50 - krk - 2} 78 L50 89 L43 94 L${50 - krk - 7} 82 Z M${50 + krk + 2} 78 L50 89 L57 94 L${50 + krk + 7} 82 Z`} fill={odstin(latka, 0.16)} /><path d="M50 89 V101" stroke={odstin(latka, -0.4)} /><path d="M20 86 L31 83 L32 86 L21 89.5 Z M80 86 L69 83 L68 86 L79 89.5 Z" fill="#e0b84a" /><path d="M66 92 l1.3 2.6 2.8 .3 -2 2 .5 2.8 -2.6 -1.3 -2.6 1.3 .5 -2.8 -2 -2 2.8 -.3 Z" fill="#e0b84a" /></g>}
          {typ === 'vezen' && <path d={`M${50 - krk - 3} 79.5 Q50 93 ${50 + krk + 3} 79.5`} fill="none" stroke="#8f4a14" strokeWidth="2" />}
          <path d={`M${50 + sirka * 0.45} 80 C${50 + sirka * 0.6} 90 ${50 + sirka * 0.55} 96 ${50 + sirka * 0.5} 101 L100 101 L100 80 Z`} fill="#000" opacity=".13" />
        </g>
        {!male && stage !== 'baby' && [0, 3].includes(u) && <g fill={url('h')}><path d={`M${L - 3} ${s + 4} C${L - 7} ${s + 20} ${L - 7} 84 ${L - 8} 101 L${L + 7} 101 C${L + 8} 88 ${L + 2} 80 ${L + 2.5} 72 C${L + 2} ${s + 22} ${L + 1} ${s + 14} ${L - 3} ${s + 4} Z`} /><path d={`M${R + 3} ${s + 4} C${R + 7} ${s + 20} ${R + 7} 84 ${R + 8} 101 L${R - 7} 101 C${R - 8} 88 ${R - 2} 80 ${R - 2.5} 72 C${R - 2} ${s + 22} ${R - 1} ${s + 14} ${R + 3} ${s + 4} Z`} /></g>}
        {/* uši */}
        {[[L, -1], [R, 1]].map(([x, z]) => <g key={z}><ellipse cx={x + z * 0.8} cy={oy + 2.4} rx="3.4" ry="5" fill={z < 0 ? kuze : kuzeTma} /><path d={`M${x + z * 1.8} ${oy - 0.4} q${z * 1.6} 2.4 ${-z * 0.4} 4.6`} fill="none" stroke={kuzeStin} strokeWidth=".9" strokeLinecap="round" opacity=".7" />{!male && !dite && p.oci !== 2 && <circle cx={x + z * 1.4} cy={oy + 7.6} r="1.2" fill="#f0cf6a" />}</g>)}
        {/* obličej */}
        <path d={oblicej} fill={url('k')} />
        <g clipPath={url('f')}>
          <path d={`M${R + 2} ${t} L${R + 2} ${r.b + 4} L48 ${r.b + 4} C${R - 8} ${r.b - 8} ${R - 3} ${s + 8} ${R - 4} ${t} Z`} fill={kuzeStin} opacity=".2" />
          <circle cx={50 - ox - 4} cy={ny + 1} r={dite ? 7.5 : 7} fill={url('l')} /><circle cx={50 + ox + 4} cy={ny + 1} r={dite ? 7.5 : 7} fill={url('l')} />
          {p.pihy && <g fill={odstin(kuze, -0.42)} opacity=".6">{[[-12, 0], [-9, 1.6], [-14, 2.4], [-6.5, -0.4], [12, 0], [9, 1.6], [14, 2.4], [6.5, -0.4]].map(([x, y]) => <circle key={x} cx={50 + x} cy={ny - 1.6 + y} r=".62" />)}</g>}
          {maVousy && p.vousy === 1 && <path d={`M${L} ${ny - 2} C${L + 3} ${ny + 5} 42 ${ny + 1} 50 ${ny + 2.6} C58 ${ny + 1} ${R - 3} ${ny + 5} ${R} ${ny - 2} V${r.b + 4} H${L} Z`} fill={vlasyTma} opacity=".3" />}
          {maVousy && p.vousy === 4 && <path d={`M${L - 1} ${oy + 2} C${L + 2} ${ny + 3} ${L + 5} ${ny + 5} 41 ${ny + 3.6} C45 ${ny + 1.6} 48 ${ny + 1.8} 50 ${ny + 2.6} C52 ${ny + 1.8} 55 ${ny + 1.6} 59 ${ny + 3.6} C${R - 5} ${ny + 5} ${R - 2} ${ny + 3} ${R + 1} ${oy + 2} V${r.b + 4} H${L - 1} Z`} fill={url('h')} />}
          {maVousy && p.vousy === 3 && <path d={`M43 ${uy + 4} Q50 ${uy + 2} 57 ${uy + 4} L56 ${r.b + 3} H44 Z`} fill={url('h')} />}
          {vpredu && !dead && <path d={`M${L} ${t + 6} H${R} V${t + 13} Q50 ${t + 18} ${L} ${t + 13} Z`} fill={kuzeStin} opacity={ples || stage === 'baby' ? 0 : 0.16} />}
        </g>
        {maVousy && p.vousy === 4 && <path d={`M${50 - r.k - 5} ${r.b - 5} Q50 ${r.b + 8} ${50 + r.k + 5} ${r.b - 5} Q50 ${r.b + 1} ${50 - r.k - 5} ${r.b - 5} Z`} fill={vlasyTma} />}
        {vrasky > 0 && <g fill="none" stroke={kuzeStin} strokeWidth=".9" strokeLinecap="round" opacity={vrasky + 0.15}>
          <path d={`M${50 - ox - 6.6} ${oy + 1} l-2.6 -1.2 M${50 - ox - 6.4} ${oy + 2.6} l-2.6 .6 M${50 + ox + 6.6} ${oy + 1} l2.6 -1.2 M${50 + ox + 6.4} ${oy + 2.6} l2.6 .6 M${50 - ox - 2.6} ${oy + 5} q2.8 1.5 5.4 .2 M${50 + ox + 2.6} ${oy + 5} q-2.8 1.5 -5.4 .2 M42 ${ny + 1} Q39.5 ${ny + 4} 40.5 ${uy + 1} M58 ${ny + 1} Q60.5 ${ny + 4} 59.5 ${uy + 1}`} />
          {stage === 'senior' && <path d={`M42 ${t + 11} Q50 ${t + 9.6} 58 ${t + 11} M43 ${t + 14} Q50 ${t + 12.8} 57 ${t + 14}`} />}
        </g>}
        {/* oči */}
        {[-1, 1].map((z) => {
          const x = 50 + z * ox;
          const horni = `M${x - ow} ${oy + 0.5} Q${x - z * 0.4} ${oy - oh * 1.75} ${x + ow} ${oy + (z > 0 ? -0.4 : 0.5)}`;
          return dead ? <path key={z} d={`M${x - ow} ${oy} Q${x} ${oy + 3} ${x + ow} ${oy}`} fill="none" stroke="#2b2320" strokeWidth="1.5" strokeLinecap="round" /> : (
            <g key={z}>
              <path d={`${horni} Q${x} ${oy + oh * 1.55} ${x - ow} ${oy + 0.5} Z`} fill="#fbfaf8" />
              <clipPath id={id(`e${z}`)}><path d={`${horni} Q${x} ${oy + oh * 1.55} ${x - ow} ${oy + 0.5} Z`} /></clipPath>
              <g clipPath={url(`e${z}`)}>
                <circle cx={x} cy={oy - 0.1} r={oh * 0.98} fill={odstin(p.eyes, -0.45)} /><circle cx={x} cy={oy} r={oh * 0.8} fill={p.eyes} /><circle cx={x} cy={oy + oh * 0.3} r={oh * 0.45} fill={odstin(p.eyes, 0.3)} opacity=".7" />
                <circle cx={x} cy={oy - 0.1} r={oh * 0.42} fill="#14100e" /><path d={`M${x - ow} ${oy - oh * 1.2} H${x + ow} V${oy - oh * 0.55} H${x - ow} Z`} fill="#000" opacity=".16" />
              </g>
              <circle cx={x - oh * 0.32} cy={oy - oh * 0.38} r={oh * 0.26} fill="#fff" />
              <path d={horni} fill="none" stroke="#2a1f1b" strokeWidth={male || dite ? 1.1 : 1.5} strokeLinecap="round" />
              {!male && stage !== 'baby' && <path d={`M${x + z * ow} ${oy} l${z * 1.8} -1.5 M${x + z * ow * 0.7} ${oy - oh * 0.72} l${z * 1.2} -1.6`} stroke="#2a1f1b" strokeWidth=".9" strokeLinecap="round" />}
              {!dite && <path d={`M${x - ow * 0.86} ${oy - oh * 1.15} Q${x} ${oy - oh * 1.85} ${x + ow * 0.86} ${oy - oh * 1.15}`} fill="none" stroke={kuzeStin} strokeWidth=".7" opacity=".6" />}
            </g>
          );
        })}
        {/* obočí */}
        <g fill={stage === 'baby' ? kuzeStin : seda > 0.35 ? vlasyTma : odstin(p.hair, -0.2)} opacity={stage === 'baby' ? 0.55 : 0.95}>
          {[-1, 1].map((z) => {
            const v = male ? 2.1 : 1.35;
            const vnitrni = 50 + z * (ox - ow + 0.2);
            const vnejsi = 50 + z * (ox + ow + 1);
            const y = oy - oh - (dite ? 4 : 3.7);
            const y1 = y + (smutny ? -1.6 : 0.5);
            const y2 = y + (smutny ? 1.3 : 0.7);
            return <path key={z} d={`M${vnitrni} ${y1} Q${50 + z * ox} ${y - 1.7} ${vnejsi} ${y2} Q${50 + z * ox} ${y - 1.7 + v} ${vnitrni} ${y1 + v} Z`} />;
          })}
        </g>
        {/* nos */}
        <g fill="none" strokeLinecap="round">
          {!dite && <path d={`M${51.6 + (p.nos === 2 ? 0.6 : 0)} ${oy + 1} C52 ${oy + 4} ${53.4 + p.nos * 0.5} ${ny - 3} ${53 + p.nos * 0.5} ${ny - 0.6}`} stroke={kuzeStin} strokeWidth="1" opacity=".42" />}
          <path d={dite ? `M48 ${ny} Q50 ${ny + 1.6} 52 ${ny}` : `M${46.8 - p.nos * 0.4} ${ny - 0.6} Q${47 - p.nos * 0.3} ${ny + 1.4} 49 ${ny + 0.8} Q50 ${ny + 2} 51 ${ny + 0.8} Q${53 + p.nos * 0.3} ${ny + 1.4} ${53.2 + p.nos * 0.4} ${ny - 0.6}`} stroke={kuzeStin} strokeWidth="1.15" opacity=".85" />
          <ellipse cx="49.4" cy={ny - 1.6} rx="1.3" ry=".9" fill="#fff" opacity=".28" />
        </g>
        {/* ústa */}
        {stage === 'baby' && !dead ? <g><path d={`M45.5 ${uy - 1} Q50 ${uy + (smutny ? -3 : 5.5)} 54.5 ${uy - 1} Q50 ${uy + (smutny ? 0 : 1)} 45.5 ${uy - 1} Z`} fill="#b8433f" /></g>
          : usta === 'usmev' && !dead ? (
            <g><path d={`M42.6 ${uy - 0.6} Q50 ${uy + 1} 57.4 ${uy - 0.6} Q55.5 ${uy + 6.2} 50 ${uy + 6.2} Q44.5 ${uy + 6.2} 42.6 ${uy - 0.6} Z`} fill="#7c2a2a" stroke={rty} strokeWidth="1.1" strokeLinejoin="round" /><path d={`M44 ${uy + 0.3} Q50 ${uy + 1.6} 56 ${uy + 0.3} Q55.2 ${uy + 2.7} 50 ${uy + 2.8} Q44.8 ${uy + 2.7} 44 ${uy + 0.3} Z`} fill="#fff" /><path d={`M46.5 ${uy + 5} Q50 ${uy + 3.4} 53.5 ${uy + 5} Q50 ${uy + 6.4} 46.5 ${uy + 5} Z`} fill="#d9686a" /></g>
          ) : (
            <g>
              <path d={{ mirny: `M43.5 ${uy} Q47 ${uy - 0.8} 48.6 ${uy - 0.4} Q50 ${uy + 0.4} 51.4 ${uy - 0.4} Q53 ${uy - 0.8} 56.5 ${uy} Q50 ${uy + 5.4} 43.5 ${uy} Z`, klid: `M44 ${uy + 0.6} Q47.5 ${uy - 1.2} 50 ${uy - 0.3} Q52.5 ${uy - 1.2} 56 ${uy + 0.6} Q50 ${uy + 3.4} 44 ${uy + 0.6} Z`, smutek: `M44 ${uy + 2.4} Q47.5 ${uy - 1} 50 ${uy - 0.2} Q52.5 ${uy - 1} 56 ${uy + 2.4} Q50 ${uy + 2.6} 44 ${uy + 2.4} Z`, usmev: `M43.5 ${uy} Q50 ${uy + 5.4} 56.5 ${uy} Z` }[usta]} fill={rty} />
              <path d={{ mirny: `M42.8 ${uy - 0.4} Q50 ${uy + 3.4} 57.2 ${uy - 0.4}`, klid: `M43.6 ${uy + 0.6} Q50 ${uy + 1.6} 56.4 ${uy + 0.6}`, smutek: `M43.6 ${uy + 2.8} Q50 ${uy - 0.4} 56.4 ${uy + 2.8}`, usmev: `M42.8 ${uy - 0.4} Q50 ${uy + 3.4} 57.2 ${uy - 0.4}` }[usta]} fill="none" stroke="#6b2622" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          )}
        {maVousy && (p.vousy === 2 || p.vousy === 3) && <path d={`M50 ${ny + 2.6} C46 ${ny + 1.6} 42 ${ny + 4} 40.5 ${uy + 1.6} C44 ${uy + 0.6} 47 ${uy - 0.8} 50 ${uy - 0.8} C53 ${uy - 0.8} 56 ${uy + 0.6} 59.5 ${uy + 1.6} C58 ${ny + 4} 54 ${ny + 1.6} 50 ${ny + 2.6} Z`} fill={url('h')} />}
        {/* vlasy vpředu */}
        {vpredu && <g fill={url('h')}>{vpredu}</g>}
        {prameny && !ples && <path d={prameny} fill="none" stroke={vlasySvetlo} strokeWidth="1" strokeLinecap="round" opacity=".55" />}
        {!male && u === 4 && stage !== 'baby' && (dite ? <g fill={p.shirt}><circle cx={L - 1} cy={s - 3} r="2.6" /><circle cx={R + 1} cy={s - 3} r="2.6" /></g> : <circle cx={R + 1} cy={t + 4} r="2.6" fill={p.shirt} />)}
        {/* brýle */}
        {(p.bryle || (stage === 'senior' && p.nos !== 1)) && stage !== 'baby' && (
          <g fill="#fff" fillOpacity=".1" stroke={stage === 'senior' ? '#8b6b3e' : '#26262b'} strokeWidth="1.3">
            <rect x={50 - ox - 6.2} y={oy - 4.8} width="12.4" height="10" rx={p.tvar === 2 ? 5 : 3} /><rect x={50 + ox - 6.2} y={oy - 4.8} width="12.4" height="10" rx={p.tvar === 2 ? 5 : 3} />
            <path d={`M${50 - ox + 6.2} ${oy - 1} q${ox - 6.2} -1.8 ${2 * (ox - 6.2)} 0 M${50 - ox - 6.2} ${oy - 1.6} L${L} ${oy - 0.6} M${50 + ox + 6.2} ${oy - 1.6} L${R} ${oy - 0.6}`} fill="none" />
          </g>
        )}
        {prace === 'policista' && uniforma && <g><path d={`M${L - 3} ${t + 6} C${L - 6} ${t - 8} 38 ${t - 14} 50 ${t - 14} C62 ${t - 14} ${R + 6} ${t - 8} ${R + 3} ${t + 6} Q50 ${t + 1} ${L - 3} ${t + 6} Z`} fill="#1f3a5f" /><path d={`M${L - 2} ${t + 6} Q50 ${t} ${R + 2} ${t + 6} L${R} ${t + 11} Q50 ${t + 14} ${L} ${t + 11} Z`} fill="#101a29" /><circle cx="50" cy={t - 5} r="3" fill="#e0b84a" /></g>}
        {prace === 'vojak' && uniforma && <g><path d={`M${L - 2} ${t + 8} C${L - 5} ${t - 6} 42 ${t - 11} 56 ${t - 10} C${R + 6} ${t - 9} ${R + 9} ${t} ${R + 5} ${t + 7} C${R - 2} ${t + 4} 50 ${t + 3} ${L - 2} ${t + 8} Z`} fill="#6b2f36" /><path d={`M${L - 2} ${t + 8} Q50 ${t + 2} ${R + 4} ${t + 7}`} fill="none" stroke="#3e191e" strokeWidth="1.6" /><circle cx={L + 9} cy={t} r="2.2" fill="#e0b84a" /></g>}
        {prace === 'kuchar' && uniforma && <path d={`M${L} ${t + 7} L${L - 1} ${t - 2} C${L - 9} ${t - 10} ${L + 4} ${t - 20} 42 ${t - 14} C46 ${t - 21} 58 ${t - 21} 60 ${t - 13} C${R - 2} ${t - 19} ${R + 9} ${t - 9} ${R + 1} ${t - 2} L${R} ${t + 7} Q50 ${t + 3} ${L} ${t + 7} Z`} fill="#f6f6f3" stroke="#c9c9c4" strokeWidth=".7" />}
        <circle cx="50" cy="50" r="49.3" fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

function Skyline({ className = '', style }) {
  const lit = [3, 8, 14, 17, 23, 29, 34, 41, 47, 52, 58];
  let n = 0;
  const windows = (x, y, cols, rows) => Array.from({ length: cols * rows }, (_, i) => {
    n += 1;
    return <rect key={`${x}-${i}`} x={x + (i % cols) * 13} y={y + Math.floor(i / cols) * 14} width="6" height="7" fill={lit.includes(n) ? '#f7d488' : '#2b2b31'} />;
  });
  return (
    <svg viewBox="0 0 480 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className} style={style}>
      <path d="M0 96 Q80 52 170 84 T330 70 T480 90 V150 H0 Z" fill="#131316" />
      <g fill="#1b1b1f">
        <path d="M22 150 V54 H84 V150 Z M92 150 V74 H142 V150 Z" />
        <path d="M206 150 V84 L218 40 L230 84 V104 H274 V150 Z M216.500 42 V28 h3 V42 Z" />
        <path d="M296 150 V112 L318 92 L340 112 V150 Z M344 150 V116 L364 98 L384 116 V150 Z" />
        <path d="M398 150 V46 H424 V150 Z M430 150 V78 H480 V150 Z" />
      </g>
      {windows(31, 64, 4, 6)}{windows(100, 84, 3, 5)}{windows(438, 88, 3, 4)}{windows(405, 56, 1, 6)}
      <rect x="312" y="120" width="8" height="9" fill="#f7d488" /><rect x="360" y="123" width="8" height="9" fill="#2b2b31" />
    </svg>
  );
}

/* --- Animace --- */
const mensiPohyb = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

// Číslo, které k nové hodnotě doběhne
function useDobeh(cil, delka = 650) {
  const [hodnota, setHodnota] = useState(cil);
  const posledni = useRef(cil);
  useEffect(() => {
    const start = posledni.current;
    if (start === cil) return undefined;
    if (mensiPohyb()) { posledni.current = cil; setHodnota(cil); return undefined; }
    let id;
    let t0 = null;
    const krok = (t) => {
      if (t0 === null) t0 = t;
      const cast = Math.min(1, (t - t0) / delka);
      posledni.current = cast === 1 ? cil : Math.round(start + (cil - start) * (1 - (1 - cast) ** 3));
      setHodnota(posledni.current);
      if (cast < 1) id = requestAnimationFrame(krok);
    };
    id = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(id);
  }, [cil, delka]);
  return hodnota;
}

// Přes deník na okamžik přeletí nový věk
function PrechodRoku({ vek }) {
  const prvni = useRef(vek);
  if (prvni.current === vek) return null;
  return <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ zIndex: 3, pointerEvents: 'none' }}><span key={vek} className="zb-prechod absolute inset-0 flex items-center justify-center font-semibold" style={{ fontSize: 190, letterSpacing: '-.05em', color: COLORS.text }}>{vek}</span></div>;
}

const BARVY_CHVILE = {
  zluta: ['#facc15', '#fde68a', '#fafafa'], ruzova: ['#f9a8b8', '#f4728c', '#fafafa'], modra: ['#8ec5ff', '#4f9df7', '#fafafa'],
  zelena: ['#4ade80', '#bbf7d0', '#fafafa'], cervena: ['#ff7a73', '#b91c1c', '#fafafa'], seda: ['#b4b4bb', '#6b6b74', '#8e8e97'],
};
const CASTIC = { konfety: 56, srdce: 26, mince: 30, balonky: 12, jiskry: 34, listi: 16 };

function Castice({ druh, barvy }) {
  const [kusy] = useState(() => Array.from({ length: CASTIC[druh] || 0 }, (_, i) => {
    const uhel = Math.random() * Math.PI * 2;
    const dal = 90 + Math.random() * 190;
    const vybuch = ['konfety', 'jiskry', 'mince'].includes(druh);
    return {
      x: vybuch ? Math.cos(uhel) * dal : (Math.random() - 0.5) * 60, y: vybuch ? Math.sin(uhel) * dal * 0.8 - 90 : 0, vlevo: vybuch ? 50 : 4 + Math.random() * 92, rot: Math.round(Math.random() * 900 - 450),
      doba: vybuch ? 1.6 + Math.random() * 1.6 : 4 + Math.random() * 4, zpozdeni: vybuch ? 0.15 + Math.random() * 0.25 : Math.random() * 3, velikost: 7 + Math.random() * 8, barva: barvy[i % barvy.length], tvar: i % 3,
    };
  }));
  return (
    <div aria-hidden="true" className="zb-castice absolute inset-0 overflow-hidden" style={{ pointerEvents: 'none' }}>
      {kusy.map((k, i) => {
        const styl = { '--x': `${k.x}px`, '--y': `${k.y}px`, '--r': `${k.rot}deg`, left: `${k.vlevo}%`, animationDuration: `${k.doba}s`, animationDelay: `${k.zpozdeni}s` };
        const s = k.velikost;
        if (druh === 'srdce') return <svg key={i} className="zb-stoupa" style={styl} width={s * 1.9} height={s * 1.9} viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.5 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11.5 19 15 12 21z" fill={k.barva} /></svg>;
        if (druh === 'balonky') return <svg key={i} className="zb-stoupa" style={styl} width={s * 3} height={s * 5} viewBox="0 0 30 50"><path d="M15 34q4 5 0 9t0 7" stroke={COLORS.tlumeny} fill="none" /><path d="M15 1C6 1 2 8 2 15s7 17 13 18c6-1 13-11 13-18S24 1 15 1zM12 36l3-3 3 3z" fill={k.barva} /><path d="M8 9q2-4 6-4" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".6" /></svg>;
        if (druh === 'listi') return <svg key={i} className="zb-pada" style={styl} width={s * 1.8} height={s * 1.8} viewBox="0 0 24 24"><path d="M3 21C4 9 10 3 21 3c0 11-6 17-18 18z" fill={k.barva} opacity=".7" /><path d="M3 21L15 9" stroke={COLORS.pozadi} strokeWidth="1.2" /></svg>;
        if (druh === 'mince') return <svg key={i} className="zb-vybuch" style={styl} width={s * 1.7} height={s * 1.7} viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#d99e0b" /><circle cx="12" cy="12" r="8.5" fill="#facc15" /><path d="M10 7v10M15 8l-5 4.5 5 4.5" stroke="#8a5f00" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        return <span key={i} className="zb-vybuch" style={{ ...styl, width: druh === 'jiskry' ? s * 0.45 : k.tvar === 2 ? s * 0.45 : s, height: druh === 'jiskry' ? s * 0.45 : k.tvar === 2 ? s * 1.8 : s * 0.65, borderRadius: druh === 'jiskry' || k.tvar === 1 ? 99 : 2, background: k.barva }} />;
      })}
    </div>
  );
}

// Hlavní obrázek chvíle: postava, případně dvojice nebo nový člověk, a doplněk přes hlavu
function ScenaChvile({ game, chvile }) {
  const { scena, ikona, barva } = vzhledChvile(chvile.key);
  const osoba = chvile.kdo && game.people.find((p) => p.id === chvile.kdo);
  const Icon = ikona === 'svicka' ? Flame : LOG_ICONS[ikona] || Star;
  const [hlavni] = BARVY_CHVILE[barva];
  const jen = scena === 'osoba' && osoba;
  const ja = <Avatar gender={game.gender} age={chvile.vek} look={game.look} mood={vzhledChvile(chvile.key).tise ? 20 : 95} size={156} prace={game.job ? game.job.id : null} vezen={Boolean(game.vezeni)} />;
  return (
    <div className="relative flex justify-center" style={{ height: 172 }}>
      <span aria-hidden="true" className="zb-paprsky absolute rounded-full" style={{ width: 420, height: 420, top: -124, left: 'calc(50% - 210px)', background: `repeating-conic-gradient(${hlavni}2e 0 11deg, transparent 11deg 30deg)` }} />
      <div className="zb-skok relative flex" style={{ filter: chvile.key === 'umrti' ? 'grayscale(1)' : 'none' }}>
        {jen ? <Avatar gender={osoba.gender} age={osoba.age} look={osoba.look} mood={chvile.key === 'rozvod' ? 25 : 90} dead={chvile.key === 'umrti'} size={156} /> : ja}
        {scena === 'dvojice' && osoba && <span style={{ marginLeft: -30 }}><Avatar gender={osoba.gender} age={osoba.age} look={osoba.look} mood={95} size={156} /></span>}
        {!jen && scena === 'cepice' && <svg aria-hidden="true" className="zb-dopadne absolute" style={{ left: 0, top: -18, overflow: 'visible' }} width="156" height="156" viewBox="0 0 100 100"><path d="M31 24v11q19 9 38 0V24z" fill="#17171c" /><path d="M50 8L88 21 50 35 12 21z" fill="#2c2c35" stroke="#4a4a56" strokeWidth=".8" strokeLinejoin="round" /><path d="M50 21l27 5v13" stroke="#facc15" strokeWidth="1.6" fill="none" /><path d="M75 38h4l1 9h-6z" fill="#facc15" /></svg>}
        {!jen && scena === 'klobouk' && <svg aria-hidden="true" className="zb-dopadne absolute" style={{ left: 0, top: -30, overflow: 'visible' }} width="156" height="156" viewBox="0 0 100 100"><path d="M50 0L66 38Q50 45 34 38z" fill={hlavni} /><path d="M44.5 13l13 5M40 24l21 7M36 34l14 7" stroke="#fff" strokeWidth="3" opacity=".85" /><circle cx="50" cy="0" r="5" fill="#fff" /></svg>}
        {scena === 'mrize' && <svg aria-hidden="true" className="zb-mrize absolute inset-0" width="156" height="156" viewBox="0 0 100 100"><path d="M18 14v72M34 4v92M50 0v100M66 4v92M82 14v72" stroke="#8e8e97" strokeWidth="4" /><path d="M4 30h92M4 72h92" stroke="#6b6b74" strokeWidth="4" /></svg>}
        <span aria-hidden="true" className="zb-odznak absolute flex items-center justify-center rounded-full" style={{ width: 52, height: 52, right: scena === 'dvojice' ? 'calc(50% - 26px)' : -4, bottom: -2, background: hlavni, color: COLORS.pozadi, boxShadow: `0 0 0 5px ${COLORS.pozadi}` }}><Icon size={26} strokeWidth={2.2} /></span>
      </div>
    </div>
  );
}

function NapadButton({ napad, onClick, zpozdeni = 0 }) {
  const n = NAPADY[napad.key];
  return (
    <button type="button" onClick={onClick} className="zb-press zb-radek w-full flex items-center gap-3 text-left rounded-2xl px-4 py-3" style={{ background: COLORS.plocha2, animationDelay: `${zpozdeni}ms` }}>
      <span className="flex-1 min-w-0"><span className="block font-semibold">{n.akce}</span><span className="block mt-1 text-sm leading-snug text-zinc-400">„{napad.text}“{napad.cena ? ` ${formatKc(napad.cena)}` : ''}</span></span>
      <ChevronRight size={20} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none' }} />
    </button>
  );
}

// Celoobrazovkové okno pro chvíle, na které se nezapomíná
function VelkaChvile({ game, hlas, nastaveni, onClose, onNapad }) {
  const chvile = game.chvile[0];
  const ref = useRef(null);
  useOkno(ref, onClose);
  const { castice, barva, tise, napady } = vzhledChvile(chvile.key);
  const barvy = BARVY_CHVILE[barva];
  const napad = hlas && window.innerHeight >= 700 && isFree(game) && game.chvile.length === 1 ? vyberNapady(game, 1, napady).find((n) => !tise || napady.includes(n.key)) : null;
  useEffect(() => { prehraj(tise ? 'ticho' : 'fanfara', nastaveni); }, []);
  return (
    <div className="zb-fade absolute inset-0 z-20 flex items-center justify-center p-3 overflow-hidden" style={{ background: 'rgba(0, 0, 0, .78)' }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={chvile.nad} tabIndex={-1} className="zb-okno relative w-full rounded-3xl overflow-y-auto overflow-x-hidden px-5" style={{ background: COLORS.plocha, maxHeight: '96%', paddingTop: 52, boxShadow: '0 24px 70px rgba(0, 0, 0, .6)' }}>
        <ScenaChvile game={game} chvile={chvile} />
        <p className="zb-radek m-0 mt-6 text-center text-base font-medium" style={{ color: barvy[0], animationDelay: '180ms' }}>{chvile.nad}</p>
        <h2 className="m-0 mt-1 text-center font-semibold leading-none" style={{ fontSize: chvile.titul.length > 18 ? 28 : 36, letterSpacing: '-.03em' }}>
          {chvile.titul.split(' ').map((slovo, i) => <React.Fragment key={i}>{i > 0 && ' '}<span className="zb-slovo inline-block" style={{ animationDelay: `${240 + i * 90}ms` }}>{slovo}</span></React.Fragment>)}
        </h2>
        <p className="zb-radek m-0 mt-3 mx-auto text-center text-base leading-snug text-zinc-300" style={{ maxWidth: 340, textWrap: 'pretty', animationDelay: '460ms' }}>{chvile.text}</p>
        {chvile.fakta.length > 0 && <p className="zb-radek m-0 mt-3 text-center text-base font-semibold" style={{ animationDelay: '560ms' }}>{chvile.fakta.join(', ')}</p>}
        <div className="mt-5">
          {napad && <NapadButton napad={napad} zpozdeni={760} onClick={() => onNapad(napad.key)} />}
        </div>
        <div className="sticky bottom-0 -mx-5 px-5 pt-2 pb-5" style={{ background: COLORS.plocha }}><PrimaryButton onClick={onClose}>{game.chvile.length > 1 ? 'A to není všechno' : 'Pokračovat'}</PrimaryButton></div>
      </div>
      {castice && <Castice druh={castice} barvy={barvy} />}
    </div>
  );
}

// Nápad na konci deníku, který se dá přijmout jedním ťuknutím
function HlasKarta({ napad, onPrijmout, onOdmitnout }) {
  const n = NAPADY[napad.key];
  return (
    <aside aria-label="Vnitřní hlas" className="zb-hlas rounded-3xl p-4 mb-2" style={{ background: COLORS.plocha, border: `1px solid ${COLORS.linka}` }}>
      <p className="m-0 flex items-center gap-2 text-sm text-zinc-400"><Brain size={16} aria-hidden="true" className="zb-dycha" />Vnitřní hlas</p>
      <p className="m-0 mt-2 text-lg leading-snug">„{napad.text}“</p>
      <p className="m-0 mt-1 text-sm text-zinc-400">{n.duvod}{napad.cena ? `, stojí ${formatKc(napad.cena)}` : ''}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <button type="button" onClick={onPrijmout} className="zb-press rounded-full px-5 text-base font-semibold" style={{ minHeight: 44, background: COLORS.text, color: COLORS.pozadi }}>{n.akce}</button>
        <button type="button" onClick={onOdmitnout} className="zb-press rounded-full px-4 text-base font-medium text-zinc-300" style={{ minHeight: 44 }}>Teď ne</button>
      </div>
    </aside>
  );
}

function Header({ game, onMenu }) {
  const penize = useDobeh(game.money);
  const role = game.politika.funkce && plnaFunkce(game) ? nazevFunkce(game) : game.vezeni ? `Ve vězení, zbývá ${yearsLabel(game.vezeni.zbyva)}` : game.job ? jobTitle(game) : game.pension > 0 ? tvar(game, 'Důchodce', 'Důchodkyně')
    : game.school.stage === 'vs' ? tvar(game, 'Student VŠ', 'Studentka VŠ') : game.school.stage === 'ss' ? tvar(game, 'Středoškolák', 'Středoškolačka') : game.school.stage === 'zs' ? tvar(game, 'Školák', 'Školačka') : game.age < 6 ? 'Předškolní věk' : game.firma ? tvar(game, 'Podnikatel', 'Podnikatelka') : game.slava.obor ? SLAVA[game.slava.obor][game.gender] : 'Bez práce';
  return (
    <header className="px-5 pt-4 pb-3" style={{ flex: 'none' }}>
      <div className="flex items-center gap-3">
        <span key={game.age} className="zb-poskok block" style={{ flex: 'none' }}><Avatar gender={game.gender} age={game.age} look={game.look} mood={game.stats.stesti} dead={Boolean(game.dead)} size={56} prace={game.job ? game.job.id : null} vezen={Boolean(game.vezeni)} /></span>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold leading-tight break-words m-0">{fullName(game)}</h1>
          <p className="text-sm m-0 text-zinc-400">{role}, {mestoTed(game)}</p>
        </div>
        <button type="button" onClick={onMenu} aria-label="Otevřít menu" className="zb-press w-11 h-11 rounded-full flex items-center justify-center" style={{ background: COLORS.plocha, flex: 'none' }}>
          <Menu size={20} />
        </button>
      </div>
      <p className="m-0 mt-3 flex items-baseline justify-between gap-4 text-2xl font-semibold leading-tight" style={{ letterSpacing: '-.02em' }}>
        <span key={game.age} className="zb-cislo">{yearsLabel(game.age)}</span>
        <span aria-label={`Na účtu ${formatKc(game.money)}`} style={{ color: game.money < 0 ? COLORS.cervena : COLORS.text }}>{formatKc(penize)}</span>
      </p>
    </header>
  );
}

const LOG_ICONS = {
  narozeni: Baby, rodina: Users, lide: Users, skola: GraduationCap, prace: Briefcase, laska: Heart, majetek: Home, aktivita: Dumbbell, zdravi: HeartPulse,
  loterie: Clover, zlocin: Gavel, penize: Wallet, udalost: Star, klid: Cake, smrt: Activity,
  policie: Siren, politika: Vote, armada: Shield, slava: Mic, firma: Store, mazlicek: PawPrint, ozvena: RotateCcw,
  rod: Castle, mesto: MapIcon, svet: Globe, gang: Skull, cesty: Plane, soud: Scale,
};

// Co je v roce důležité a co se schová pod „Další zprávy“
const VAHA_ZAPISU = { smrt: 9, narozeni: 9, laska: 8, udalost: 7, ozvena: 7, prace: 6, skola: 5, zlocin: 6, soud: 6, firma: 4, rodina: 4, lide: 3, zdravi: 4, majetek: 4, rod: 3, slava: 4, armada: 4, policie: 4, gang: 4, mazlicek: 3, cesty: 3, mesto: 3, aktivita: 2, loterie: 2, penize: 1, klid: 1, politika: 0, svet: 0 };
function rozdelZapisy(items, letos, funkce) {
  const vaha = (item) => (item.kind === 'politika' && funkce ? 5 : VAHA_ZAPISU[item.kind] ?? 3);
  if (letos) {
    const hlavni = items.filter((item) => vaha(item) > 0);
    return hlavni.length ? [hlavni, items.filter((item) => vaha(item) === 0)] : [items, []];
  }
  if (items.length <= 3) return [items, []];
  const vybrane = new Set([...items].sort((a, b) => vaha(b) - vaha(a)).slice(0, 2));
  return [items.filter((item) => vybrane.has(item)), items.filter((item) => !vybrane.has(item))];
}
const dalsiZpravy = (n) => (n === 1 ? 'Ještě 1 zpráva' : n < 5 ? `Ještě ${n} zprávy` : `Ještě ${n} zpráv`);

function Journal({ log, filtr, onFiltr, funkce, children }) {
  const ref = useRef(null);
  const first = useRef(true);
  const [otevrene, setOtevrene] = useState([]);
  const klic = children ? children.key : null;
  const count = log.reduce((n, block) => n + 1 + block.items.length, 0);
  const { kinds } = FILTRY[filtr || 'vse'];
  const bloky = kinds ? log.map((block) => ({ ...block, items: block.items.filter((item) => kinds.includes(item.kind)) })).filter((block) => block.items.length) : log;
  const posledni = log[log.length - 1].age;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: first.current || mensiPohyb() ? 'auto' : 'smooth' });
    first.current = false;
  }, [count, filtr, klic]);

  return (
    <div className="relative flex-1 min-h-0 flex flex-col" style={{ borderTop: `1px solid ${COLORS.linka}`, borderBottom: `1px solid ${COLORS.linka}` }}>
      <PrechodRoku vek={posledni} />
      {filtr && (
        <div className="zb-lista flex gap-2 overflow-x-auto px-5 py-2" role="group" aria-label="Filtr deníku" style={{ flex: 'none', borderBottom: `1px solid ${COLORS.linka}` }}>
          <button type="button" aria-label="Zavřít filtr deníku" onClick={() => onFiltr(null)} className="zb-press flex items-center justify-center rounded-full" style={{ width: 44, minHeight: 44, flex: 'none', background: COLORS.plocha }}><X size={18} aria-hidden="true" /></button>
          {Object.entries(FILTRY).map(([key, f]) => <button key={key} type="button" aria-pressed={filtr === key} onClick={() => onFiltr(key)} className="zb-press rounded-full px-4 text-sm font-medium whitespace-nowrap" style={{ minHeight: 44, flex: 'none', background: filtr === key ? COLORS.text : COLORS.plocha, color: filtr === key ? COLORS.pozadi : COLORS.starsi }}>{f.label}</button>)}
        </div>
      )}
      <main ref={ref} tabIndex={0} aria-label="Deník života" className="flex-1 min-h-0 overflow-y-auto px-5 pt-5 pb-4">
        {bloky.length === 0 && <p className="m-0 text-base text-zinc-400">V téhle kapitole zatím nic není.</p>}
        {bloky.map((block) => {
          const current = block.age === posledni;
          const [hlavni, dalsi] = filtr || otevrene.includes(block.age) ? [block.items, []] : rozdelZapisy(block.items, current, funkce);
          return (
            <section key={block.age} className="grid gap-x-3 pb-6" style={{ gridTemplateColumns: '40px minmax(0, 1fr)' }}>
              <h2 className="m-0 text-xl font-semibold" style={{ lineHeight: '22px', color: current ? COLORS.text : COLORS.tlumeny }}><span className="sr-only">Věk </span>{block.age}</h2>
              <div>
                <ul className="list-none m-0 p-0">
                  {hlavni.map((item, i) => <li key={`${i}-${item.text}`} className={`pb-3 text-base leading-snug break-words ${current ? 'zb-radek' : ''}`} style={{ color: current ? COLORS.text : COLORS.starsi, animationDelay: `${Math.min(i, 8) * 60}ms` }}>{item.text}</li>)}
                </ul>
                {dalsi.length > 0 && <button type="button" onClick={() => setOtevrene([...otevrene, block.age])} className="zb-press flex items-center gap-1 text-sm" style={{ minHeight: 32, color: COLORS.tlumeny }}>{dalsiZpravy(dalsi.length)}<ChevronDown size={15} aria-hidden="true" /></button>}
              </div>
            </section>
          );
        })}
        {!filtr && children}
      </main>
    </div>
  );
}

function Bar({ value, label, height = 6 }) {
  return (
    <span role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="block w-full rounded-full overflow-hidden" style={{ height, background: COLORS.linka }}>
      <span className="zb-bar block h-full rounded-full" style={{ width: `${value}%`, background: statColor(value) }} />
    </span>
  );
}

function StatsPanel({ stats }) {
  const previous = useRef(stats);
  const [delta, setDelta] = useState({});
  useEffect(() => {
    const change = Object.fromEntries(STATS.map(({ key }) => [key, Math.round(stats[key] - previous.current[key])]));
    if (Object.values(change).some(Boolean)) setDelta(change);
    previous.current = stats;
  }, [stats]);
  return (
    <section aria-label="Statistiky" className="grid grid-cols-4 gap-3 px-5 pt-3 pb-4" style={{ flex: 'none' }}>
      {STATS.map(({ key, label }) => (
        <div key={key} className="min-w-0">
          <p className="m-0 mb-2 flex items-baseline gap-1 leading-none"><span className="text-base font-semibold">{Math.round(stats[key])}</span>{delta[key] ? <span key={stats[key]} className="zb-cislo text-sm font-medium" style={{ color: delta[key] > 0 ? COLORS.zelena : COLORS.cervena }}>{delta[key] > 0 ? '+' : '−'}{Math.abs(delta[key])}</span> : null}</p>
          <Bar value={stats[key]} label={label} height={4} />
          <p className="m-0 mt-2 leading-none whitespace-nowrap" style={{ fontSize: 12.5, color: COLORS.starsi }}>{label}</p>
        </div>
      ))}
    </section>
  );
}

function NavButton({ icon: Icon, label, popis = label, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={popis} className="zb-press flex flex-col items-center justify-center gap-1 font-medium text-zinc-300 min-w-0" style={{ height: 64, fontSize: 13, lineHeight: 1.1 }}>
      <Icon size={21} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
    </button>
  );
}

function BottomNav({ skola, onOpen, onAge, disabled, vek }) {
  return (
    <nav aria-label="Hlavní ovládání" className="grid items-center mx-3 mb-3 px-1 rounded-3xl" style={{ gridTemplateColumns: '1fr 1fr 80px 1fr 1fr', background: COLORS.plocha, flex: 'none' }}>
      <NavButton icon={GraduationCap} label={skola ? 'Škola' : 'Práce'} popis="Škola a práce" onClick={() => onOpen('skola')} />
      <NavButton icon={Home} label="Majetek" onClick={() => onOpen('majetek')} />
      <div className="relative flex justify-center">
        <span key={vek} aria-hidden="true" className="zb-kruh absolute rounded-full" style={{ width: 68, height: 68, top: -8, background: COLORS.text, pointerEvents: 'none' }} />
        <button type="button" id="plus-rok" onClick={onAge} disabled={disabled} aria-label="Zestárnout o jeden rok" className="zb-press relative flex flex-col items-center justify-center rounded-full disabled:opacity-60" style={{ width: 68, height: 68, margin: '-8px 0', flex: 'none', background: COLORS.text, color: COLORS.pozadi, boxShadow: `0 0 0 6px ${COLORS.pozadi}` }}>
          <Plus size={24} strokeWidth={2.6} aria-hidden="true" /><span className="font-semibold leading-none" style={{ fontSize: 13 }}>1 ROK</span>
        </button>
      </div>
      <NavButton icon={Users} label="Vztahy" onClick={() => onOpen('vztahy')} />
      <NavButton icon={Dumbbell} label="Aktivity" onClick={() => onOpen('aktivity')} />
    </nav>
  );
}

// Společný obal dialogů: zamkne fokus uvnitř, Esc zavírá (pokud to okno dovoluje)
// Chování každého okna: zaměření dovnitř, Escape a pohyb tabulátorem jen uvnitř
function useOkno(ref, onClose) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    if (ref.current) ref.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && closeRef.current) closeRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll('button:not([disabled]), input, select, a[href]');
      if (!items.length) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === firstItem || document.activeElement === ref.current)) { e.preventDefault(); lastItem.focus(); }
      else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); firstItem.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous && previous.focus) previous.focus();
    };
  }, []);
}

function Dialog({ title, onClose, onBack = null, children }) {
  const ref = useRef(null);
  useOkno(ref, onBack || onClose);
  const kulate = { background: COLORS.plocha2, flex: 'none' };
  return (
    <div className="zb-fade absolute inset-0 z-20 flex items-center justify-center p-3" style={{ background: 'rgba(0, 0, 0, .72)' }} onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className="zb-okno w-full overflow-hidden flex flex-col rounded-3xl" style={{ background: COLORS.plocha, maxHeight: '92%', boxShadow: '0 24px 70px rgba(0, 0, 0, .6)' }}>
        {onClose && (
          <div className="flex items-center gap-3 px-4 pt-4 pb-2" style={{ flex: 'none' }}>
            {onBack && <button type="button" onClick={onBack} aria-label="Zpět" className="zb-press w-11 h-11 flex items-center justify-center rounded-full" style={kulate}><ArrowLeft size={20} /></button>}
            <h2 className={`flex-1 min-w-0 text-2xl font-semibold m-0 leading-tight ${onBack ? '' : 'pl-1'}`}>{title}</h2>
            <button type="button" onClick={onClose} aria-label="Zavřít" className="zb-press w-11 h-11 flex items-center justify-center rounded-full" style={kulate}><X size={20} /></button>
          </div>
        )}
        <div className="overflow-y-auto min-h-0">{children}</div>
      </div>
    </div>
  );
}

function PrimaryButton({ children, onClick, tone = 'hlavni' }) {
  const styles = {
    hlavni: { background: COLORS.text, color: COLORS.pozadi }, vedlejsi: { background: COLORS.plocha2, color: COLORS.text }, nebezpeci: { background: COLORS.cervenaPlocha, color: COLORS.cervena },
  };
  return (
    <button type="button" onClick={onClick} className="zb-press w-full rounded-2xl px-4 py-3 text-base font-semibold flex items-center justify-center gap-2" style={{ ...styles[tone], minHeight: 52 }}>
      {children}
    </button>
  );
}

function ChoiceButton({ children, onClick }) {
  return (
    <button type="button" onClick={onClick} className="zb-press w-full rounded-2xl px-4 py-3 text-base font-medium text-left flex items-center justify-between gap-3" style={{ background: COLORS.plocha2, minHeight: 56 }}>
      <span className="min-w-0">{children}</span><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none', color: COLORS.tlumeny }} />
    </button>
  );
}

function EventModal({ game, onChoose, onClose }) {
  const [hraje, setHraje] = useState(false);
  const event = getEvent(game.pending.eventId);
  const { result } = game.pending;
  const osoba = event.osoba && osobaUdalosti(game);
  const smula = result && result.changes.reduce((sum, c) => sum + (c.jenText ? 0 : Math.sign(c.delta) * (c.spatne ? -1 : 1)), 0) < 0;
  if (hraje && !result) {
    const Hra = HRY_UI[event.hra];
    return <Dialog title={event.title} key="hra"><div className="px-5 pt-6 pb-5"><h2 className="m-0 mb-4 text-2xl font-semibold">{HRY[event.hra].label}</h2><Hra game={game} onDone={(vyhra) => { setHraje(false); onChoose(vyhra ? 0 : 1); }} /></div></Dialog>;
  }
  return (
    <Dialog title={event.title} key={result ? 'vysledek' : 'volba'}>
      <div className="px-5 pt-7 pb-5">
        {osoba && <div className="flex items-center gap-3 mb-4"><Avatar gender={osoba.gender} age={osoba.age} look={osoba.look} mood={osoba.relation} size={56} /><p className="m-0"><span className="block font-semibold">{osoba.firstName} {osoba.lastName}</span><span className="block text-sm text-zinc-400">{personStatus(osoba)}, {rysLabel(osoba)}</span></p></div>}
        <p className="m-0 mb-2 text-sm text-zinc-400">{result ? result.choice : event.navaz ? `Ozvěna z doby, kdy ti bylo ${game.stopy[event.navaz]}` : event.stitek || `Věk ${game.age}`}</p>
        <h2 className={`m-0 mb-3 text-3xl font-semibold leading-tight ${smula ? 'zb-tres' : ''}`}>{event.title}</h2>
        <p className="m-0 mb-6 text-lg leading-snug text-zinc-300">{result ? result.text : fill(event.text, game)}</p>
        {result ? (
          <div>
            {result.changes.length > 0 && (
              <ul className="list-none flex flex-wrap gap-2 m-0 mb-6 p-0">
                {result.changes.map((c, i) => {
                  const dobre = c.delta > 0 !== Boolean(c.spatne);
                  return (
                    <li key={`${c.label}-${i}`} className="zb-skok rounded-full px-3 py-1 text-sm font-medium" style={c.jenText ? { background: COLORS.text, color: COLORS.pozadi, animationDelay: `${120 + i * 80}ms` } : { animationDelay: `${120 + i * 80}ms`, background: dobre ? COLORS.zelenaPlocha : COLORS.cervenaPlocha, color: dobre ? COLORS.zelena : COLORS.cervena }}>
                      {c.label}{!c.jenText && ` ${c.delta > 0 ? '+' : '−'}${c.money ? formatKc(Math.abs(c.delta)) : `${Math.abs(Math.round(c.delta))}${c.percent ? ' %' : ''}`}`}
                    </li>
                  );
                })}
              </ul>
            )}
            <PrimaryButton onClick={onClose}>Pokračovat</PrimaryButton>
          </div>
        ) : event.hra ? (
          <div className="flex flex-col gap-2">
            <p className="m-0 mb-2 rounded-2xl p-4 text-base" style={{ background: COLORS.plocha2 }}><strong>{HRY[event.hra].label}.</strong> {HRY[event.hra].navod}</p>
            <PrimaryButton onClick={() => setHraje(true)}>Zahrát si</PrimaryButton>
            <PrimaryButton tone="vedlejsi" onClick={() => onChoose(2)}>Nechat to na náhodě</PrimaryButton>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {event.choices.map((c, i) => <ChoiceButton key={c.label} onClick={() => onChoose(i)}>{fill(c.label, game)}</ChoiceButton>)}
          </div>
        )}
      </div>
    </Dialog>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="zb-row flex justify-between gap-4 py-3 border-b border-zinc-800 text-base leading-snug">
      <span className="text-zinc-400">{label}</span><span className="font-medium text-right">{children}</span>
    </div>
  );
}

const Oblibene = createContext({ oblibene: [], hvezdy: false, prepni: () => {} });

// Řádek nabídky (práce, obor, bydlení). Nedostupná položka rovnou říká proč.
function OfferRow({ title, detail, price, blocker, action, onClick, krok }) {
  return (
    <li className="flex items-center gap-3 py-3 border-b border-zinc-800">
      <div className="flex-1 min-w-0" style={{ opacity: blocker ? 0.75 : 1 }}>
        <p className="m-0 font-semibold leading-tight">{title}</p>
        {detail && <p className="m-0 mt-1 text-sm text-zinc-400">{detail}</p>}
        {price && <p className="m-0 mt-1 text-sm font-medium">{price}</p>}
        {blocker && <p className="m-0 mt-1 text-sm flex items-center gap-1" style={{ color: COLORS.zluta }}><Lock size={13} aria-hidden="true" style={{ flex: 'none' }} />{blocker}</p>}
      </div>
      {krok && <Hvezda krok={krok} label={title} />}
      {!blocker && <SmallButton onClick={onClick} label={`${action}: ${title}`}>{action}</SmallButton>}
    </li>
  );
}

// Dostupné nabídky nahoře, zamčené schované pod jedním tlačítkem
function OfferList({ offers, otevrene = false }) {
  const [showLocked, setShowLocked] = useState(otevrene);
  const open = offers.filter((o) => !o.blocker);
  const locked = offers.filter((o) => o.blocker);
  return (
    <div>
      {open.length > 0 && <ul className="list-none m-0 p-0">{open.map((o) => <OfferRow key={o.id} {...o} />)}</ul>}
      {locked.length > 0 && (
        <button type="button" aria-expanded={showLocked} onClick={() => setShowLocked(!showLocked)} className="zb-press w-full flex items-center justify-between text-sm text-zinc-400" style={{ minHeight: 44 }}>
          <span>{showLocked ? 'Skrýt' : 'Zobrazit'} nedostupné ({locked.length})</span><ChevronDown size={18} aria-hidden="true" style={{ transform: showLocked ? 'rotate(180deg)' : 'none' }} />
        </button>
      )}
      {showLocked && <ul className="list-none m-0 p-0">{locked.map((o) => <OfferRow key={o.id} {...o} />)}</ul>}
    </div>
  );
}

function ConfirmButton({ label, question, yes, onConfirm }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return <button type="button" onClick={() => setConfirming(true)} className="w-full py-3 mt-3 text-base font-medium" style={{ color: COLORS.cervena }}>{label}</button>;
  }
  return (
    <div className="rounded-2xl p-4 mt-3" style={{ background: COLORS.plocha2 }}>
      <p className="m-0 mb-3 font-medium">{question}</p>
      <div className="grid grid-cols-2 gap-2">
        <PrimaryButton tone="vedlejsi" onClick={() => setConfirming(false)}>Zpět</PrimaryButton>
        <PrimaryButton tone="nebezpeci" onClick={onConfirm}>{yes}</PrimaryButton>
      </div>
    </div>
  );
}

const childrenLabel = (n) => (n === 0 ? 'bez dětí' : n === 1 ? '1 dítě' : n < 5 ? `${n} děti` : `${n} dětí`);
const educationText = (g) => (g.degrees.length ? `${EDUCATION_LABELS[g.education]} (${g.degrees.map((d) => VS_PROGRAMS[d].label).join(', ')})` : `${EDUCATION_LABELS[g.education]}${g.stredni.length && EDUCATION_RANK[g.education] >= 2 ? ` (${g.stredni.map((k) => PROGRAMS[k].label).join(', ')})` : ''}`);

function SectionTitle({ children }) {
  return <h3 className="text-lg font-semibold mt-6 mb-1">{children}</h3>;
}

// Rozcestník: jedna řádka na jednu věc, podrobnosti až po ťuknutí
function Rozcestnik({ polozky, onOpen }) {
  return (
    <ul className="list-none m-0 p-0">
      {polozky.map(({ id, icon: Icon, label, stav, vyrazne }) => (
        <li key={id} className="zb-row border-b border-zinc-800">
          <button type="button" onClick={() => onOpen(id)} className="zb-press flex items-center gap-4 w-full text-left py-3" style={{ minHeight: 64 }}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" style={{ flex: 'none', color: vyrazne ? COLORS.zluta : COLORS.starsi }} />
            <span className="flex-1 min-w-0"><span className="block font-semibold leading-tight">{label}</span>{stav && <span className="block mt-1 text-sm leading-snug" style={{ color: vyrazne ? COLORS.zluta : COLORS.starsi }}>{stav}</span>}</span>
            <ChevronRight size={18} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none' }} />
          </button>
        </li>
      ))}
    </ul>
  );
}

const Poznamka = ({ children }) => <p className="m-0 mt-1 mb-2 text-base text-zinc-400">{children}</p>;

// Přístup k letošní škole nebo práci, tři tlačítka vedle sebe
function LetosniPlan({ nadpis, actions, vybrano, onAction, druh }) {
  return (
    <section className="mb-3">
      <h3 className="m-0 mb-2 text-sm font-normal text-zinc-400">{nadpis}</h3>
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(actions).map(([key, a]) => {
          const ja = vybrano === key;
          return (
            <div key={key} className="relative flex">
              <button type="button" onClick={() => onAction(key)} disabled={Boolean(vybrano)} aria-pressed={ja} title={a.hint} aria-label={`${a.label}. ${a.hint}`} className="zb-press flex-1 min-w-0 flex flex-col items-center gap-2 rounded-2xl px-2 py-4 text-sm font-medium leading-tight text-center" style={{ background: ja ? COLORS.text : COLORS.plocha2, color: ja ? COLORS.pozadi : COLORS.text, opacity: vybrano && !ja ? 0.4 : 1 }}>
                <a.icon size={22} strokeWidth={1.8} aria-hidden="true" />{a.label}
              </button>
              {!vybrano && <span className="absolute right-0 top-0"><Hvezda krok={{ t: druh, k: key }} label={a.label} /></span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function SchoolTab({ game, on }) {
  const { school } = game;
  const [dalkove, setDalkove] = useState(pracuje(game));
  const inSchool = school.stage !== 'zadna';
  const showVs = !inSchool && EDUCATION_RANK[game.education] >= EDUCATION_RANK.maturita;
  return (
    <div>
      <InfoRow label="Vzdělání">{educationText(game)}</InfoRow>
      {inSchool && (
        <div>
          <InfoRow label="Škola">{school.stage === 'zs' ? 'Základní škola' : getProgram(school.program).label}{school.dalkove ? ', dálkově' : ''}</InfoRow>
          <InfoRow label={school.stage === 'zs' ? 'Třída' : 'Ročník'}>{school.year === 0 ? 'nastupuješ v září' : `${school.year}. ${school.stage === 'zs' ? 'třída' : 'ročník'}`}</InfoRow>
          <InfoRow label="Průměr">{formatGrade(school.prospech)}</InfoRow>
          {school.stage !== 'zs' && <ConfirmButton label="Ukončit školu" question="Opravdu ukončit školu bez závěrečné zkoušky?" yes="Ukončit" onConfirm={on.dropOut} />}
        </div>
      )}
      {!inSchool && game.age < 6 && <Poznamka>Do školy nastoupíš v šesti letech. Zatím si užívej, že nejtěžší úkol dne je oběd.</Poznamka>}
      {canReturnToSchool(game) && <div className="mt-4"><PrimaryButton onClick={on.returnToSchool}><GraduationCap size={20} aria-hidden="true" />Podat přihlášku na střední</PrimaryButton></div>}
      {canExtend(game) && <div className="mt-4"><PrimaryButton onClick={on.extend}><GraduationCap size={20} aria-hidden="true" />Nástavba s maturitou (2 roky)</PrimaryButton></div>}
      {!inSchool && pracuje(game) && (canExtend(game) || canReturnToSchool(game)) && <Poznamka>Nástupem na denní studium skončíš v práci, brigáda ti zůstane.</Poznamka>}
      {showVs && (
        <div>
          <SectionTitle>Vysoká škola</SectionTitle>
          <div className="mt-2"><Tabs tabs={[['denne', 'Denně'], ['dalkove', 'Při práci']]} value={dalkove ? 'dalkove' : 'denne'} onChange={(k) => setDalkove(k === 'dalkove')} /></div>
          <Poznamka>{dalkove ? `Práce ti zůstane. Školné ${formatKc(SKOLNE_DALKOVE)} ročně.` : pracuje(game) ? 'Nástupem skončíš v práci.' : 'Bez školného, s kolejí a slevou na vlak.'}</Poznamka>
          <OfferList offers={Object.entries(VS_PROGRAMS).map(([key, p]) => ({
            id: key, title: p.label, detail: `${yearsLabel(p.years)}, titul ${p.title}, inteligence kolem ${p.minInt} %`, blocker: fill(vsBlocker(game, key), game), action: 'Přihláška', onClick: () => on.university(key, dalkove),
          }))} />
        </div>
      )}
    </div>
  );
}

function CoursesTab({ game, on }) {
  const poradi = Object.keys(KURZY).filter((k) => !game.kurzy.includes(k)).sort((a, b) => KURZY[a].cena - KURZY[b].cena);
  return (
    <div>
      <Poznamka>Jeden kurz za rok. Jde to i při práci a každý něco otevře.</Poznamka>
      {game.kurzy.length > 0 && <InfoRow label="Máš hotovo">{game.kurzy.map((k) => KURZY[k].label).join(', ')}</InfoRow>}
      <OfferList offers={poradi.map((key) => ({ id: key, title: KURZY[key].label, detail: KURZY[key].k, price: formatKc(KURZY[key].cena), blocker: kurzBlocker(game, key), action: 'Zapsat se', onClick: () => on.kurz(key) }))} />
    </div>
  );
}

function SideJobsTab({ game, on }) {
  const zbyva = Math.max(0, PRIVYDELKU_ZA_ROK - privydelkuLetos(game));
  return (
    <div>
      <Poznamka>{zbyva ? `Letos stihneš ještě ${zbyva}. Čím víc praxe, tím lepší sazba.` : 'Letos máš odpracováno. Za rok to půjde znovu.'}</Poznamka>
      <OfferList offers={viditelneAkce(game, 'privydelek').filter((k) => game.age <= PRIVYDELKY[k.slice(2)].max).map((akce) => {
        const [od, do_] = castkaPrivydelku(game, akce.slice(2));
        return { id: akce, title: AKCE[akce].label, detail: AKCE[akce].hint, price: `${od.toLocaleString('cs-CZ')} až ${formatKc(do_)}`, blocker: akceBlocker(game, akce), action: 'Jít na to', onClick: () => on.akce(akce), krok: { t: 'akce', k: akce } };
      })} />
    </div>
  );
}

function PassiveTab({ game, on }) {
  return (
    <div>
      <Poznamka>Jednou zařídíš a každý rok něco kápne samo.</Poznamka>
      {game.pasivni.length > 0 && <InfoRow label="Ročně přinesou"><span style={{ color: COLORS.zelena }}>+{formatKc(pasivniRocne(game))}</span></InfoRow>}
      {game.pasivni.map((p) => (
        <div key={p.key} className="flex items-center gap-3 py-3 border-b border-zinc-800">
          <div className="flex-1 min-w-0"><p className="m-0 font-semibold">{jmenoPasivni(p.key)}</p><p className="m-0 mt-1 text-sm text-zinc-400">{formatKc(vynosPasivni(p))} ročně</p></div>
          {cenaPasivni(p) > 0 && <SmallButton onClick={() => on.zrusPasivni(p.key)} label={`Prodat: ${jmenoPasivni(p.key)}`}>Prodat za {formatKc(cenaPasivni(p))}</SmallButton>}
        </div>
      ))}
      <SectionTitle>Co jde zařídit</SectionTitle>
      <OfferList offers={Object.keys(PASIVNI).filter((k) => !game.pasivni.some((p) => p.key === k)).map((key) => ({ id: key, title: PASIVNI[key].label, detail: `${PASIVNI[key].text} První rok ${formatKc(PASIVNI[key].vynos)}.`, price: formatKc(PASIVNI[key].cena), blocker: pasivniBlocker(game, key), action: 'Pořídit', onClick: () => on.poridPasivni(key) }))} />
    </div>
  );
}

function MyJobTab({ game, on }) {
  const { job } = game;
  return (
    <div>
      {game.pension > 0 && <InfoRow label="Důchod">{formatKc(game.pension)} měsíčně</InfoRow>}
      {job && (
        <div>
          <p className="m-0 text-2xl font-semibold leading-tight">{jobTitle(game)}</p>
          <p className="m-0 mt-1 mb-2 text-base text-zinc-400">{JOBS[job.id].firma}, {job.roky ? yearsLabel(job.roky) : 'první rok'}</p>
          <InfoRow label="Čistá mzda">{formatKc(monthlyNet(game))} měsíčně</InfoRow>
          <InfoRow label="Hrubá mzda">{formatKc(hrubaMzda(game))}</InfoRow>
          <Meter label="Pracovní výkon" value={job.vykon} />
          {job.level < JOBS[job.id].zebricek.length - 1 && <InfoRow label="Další stupeň">{jobTitle(game, { ...job, level: job.level + 1 })}</InfoRow>}
          {getSef(game) && <InfoRow label={getSef(game).gender === 'm' ? 'Šéf' : 'Šéfová'}>{getSef(game).firstName} {getSef(game).lastName}, vztah {getSef(game).relation} %</InfoRow>}
          {povyseniBrzda(game) && <p className="m-0 mt-3 text-sm" style={{ color: COLORS.zluta }}>{povyseniBrzda(game)}</p>}
          {canBePromoted(game) && (
            <div className="mt-4">
              {game.yearly.povyseni ? <Poznamka>O povýšení už letos padlo slovo. Zkus to zase za rok.</Poznamka> : <PrimaryButton onClick={on.promotion}><TrendingUp size={20} aria-hidden="true" />Říct si o povýšení</PrimaryButton>}
            </div>
          )}
          <ConfirmButton label="Dát výpověď" question="Opravdu odejít z práce?" yes="Odejít" onConfirm={on.quit} />
        </div>
      )}
    </div>
  );
}

const nabidkaPrace = (game, id, on) => ({
  id, blocker: jobBlocker(game, id), title: JOBS[id].zebricek[0][game.gender === 'm' ? 0 : 1], detail: JOBS[id].firma, price: `${formatKc(JOBS[id].plat)} hrubého`, action: 'Pohovor', onClick: () => on.interview(id),
});
const volnaMista = (game, sektor) => SEKTORY[sektor].jobs.filter((id) => !jobBlocker(game, id));
const mista = (n) => (n === 0 ? 'Zatím nic pro tebe' : n === 1 ? '1 volné místo' : n < 5 ? `${n} volná místa` : `${n} volných míst`);

function JobsTab({ game, onOpen }) {
  const serazene = Object.keys(SEKTORY).map((key) => [key, volnaMista(game, key).length]).sort((a, b) => Number(b[1] > 0) - Number(a[1] > 0));
  return (
    <div>
      <Poznamka>Vyber obor. Nahoře jsou ty, kde tě vezmou hned.</Poznamka>
      <Rozcestnik onOpen={(key) => onOpen(`obor-${key}`)} polozky={serazene.map(([key, n]) => ({ id: key, icon: SEKTORY[key].icon, label: SEKTORY[key].label, stav: n ? `${mista(n)}. ${SEKTORY[key].popis}.` : SEKTORY[key].popis }))} />
    </div>
  );
}

function SectorTab({ game, sektor, on }) {
  const nabidky = SEKTORY[sektor].jobs.filter((id) => !game.job || game.job.id !== id).sort((a, b) => JOBS[b].plat - JOBS[a].plat).map((id) => nabidkaPrace(game, id, on));
  return <OfferList offers={nabidky} otevrene={nabidky.every((n) => n.blocker)} />;
}

function SchoolSheet({ game, onClose, on, zalozka }) {
  const [view, setView] = useState(zalozka || null);
  const { school, job } = game;
  const volnych = Object.keys(SEKTORY).reduce((sum, key) => sum + volnaMista(game, key).length, 0);
  const vsVolna = Object.keys(VS_PROGRAMS).some((k) => !vsBlocker(game, k));
  const polozky = [
    (job || game.pension > 0) && { id: 'prace', icon: Briefcase, label: job ? jobTitle(game) : 'Důchod', stav: job ? `${formatKc(monthlyNet(game))} čistého, výkon ${Math.round(job.vykon)} %` : `${formatKc(game.pension)} měsíčně` },
    game.age >= 15 && game.age < RETIREMENT_AGE && { id: 'nabidky', icon: Search, label: job ? 'Jiná práce' : 'Najít práci', stav: mista(volnych), vyrazne: !job && volnych > 0 && game.age >= 18 && school.stage === 'zadna' && !maPrijem(game) },
    game.age >= 7 && { id: 'vedle', icon: Coins, label: 'Přivýdělky', stav: privydelkuLetos(game) >= PRIVYDELKU_ZA_ROK ? 'Letos hotovo' : 'Rychlé peníze vedle školy i práce' },
    { id: 'skola', icon: GraduationCap, label: 'Škola', stav: school.stage === 'zs' ? `${school.year}. třída, průměr ${formatGrade(school.prospech)}` : school.stage !== 'zadna' ? `${getProgram(school.program).label}, ${school.year || 1}. ročník` : vsVolna ? 'Můžeš na vysokou, i při práci' : EDUCATION_LABELS[game.education] },
    game.age >= 14 && { id: 'kurzy', icon: Award, label: 'Kurzy', stav: game.kurzy.length ? `Hotové: ${game.kurzy.length} z ${Object.keys(KURZY).length}` : 'Nová kvalifikace za pár měsíců' },
  ].filter(Boolean);
  const sektor = view && view.startsWith('obor-') ? view.slice(5) : null;
  const nazvy = { prace: 'Moje práce', nabidky: 'Nabídky práce', vedle: 'Přivýdělky', skola: 'Škola', kurzy: 'Kurzy' };
  return (
    <Dialog key={view || 'koren'} title={sektor ? SEKTORY[sektor].label : nazvy[view] || 'Škola a práce'} onClose={onClose} onBack={view ? () => setView(sektor ? 'nabidky' : null) : null}>
      <div className="px-5 pt-1 pb-6">
        {!view && (
          <div>
            {school.stage !== 'zadna' && <LetosniPlan nadpis={school.approach ? 'Letošní škola' : 'Jak letos na školu?'} actions={schoolActions(game)} vybrano={school.approach} onAction={on.school} druh="skola" />}
            {job && <LetosniPlan nadpis={job.approach ? 'Letošní práce' : 'Jak letos na práci?'} actions={WORK_ACTIONS} vybrano={job.approach} onAction={on.work} druh="prace" />}
            <Rozcestnik polozky={polozky} onOpen={setView} />
          </div>
        )}
        {view === 'prace' && <MyJobTab game={game} on={on} />}
        {view === 'nabidky' && <JobsTab game={game} onOpen={setView} />}
        {sektor && <SectorTab game={game} sektor={sektor} on={on} />}
        {view === 'vedle' && <SideJobsTab game={game} on={on} />}
        {view === 'skola' && <SchoolTab game={game} on={on} />}
        {view === 'kurzy' && <CoursesTab game={game} on={on} />}
      </div>
    </Dialog>
  );
}

const PARTNER_STATUS = {
  chodime: () => 'Chodíte spolu', zasnoubeni: () => 'Jste zasnoubení', manzele: (p) => tvar(p, 'Manžel', 'Manželka'),
};

function PersonLine({ person, status }) {
  const work = personJob(person);
  return (
    <span className="flex items-center gap-3 w-full">
      <Avatar gender={person.gender} age={person.age} look={person.look} mood={person.relation} dead={!person.alive} size={56} />
      <span className="block flex-1 min-w-0 text-left">
        <span className="block font-semibold">{person.firstName} {person.lastName}</span>
        <span className="block mb-1 text-sm text-zinc-400">{status}, {person.alive ? `${yearsLabel(person.age)}${work ? `, ${work}` : ''}` : `${tvar(person, 'zesnul', 'zesnula')} ve věku ${yearsGen(person.age)}`}</span>
        {person.alive && <Bar value={person.relation} label={`Vztah: ${person.firstName}`} height={8} />}
      </span>
    </span>
  );
}

const personStatus = (p) => (p.role === 'partner' ? PARTNER_STATUS[p.status](p) : ROLE_LABELS[p.role](p));

function PersonView({ game, person, on }) {
  const isParent = person.role === 'father' || person.role === 'mother';
  const isPartner = person.role === 'partner';
  return (
    <div>
      <PersonLine person={person} status={personStatus(person)} />
      {person.rys && person.age >= 3 && <p className="m-0 mt-3 text-base"><strong className="font-semibold">Povaha: {rysLabel(person)}.</strong> <span className="text-zinc-300">{RYSY[person.rys].popis}{isPartner && person.povaha ? ` Navíc ${person.povaha}.` : ''}</span></p>}
      {person.role === 'child' && <InfoRow label="Inteligence">{person.inteligence} %</InfoRow>}
      {person.vyzivne && <InfoRow label="Výživné">{formatKc(5500)} měsíčně</InfoRow>}
      {canInteract(person) ? (
        <ul className="list-none m-0 mt-2 p-0">
          {isPartner && <OfferRow title="Jít na rande" detail="1 800 Kč, vztah a štěstí" blocker={partnerBlocker(game, 'rande')} action="Vyrazit" onClick={() => on.partner('rande')} krok={{ t: 'rande' }} />}
          {Object.entries(INTERACTIONS).map(([key, i]) => (
            <OfferRow key={key} title={i.label} detail={key === 'darek' ? `${i.hint} (${formatKc(giftCost(game))})` : i.hint} blocker={interactionBlocker(game, person, key)} action="Udělat" onClick={() => on.interact(person.id, key)} krok={{ t: 'vztah', k: key, id: person.id }} />
          ))}
          {Object.entries(SPOLECNE).filter(([, x]) => x.role.includes(person.role)).map(([key, x]) => <OfferRow key={key} title={x.label} detail={x.hint} price={key === 'vylet' ? formatKc(x.cena) : ''} blocker={spolecneBlocker(game, person, key)} action="Udělat" onClick={() => on.spolecne(person.id, key)} />)}
          {isParent && <OfferRow title="Poprosit o peníze" detail="Čím lepší vztah, tím větší šance" blocker={interactionBlocker(game, person, 'penize')} action="Poprosit" onClick={() => on.interact(person.id, 'penize')} />}
          {isPartner && person.status === 'chodime' && <OfferRow title="Požádat o ruku" detail="Rozhodne vztah i prsten" blocker={partnerBlocker(game, 'zasnuby')} action="Kleknout" onClick={() => on.partner('zasnuby')} />}
          {isPartner && person.status === 'zasnoubeni' && <OfferRow title="Uspořádat svatbu" detail="Od 18 000 Kč" blocker={partnerBlocker(game, 'svatba')} action="Vybrat" onClick={() => on.partner('svatba')} />}
          {isPartner && <OfferRow title="Zkusit miminko" detail="Šance klesá s věkem" blocker={partnerBlocker(game, 'dite')} action="Zkusit" onClick={() => on.partner('dite')} />}
        </ul>
      ) : <p className="mt-3 text-base text-zinc-400">Zůstaly vzpomínky.</p>}
      {isPartner && <ConfirmButton label={person.status === 'manzele' ? 'Rozvést se' : 'Rozejít se'} question={person.status === 'manzele' ? 'Opravdu podat žádost o rozvod?' : 'Opravdu se rozejít?'} yes="Ano" onConfirm={on.breakUp} />}
    </div>
  );
}

function DatingView({ game, on }) {
  const offers = game.yearly.seznamka;
  return (
    <div>
      <p className="m-0 mb-2 text-base font-medium">Koho hledáš?</p>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-zinc-950">
        {[['f', 'Ženu'], ['m', 'Muže'], ['oba', 'Na tom nesejde']].map(([key, label]) => {
          const active = offers && game.hleda === key;
          return <button key={key} type="button" aria-pressed={Boolean(active)} onClick={() => on.dating(key)} disabled={Boolean(offers)} className="rounded-xl text-sm font-semibold px-1" style={{ minHeight: 44, background: active ? COLORS.plocha2 : 'transparent', color: active ? COLORS.text : COLORS.starsi }}>{label}</button>;
        })}
      </div>
      {!offers && <p className="text-base text-zinc-400">Seznamka nabídne každý rok tři profily.</p>}
      {offers && offers.length === 0 && <p className="text-base text-zinc-400">Pro letošek jsou profily vyčerpané. Za rok přijdou nové.</p>}
      {offers && (
        <ul className="list-none m-0 p-0">
          {offers.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3 border-b border-zinc-800">
              <Avatar gender={p.gender} age={p.age} look={p.look} mood={75} size={64} />
              <div className="flex-1 min-w-0">
                <p className="m-0 font-semibold">{p.firstName}, {yearsLabel(p.age)}</p>
                <p className="m-0 text-sm text-zinc-400">{p.job}, {p.povaha}</p>
                <p className="m-0 text-sm font-medium">Šance {matchChance(game, p)} %</p>
              </div>
              <SmallButton tone="hlavni" onClick={() => on.askOut(p.id)} label={`Pozvat: ${p.firstName}`}>Pozvat</SmallButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* --- Živý svět: seznamy lidí, drby a detail --- */
function RadkaCloveka({ p, status, onOpen }) {
  return (
    <li className="zb-row border-b border-zinc-800">
      <button type="button" onClick={onOpen} className="zb-press flex items-center gap-2 w-full py-3">
        <PersonLine person={p} status={status} /><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none', color: COLORS.tlumeny }} />
      </button>
    </li>
  );
}

function CircleView({ game, kruh, onOpen }) {
  const lide = vKruhu(game, kruh);
  return (
    <div>
      {['skola', 'drive'].includes(kruh) && <p className="m-0 mt-1 mb-2 text-base text-zinc-400">{kruh === 'skola' ? 'Co se stane dnes, to se může za dvacet let vrátit.' : 'Z očí možná sešli. Z paměti ne.'}</p>}
      <ul className="list-none m-0 p-0">{lide.map((p) => <RadkaCloveka key={p.id} p={p} status={titulZnameho(p)} onOpen={() => onOpen(p.id)} />)}</ul>
    </div>
  );
}

function GossipView({ game }) {
  return (
    <ul className="list-none m-0 p-0">
      {game.drby.map((d, i) => (
        <li key={`${d.vek}-${i}`} className="zb-row flex gap-3 py-3 border-b border-zinc-800 text-base leading-snug">
          <span className="text-zinc-400" style={{ width: 28, flex: 'none' }}>{d.vek}</span><span><strong className="font-semibold">{d.jmeno}</strong> {d.text}</span>
        </li>
      ))}
    </ul>
  );
}

function AcquaintanceView({ game, person: p, on }) {
  const vzpominky = [...p.pamet].reverse().slice(0, 3);
  return (
    <div>
      <PersonLine person={p} status={titulZnameho(p)} />
      <p className="m-0 mt-3 text-base"><strong className="font-semibold">Povaha: {rysLabel(p)}.</strong> <span className="text-zinc-300">{RYSY[p.rys].popis}</span></p>
      {p.age >= 18 && <InfoRow label="Život">{jakSeMaji(p)}</InfoRow>}
      {p.novinka && <p className="m-0 mt-3 text-base text-zinc-300">Naposledy: {p.novinka}</p>}
      {vzpominky.length > 0 && (
        <div>
          <SectionTitle>Co si pamatuje</SectionTitle>
          {vzpominky.map((v, i) => <InfoRow key={i} label={<span style={{ color: v.n > 0 ? COLORS.zelena : COLORS.cervena }}>{v.nazev}</span>}>{game.age - v.vek < 1 ? 'letos' : `před ${game.age - v.vek === 1 ? 'rokem' : `${game.age - v.vek} lety`}`}</InfoRow>)}
        </div>
      )}
      {p.alive && <div className="mt-2"><OfferList offers={akceZnameho(game, p).map((key) => ({ id: key, title: LIDE_AKCE[key].label, detail: LIDE_AKCE[key].hint, blocker: lideBlocker(game, p, key), action: 'Udělat', onClick: () => on.podnikni(p.id, key) }))} /></div>}
    </div>
  );
}

function RelationsSheet({ game, onClose, on, zalozka }) {
  const [view, setView] = useState(zalozka || null);
  const [odkud, setOdkud] = useState(null);
  const person = game.people.find((p) => p.id === view);
  const clovek = najdiZnameho(game, view);
  const kruh = KRUHY[view] ? view : null;
  const groups = [
    ['Partner', game.people.filter((p) => p.role === 'partner')], ['Děti', game.people.filter((p) => p.role === 'child')], ['Vnoučata', vnoucata(game)],
    ['Rodina', game.people.filter((p) => ['mother', 'father', 'sibling'].includes(p.role))], ['Přátelé a minulost', game.people.filter((p) => ['friend', 'ex'].includes(p.role))],
  ].filter(([, list]) => list.length);
  const okoli = [
    ...Object.entries(KRUHY).map(([id, k]) => { const lide = vKruhu(game, id); return lide.length && game.age >= 3 ? { id, icon: k.icon, label: k.label, stav: lide.slice(0, 3).map((p) => (jeVanek(p) ? 'Vaněk' : p.firstName)).join(', ') + (lide.length > 3 ? ` a ještě ${lide.length - 3}` : '') } : null; }),
    game.drby.length > 0 && { id: 'drby', icon: Mic, label: 'Drby', stav: `${game.drby[0].jmeno} ${game.drby[0].text}` },
    game.age >= 6 && !game.vezeni && { id: 'novi', icon: UserPlus, label: 'Noví lidé', stav: game.parta ? `Parta ${game.parta.jmeno}` : 'Kamarádi, parta, rozšíření rodiny' },
  ].filter(Boolean);
  const titul = person ? person.firstName : clovek ? clovek.firstName : kruh ? KRUHY[kruh].label : { seznamka: 'Seznamka', drby: 'Drby', novi: 'Noví lidé' }[view] || 'Vztahy';
  const zpet = () => { setView(clovek ? odkud : null); setOdkud(null); };
  return (
    <Dialog key={view || 'koren'} title={titul} onClose={onClose} onBack={view ? zpet : null}>
      <div className="px-5 pt-1 pb-6">
        {person && <PersonView game={game} person={person} on={on} />}
        {clovek && <AcquaintanceView game={game} person={clovek} on={on} />}
        {kruh && <CircleView game={game} kruh={kruh} onOpen={(id) => { setOdkud(kruh); setView(id); }} />}
        {view === 'drby' && <GossipView game={game} />}
        {view === 'seznamka' && <DatingView game={game} on={on} />}
        {view === 'novi' && (
          <div>
            <AkceList game={game} skupina="pratele" onAkce={on.akce} />
            {viditelneAkce(game, 'parta').length > 0 && <div><SectionTitle>{game.parta ? `Parta ${game.parta.jmeno}` : 'Parta'}</SectionTitle>{game.parta && <Meter label="Soudržnost" value={game.parta.drzi} />}<AkceList game={game} skupina="parta" onAkce={on.akce} /></div>}
            {game.age >= 25 && <ul className="list-none m-0 p-0"><OfferRow title="Adoptovat dítě" detail={`Řízení stojí ${formatKc(ADOPTION_COST)} a nemusí vyjít`} blocker={adoptionBlocker(game)} action="Požádat" onClick={on.adopt} /></ul>}
          </div>
        )}
        {!view && (
          <div>
            {game.age >= 18 && !getPartner(game) && !datingBlocker(game) && <div className="mb-2"><PrimaryButton onClick={() => setView('seznamka')}><Heart size={20} aria-hidden="true" />Otevřít seznamku</PrimaryButton></div>}
            {game.tehotenstvi && <p className="m-0 mt-2 rounded-2xl p-3 text-base font-medium" style={{ background: COLORS.plocha2 }}>Příští rok čekáte miminko.</p>}
            {game.age >= 3 && <ul className="list-none m-0 p-0"><OfferRow title="Čas se všemi blízkými" detail="Obejdeš celou rodinu i přátele" blocker={game.vezeni ? 'Z vězení to nejde' : krokBlocker(game, { t: 'blizci' })} action="Obejít" onClick={on.blizci} krok={{ t: 'blizci' }} /></ul>}
            {groups.map(([label, list]) => (
              <div key={label}>
                <SectionTitle>{label}</SectionTitle>
                <ul className="list-none m-0 p-0">{list.map((p) => <RadkaCloveka key={p.id} p={p} status={personStatus(p)} onOpen={() => setView(p.id)} />)}</ul>
              </div>
            ))}
            {okoli.length > 0 && <div><SectionTitle>Lidé kolem</SectionTitle><Rozcestnik polozky={okoli} onOpen={setView} /></div>}
          </div>
        )}
      </div>
    </Dialog>
  );
}

function SmallButton({ children, onClick, disabled, label, tone = 'vedlejsi' }) {
  const styles = { vedlejsi: { background: COLORS.plocha2, color: COLORS.text }, hlavni: { background: COLORS.text, color: COLORS.pozadi }, nebezpeci: { background: 'transparent', color: COLORS.cervena } };
  return <button type="button" onClick={onClick} disabled={disabled} aria-label={label} className="zb-press rounded-full px-4 text-sm font-semibold disabled:opacity-40" style={{ ...styles[tone], minHeight: 44, flex: 'none' }}>{children}</button>;
}

function CarsTab({ game, on }) {
  const offers = [...game.yearly.bazar, ...newCarOffers()];
  return (
    <div>
      {!game.flags.includes('ridicak') && (
        <ul className="list-none m-0 p-0"><OfferRow title="Autoškola" detail="Bez řidičáku ti auto nikdo neprodá" price={formatKc(DRIVING_SCHOOL_COST)} blocker={fill(drivingBlocker(game), game)} action="Zapsat se" onClick={on.drivingSchool} /></ul>
      )}
      <SectionTitle>Tvoje auta</SectionTitle>
      {game.auta.length === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Zatím jezdíš tramvají.</p>}
      {game.auta.map((c) => (
        <div key={c.id} className="py-3 border-b border-zinc-800">
          <div className="flex justify-between gap-3 text-base font-semibold"><span>{CARS[c.model].label}</span><span>{formatKc(carValue(c))}</span></div>
          <div className="flex justify-between text-sm text-zinc-400 my-1"><span>Technický stav</span><span className="font-medium">{c.stav} %</span></div>
          <Bar value={c.stav} label={`Stav: ${CARS[c.model].label}`} />
          <div className="flex flex-wrap gap-2 mt-3">
            <SmallButton onClick={() => on.repairCar(c.id)} disabled={c.stav >= 95 || game.money < repairCost(c)}>{c.stav >= 95 ? 'Bez závad' : `Opravit za ${formatKc(repairCost(c))}`}</SmallButton>
            <SmallButton tone="nebezpeci" onClick={() => on.sellCar(c.id)}>Prodat</SmallButton>
          </div>
        </div>
      ))}
      <SectionTitle>Autobazar a prodejna</SectionTitle>
      <OfferList offers={offers.map((o) => ({
        id: o.id, title: CARS[o.model].label, detail: `${o.roky ? `Ojeté, ${yearsLabel(o.roky)}, stav ${o.stav} %` : 'Nové, stav 100 %'}. Provoz ${formatKc(CARS[o.model].provoz)} ročně`, price: formatKc(carValue(o)), blocker: carBlocker(game, o), action: 'Koupit', onClick: () => on.buyCar(o),
      }))} />
    </div>
  );
}


function MoneyTab({ game }) {
  const budget = game.bilance;
  const cars = game.auta.reduce((sum, c) => sum + carValue(c), 0);
  const homes = game.nemovitosti.reduce((sum, n) => sum + propertyValue(n), 0);
  const debt = game.nemovitosti.reduce((sum, n) => sum + (n.hypoteka ? n.hypoteka.zbyva : 0), 0);
  return (
    <div>
      <InfoRow label="Hotovost">{formatKc(game.money)}</InfoRow>
      {cars > 0 && <InfoRow label="Auta">{formatKc(cars)}</InfoRow>}
      {homes > 0 && <InfoRow label="Nemovitosti">{formatKc(homes)}</InfoRow>}
      {debt > 0 && <InfoRow label="Hypotéky">−{formatKc(debt)}</InfoRow>}
      {game.pasivni.some(cenaPasivni) && <InfoRow label="Zdroje příjmů">{formatKc(game.pasivni.reduce((sum, p) => sum + cenaPasivni(p), 0))}</InfoRow>}
      {vsechnyInvestice(game) > 0 && <InfoRow label="Investice">{formatKc(vsechnyInvestice(game))}</InfoRow>}
      {game.firma && <InfoRow label="Firma">{formatKc(hodnotaFirmy(game.firma))}</InfoRow>}
      <InfoRow label="Čisté jmění">{formatKc(netWorth(game))}</InfoRow>
      <InfoRow label="Bydlení">{homeLabel(game)}</InfoRow>
      {budget && (budget.prijmy.length > 0 || budget.vydaje.length > 0) && (
        <div>
          <SectionTitle>Bilance za poslední rok</SectionTitle>
          {budget.prijmy.map(([label, n]) => <InfoRow key={label} label={label}><span style={{ color: COLORS.zelena }}>+{formatKc(n)}</span></InfoRow>)}
          {budget.vydaje.map(([label, n]) => <InfoRow key={label} label={label}>−{formatKc(n)}</InfoRow>)}
          <InfoRow label="Celkem"><span style={{ color: budget.celkem < 0 ? COLORS.cervena : COLORS.zelena }}>{budget.celkem < 0 ? '−' : '+'}{formatKc(Math.abs(budget.celkem))}</span></InfoRow>
        </div>
      )}
    </div>
  );
}

function Tabs({ tabs, value, onChange }) {
  const hodne = tabs.length > 3;
  return (
    <div className="grid gap-1 p-1 mb-3 rounded-2xl bg-zinc-950" style={{ gridTemplateColumns: hodne ? `repeat(${tabs.length}, auto)` : `repeat(${tabs.length}, minmax(0, 1fr))` }}>
      {tabs.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className="rounded-xl font-semibold px-1" style={{ minHeight: 44, fontSize: hodne ? 14 : 16, background: value === key ? COLORS.plocha2 : 'transparent', color: value === key ? COLORS.text : COLORS.starsi }}>{label}</button>
      ))}
    </div>
  );
}

/* --- Bydlení: přehled, detail domu a nájemník --- */
const stavDomu = (g, n) => (g.domov === n.id ? 'Tady bydlíš' : n.typ === 'bytovka' ? `Obsazeno ${n.obsazeno} z ${BYTU}, ${formatKc(rentIncome(n) / 12)} měsíčně` : n.najemnik ? `${n.najemnik.firstName} ${n.najemnik.lastName}${n.najemnik.neplati ? ', neplatí' : `, ${formatKc(rentIncome(n) / 12)} měsíčně`}` : 'Stojí prázdné');
const nazevDomu = (n) => PROPERTIES[n.typ].label;

function HomesTab({ game, on, onOpen }) {
  const dostupne = game.age >= 18 && !game.vezeni;
  const sekce = [
    { id: 'koupit', icon: Building2, label: 'Koupit nemovitost', stav: `Realitní kancelář, ${game.city.name}` },
    dostupne && { id: 'najem', icon: KeyRound, label: 'Bydlet v nájmu', stav: game.housing === 'vlastni' ? 'Pokoje, garsonky a byty' : HOUSING[game.housing].label },
    game.age >= 15 && !game.vezeni && { id: 'doplnky', icon: Armchair, label: 'Drobnosti do bytu', stav: game.doplnky.length ? `Máš ${game.doplnky.length} z ${Object.keys(DOPLNKY).length}` : 'Každý rok trochu potěší' },
    maZahradu(game) && { id: 'zahrada', icon: Flower2, label: 'Zahrada', stav: `Vypadá na ${game.zahrada.uroven} %` },
  ].filter(Boolean);
  return (
    <div>
      {game.nemovitosti.length > 0 && (
        <div>
          <SectionTitle>Tvoje nemovitosti</SectionTitle>
          <Rozcestnik polozky={game.nemovitosti.map((n) => ({ id: `dum-${n.id}`, icon: Home, label: `${nazevDomu(n)}${n.mesto && n.mesto !== game.city.name ? ` (${n.mesto})` : ''}${game.rod.sidlo === n.id ? ', sídlo rodu' : ''}`, stav: stavDomu(game, n), vyrazne: Boolean(n.najemnik && n.najemnik.neplati) || n.stav < 35 }))} onOpen={onOpen} />
          {pronajate(game).length > 1 && <Toggle label="Správce nemovitostí" detail={`Méně starostí s nájemníky za ${Math.round(SPRAVCE_PODIL * 100)} % z nájmů`} value={game.spravce} onChange={on.spravce} />}
        </div>
      )}
      <SectionTitle>{game.nemovitosti.length ? 'Další možnosti' : 'Kde bydlet'}</SectionTitle>
      <Rozcestnik polozky={sekce} onOpen={onOpen} />
    </div>
  );
}

function BuyTab({ game, on }) {
  return (
    <div>
      <p className="m-0 mt-1 mb-2 text-base text-zinc-400">Ceny podle města {game.city.name}. Vlastní dům jde i postavit, začni pozemkem.</p>
      {Object.entries(PROPERTIES).filter(([, p]) => !p.jenStavba).map(([key, p]) => {
        const price = cityPrice(game, key);
        const cash = propertyBlocker(game, key, false);
        const credit = propertyBlocker(game, key, true);
        return (
          <div key={key} className="py-3 border-b border-zinc-800">
            <div className="flex justify-between gap-3 text-base font-semibold"><span>{p.label}</span><span>{formatKc(price)}</span></div>
            <p className="m-0 mb-2 text-sm text-zinc-400">Akontace {formatKc(price * MORTGAGE.akontace)}{mortgageYears(game) >= 5 ? `, splátka ${formatKc(yearlyPayment(price * (1 - MORTGAGE.akontace), mortgageYears(game)) / 12)} měsíčně` : ''}</p>
            <div className="flex flex-wrap gap-2">
              <SmallButton onClick={() => on.buyHome(key, true)} disabled={Boolean(credit)}>Na hypotéku</SmallButton>
              <SmallButton onClick={() => on.buyHome(key, false)} disabled={Boolean(cash)}>Hotově</SmallButton>
            </div>
            {credit && cash && <p className="m-0 mt-2 text-sm" style={{ color: COLORS.zluta }}>{credit}</p>}
          </div>
        );
      })}
    </div>
  );
}

function RentTab({ game, on }) {
  return (
    <OfferList offers={Object.entries(HOUSING).filter(([key]) => key !== 'vlastni' && (key !== 'senior' || game.age >= 60)).map(([key, h]) => ({
      id: key, title: h.label, price: h.najem ? `${formatKc(rentOf(game, key))} měsíčně` : 'Bez nájmu', blocker: fill(housingBlocker(game, key), game), action: 'Nastěhovat', onClick: () => on.move(key),
    }))} />
  );
}

function TrinketsTab({ game, on }) {
  return (
    <div>
      <p className="m-0 mt-1 text-base text-zinc-400">Stěhují se s tebou a každý rok trochu potěší.</p>
      <ul className="list-none m-0 p-0">{Object.entries(DOPLNKY).map(([key, d]) => <OfferRow key={key} title={d.label} detail={d.text} price={game.doplnky.includes(key) ? '' : formatKc(d.cena)} blocker={doplnekBlocker(game, key)} action="Koupit" onClick={() => on.doplnek(key)} />)}</ul>
    </div>
  );
}

const GardenTab = ({ game, on }) => <div><Meter label="Jak zahrada vypadá" value={game.zahrada.uroven} /><AkceList game={game} skupina="zahrada" onAkce={on.akce} /></div>;

function TenantPanel({ game, n, on }) {
  const [uroven, setUroven] = useState('bezne');
  const zajemci = game.yearly.zajemci[n.id];
  const ceny = Object.entries(CENY_NAJMU).map(([key, c]) => [key, c.label]);
  if (n.typ === 'bytovka') {
    return (
      <div>
        <SectionTitle>Nájemníci</SectionTitle>
        <Meter label={`Obsazeno ${n.obsazeno} z ${BYTU} bytů`} value={Math.round((n.obsazeno / BYTU) * 100)} />
        <p className="m-0 mt-3 mb-2 text-base text-zinc-400">Nižší nájem přitáhne lidi, vyšší je pomalu vyžene.</p>
        <Tabs tabs={ceny} value={n.uroven} onChange={(key) => on.cenaNajmu(n.id, key)} />
      </div>
    );
  }
  if (n.najemnik) {
    const p = n.najemnik;
    return (
      <div>
        <SectionTitle>{p.gender === 'm' ? 'Nájemník' : 'Nájemnice'}</SectionTitle>
        <PersonLine person={p} status={p.roky ? `Bydlí tu ${yearsLabel(p.roky)}` : 'Právě se stěhuje'} />
        <InfoRow label="Nájem">{p.neplati ? <span style={{ color: COLORS.cervena }}>letos dorazila půlka</span> : `${formatKc(rentIncome(n) / 12)} měsíčně`}</InfoRow>
        <InfoRow label="Spokojenost">{p.spokojenost} %</InfoRow>
        <p className="m-0 mt-3 text-base text-zinc-400">První dojem: {p.prvniDojem}</p>
        <ConfirmButton label="Ukončit nájem" question={`Opravdu vypovědět nájem? ${p.firstName} si bude muset hledat nové bydlení.`} yes="Ukončit" onConfirm={() => on.ukoncitNajem(n.id)} />
      </div>
    );
  }
  if (game.domov === n.id) return null;
  return (
    <div>
      <SectionTitle>Pronájem</SectionTitle>
      {!zajemci && <div><p className="m-0 mt-1 mb-3 text-base text-zinc-400">Dej inzerát a vyber si ze tří zájemců. Dívej se na drobnosti, prozradí víc než úsměv.</p><PrimaryButton tone="vedlejsi" onClick={() => on.hledatNajemnika(n.id)}><Search size={19} aria-hidden="true" />Najít nájemníka</PrimaryButton></div>}
      {zajemci && zajemci.length === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Další zájemci přijdou příští rok.</p>}
      {zajemci && zajemci.length > 0 && (
        <div>
          <Tabs tabs={ceny} value={uroven} onChange={setUroven} />
          <p className="m-0 mb-1 text-base text-zinc-300">{formatKc(plnyNajem({ ...n, najemnik: { cenaKoef: CENY_NAJMU[uroven].koef } }) / 12)} měsíčně</p>
          <ul className="list-none m-0 p-0">
            {zajemci.map((p) => (
              <li key={p.id} className="zb-row flex items-center gap-3 py-3 border-b border-zinc-800">
                <Avatar gender={p.gender} age={p.age} look={p.look} mood={60} size={48} />
                <div className="flex-1 min-w-0"><p className="m-0 font-semibold leading-tight">{p.firstName} {p.lastName}</p><p className="m-0 mt-1 text-sm text-zinc-400">{yearsLabel(p.age)}, {p.job}. {p.dojem}</p></div>
                <SmallButton onClick={() => on.nastehovat(n.id, p.id, uroven)} label={`Vybrat: ${p.firstName} ${p.lastName}`}>Vybrat</SmallButton>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function HomeDetail({ game, id, on }) {
  const n = game.nemovitosti.find((x) => x.id === id);
  if (!n) return null;
  const home = game.domov === n.id;
  return (
    <div>
      <p className="m-0 text-sm text-zinc-400">{home ? 'Tady bydlíš' : n.mesto || 'Na horách'}{n.vlastni ? `, vlastní stavba (${STYLY[n.styl].label.toLowerCase()})` : ''}</p>
      <p className="m-0 mb-2 text-3xl font-semibold" style={{ letterSpacing: '-.02em' }}>{formatKc(propertyValue(n))}</p>
      {n.hypoteka && <InfoRow label="Hypotéka">zbývá {formatKc(n.hypoteka.zbyva)}, splátka {formatKc(n.hypoteka.splatka / 12)} měsíčně</InfoRow>}
      {n.najemPozemku > 0 && <InfoRow label="Nájem pozemku">{formatKc(n.najemPozemku)} ročně</InfoRow>}
      {n.cerna && <InfoRow label="Povolení"><span style={{ color: COLORS.cervena }}>chybí</span></InfoRow>}
      <div className="mt-3"><Meter label="Stav domu" value={n.stav} /></div>
      <HomeCare game={game} n={n} on={on} />
      <TenantPanel game={game} n={n} on={on} />
      {!home && !game.cizina && !game.vezeni && n.typ !== 'bytovka' && !n.najemnik && <div className="mt-4"><PrimaryButton tone="vedlejsi" onClick={() => on.moveHome(n.id)}>Nastěhovat se sem</PrimaryButton></div>}
      <ConfirmButton label="Prodat nemovitost" question={`Prodat? Po provizi a hypotéce zbude ${formatKc(Math.round(equity(n) - propertyValue(n) * SALE_FEE))}.`} yes="Prodat" onConfirm={() => on.sellHome(n.id)} />
    </div>
  );
}

/* --- Pozemky a stavby --- */
const stavPozemku = (p) => (stavbaBezi(p) ? `${jmenoTypu(p.stavba.typ)}: ${p.stavba.stoji ? 'stavba stojí' : 'staví se'}, ${p.stavba.postup} %` : p.stavba ? `${jmenoTypu(p.stavba.typ)}: ${p.stavba.povoleni ? 'povolení máš, chybí zedníci' : 'chybí povolení'}` : p.vyuziti ? `${VYUZITI[p.vyuziti].label}, ${formatKc(vynosPozemku(p))} ročně` : 'Roste tu tráva');

function LandTab({ game, on, onOpen }) {
  const plno = game.pozemky.length >= 4;
  const nabidka = plno ? [] : nabidkaPozemku(game);
  return (
    <div>
      {game.pozemky.length > 0 && <div><SectionTitle>Tvoje pozemky</SectionTitle><Rozcestnik polozky={game.pozemky.map((p) => ({ id: `pozemek-${p.id}`, icon: stavbaBezi(p) ? Hammer : LandPlot, label: `${nazevPozemku(p)}${p.mesto !== game.city.name ? ` (${p.mesto})` : ''}`, stav: stavPozemku(p), vyrazne: Boolean(p.stavba && p.stavba.stoji) }))} onOpen={onOpen} /></div>}
      <SectionTitle>Letos v nabídce</SectionTitle>
      <p className="m-0 mt-1 text-base text-zinc-400">{plno ? 'Čtyři pozemky jsou až dost. Další až po prodeji nebo dostavbě.' : game.pozemky.length ? 'Každý rok se nabídka mění.' : 'Kup pozemek, vyřiď povolení a postav si vlastní. Na pronajaté půdě smí stát jen chata.'}</p>
      {nabidka.map((n) => {
        const koupit = pozemekBlocker(game, n, false);
        const najmout = pozemekBlocker(game, n, true);
        return (
          <div key={n.id} className="py-3 border-b border-zinc-800">
            <div className="flex justify-between gap-3 text-base font-semibold"><span>{POZEMKY[n.typ].label}</span><span>{formatKc(cenaNabidky(game, n))}</span></div>
            <p className="m-0 mt-1 text-sm text-zinc-400">{POZEMKY[n.typ].text}</p>
            <p className="m-0 mt-1 mb-2 text-sm text-zinc-300">Vejde se: {POZEMKY[n.typ].muze.map((k) => STAVBY[k].label.toLowerCase()).join(', ')}</p>
            {koupit && najmout ? <p className="m-0 text-sm" style={{ color: COLORS.zluta }}>{najmout}</p> : (
              <div className="flex flex-wrap gap-2">
                <SmallButton onClick={() => on.koupitPozemek(n.id, false)} disabled={Boolean(koupit)}>Koupit</SmallButton>
                <SmallButton onClick={() => on.koupitPozemek(n.id, true)} disabled={Boolean(najmout)}>Najmout za {formatKc(najemNabidky(game, n))} ročně</SmallButton>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PlanPanel({ game, p, on }) {
  const [styl, setStyl] = useState('cihla');
  return (
    <div>
      <SectionTitle>Co postavit</SectionTitle>
      <Tabs tabs={Object.entries(STYLY).map(([key, s]) => [key, s.label])} value={styl} onChange={setStyl} />
      <p className="m-0 mb-1 text-base text-zinc-400">{STYLY[styl].text}</p>
      <OfferList offers={POZEMKY[p.typ].muze.map((typ) => ({
        id: typ, title: STAVBY[typ].label, detail: STAVBY[typ].text, price: `Od ${formatKc(cenaStavby(game, p, typ, styl, 'sam'))}, hodnota kolem ${formatKc(hodnotaStavby(game, p, typ, styl, 75))}`,
        blocker: planBlocker(game, p, typ), action: 'Vybrat', onClick: () => on.naplanovat(p.id, typ, styl),
      }))} />
    </div>
  );
}

function PermitPanel({ game, p, on }) {
  const znamy = znamyNaUrade(game);
  const cesty = [
    { id: 'urad', title: 'Obejít úřady osobně', detail: 'Pět razítek za jeden den. Zdarma, ale chce to plán.', price: 'Zdarma', action: 'Vyrazit' },
    znamy && { id: 'znamy', title: `Zavolat známému člověku na úřadě`, detail: `${znamy.firstName} ${znamy.lastName} se přimluví`, price: 'Za starou laskavost', action: 'Zavolat' },
    { id: 'projektant', title: 'Zaplatit projektanta', detail: 'Vyřídí všechno za tebe. Jistota.', price: formatKc(cenaProjektanta(p.stavba.typ)), action: 'Najmout' },
    { id: 'obalka', title: 'Zapomenout na stole obálku', detail: 'Rychlé, levné a občas trestné', price: formatKc(OBALKA_URAD), action: 'Zapomenout' },
  ].filter(Boolean);
  return <div><SectionTitle>1. Povolení</SectionTitle><OfferList otevrene offers={cesty.map((c) => ({ ...c, blocker: povoleniBlocker(game, p, c.id), onClick: () => on.povoleni(p.id, c.id) }))} /></div>;
}

function BuildersPanel({ game, p, on }) {
  const [uver, setUver] = useState(false);
  const [cerna, setCerna] = useState(false);
  const { typ, styl, povoleni } = p.stavba;
  if (!povoleni && !cerna) return <button type="button" onClick={() => setCerna(true)} className="w-full py-3 mt-3 text-base font-medium" style={{ color: COLORS.cervena }}>Stavět načerno, bez povolení</button>;
  return (
    <div>
      <SectionTitle>{povoleni ? '2. Kdo to postaví' : 'Kdo to postaví načerno'}</SectionTitle>
      {!povoleni && <p className="m-0 mt-1 text-base" style={{ color: COLORS.zluta }}>Kontrola může přijít kdykoli, i roky po dostavbě.</p>}
      {p.vlastni && <Toggle label="Stavební úvěr" detail={`Banka platí ${Math.round(UVER_PODIL * 100)} %, po dostavbě z toho bude hypotéka`} value={uver} onChange={() => setUver(!uver)} />}
      <OfferList otevrene offers={Object.entries(ZPUSOBY).map(([key, z]) => ({
        id: key, title: z.label, detail: z.text, price: `${formatKc(cenaStavby(game, p, typ, styl, key))}, asi ${yearsLabel(letStavby(styl, key))}`, blocker: stavbaBlocker(game, p, key, uver), action: 'Začít', onClick: () => on.stavet(p.id, key, uver),
      }))} />
      {znaStavare(game) && <p className="m-0 mt-3 text-sm text-zinc-400">V cenách je sleva, znáš někoho od řemesla.</p>}
    </div>
  );
}

function LandDetail({ game, id, on }) {
  const p = game.pozemky.find((x) => x.id === id);
  const [stavim, setStavim] = useState(false);
  if (!p) return null;
  const s = p.stavba;
  const bezi = stavbaBezi(p);
  return (
    <div>
      <p className="m-0 text-base text-zinc-400">{POZEMKY[p.typ].text}</p>
      <InfoRow label={p.vlastni ? 'Cena pozemku' : 'Nájem ročně'}>{formatKc(p.vlastni ? p.hodnota : p.najem)}</InfoRow>
      {s && <InfoRow label="Stavba">{jmenoTypu(s.typ)}, {STYLY[s.styl].label.toLowerCase()}</InfoRow>}
      {bezi && (
        <div>
          <InfoRow label="Staví">{ZPUSOBY[s.zpusob].label.toLowerCase()}</InfoRow>
          <InfoRow label="Povolení">{s.cerna ? <span style={{ color: COLORS.cervena }}>chybí</span> : 'v pořádku'}</InfoRow>
          <InfoRow label="Zaplaceno">{formatKc(s.zaplaceno)} z {formatKc(s.cena)}{s.dluh > 0 ? `, z toho úvěr ${formatKc(s.dluh)}` : ''}</InfoRow>
          <div className="mt-4"><Meter label="Hotovo" value={s.postup} /><div className="mt-3"><Meter label="Kvalita práce" value={s.kvalita} /></div></div>
          <p className="m-0 mt-4 text-base" style={{ color: s.stoji ? COLORS.zluta : COLORS.starsi }}>{s.stoji ? 'Stavba stojí. Rozběhne se, až bude na účtu dost peněz a ty na místě.' : 'Každý rok přibude kus stavby a odejde kus peněz.'}</p>
        </div>
      )}
      {s && !bezi && (
        <div>
          {s.povoleni ? <InfoRow label="Povolení">v ruce</InfoRow> : <PermitPanel game={game} p={p} on={on} />}
          <BuildersPanel key={String(s.povoleni)} game={game} p={p} on={on} />
          <button type="button" onClick={() => on.zrusitPlan(p.id)} className="w-full py-3 mt-2 text-base font-medium text-zinc-400">Změnit plán</button>
        </div>
      )}
      {!s && (stavim ? <PlanPanel game={game} p={p} on={on} /> : (
        <div>
          <div className="mt-4"><PrimaryButton onClick={() => setStavim(true)}><Hammer size={19} aria-hidden="true" />Začít stavět</PrimaryButton></div>
          <SectionTitle>Než se začne stavět</SectionTitle>
          <OfferList offers={Object.entries(VYUZITI).filter(([, v]) => v.kde.includes(p.typ)).map(([key, v]) => ({ id: key, title: v.label, detail: v.text, price: `${v.cena ? `${formatKc(v.cena)}, pak ` : ''}${formatKc(v.vynos)} ročně`, blocker: vyuzitiBlocker(game, p, key), action: 'Zařídit', onClick: () => on.vyuzit(p.id, key) }))} />
        </div>
      ))}
      <ConfirmButton label={p.vlastni ? 'Prodat pozemek' : 'Ukončit nájem pozemku'} question={`${p.vlastni ? 'Prodat' : 'Vrátit'} pozemek${bezi ? ' i s rozestavěným domem' : ''}?`} yes={p.vlastni ? 'Prodat' : 'Vrátit'} onConfirm={() => on.prodatPozemek(p.id)} />
    </div>
  );
}

function PropertySheet({ game, onClose, on, zalozka }) {
  const [view, setView] = useState(zalozka || null);
  const [druh] = (view || '').split('-');
  const dum = druh === 'dum' && game.nemovitosti.find((n) => n.id === view.slice(4));
  const pozemek = druh === 'pozemek' && game.pozemky.find((p) => p.id === view.slice(8));
  const View = { finance: MoneyTab, bydleni: HomesTab, pozemky: LandTab, koupit: BuyTab, najem: RentTab, doplnky: TrinketsTab, zahrada: GardenTab, auta: CarsTab, investice: InvestTab, firma: BusinessTab, prijmy: PassiveTab }[druh];
  const nazvy = { finance: 'Účet', bydleni: 'Bydlení', pozemky: 'Pozemky a stavby', koupit: 'Realitní kancelář', najem: 'Bydlet v nájmu', doplnky: 'Drobnosti do bytu', zahrada: 'Zahrada', auta: 'Auta', investice: 'Investice', firma: 'Firma', prijmy: 'Pasivní příjmy' };
  const rodic = druh === 'pozemek' ? 'pozemky' : ['dum', 'koupit', 'najem', 'doplnky', 'zahrada'].includes(druh) ? 'bydleni' : null;
  const b = game.bilance;
  const kusy = (n) => (n === 1 ? '1 nemovitost' : n < 5 ? `${n} nemovitosti` : `${n} nemovitostí`);
  const polozky = [
    { id: 'finance', icon: Wallet, label: 'Účet', stav: b && game.age > 18 ? `Loni ${b.celkem < 0 ? 'chybělo' : 'zbylo'} ${formatKc(Math.abs(b.celkem))}` : formatKc(game.money), vyrazne: game.money < 0 },
    { id: 'bydleni', icon: Home, label: 'Bydlení', stav: `${homeLabel(game)}${game.nemovitosti.length > 1 ? `, celkem ${kusy(game.nemovitosti.length)}` : ''}` },
    game.age >= 15 && { id: 'pozemky', icon: LandPlot, label: 'Pozemky a stavby', stav: game.pozemky.length ? stavPozemku(game.pozemky.find(stavbaBezi) || game.pozemky[0]) : 'Kup půdu a postav si vlastní', vyrazne: game.pozemky.some((p) => p.stavba && p.stavba.stoji) },
    { id: 'auta', icon: Car, label: 'Auta', stav: game.auta.length ? game.auta.map((c) => CARS[c.model].label).join(', ') : game.flags.includes('ridicak') ? 'Zatím žádné' : 'Chybí řidičák' },
    { id: 'investice', icon: TrendingUp, label: 'Investice', stav: vsechnyInvestice(game) ? formatKc(vsechnyInvestice(game)) : 'Zatím nic' },
    { id: 'prijmy', icon: Coins, label: 'Pasivní příjmy', stav: game.pasivni.length ? `${formatKc(pasivniRocne(game))} ročně` : 'Peníze, které chodí samy' },
    { id: 'firma', icon: Store, label: 'Firma', stav: game.firma ? `${FIRMY[game.firma.typ].jmeno}, odhad ${formatKc(odhadFirmy(game))}` : 'Vlastní podnik' },
  ].filter(Boolean);
  const titul = dum ? nazevDomu(dum) : pozemek ? nazevPozemku(pozemek) : nazvy[druh] || 'Majetek';
  return (
    <Dialog key={view || 'koren'} title={titul} onClose={onClose} onBack={view ? () => setView(rodic) : null}>
      <div className="px-5 pt-1 pb-6">
        {dum && <HomeDetail game={game} id={dum.id} on={on} />}
        {pozemek && <LandDetail game={game} id={pozemek.id} on={on} />}
        {View && <View game={game} on={on} onOpen={setView} />}
        {!dum && !pozemek && !View && (
          <div>
            <p className="m-0 text-sm text-zinc-400">Čisté jmění</p>
            <p className="m-0 mb-3 text-3xl font-semibold" style={{ letterSpacing: '-.02em', color: netWorth(game) < 0 ? COLORS.cervena : COLORS.text }}>{formatKc(netWorth(game))}</p>
            <Rozcestnik polozky={polozky} onOpen={setView} />
          </div>
        )}
      </div>
    </Dialog>
  );
}

function PrisonView({ game, on }) {
  const { vezeni } = game;
  return (
    <div>
      <InfoRow label="Zbývá">{yearsLabel(vezeni.zbyva)} z {vezeni.celkem}</InfoRow>
      <div className="py-3">
        <div className="flex justify-between text-base mb-1"><span className="text-zinc-400">Chování</span><span className="font-medium">{Math.round(vezeni.chovani)} %</span></div>
        <Bar value={vezeni.chovani} label="Chování" />
        <p className="m-0 mt-2 text-sm text-zinc-400">Od 75 % můžeš po polovině trestu ven na podmínku.</p>
      </div>
      <ul className="list-none m-0 p-0">
        {Object.entries(PRISON_ACTIONS).map(([key, a]) => <OfferRow key={key} title={a.label} detail={a.hint} blocker={game.yearly.vezeni.includes(key) ? 'Letos už máš hotovo' : ''} action="Udělat" onClick={() => on.prison(key)} />)}
        <OfferRow title="Pokusit se o útěk" detail="Při neúspěchu se trest prodlouží" blocker={game.yearly.vezeni.includes('utek') ? 'Letos už to nevyšlo' : ''} action="Utéct" onClick={() => on.prison('utek')} />
      </ul>
    </div>
  );
}

/* --- Aktivity rozdělené do několika málo dveří --- */
const KATEGORIE = {
  volno: { label: 'Volný čas', icon: Dumbbell, stav: () => 'Sport, knihy, kino, výlety' },
  tradice: { label: 'Tradice a loterie', icon: PartyPopper, stav: () => 'Svátky, houby, gril, los' },
  zdravi: { label: 'Zdraví', icon: HeartPulse, stav: (g) => (g.nemoci.length ? ILLNESSES[nejhorsiNemoc(g)].label : g.yearly.lekar.includes('prohlidka') ? 'Letos po prohlídce' : 'Lékař, terapie, pojištění'), pozor: (g) => g.nemoci.length > 0 },
  domov: { label: 'Rod a zvířata', icon: PawPrint, systemy: ['mazlicci', 'rod', 'stari'], stav: (g) => (g.mazlicci.length ? g.mazlicci.map((m) => m.jmeno).join(', ') : 'Mazlíčci, sídlo, závěť') },
  svet: { label: 'Cesty a město', icon: Plane, systemy: ['cesty', 'mesto'], stav: (g) => (g.cizina ? `Žiješ v zahraničí: ${mestoTed(g)}` : 'Dovolená, stěhování, cizina') },
  verejne: { label: 'Veřejný život', icon: Landmark, systemy: ['politika', 'armada', 'slava', 'sbirka'], stav: (g) => (g.politika.funkce ? nazevFunkce(g) : g.age >= 18 && volbyLetos(rok(g)).length ? 'Letos se volí' : 'Volby, armáda, sláva'), pozor: (g) => g.age >= 18 && volbyLetos(rok(g)).some((typ) => !g.politika.hlasy[typ]) },
  pravo: { label: 'Právo a podsvětí', icon: Scale, systemy: ['policie', 'soudy', 'podsveti'], stav: (g) => (g.policie.vysetrovani ? 'Vyšetřují tě' : g.spor ? 'Běží soudní spor' : g.gang ? gangTitul(g) : 'Policie, soudy, zločin'), pozor: (g) => Boolean(g.policie.vysetrovani || g.spor) },
};
const kategorieSystemu = (key) => (key === 'zdravi' ? 'k-zdravi' : `k-${Object.keys(KATEGORIE).find((k) => (KATEGORIE[k].systemy || []).includes(key))}`);
const radkySystemu = (game, klice) => klice.filter((key) => !SYSTEMY[key].kdy || SYSTEMY[key].kdy(game)).map((key) => ({ id: key, icon: SYSTEMY[key].icon, label: SYSTEMY[key].label, stav: SYSTEMY[key].stav(game) }));

function LeisureView({ game, on }) {
  return [...new Set(Object.values(ACTIVITIES).map((a) => a.skupina))].map((group) => (
    <div key={group}>
      <SectionTitle>{group}</SectionTitle>
      <OfferList offers={Object.entries(ACTIVITIES).filter(([, a]) => a.skupina === group).map(([key, a]) => ({ id: key, title: a.label, price: activityCost(game, key) ? formatKc(activityCost(game, key)) : 'Zdarma', blocker: activityBlocker(game, key), action: 'Vyrazit', onClick: () => on.activity(key), krok: { t: 'aktivita', k: key } }))} />
    </div>
  ));
}

function TraditionView({ game, on }) {
  return (
    <div>
      <AkceList game={game} skupina="tradice" onAkce={on.akce} />
      <SectionTitle>Loterie</SectionTitle>
      <OfferList offers={Object.entries(LOTTERY).map(([key, l]) => ({ id: key, title: l.label, detail: `Hlavní výhra ${formatKc(Math.max(...l.vyhry.map((v) => v[1])))}`, price: formatKc(l.cena), blocker: lotteryBlocker(game, key), action: 'Vsadit', onClick: () => on.lottery(key) }))} />
    </div>
  );
}

function DoctorView({ game, on, onOpen }) {
  return (
    <div>
      <ul className="list-none m-0 p-0">
        {game.nemoci.map((id) => <OfferRow key={id} title={ILLNESSES[id].label} detail={`Zdraví klesá až o ${ILLNESSES[id].ubytek} % ročně`} price={cenaLeku(game, id) ? formatKc(cenaLeku(game, id)) : game.age >= 18 ? 'Hradí nadstandard' : 'Hradí rodiče a pojišťovna'} blocker={doctorBlocker(game, id)} action="Léčit" onClick={() => on.doctor(id)} />)}
        <OfferRow title="Preventivní prohlídka" detail="Hradí pojišťovna" blocker={game.yearly.lekar.includes('prohlidka') ? 'Letos už máš hotovo' : ''} action="Objednat" onClick={on.checkup} krok={{ t: 'prohlidka' }} />
      </ul>
      <Rozcestnik polozky={[{ id: 'zdravi', icon: Brain, label: 'Hlava a pojištění', stav: SYSTEMY.zdravi.stav(game) }]} onOpen={onOpen} />
    </div>
  );
}

function ActivitiesSheet({ game, onClose, on, zalozka }) {
  const [view, setView] = useState(zalozka || null);
  const View = { policie: PoliceView, podsveti: UnderworldView, soudy: CourtView, cesty: TravelView, zdravi: HealthView, mesto: CityView, rod: DynastyView, stari: SeniorView, politika: PoliticsView, armada: ArmyView, slava: FameView, mazlicci: PetsView, sbirka: ChallengeView }[view];
  const kategorie = view && view.startsWith('k-') ? view.slice(2) : null;
  if (game.vezeni) return <Dialog title="Vězení" onClose={onClose}><div className="px-5 pb-6"><PrisonView game={game} on={on} /></div></Dialog>;
  const nazev = View ? { politika: 'Volby a politika', sbirka: 'Životní výzva', zdravi: 'Hlava a pojištění', soudy: 'Soudní spory', cesty: 'Cesty a cizina', mesto: 'Město a stěhování' }[view] || SYSTEMY[view].label : kategorie ? KATEGORIE[kategorie].label : 'Aktivity';
  return (
    <Dialog key={view || 'koren'} title={nazev} onClose={onClose} onBack={view ? () => setView(View ? kategorieSystemu(view) : null) : null}>
      <div className="px-5 pt-1 pb-6">
        {View && <View game={game} on={on} />}
        {!view && <Rozcestnik onOpen={(key) => setView(`k-${key}`)} polozky={Object.entries(KATEGORIE).map(([id, k]) => ({ id, icon: k.icon, label: k.label, stav: k.stav(game), vyrazne: Boolean(k.pozor && k.pozor(game)) }))} />}
        {kategorie === 'volno' && <LeisureView game={game} on={on} />}
        {kategorie === 'tradice' && <TraditionView game={game} on={on} />}
        {kategorie === 'zdravi' && <DoctorView game={game} on={on} onOpen={setView} />}
        {kategorie && KATEGORIE[kategorie].systemy && <Rozcestnik polozky={radkySystemu(game, KATEGORIE[kategorie].systemy)} onOpen={setView} />}
      </div>
    </Dialog>
  );
}

function Graveyard({ game, rekord, onRestart, onContinue, onToast }) {
  const avatarRef = useRef(null);
  const [image, setImage] = useState(null);
  const ukazObrazek = async (nakresli, druh) => {
    try {
      setImage({ druh, data: await nakresli(game, avatarRef.current && avatarRef.current.querySelector('svg')) });
    } catch (error) {
      onToast('Obrázek se nepodařilo vytvořit.');
    }
  };
  const ribbon = getRibbon(game);
  const heirs = game.people.filter((p) => p.role === 'child' && p.alive);
  const { worth, tax, net } = inheritanceOf(game);
  const spouses = game.people.filter((p) => p.role === 'partner' && p.status === 'manzele').length;
  return (
    <div className="absolute inset-0 z-20 overflow-hidden zb-fade" style={{ background: COLORS.pozadi }} role="dialog" aria-modal="true" aria-label="Hřbitov">
      <div className="h-full overflow-y-auto">
        <div className="relative overflow-hidden px-5 pt-10 text-center">
          <Skyline className="absolute inset-x-0 bottom-0 w-full" style={{ height: 150 }} />
          <span aria-hidden="true" className="absolute rounded-full" style={{ width: 44, height: 44, top: 36, right: 28, background: '#f4f1e6' }} />
          <div className="relative mx-auto px-5 pt-10 pb-7" style={{ width: 'min(100%, 290px)', background: '#3a3a40', borderRadius: '145px 145px 0 0', boxShadow: 'inset -10px 0 0 #2f2f35, inset 0 2px 0 #55555e' }}>
            <div ref={avatarRef} className="flex justify-center"><Avatar gender={game.gender} age={game.age} look={game.look} dead size={92} /></div>
            <h2 className="m-0 mt-4 text-2xl font-semibold leading-tight">{fullName(game)}</h2>
            <p className="m-0 mt-2 text-base text-zinc-300">{game.rokNarozeni} až {rok(game)}, {game.city.name}</p>
            <p className="m-0 text-base text-zinc-300">Příčina: {game.dead.cause}</p>
          </div>
        </div>
        <div className="px-5 pb-8">
          <div className="relative rounded-2xl px-5 py-4 text-center" style={{ background: COLORS.text, color: COLORS.pozadi }}>
            <p className="m-0 text-2xl font-semibold" style={{ letterSpacing: '-.02em' }}>{ribbon.label}</p><p className="m-0 text-base">{ribbon.text}</p>
          </div>
          <div className="mt-3">
            <InfoRow label="Životní skóre">{skore(game)}</InfoRow>
            {game.denni && <InfoRow label={`Denní život ${hezkeDatum(game.denni)}, rekord`}>{rekord || skore(game)}</InfoRow>}
            <InfoRow label="Obtížnost">{OBTIZNOSTI[game.obtiznost].label}</InfoRow>
            <InfoRow label="Čisté jmění">{formatKc(netWorth(game))}</InfoRow>
            {plneni(game) > 0 && <InfoRow label="Životní pojistka">{formatKc(plneni(game))}</InfoRow>}
            <InfoRow label="Vzdělání">{educationText(game)}</InfoRow>
            <InfoRow label="Povolání">{game.kariera ? JOBS[game.kariera].zebricek[0][game.gender === 'm' ? 0 : 1] : 'Žádné stálé'}</InfoRow>
            <InfoRow label="Rodina">{spouses ? 'v manželství, ' : ''}{childrenLabel(game.people.filter((p) => p.role === 'child').length)}</InfoRow>
            {game.zazil.includes('kmotr') && <InfoRow label="V podsvětí">{GANG_HODNOSTI[GANG_HODNOSTI.length - 1][game.gender]}</InfoRow>}
            {game.procestovano.length > 0 && <InfoRow label="Procestované země">{game.procestovano.length}</InfoRow>}
            {game.politika.nejvyssi && <InfoRow label="Nejvyšší funkce">{FUNKCE[game.politika.nejvyssi][game.gender]}</InfoRow>}
            {game.armada.medaile > 0 && <InfoRow label="Vyznamenání">{MEDAILE.slice(0, game.armada.medaile).join(', ')}</InfoRow>}
            {game.slava.vrchol > 0 && <InfoRow label="Nejvyšší popularita">{game.slava.vrchol} %</InfoRow>}
            {game.scenar && <InfoRow label="Scénář">{SCENARE[game.scenar.id].label}, {game.scenarStav === 'splneno' ? 'splněno' : 'nesplněno'}</InfoRow>}
            <InfoRow label="Pověst rodu">{game.rod.povest} %</InfoRow>
            {game.vyzva && <InfoRow label="Výzva">{VYZVY[game.vyzva].label}, {game.vyzvaStav === 'splneno' ? 'splněno' : 'nesplněno'}</InfoRow>}
            <InfoRow label="Životní rozhodnutí">{game.decisions}</InfoRow>
            {game.zlociny > 0 && <InfoRow label="Zločiny">{game.zlociny}, za mřížemi {yearsLabel(game.trestLet)}</InfoRow>}
          </div>
          {heirs.length > 0 && (
            <div>
              <SectionTitle>Pokračovat za potomka</SectionTitle>
              <p className="m-0 mt-1 text-base">{worth >= 0 ? `Po dědické dani ${formatKc(tax)} zbude ${formatKc(net)}.` : 'Zůstaly dluhy. Dědictví půjde odmítnout a začít od nuly.'}</p>
              <ul className="list-none m-0 p-0">
                {heirs.map((p) => (
                  <li key={p.id} className="border-b border-zinc-800">
                    <button type="button" onClick={() => onContinue(p.id)} className="flex items-center gap-2 w-full py-3"><PersonLine person={p} status={`${personStatus(p)}${worth >= 0 && game.zavet ? `, podle závěti ${Math.round(dedickyPodil(game, p.id).cast * 100)} % úspor` : ''}`} /><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none' }} /></button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Obituary game={game} />
          <div className="mt-5 flex flex-col gap-2"><PrimaryButton tone="vedlejsi" onClick={() => ukazObrazek(nakresliNekrolog, 'nekrolog')}><ScrollText size={20} aria-hidden="true" />Obrázek nekrologu</PrimaryButton><PrimaryButton tone="vedlejsi" onClick={() => ukazObrazek(nakresliNahrobek, 'nahrobek')}><Share2 size={20} aria-hidden="true" />Obrázek náhrobku</PrimaryButton><PrimaryButton onClick={onRestart}><Baby size={20} aria-hidden="true" />Začít úplně nový život</PrimaryButton></div>
        </div>
      </div>
      {image && <TombstoneDialog image={image.data} druh={image.druh} onClose={() => setImage(null)} onToast={onToast} />}
    </div>
  );
}

function MenuSheet({ onFiltr, onClose, onSave, onOverview, onReset, onTree, onCollection, nastaveni, onNastaveni }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog title="Menu" onClose={onClose}>
      <div className="px-5 pt-2 pb-6 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <PrimaryButton tone="vedlejsi" onClick={onOverview}><ScrollText size={20} aria-hidden="true" />Přehled</PrimaryButton>
          <PrimaryButton tone="vedlejsi" onClick={onFiltr}><ListFilter size={20} aria-hidden="true" />Filtr</PrimaryButton>
          <PrimaryButton tone="vedlejsi" onClick={onTree}><Network size={20} aria-hidden="true" />Rodokmen</PrimaryButton>
          <PrimaryButton tone="vedlejsi" onClick={onCollection}><Trophy size={20} aria-hidden="true" />Sbírka</PrimaryButton>
        </div>
        <div className="px-2">
          <Toggle label="Velké chvíle" icon={PartyPopper} value={nastaveni.chvile} onChange={(chvile) => onNastaveni({ ...nastaveni, chvile })} />
          <Toggle label="Vnitřní hlas s nápady" icon={Brain} value={nastaveni.hlas} onChange={(hlas) => onNastaveni({ ...nastaveni, hlas })} />
          <Toggle label="Hvězdičky pro vlastní zkratky" icon={Star} value={nastaveni.hvezdy} onChange={(hvezdy) => onNastaveni({ ...nastaveni, hvezdy })} />
          <Toggle label="Zvuky" icon={Volume2} value={nastaveni.zvuk} onChange={(zvuk) => onNastaveni({ ...nastaveni, zvuk })} />
          {Boolean(navigator.vibrate) && <Toggle label="Vibrace" icon={Vibrate} value={nastaveni.vibrace} onChange={(vibrace) => onNastaveni({ ...nastaveni, vibrace })} />}
          <Toggle label="Rady průvodce" icon={Lightbulb} value={nastaveni.rady} onChange={(rady) => onNastaveni({ ...nastaveni, rady, videno: rady ? [] : nastaveni.videno })} />
        </div>
        {confirming ? (
          <div className="rounded-2xl p-4" style={{ background: COLORS.plocha2 }}>
            <p className="m-0 mb-3 font-medium">Současný život se nenávratně smaže, sbírka zůstane. Začít znovu?</p>
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton tone="vedlejsi" onClick={() => setConfirming(false)}>Zpět</PrimaryButton>
              <PrimaryButton tone="nebezpeci" onClick={onReset}>Smazat</PrimaryButton>
            </div>
          </div>
        ) : (
          <PrimaryButton tone="nebezpeci" onClick={() => setConfirming(true)}><RotateCcw size={20} aria-hidden="true" />Nový život</PrimaryButton>
        )}
        <button type="button" onClick={onSave} className="zb-press text-sm text-zinc-400" style={{ minHeight: 44 }}>Hra se ukládá sama. Uložit ručně</button>
      </div>
    </Dialog>
  );
}

function OverviewSheet({ game, onClose }) {
  return (
    <Dialog title="Přehled života" onClose={onClose}>
      <div className="px-5 pb-6">
        <InfoRow label="Jméno">{fullName(game)}</InfoRow>
        <InfoRow label="Věk">{yearsLabel(game.age)}</InfoRow>
        <InfoRow label="Práce">{game.job ? jobTitle(game) : game.pension ? 'V důchodu' : 'Bez práce'}</InfoRow>
        <InfoRow label="Rodné město">{game.rodneMesto || game.city.name}</InfoRow>
        {game.rodneMesto && <InfoRow label="Bydliště">{game.city.name}</InfoRow>}
        {game.scenar && <InfoRow label="Scénář">{SCENARE[game.scenar.id].label}: {game.scenarStav === 'splneno' ? 'splněno' : game.scenarStav ? 'nevyšel' : SCENARE[game.scenar.id].cil}</InfoRow>}
        <InfoRow label="Vzdělání">{educationText(game)}</InfoRow>
        <InfoRow label="Čisté jmění">{formatKc(netWorth(game))}</InfoRow>
        <InfoRow label="Životní rozhodnutí">{game.decisions}</InfoRow>
        <InfoRow label="Rodina">{childrenLabel(game.people.filter((p) => p.role === 'child').length)}</InfoRow>
        <InfoRow label="Generace">{game.generace}.</InfoRow>
        <InfoRow label="Obtížnost">{OBTIZNOSTI[game.obtiznost].label}</InfoRow>
        {game.denni && <InfoRow label="Denní život">{hezkeDatum(game.denni)}</InfoRow>}
        <InfoRow label="Životní skóre">{skore(game)}</InfoRow>
        {SYNERGIE.some((x) => x.kdy(game)) && (
          <div>
            <SectionTitle>Propojení</SectionTitle>
            <ul className="list-none m-0 p-0">{SYNERGIE.filter((x) => x.kdy(game)).map((x) => <li key={x.id} className="py-3 border-b border-zinc-800"><span className="block font-semibold">{x.label}</span><span className="block mt-1 text-sm text-zinc-400">{x.text}</span></li>)}</ul>
          </div>
        )}
        <h3 className="text-base font-semibold mt-4 mb-2">Co o tobě platí</h3>
        {game.flags.length ? (
          <ul className="list-none flex flex-wrap gap-2 m-0 p-0">
            {game.flags.map((f) => <li key={f} className="rounded-full px-3 py-1 text-sm font-medium bg-zinc-800">{game.gender === 'm' ? FLAG_LABELS[f] : FLAG_LABELS[f].replace('Prošel', 'Prošla').replace('Byl ', 'Byla ').replace('Hledá ho', 'Hledá ji')}</li>)}
          </ul>
        ) : <p className="m-0 text-base text-zinc-400">Zatím nic zvláštního. Koníčky a zlozvyky se tu objeví podle tvých rozhodnutí.</p>}
        {game.predci.length > 0 && (
          <div>
            <SectionTitle>Předci</SectionTitle>
            {game.predci.map((a, i) => <InfoRow key={i} label={`${a.jmeno}, ${yearsLabel(a.vek)}`}>{a.stuha}, {formatKc(a.jmeni)}</InfoRow>)}
          </div>
        )}
      </div>
    </Dialog>
  );
}

/* --- Rozšířené systémy: společné stavebnice --- */

function Meter({ label, value, spatne = false }) {
  return (
    <div className="py-3">
      <div className="flex justify-between text-base mb-2"><span className="text-zinc-400">{label}</span><span className="font-medium">{Math.round(value)} %</span></div>
      <span role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="block w-full rounded-full overflow-hidden" style={{ height: 6, background: COLORS.linka }}>
        <span className="zb-bar block h-full rounded-full" style={{ width: `${value}%`, background: statColor(spatne ? 100 - value : value) }} />
      </span>
    </div>
  );
}

function AkceList({ game, skupina, onAkce }) {
  return (
    <ul className="list-none m-0 p-0">
      {viditelneAkce(game, skupina).map((key) => (
        <OfferRow key={key} title={AKCE[key].label} detail={AKCE[key].hint} price={cenaAkce(game, key) ? formatKc(cenaAkce(game, key)) : ''} blocker={fill(akceBlocker(game, key), game)} action="Udělat" onClick={() => onAkce(key)} krok={{ t: 'akce', k: key }} />
      ))}
    </ul>
  );
}

function PoliceView({ game, on }) {
  const p = game.policie;
  const sluzba = jePolicista(game);
  return (
    <div>
      <InfoRow label="Trestní rejstřík">{game.flags.includes('trestany') ? 'Se záznamem' : 'Čistý'}</InfoRow>
      <InfoRow label="Trestné body řidiče">{p.body} z 12</InfoRow>
      {p.podminka > 0 && <InfoRow label="Podmínka">ještě {yearsLabel(p.podminka)}</InfoRow>}
      {p.vysetrovani && <InfoRow label="Vyšetřují tě">{CRIMES[p.vysetrovani.zlocin].label}</InfoRow>}
      <Meter label="Podezření" value={p.podezreni} spatne />
      {p.vysetrovani && <Meter label="Důkazy proti tobě" value={p.vysetrovani.dukazy} spatne />}
      {sluzba && (
        <div>
          <SectionTitle>Ve službě</SectionTitle>
          <InfoRow label="Hodnost">{jobTitle(game)}</InfoRow>
          <InfoRow label="Vyřešené případy">{p.vyreseno}</InfoRow>
          <ul className="list-none m-0 p-0"><OfferRow title="Převzít případ" detail="Projdi indicie a urči pachatele" blocker={pripadBlocker(game)} action="Otevřít spis" onClick={on.pripad} /></ul>
          <AkceList game={game} skupina="sluzba" onAkce={on.akce} />
          <SectionTitle>Zařazení</SectionTitle>
          <OfferList offers={Object.entries(SPECIALIZACE).map(([key, s]) => ({ id: key, title: s.label, detail: s.hint, blocker: specializaceBlocker(game, key), action: 'Přejít', onClick: () => on.specializace(key) }))} />
        </div>
      )}
      <SectionTitle>Co můžeš udělat</SectionTitle>
      <AkceList game={game} skupina="policie" onAkce={on.akce} />
      {game.job && game.job.id === 'detektiv' && <ul className="list-none m-0 p-0"><OfferRow title="Převzít případ" detail="Klient platí za vyřešení" blocker={pripadBlocker(game)} action="Otevřít spis" onClick={on.pripad} /></ul>}
      {!sluzba && game.age >= 18 && game.age < RETIREMENT_AGE && (
        <ul className="list-none m-0 p-0"><OfferRow title="Přihlásit se k policii" detail={`Nástupní plat ${formatKc(JOBS.policista.plat)}`} blocker={jobBlocker(game, 'policista')} action="Pohovor" onClick={() => on.interview('policista')} /></ul>
      )}
    </div>
  );
}

function VoteBox({ game, typ, on }) {
  const strany = typ === 'obec' || typ === 'snemovna';
  const moznosti = strany ? Object.keys(STRANY).sort((a, b) => game.politika.preference[b] - game.politika.preference[a]) : OSOBNOSTI;
  const hlas = game.politika.hlasy[typ];
  const jmeno = (key) => (strany ? STRANY[key].label : key);
  return (
    <div className="mt-3 rounded-2xl px-4 pt-3 pb-1" style={{ background: COLORS.plocha2 }}>
      <p className="m-0 font-semibold">{VOLBY[typ].label}</p>
      {hlas ? <p className="m-0 mt-1 mb-2 text-base text-zinc-300">Tvůj hlas: {jmeno(hlas)}. Výsledky budou příští rok.</p> : hlasujBlocker(game) ? <p className="m-0 mt-1 mb-2 text-base text-zinc-400">{hlasujBlocker(game)}</p> : (
        <ul className="list-none m-0 p-0">
          {moznosti.map((key) => (
            <li key={key} className="flex items-center gap-3 py-2 border-b border-zinc-700">
              <span className="flex-1 min-w-0"><span className="block font-medium leading-tight">{jmeno(key)}</span>{strany && <span className="block text-sm text-zinc-400">{STRANY[key].heslo}, průzkumy {Math.round(game.politika.preference[key])} %</span>}</span>
              <SmallButton tone="hlavni" onClick={() => on.volit(typ, key)} label={`Volit: ${jmeno(key)}`}>Volit</SmallButton>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PoliticsView({ game, on }) {
  const p = game.politika;
  const y = rok(game);
  const letos = volbyLetos(y);
  return (
    <div>
      <InfoRow label="Rok">{y}</InfoRow>
      <InfoRow label="Vládne">{p.vlada ? STRANY[p.vlada].label : 'Úřednická vláda'}</InfoRow>
      {p.vlada && <InfoRow label={STRANY[p.vlada].vlada.text}>{STRANY[p.vlada].vlada.castka > 0 ? '+' : '−'}{formatKc(Math.abs(STRANY[p.vlada].vlada.castka))} ročně</InfoRow>}
      {p.funkce && <InfoRow label="Tvoje funkce">{nazevFunkce(game)}, do roku {p.mandatDo}</InfoRow>}
      {p.strana && <InfoRow label="Tvoje strana">{STRANY[p.strana].label}</InfoRow>}
      {(p.strana || p.podpora > 0) && <Meter label="Podpora voličů" value={p.podpora} />}
      {p.kauza > 0 && <Meter label="Riziko kauzy" value={p.kauza} spatne />}
      <SectionTitle>Letošní volby</SectionTitle>
      {letos.length === 0 && <p className="m-0 text-base text-zinc-400">Letos se nevolí. Do Sněmovny v roce {pristiVolby(y, 'snemovna')}, do obcí v roce {pristiVolby(y, 'obec')}, na Hrad v roce {pristiVolby(y, 'prezident')}.</p>}
      {letos.map((typ) => <VoteBox key={typ} game={game} typ={typ} on={on} />)}
      {game.age >= 18 && (
        <div>
          <SectionTitle>Kandidovat</SectionTitle>
          <OfferList offers={Object.keys(VOLBY).map((typ) => ({ id: typ, title: VOLBY[typ].label, detail: `Funkce: ${FUNKCE[VOLBY[typ].funkce][game.gender].toLowerCase()}`, price: p.strana ? `Šance ${volebniSance(game, typ)} %` : '', blocker: kandidaturaBlocker(game, typ), action: 'Kandidovat', onClick: () => on.kandidovat(typ) }))} />
          {viditelneAkce(game, 'politika').length > 0 && <SectionTitle>Letošní rok v politice</SectionTitle>}
          <AkceList game={game} skupina="politika" onAkce={on.akce} />
          {p.strana && (
            <div>
              <SectionTitle>Hlavní téma</SectionTitle>
              <ul className="list-none m-0 p-0">{Object.entries(TEMATA).map(([key, t]) => <OfferRow key={key} title={t.label} detail={p.tema === key ? 'Tvoje současné téma' : t.hint} action={p.tema === key ? 'Vybráno' : 'Vybrat'} onClick={() => on.tema(key)} />)}</ul>
            </div>
          )}
          <SectionTitle>{p.strana ? 'Změnit stranu' : 'Vstoupit do strany'}</SectionTitle>
          <OfferList offers={Object.entries(STRANY).map(([key, s]) => ({ id: key, title: s.label, detail: `${s.heslo}, průzkumy ${Math.round(p.preference[key])} %`, blocker: stranaBlocker(game, key), action: 'Vstoupit', onClick: () => on.strana(key) }))} />
        </div>
      )}
    </div>
  );
}

function ArmyView({ game, on }) {
  const a = game.armada;
  const vojak = jeVojak(game);
  const brzda = povyseniBrzda(game);
  return (
    <div>
      <InfoRow label="Stav">{vojak ? jobTitle(game) : a.zaloha ? 'Aktivní záloha' : 'Civil'}</InfoRow>
      {vojak && <InfoRow label="Útvar">{UTVARY[a.utvar].label}</InfoRow>}
      {(vojak || a.mise > 0) && <InfoRow label="Nasazení">{a.mise}</InfoRow>}
      {game.vysluha > 0 && <InfoRow label="Výsluha">{formatKc(game.vysluha)} měsíčně</InfoRow>}
      {(vojak || a.zaloha) && <Meter label="Výcvik" value={a.vycvik} />}
      {brzda && <p className="m-0 text-sm" style={{ color: COLORS.zluta }}>{brzda}</p>}
      {a.medaile > 0 && (
        <div>
          <SectionTitle>Vyznamenání</SectionTitle>
          <ul className="list-none m-0 p-0">{MEDAILE.slice(0, a.medaile).map((m) => <li key={m} className="flex items-center gap-3 py-2 text-base"><Medal size={20} aria-hidden="true" style={{ color: COLORS.zluta, flex: 'none' }} />{m}</li>)}</ul>
        </div>
      )}
      <SectionTitle>{vojak ? 'Služba' : 'Možnosti'}</SectionTitle>
      <ul className="list-none m-0 p-0">
        {vojak && <OfferRow title="Vyrazit na misi" detail="Příplatek a vyznamenání, ale i zranění. Šanci zvyšuje výcvik." blocker={miseBlocker(game)} action="Nasadit" onClick={on.mise} />}
        {!vojak && <OfferRow title="Narukovat jako voják z povolání" detail={`Nástupní plat ${formatKc(JOBS.vojak.plat)}, po patnácti letech výsluha`} blocker={jobBlocker(game, 'vojak')} action="Pohovor" onClick={() => on.interview('vojak')} />}
      </ul>
      <AkceList game={game} skupina="armada" onAkce={on.akce} />
      {vojak && (
        <div>
          <SectionTitle>Převelení</SectionTitle>
          <OfferList offers={Object.entries(UTVARY).map(([key, u]) => ({ id: key, title: u.label, detail: u.hint, blocker: utvarBlocker(game, key), action: 'Požádat', onClick: () => on.utvar(key) }))} />
        </div>
      )}
    </div>
  );
}

function FameView({ game, on }) {
  const s = game.slava;
  return (
    <div>
      {s.obor ? (
        <div>
          <InfoRow label="Dráha">{SLAVA[s.obor][game.gender]}</InfoRow>
          <InfoRow label="Na výsluní">{s.roky ? yearsLabel(s.roky) : 'začínáš'}</InfoRow>
          <InfoRow label="Roční příjem ze slávy">{formatKc(prijemSlavy(game))}</InfoRow>
          <Meter label="Popularita" value={s.popularita} />
          <SectionTitle>Letošní rok na výsluní</SectionTitle>
          <AkceList game={game} skupina="slava" onAkce={on.akce} />
        </div>
      ) : <p className="m-0 mt-1 text-base text-zinc-400">Sláva jde skloubit se školou i prací. Každý rok trochu vybledne, takže o ni musíš pečovat.</p>}
      <SectionTitle>{s.obor ? 'Zkusit jinou dráhu' : 'Začít kariéru'}</SectionTitle>
      <OfferList offers={Object.entries(SLAVA).filter(([key]) => key !== s.obor).map(([key, o]) => ({ id: key, title: o[game.gender], detail: `${o.tvorba}. Nejvíc pomáhá ${EFFECT_LABELS[o.stat].toLowerCase()}.`, blocker: fill(slavaBlocker(game, key), game), action: 'Začít', onClick: () => on.slava(key) }))} />
      {s.obor && <ConfirmButton label="Odejít do ústraní" question="Opravdu opustit slavnou dráhu?" yes="Odejít" onConfirm={on.konecSlavy} />}
    </div>
  );
}

function PetsView({ game, on }) {
  return (
    <div>
      {game.mazlicci.length === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Doma je ticho. Podezřelé ticho.</p>}
      {game.mazlicci.map((m) => (
        <div key={m.id} className="py-3 border-b border-zinc-800">
          <div className="flex justify-between gap-3 text-base font-semibold"><span>{m.jmeno}</span><span>{m.vek ? yearsLabel(m.vek) : 'mládě'}</span></div>
          <p className="m-0 text-sm text-zinc-400">{MAZLICCI[m.druh].label}</p>
          <Meter label="Vztah" value={m.vztah} /><Meter label="Zdraví" value={m.zdravi} />
          <div className="flex flex-wrap gap-2">
            {Object.entries(PECE).map(([key, p]) => <SmallButton key={key} onClick={() => on.pecovat(m.id, key)} disabled={Boolean(peceBlocker(game, m.id, key))} label={`${p.label}: ${m.jmeno}`}>{p.label}</SmallButton>)}
          </div>
        </div>
      ))}
      <SectionTitle>Pořídit zvíře</SectionTitle>
      {game.age < 18 && <p className="m-0 mb-1 text-sm text-zinc-400">Musí souhlasit rodiče. Pomůže dobrý vztah.</p>}
      <OfferList offers={Object.entries(MAZLICCI).map(([key, m]) => ({ id: key, title: m.label, detail: `Dožívá se kolem ${m.zivot} let, ročně stojí ${formatKc(m.rocne)}`, price: game.age < 18 ? '' : formatKc(m.cena), blocker: mazlicekBlocker(game, key), action: 'Pořídit', onClick: () => on.poridit(key) }))} />
    </div>
  );
}

function BusinessTab({ game, on }) {
  const f = game.firma;
  if (!f) {
    return (
      <div>
        <p className="m-0 mt-1 text-base text-zinc-400">Firma jde vést i při zaměstnání. Vydělává podle lidí, pověsti a kvality.</p>
        <OfferList offers={Object.entries(FIRMY).map(([key, t]) => ({ id: key, title: t.label, detail: `${t.jmeno}, na začátku je práce zhruba pro ${Math.round(t.trh * 0.72)}`, price: `Vklad ${formatKc(t.vklad)}`, blocker: firmaBlocker(game, key), action: 'Založit', onClick: () => on.zalozit(key) }))} />
      </div>
    );
  }
  const odhad = odhadFirmy(game);
  return (
    <div>
      <InfoRow label="Podnik">{FIRMY[f.typ].jmeno}</InfoRow>
      <InfoRow label="Zaměstnanci">{f.lide}</InfoRow>
      <InfoRow label="Loňský výsledek">{f.zisk === null ? 'zatím žádný' : formatKc(f.zisk)}</InfoRow>
      <InfoRow label="Letošní odhad"><span style={{ color: odhad < 0 ? COLORS.cervena : COLORS.zelena }}>{formatKc(odhad)}</span></InfoRow>
      <InfoRow label="Hodnota firmy">{formatKc(hodnotaFirmy(f))}</InfoRow>
      <Meter label="Pověst" value={f.povest} /><Meter label="Kvalita" value={f.kvalita} />
      <SectionTitle>Ceny</SectionTitle>
      <Tabs tabs={Object.entries(CENIK).map(([key, c]) => [key, c.label])} value={f.cenik} onChange={on.cenik} />
      <SectionTitle>Vedení firmy</SectionTitle>
      <AkceList game={game} skupina="firma" onAkce={on.akce} />
      <ConfirmButton label="Prodat firmu" question={`Prodat firmu za ${formatKc(hodnotaFirmy(f))}?`} yes="Prodat" onConfirm={on.prodatFirmu} />
    </div>
  );
}

function InvestTab({ game, on }) {
  if (game.age < 18) return <p className="m-0 mt-1 text-base text-zinc-400">Investovat můžeš od osmnácti let. Zatím stačí prasátko.</p>;
  const pulka = Math.floor(game.money / 2);
  return (
    <div>
      <InfoRow label="Hotovost">{formatKc(game.money)}</InfoRow>
      <InfoRow label="Investováno">{formatKc(vsechnyInvestice(game))}</InfoRow>
      {Object.entries(INVESTICE).map(([key, i]) => (
        <div key={key} className="py-4 border-b border-zinc-800">
          <div className="flex justify-between gap-3 text-base font-semibold"><span>{i.label}</span><span>{formatKc(game.investice[key])}</span></div>
          <p className="m-0 mb-3 text-sm text-zinc-400">{i.hint}</p>
          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => on.investovat(key, 10000)} disabled={game.money < 10000} label={`${i.label}: vložit 10 000 Kč`}>+10 000</SmallButton>
            <SmallButton onClick={() => on.investovat(key, 100000)} disabled={game.money < 100000} label={`${i.label}: vložit 100 000 Kč`}>+100 000</SmallButton>
            <SmallButton onClick={() => on.investovat(key, pulka)} disabled={pulka < 1000} label={`${i.label}: vložit polovinu hotovosti`}>Půlku</SmallButton>
            {game.investice[key] > 0 && <SmallButton onClick={() => on.investovat(key, -game.investice[key])} label={`${i.label}: vybrat vše`}>Vybrat vše</SmallButton>}
          </div>
        </div>
      ))}
    </div>
  );
}

const SYSTEMY = {
  policie: { label: 'Policie', icon: Siren, stav: (g) => (jePolicista(g) ? `${g.policie.vyreseno} vyřešených` : g.policie.vysetrovani ? 'Vyšetřují tě' : g.policie.podezreni >= 15 ? `Podezření ${g.policie.podezreni} %` : g.flags.includes('trestany') ? 'Máš záznam' : 'Čistý štít') },
  politika: { label: 'Volby', icon: Vote, stav: (g) => (g.politika.funkce ? nazevFunkce(g) : volbyLetos(rok(g)).length && g.age >= 18 ? 'Letos se volí' : `Rok ${rok(g)}`) },
  armada: { label: 'Armáda', icon: Shield, stav: (g) => (jeVojak(g) ? jobTitle(g) : g.armada.zaloha ? 'Aktivní záloha' : 'Civil') },
  slava: { label: 'Sláva', icon: Mic, stav: (g) => (g.slava.obor ? `Popularita ${g.slava.popularita} %` : 'Zatím v utajení') },
  mazlicci: { label: 'Mazlíčci', icon: PawPrint, stav: (g) => (g.mazlicci.length ? g.mazlicci.map((m) => m.jmeno).join(', ') : 'Doma ticho') },
  podsveti: { label: 'Podsvětí', icon: Skull, stav: (g) => (g.gang ? gangTitul(g) : 'Čisté ruce') },
  soudy: { label: 'Soudy', icon: Scale, stav: (g) => (g.spor ? SPORY[g.spor.typ].label : 'Žádný spor') },
  cesty: { label: 'Cesty', icon: Plane, stav: (g) => (g.cizina ? ZEME[g.cizina.zeme].mesto : `${g.procestovano.length} ${g.procestovano.length === 1 ? 'razítko' : g.procestovano.length > 1 && g.procestovano.length < 5 ? 'razítka' : 'razítek'} v pasu`) },
  zdravi: { label: 'Hlava', icon: Brain, stav: (g) => (Math.max(g.zavislost.alkohol, g.zavislost.automaty) >= 45 ? 'Potřebuješ pomoc' : maPojisteni(g, 'zivotni') || maPojisteni(g, 'zdravotni') ? 'Pojištění platí' : 'Terapie a pojištění') },
  mesto: { label: 'Město', icon: MapIcon, stav: (g) => `${g.city.name}, ${mesto(g).label.toLowerCase()}` },
  rod: { label: 'Rod', icon: Castle, stav: (g) => `Pověst ${g.rod.povest} %` },
  stari: { label: 'Stáří a závěť', icon: Hourglass, kdy: (g) => g.age >= 50, stav: (g) => (vDomove(g) ? 'Bydlíš v domově' : g.zavet ? 'Závěť sepsaná' : 'Bez závěti') },
  sbirka: { label: 'Výzva', icon: Trophy, stav: (g) => (!g.vyzva ? 'Žádná' : g.vyzvaStav === 'splneno' ? 'Splněna' : g.vyzvaStav ? 'Nevyšla' : VYZVY[g.vyzva].label) },
};


function ChallengePicker({ value, onChange }) {
  return (
    <ul className="list-none m-0 p-0">
      {Object.entries(VYZVY).map(([key, v]) => (
        <OfferRow key={key} title={v.label} detail={v.text} action={value === key ? 'Vybráno' : 'Vybrat'} onClick={() => onChange(value === key ? null : key)} />
      ))}
    </ul>
  );
}

function ChallengeView({ game, on }) {
  const v = game.vyzva && VYZVY[game.vyzva];
  if (v) {
    return (
      <div>
        <p className="m-0 mt-2 text-xl font-semibold">{v.label}</p><p className="m-0 mt-1 mb-3 text-base text-zinc-300">{v.text}</p>
        <InfoRow label="Stav">{game.vyzvaStav === 'splneno' ? 'Splněno' : game.vyzvaStav ? 'Nesplněno' : 'Pořád ve hře'}</InfoRow>
      </div>
    );
  }
  return game.age > 12 ? <p className="m-0 mt-1 text-base text-zinc-400">Výzvu si jde vybrat na začátku života, nejpozději ve dvanácti letech.</p> : <ChallengePicker value={null} onChange={on.vyzva} />;
}

/* --- Sbírka, rodokmen, náhrobek a nastavení --- */
function CollectionSheet({ sbirka, onClose }) {
  const [tab, setTab] = useState('uspechy');
  const hotovo = USPECHY.filter((u) => sbirka.uspechy[u.id]);
  const radek = (key, ma, label, text, vpravo) => (
    <li key={key} className="flex items-center gap-3 py-3 border-b border-zinc-800">
      <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ flex: 'none', background: ma ? COLORS.text : COLORS.plocha2, color: ma ? COLORS.pozadi : COLORS.tlumeny }}>{ma ? <Trophy size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}</span>
      <span className="flex-1 min-w-0"><span className="block font-semibold leading-tight" style={{ color: ma ? COLORS.text : COLORS.starsi }}>{label}</span><span className="block mt-1 text-sm text-zinc-400">{text}</span></span>
      {vpravo && <span className="text-sm font-medium">{vpravo}</span>}
    </li>
  );
  return (
    <Dialog title="Sbírka" onClose={onClose}>
      <div className="px-5 pb-6">
        <Tabs tabs={[['uspechy', 'Úspěchy'], ['stuhy', 'Stuhy'], ['vyzvy', 'Výzvy'], ['scenare', 'Scénáře']]} value={tab} onChange={setTab} />
        {tab === 'uspechy' && (
          <div>
            <Meter label={`Získáno ${hotovo.length} z ${USPECHY.length}`} value={(hotovo.length / USPECHY.length) * 100} />
            <ul className="list-none m-0 p-0">
              {[...hotovo, ...USPECHY.filter((u) => !sbirka.uspechy[u.id])].map((u) => {
                const ma = sbirka.uspechy[u.id];
                return radek(u.id, Boolean(ma), u.label, ma ? `${ma.jmeno}, ${yearsLabel(ma.vek)}` : u.text);
              })}
            </ul>
          </div>
        )}
        {tab === 'stuhy' && (
          <div>
            <p className="m-0 mt-1 text-base text-zinc-400">Dožité životy: {sbirka.zivoty}. Stuhu dostane každý náhrobek podle toho, jak se žilo.</p>
            <ul className="list-none m-0 p-0">{RIBBONS.map((r) => radek(r.label, Boolean(sbirka.stuhy[r.label]), r.label, sbirka.stuhy[r.label] ? r.text.replace('{|a}', '(a)') : 'Zatím ji nikdo nezískal', sbirka.stuhy[r.label] ? `${sbirka.stuhy[r.label]}×` : ''))}</ul>
          </div>
        )}
        {tab === 'scenare' && <ul className="list-none m-0 p-0">{Object.entries(SCENARE).map(([key, v]) => radek(key, Boolean(sbirka.scenare[key]), v.label, v.cil, sbirka.scenare[key] ? `${sbirka.scenare[key]}×` : ''))}</ul>}
        {tab === 'vyzvy' && <ul className="list-none m-0 p-0">{Object.entries(VYZVY).map(([key, v]) => radek(key, Boolean(sbirka.vyzvy[key]), v.label, v.text, sbirka.vyzvy[key] ? `${sbirka.vyzvy[key]}×` : ''))}</ul>}
      </div>
    </Dialog>
  );
}

function FamilyTreeSheet({ game, onClose }) {
  const partner = game.people.filter((p) => p.role === 'partner' || p.role === 'ex').map((p) => `${p.firstName} ${p.lastName}`);
  const potomci = game.people.filter((p) => p.role === 'child');
  const rodice = game.people.filter((p) => p.role === 'mother' || p.role === 'father');
  const uzel = (key, clovek, radky, zvyraznit) => (
    <li key={key} className="relative flex gap-4 pb-7">
      <span className="relative" style={{ flex: 'none', zIndex: 1 }}>{clovek.look ? <Avatar gender={clovek.gender} age={clovek.age} look={clovek.look} dead={clovek.dead} size={56} /> : <span className="flex items-center justify-center rounded-full font-semibold" style={{ width: 56, height: 56, background: COLORS.plocha2 }}>{clovek.jmeno[0]}</span>}</span>
      <span className="min-w-0 pt-1"><span className="block font-semibold leading-tight" style={{ fontSize: zvyraznit ? 20 : 16 }}>{clovek.jmeno}</span>{radky.filter(Boolean).map((r) => <span key={r} className="block mt-1 text-sm text-zinc-400">{r}</span>)}</span>
    </li>
  );
  return (
    <Dialog title="Rodokmen" onClose={onClose}>
      <div className="px-5 pt-2 pb-6">
        <ol className="list-none m-0 p-0 relative">
          <span aria-hidden="true" className="absolute" style={{ left: 27, top: 20, bottom: 60, width: 2, background: COLORS.linka }} />
          {game.predci.length === 0 && rodice.map((p) => uzel(p.id, { ...p, jmeno: `${p.firstName} ${p.lastName}`, dead: !p.alive }, [ROLE_LABELS[p.role](p), p.job]))}
          {game.predci.map((a, i) => uzel(i, { ...a, age: a.vek, dead: true }, [`${i + 1}. generace${a.narozen ? `, ${a.narozen} až ${a.narozen + a.vek}` : `, ${yearsLabel(a.vek)}`}`, `${a.stuha}, ${formatKc(a.jmeni)}`, a.partner ? `Partner: ${a.partner}` : '', a.deti && a.deti.length ? `Děti: ${a.deti.join(', ')}` : '']))}
          {uzel('ja', { ...game, jmeno: fullName(game), dead: Boolean(game.dead) }, [`${game.generace}. generace, narození ${game.rokNarozeni}`, partner.length ? `Partneři: ${partner.join(', ')}` : ''], true)}
          {potomci.map((p) => uzel(p.id, { ...p, jmeno: `${p.firstName} ${p.lastName}`, dead: !p.alive }, [ROLE_LABELS.child(p), p.alive ? yearsLabel(p.age) : 'už nežije', vnoucata(game).some((v) => v.rodic === p.id) ? `Děti: ${vnoucata(game).filter((v) => v.rodic === p.id).map((v) => v.firstName).join(', ')}` : '']))}
        </ol>
        {potomci.length === 0 && <p className="m-0 text-base text-zinc-400">Další větev zatím čeká na potomky.</p>}
      </div>
    </Dialog>
  );
}

// Převede podobiznu ze stránky na obrázek pro plátno
async function avatarNaObrazek(avatarSvg) {
  if (!avatarSvg) return null;
  const kopie = avatarSvg.cloneNode(true);
  kopie.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  kopie.setAttribute('width', '300');
  kopie.setAttribute('height', '300');
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(kopie))}`;
  await new Promise((resolve) => { img.onload = resolve; img.onerror = resolve; });
  return img.naturalWidth ? img : null;
}

// Nakreslí náhrobek do obrázku 1080 × 1350, avatar převezme přímo ze stránky
async function nakresliNahrobek(game, avatarSvg) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext('2d');
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const font = (size, weight = 600) => { c.font = `${weight} ${size}px Geist, system-ui, sans-serif`; };
  const text = (value, y, size, color, weight, maxWidth = 640) => {
    let velikost = size;
    font(velikost, weight);
    while (c.measureText(value).width > maxWidth && velikost > 22) { velikost -= 2; font(velikost, weight); }
    c.fillStyle = color;
    c.fillText(value, 540, y);
  };
  c.fillStyle = COLORS.pozadi;
  c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = '#f4f1e6';
  c.beginPath(); c.arc(930, 140, 56, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#1b1b1f';
  [[0, 640, 130, 400], [140, 760, 90, 280], [880, 700, 90, 340], [975, 600, 105, 440]].forEach((b) => c.fillRect(...b));
  c.fillStyle = '#f7d488';
  [[30, 690], [84, 780], [170, 820], [905, 760], [1010, 660], [1040, 800]].forEach(([x, y]) => c.fillRect(x, y, 18, 24));
  c.fillStyle = '#3a3a40';
  c.beginPath(); c.moveTo(180, 1040); c.lineTo(180, 480); c.arc(540, 480, 360, Math.PI, 0); c.lineTo(900, 1040); c.closePath(); c.fill();
  c.textAlign = 'center';
  const obrazek = await avatarNaObrazek(avatarSvg);
  if (obrazek) {
    c.save();
    c.filter = 'grayscale(1)';
    c.beginPath(); c.arc(540, 390, 150, 0, Math.PI * 2); c.clip();
    c.drawImage(obrazek, 390, 240, 300, 300);
    c.restore();
  }
  const ribbon = getRibbon(game);
  text(fullName(game), 640, 66, COLORS.text, 600);
  text(`${game.rokNarozeni} až ${rok(game)}, ${game.city.name}`, 704, 36, '#d4d4d8', 400);
  text(`Příčina: ${game.dead.cause}`, 756, 36, '#d4d4d8', 400);
  text(`Čisté jmění ${formatKc(netWorth(game))}`, 860, 36, '#d4d4d8', 500);
  text(`Životní skóre ${skore(game)}`, 912, 36, '#d4d4d8', 500);
  if (game.denni) text(`Denní život ${hezkeDatum(game.denni)}`, 964, 30, COLORS.zluta, 500);
  c.fillStyle = COLORS.text;
  c.beginPath();
  c.moveTo(130, 1010); c.lineTo(950, 1010); c.quadraticCurveTo(990, 1010, 990, 1050); c.lineTo(990, 1160); c.quadraticCurveTo(990, 1200, 950, 1200);
  c.lineTo(130, 1200); c.quadraticCurveTo(90, 1200, 90, 1160); c.lineTo(90, 1050); c.quadraticCurveTo(90, 1010, 130, 1010); c.fill();
  text(ribbon.label, 1094, 60, COLORS.pozadi, 600, 800);
  text(ribbon.text, 1154, 32, COLORS.pozadi, 400, 830);
  text('Životaběh', 1290, 40, COLORS.tlumeny, 600);
  return canvas.toDataURL('image/png');
}

function TombstoneDialog({ image, druh, onClose, onToast }) {
  const nazev = druh === 'nekrolog' ? 'Obrázek nekrologu' : 'Obrázek náhrobku';
  const share = async () => {
    try {
      const file = new File([await (await fetch(image)).blob()], `${druh}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Životaběh' });
      else onToast('Tady sdílet nejde. Podrž obrázek a ulož ho.');
    } catch (error) {
      if (error.name !== 'AbortError') onToast('Sdílení nevyšlo. Podrž obrázek a ulož ho.');
    }
  };
  return (
    <Dialog title={nazev} onClose={onClose}>
      <div className="px-5 pb-6">
        <img src={image} alt={druh === 'nekrolog' ? 'Nekrolog jako výstřižek z novin' : 'Náhrobek se jménem, věkem a získanou stuhou'} className="block w-full rounded-2xl mb-3" style={{ border: `1px solid ${COLORS.linka}` }} />
        <div className="grid grid-cols-2 gap-2">
          <PrimaryButton onClick={share}><Share2 size={20} aria-hidden="true" />Sdílet</PrimaryButton>
          <a href={image} download={`${druh}.png`} className="zb-press w-full rounded-2xl px-4 py-3 text-base font-semibold flex items-center justify-center gap-2 no-underline" style={{ background: COLORS.plocha2, color: COLORS.text, minHeight: 52 }}><Download size={20} aria-hidden="true" />Stáhnout</a>
        </div>
      </div>
    </Dialog>
  );
}

function Toggle({ label, detail, icon: Icon, value, onChange }) {
  return (
    <button type="button" role="switch" aria-checked={value} onClick={() => onChange(!value)} className="w-full flex items-center gap-3 px-1 py-2 text-base font-medium" style={{ minHeight: 52 }}>
      {Icon && <Icon size={20} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none' }} />}<span className="flex-1 min-w-0 text-left">{label}{detail && <span className="block text-sm font-normal text-zinc-400">{detail}</span>}</span>
      <span aria-hidden="true" className="rounded-full p-1" style={{ width: 48, height: 28, flex: 'none', background: value ? COLORS.zelena : COLORS.linka }}><span className="block rounded-full" style={{ width: 20, height: 20, background: value ? COLORS.pozadi : COLORS.starsi, transform: value ? 'translateX(20px)' : 'none', transition: 'transform .15s' }} /></span>
    </button>
  );
}

/* --- Zvuky a vibrace --- krátké tóny skládané přímo v prohlížeči */
const TONY = {
  rok: [[330, 0, 0.09], [440, 0.07, 0.12]], volba: [[392, 0, 0.07]], dobre: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.18]], spatne: [[294, 0, 0.14], [220, 0.12, 0.22]],
  uspech: [[523, 0, 0.1], [659, 0.08, 0.1], [784, 0.16, 0.1], [1047, 0.24, 0.28]], konec: [[330, 0, 0.35], [262, 0.3, 0.35], [196, 0.6, 0.7]],
  fanfara: [[392, 0, 0.12], [523, 0.11, 0.12], [659, 0.22, 0.12], [784, 0.33, 0.3], [659, 0.33, 0.3], [1047, 0.6, 0.55], [784, 0.6, 0.55]], ticho: [[262, 0, 0.6], [330, 0.45, 0.6], [294, 0.9, 1.1]],
};
let audio = null;
function prehraj(druh, nastaveni) {
  if (nastaveni.vibrace && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(['uspech', 'fanfara'].includes(druh) ? [20, 40, 30] : druh === 'konec' ? [60, 60, 90] : 12);
  if (!nastaveni.zvuk) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    TONY[druh].forEach(([freq, start, delka]) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const t = audio.currentTime + start;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + delka);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + delka + 0.02);
    });
  } catch (error) {
    audio = null;
  }
}

/* --- Minihry --- každá zavolá onDone(true) při výhře, onDone(false) při prohře */
const DEFAULT_SMER = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e' };
const SMERY = { n: [0, -1, 's'], s: [0, 1, 'n'], w: [-1, 0, 'e'], e: [1, 0, 'w'] };
const zamichej = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

// Bludiště bez smyček: do každé buňky vede právě jedna cesta
function vytvorBludiste(sirka, vyska) {
  const bunky = Array.from({ length: vyska }, () => Array.from({ length: sirka }, () => ''));
  const zasobnik = [[0, 0]];
  const hotove = new Set(['0-0']);
  while (zasobnik.length) {
    const [x, y] = zasobnik[zasobnik.length - 1];
    const dal = zamichej(Object.keys(SMERY)).find((d) => {
      const [dx, dy] = SMERY[d];
      return bunky[y + dy] && bunky[y + dy][x + dx] !== undefined && !hotove.has(`${x + dx}-${y + dy}`);
    });
    if (dal) {
      const [dx, dy, zpet] = SMERY[dal];
      bunky[y][x] += dal;
      bunky[y + dy][x + dx] += zpet;
      hotove.add(`${x + dx}-${y + dy}`);
      zasobnik.push([x + dx, y + dy]);
    } else zasobnik.pop();
  }
  return bunky;
}

function useOdpocet(sekundy, bezi, onKonec) {
  const [zbyva, setZbyva] = useState(sekundy);
  const konec = useRef(onKonec);
  konec.current = onKonec;
  useEffect(() => {
    if (!bezi) return undefined;
    const start = Date.now();
    const timer = setInterval(() => {
      const ted = Math.max(0, sekundy - (Date.now() - start) / 1000);
      setZbyva(ted);
      if (ted <= 0) { clearInterval(timer); konec.current(); }
    }, 100);
    return () => clearInterval(timer);
  }, [bezi, sekundy]);
  return zbyva;
}

function Casomira({ zbyva, celkem }) {
  return <div className="mb-3"><div className="flex justify-between text-sm mb-1"><span className="text-zinc-400">Čas</span><span className="font-medium">{Math.ceil(zbyva)} s</span></div><Bar value={(zbyva / celkem) * 100} label="Zbývající čas" /></div>;
}

function HraBludiste({ onDone }) {
  const SIRKA = 9;
  const VYSKA = 9;
  const [mapa] = useState(() => vytvorBludiste(SIRKA, VYSKA));
  const [pozice, setPozice] = useState([0, 0]);
  const [konec, setKonec] = useState(null);
  const plocha = useRef(null);
  const zbyva = useOdpocet(40, konec === null, () => setKonec(false));
  const jdi = (smer) => {
    if (konec !== null) return;
    setPozice(([x, y]) => (mapa[y][x].includes(smer) ? [x + SMERY[smer][0], y + SMERY[smer][1]] : [x, y]));
  };
  useEffect(() => { if (pozice[0] === SIRKA - 1 && pozice[1] === VYSKA - 1) setKonec(true); }, [pozice]);
  const klavesa = (e) => { if (DEFAULT_SMER[e.key]) { e.preventDefault(); jdi(DEFAULT_SMER[e.key]); } };
  const prst = (e) => {
    const r = plocha.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * SIRKA);
    const y = Math.floor(((e.clientY - r.top) / r.height) * VYSKA);
    const smer = Object.keys(SMERY).find((d) => pozice[0] + SMERY[d][0] === x && pozice[1] + SMERY[d][1] === y);
    if (smer) jdi(smer);
  };
  const steny = mapa.flatMap((radek, y) => radek.flatMap((b, x) => [!b.includes('e') && `M${x + 1} ${y}v1`, !b.includes('s') && `M${x} ${y + 1}h1`].filter(Boolean))).join('');
  return (
    <div onKeyDown={klavesa}>
      <Casomira zbyva={zbyva} celkem={40} />
      <svg ref={plocha} viewBox={`-0.1 -0.1 ${SIRKA + 0.2} ${VYSKA + 0.2}`} role="img" aria-label="Bludiště, východ je vpravo dole" onPointerDown={prst} onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') prst(e); }} className="block w-full mx-auto rounded-2xl" style={{ maxWidth: 300, background: COLORS.pozadi, touchAction: 'none' }}>
        <rect x={SIRKA - 0.82} y={VYSKA - 0.82} width=".64" height=".64" rx=".14" fill={COLORS.zelena} />
        <path d={`M0 0h${SIRKA}v${VYSKA}H0z${steny}`} fill="none" stroke={COLORS.tlumeny} strokeWidth=".09" strokeLinecap="round" />
        <circle cx={pozice[0] + 0.5} cy={pozice[1] + 0.5} r=".28" fill={COLORS.text} style={{ transition: 'cx .08s, cy .08s' }} />
      </svg>
      {konec === null ? (
        <div className="grid gap-2 mx-auto mt-3" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', maxWidth: 300 }}>
          {[['w', 'Doleva', ArrowLeft], ['n', 'Nahoru', ArrowUp], ['s', 'Dolů', ArrowDown], ['e', 'Doprava', ArrowRight]].map(([d, label, Icon]) => <button key={d} type="button" aria-label={label} onClick={() => jdi(d)} className="zb-press rounded-2xl flex items-center justify-center" style={{ minHeight: 52, background: COLORS.plocha2 }}><Icon size={22} aria-hidden="true" /></button>)}
        </div>
      ) : <KonecHry vyhra={konec} text={konec ? 'Světlo, chladný vzduch a nikde nikdo.' : 'Baterka ti svítí přímo do očí.'} onDone={onDone} />}
    </div>
  );
}

function KonecHry({ vyhra, text, onDone }) {
  return (
    <div className="mt-4" role="status">
      <p className="m-0 text-2xl font-semibold" style={{ color: vyhra ? COLORS.zelena : COLORS.cervena }}>{vyhra ? 'Zvládnuto' : 'Tentokrát ne'}</p>
      <p className="m-0 mt-1 mb-4 text-base text-zinc-300">{text}</p>
      <PrimaryButton onClick={() => onDone(vyhra)}>Pokračovat</PrimaryButton>
    </div>
  );
}

function MoznostHry({ children, stav, onClick, disabled }) {
  const barva = { spravne: COLORS.zelena, spatne: COLORS.cervena }[stav];
  return <button type="button" onClick={onClick} disabled={disabled} className="zb-press w-full text-left rounded-2xl px-4 py-3 text-base font-medium" style={{ minHeight: 52, background: stav === 'spravne' ? COLORS.zelenaPlocha : stav === 'spatne' ? COLORS.cervenaPlocha : COLORS.plocha2, color: barva || COLORS.text }}>{children}</button>;
}

function HraAutoskola({ onDone }) {
  const [otazky] = useState(() => zamichej(OTAZKY).slice(0, 5).map(([otazka, moznosti]) => ({ otazka, spravne: moznosti[0], moznosti: zamichej(moznosti) })));
  const [cislo, setCislo] = useState(0);
  const [odpoved, setOdpoved] = useState(null);
  const [body, setBody] = useState(0);
  if (cislo >= otazky.length) return <KonecHry vyhra={body >= 4} text={`Správně ${body} z ${otazky.length}. Komisař si to zapsal.`} onDone={onDone} />;
  const q = otazky[cislo];
  const odpovez = (m) => { setOdpoved(m); if (m === q.spravne) setBody(body + 1); };
  return (
    <div>
      <p className="m-0 text-sm text-zinc-400">Otázka {cislo + 1} z {otazky.length}, správně {body}</p>
      <p className="m-0 mt-2 mb-4 text-xl font-semibold leading-snug">{q.otazka}</p>
      <div className="flex flex-col gap-2">
        {q.moznosti.map((m) => <MoznostHry key={m} disabled={odpoved !== null} stav={odpoved === null ? null : m === q.spravne ? 'spravne' : m === odpoved ? 'spatne' : null} onClick={() => odpovez(m)}>{m}</MoznostHry>)}
      </div>
      {odpoved !== null && <div className="mt-4"><PrimaryButton onClick={() => { setOdpoved(null); setCislo(cislo + 1); }}>{cislo + 1 < otazky.length ? 'Další otázka' : 'Vyhodnotit'}</PrimaryButton></div>}
    </div>
  );
}

function HraVypoved({ game, onDone }) {
  const [fakta] = useState(() => VYPOVEDI.map(([otazka, moznosti]) => { const vyber = zamichej(moznosti).slice(0, 3); return { otazka: fill(otazka, game), pravda: vyber[0], moznosti: zamichej(vyber) }; }));
  const [poradi] = useState(() => zamichej([0, 1, 2, 3]));
  const [krok, setKrok] = useState(-1);
  const [chyby, setChyby] = useState(0);
  const cteni = useOdpocet(9, krok === -1, () => setKrok(0));
  if (krok === -1) {
    return (
      <div>
        <Casomira zbyva={cteni} celkem={9} />
        <p className="m-0 mb-1 text-base text-zinc-400">Tvoje verze večera:</p>
        {fakta.map((f) => <InfoRow key={f.otazka} label={f.otazka}>{f.pravda}</InfoRow>)}
        <div className="mt-4"><PrimaryButton onClick={() => setKrok(0)}>Pamatuju si to</PrimaryButton></div>
      </div>
    );
  }
  if (krok >= 4) return <KonecHry vyhra={chyby <= 1} text={chyby === 0 ? 'Ani jedno zaváhání. Kriminalista zavřel blok.' : chyby === 1 ? 'Jednou ses {zakoktal|zakoktala}, ale prošlo to.'.replace(/\{(.*?)\|(.*?)\}/, game.gender === 'm' ? '$1' : '$2') : 'Kriminalista si pomalu podtrhl tři řádky.'} onDone={onDone} />;
  const f = fakta[poradi[krok]];
  return <OtazkaVyslechu key={krok} fakt={f} cislo={krok + 1} onAnswer={(m) => { if (m !== f.pravda) setChyby(chyby + 1); setKrok(krok + 1); }} />;
}

function OtazkaVyslechu({ fakt, cislo, onAnswer }) {
  const zbyva = useOdpocet(8, true, () => onAnswer(null));
  return (
    <div>
      <Casomira zbyva={zbyva} celkem={8} />
      <p className="m-0 text-sm text-zinc-400">Otázka {cislo} ze 4</p>
      <p className="m-0 mt-2 mb-4 text-xl font-semibold">„{fakt.otazka}“</p>
      <div className="flex flex-col gap-2">{fakt.moznosti.map((m) => <MoznostHry key={m} onClick={() => onAnswer(m)}>{m}</MoznostHry>)}</div>
    </div>
  );
}

// Poloha 0 až 1, která plynule jezdí tam a zpět
function useKyvadlo(perioda, bezi) {
  const [poloha, setPoloha] = useState(0);
  const cas = useRef(0);
  useEffect(() => {
    if (!bezi) return undefined;
    let id;
    let minule = null;
    const krok = (t) => {
      if (minule !== null) cas.current += Math.min(60, t - minule) / perioda;
      minule = t;
      setPoloha((1 - Math.cos(cas.current * Math.PI * 2)) / 2);
      id = requestAnimationFrame(krok);
    };
    id = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(id);
  }, [perioda, bezi]);
  return poloha;
}

function HraZamek({ onDone }) {
  const [zasahy, setZasahy] = useState(0);
  const [chyby, setChyby] = useState(0);
  const [pole, setPole] = useState(() => 0.2 + Math.random() * 0.5);
  const konec = zasahy >= 3 || chyby >= 3;
  const sirka = 0.24 - zasahy * 0.045;
  const poloha = useKyvadlo(2100 - zasahy * 350, !konec);
  const zkus = () => {
    if (konec) return;
    if (poloha >= pole && poloha <= pole + sirka) { setZasahy(zasahy + 1); setPole(0.05 + Math.random() * 0.65); } else setChyby(chyby + 1);
  };
  return (
    <div>
      <div className="flex justify-between text-base mb-4"><span>Kolíky: {zasahy} ze 3</span><span style={{ color: chyby ? COLORS.cervena : COLORS.tlumeny }}>Chyby: {chyby} ze 3</span></div>
      <div className="relative rounded-2xl overflow-hidden" style={{ height: 76, background: COLORS.pozadi, border: `1px solid ${COLORS.linka}` }}>
        <span className="absolute inset-y-0" style={{ left: `${pole * 100}%`, width: `${sirka * 100}%`, background: COLORS.zelena, opacity: 0.8 }} />
        <span className="absolute inset-y-0" style={{ left: `calc(${poloha * 100}% - 2px)`, width: 4, background: COLORS.text }} />
      </div>
      {konec ? <KonecHry vyhra={zasahy >= 3} text={zasahy >= 3 ? 'Dveře se otevřely bez hlesnutí.' : 'V celé ulici se rozsvítilo.'} onDone={onDone} /> : <div className="mt-4"><PrimaryButton onClick={zkus}>Teď!</PrimaryButton></div>}
    </div>
  );
}

function HraPenalty({ onDone }) {
  const [strely, setStrely] = useState([]);
  const [let_, setLet] = useState(null);
  const goly = strely.filter(Boolean).length;
  const konec = strely.length >= 5 || goly >= 3 || strely.length - goly >= 3;
  const brankar = useKyvadlo(1500 - strely.length * 110, !konec);
  const polohaRef = useRef(0);
  polohaRef.current = brankar;
  const casovac = useRef(null);
  useEffect(() => () => clearTimeout(casovac.current), []);
  const strel = (kam) => {
    if (konec || let_ !== null) return;
    setLet(kam);
    casovac.current = setTimeout(() => {
      const chycena = Math.abs(0.21 + polohaRef.current * 0.58 - kam) < 0.17;
      setStrely((s) => [...s, !chycena]);
      setLet(null);
    }, 300);
  };
  const x = 21 + brankar * 58;
  return (
    <div>
      <div className="flex justify-center gap-2 mb-3" role="img" aria-label={`Góly ${goly}, střely ${strely.length} z 5`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className="rounded-full" style={{ width: 16, height: 16, background: strely[i] === undefined ? COLORS.linka : strely[i] ? COLORS.zelena : COLORS.cervena }} />)}</div>
      <svg viewBox="0 0 100 62" className="block w-full rounded-2xl" role="img" aria-label="Branka s brankářem" onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); strel(clamp((e.clientX - r.left) / r.width, 0.1, 0.9)); }} style={{ background: '#14251a', touchAction: 'manipulation' }}>
        <path d="M6 44V8h88v36" fill="none" stroke={COLORS.text} strokeWidth="1.6" />
        <path d="M6 14h88M6 20h88M6 26h88M6 32h88M6 38h88M17 8v36M28 8v36M39 8v36M50 8v36M61 8v36M72 8v36M83 8v36" stroke={COLORS.text} strokeWidth=".25" opacity=".4" />
        <g transform={`translate(${x} 0)`}><circle cy="22" r="4" fill="#f3c6a5" /><rect x="-5" y="26" width="10" height="11" rx="3" fill={COLORS.zluta} /><path d="M-5 28l-7-5M5 28l7-5" stroke={COLORS.zluta} strokeWidth="3" strokeLinecap="round" /><path d="M-2.5 37v7M2.5 37v7" stroke={COLORS.tlumeny} strokeWidth="3" /></g>
        <circle r="2.8" fill={COLORS.text} style={{ transform: let_ === null ? 'translate(50px, 56px)' : `translate(${let_ * 100}px, 26px)`, transition: let_ === null ? 'none' : 'transform .3s ease-out' }} />
      </svg>
      {konec ? <KonecHry vyhra={goly >= 3} text={`Proměněno ${goly} z ${strely.length}.`} onDone={onDone} /> : (
        <div className="grid grid-cols-3 gap-2 mt-3">{[['Vlevo', 0.16], ['Na střed', 0.5], ['Vpravo', 0.84]].map(([label, kam]) => <PrimaryButton key={label} tone="vedlejsi" onClick={() => strel(kam)}>{label}</PrimaryButton>)}</div>
      )}
    </div>
  );
}

/* --- Rychlé ovládání --- */
function QuickBar({ game, onKrok, onRok }) {
  const { oblibene } = useContext(Oblibene);
  const kZopakovani = zopakovatelne(game).length;
  const kroky = game.age >= 3 ? oblibene.filter(znamyKrok) : [];
  const styl = { minHeight: 44, flex: 'none', background: COLORS.plocha };
  if (!kZopakovani && !kroky.length) return null;
  return (
    <div className="zb-lista flex gap-2 overflow-x-auto px-5 pt-2 pb-1" role="group" aria-label="Rychlé akce" style={{ flex: 'none' }}>
      {kZopakovani > 0 && <button type="button" onClick={onRok} className="zb-press flex items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap" style={styl}><History size={17} aria-hidden="true" />Jako loni ({kZopakovani})</button>}
      {kroky.map((krok) => {
        const Icon = LOG_ICONS[KROKY[krok.t].ikona || AKCE[krok.k].ikona] || Star;
        const duvod = fill(krokBlocker(game, krok), game);
        return <button key={klicKroku(krok)} type="button" onClick={() => onKrok(krok)} disabled={Boolean(duvod)} title={duvod} className="zb-press flex items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap disabled:opacity-40" style={styl}><Icon size={17} aria-hidden="true" style={{ color: COLORS.tlumeny }} />{KROKY[krok.t].popis(game, krok)}</button>;
      })}
    </div>
  );
}

function Hvezda({ krok, label }) {
  const { oblibene, prepni, hvezdy } = useContext(Oblibene);
  const ma = oblibene.some((x) => klicKroku(x) === klicKroku(krok));
  if (!hvezdy) return null;
  return (
    <button type="button" aria-pressed={ma} aria-label={`${ma ? 'Odebrat ze zkratek' : 'Přidat do zkratek'}: ${label}`} onClick={() => prepni(krok)} className="zb-press flex items-center justify-center rounded-full" style={{ width: 40, height: 44, flex: 'none', color: ma ? COLORS.zluta : COLORS.tlumeny }}>
      <Star size={18} aria-hidden="true" fill={ma ? COLORS.zluta : 'none'} />
    </button>
  );
}

/* --- Bydlení: vybavení a řemeslníci --- */
function HomeCare({ game, n, on }) {
  const [tab, setTab] = useState(null);
  const ma = vybaveniDomu(n);
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {n.stav < 95 && <SmallButton onClick={() => setTab(tab === 'oprava' ? null : 'oprava')}>{tab === 'oprava' ? 'Zavřít opravy' : 'Opravit'}</SmallButton>}
        {Object.values(VYBAVENI).some((v) => v.kam.includes(n.typ)) && <SmallButton onClick={() => setTab(tab === 'vybaveni' ? null : 'vybaveni')}>{tab === 'vybaveni' ? 'Zavřít vybavení' : `Vybavit (${ma.length} z ${Object.values(VYBAVENI).filter((v) => v.kam.includes(n.typ)).length})`}</SmallButton>}
      </div>
      {tab === 'oprava' && n.stav < 95 && (
        <ul className="list-none m-0 mt-1 p-0">{Object.entries(REMESLNICI).map(([key, x]) => <OfferRow key={key} title={x.label} detail={x.text} price={formatKc(cenaOpravy(n, key))} blocker={game.money < cenaOpravy(n, key) ? `Chybí ${formatKc(cenaOpravy(n, key) - game.money)}` : ''} action="Objednat" onClick={() => on.renovate(n.id, key)} />)}</ul>
      )}
      {tab === 'vybaveni' && (
        <ul className="list-none m-0 mt-1 p-0">{Object.entries(VYBAVENI).filter(([, v]) => v.kam.includes(n.typ)).map(([key, v]) => <OfferRow key={key} title={v.label} detail={v.text} price={ma.includes(key) ? '' : formatKc(v.cena)} blocker={vybavBlocker(game, n.id, key)} action="Pořídit" onClick={() => on.vybavit(n.id, key)} />)}</ul>
      )}
    </div>
  );
}

/* --- Město --- */
function CityView({ game, on }) {
  const [vse, setVse] = useState(false);
  const typ = mesto(game);
  const cislo = (n) => `${Math.round(n * 100)}\u00a0%`;
  const skupiny = Object.keys(TYPY_MEST).map((key) => [key, CITIES.map(([n]) => n).filter((n) => typMesta(n) === key && n !== game.city.name)]);
  const zdejsi = Object.entries(JOBS).filter(([, j]) => j.mesto && j.mesto.some((m) => m === game.city.name || m === typMesta(game.city.name)));
  return (
    <div>
      <p className="m-0 text-2xl font-semibold">{game.city.name}</p>
      <p className="m-0 mt-1 mb-3 text-base text-zinc-300">{typ.label}. {typ.text}</p>
      <InfoRow label="Platy">{cislo(typ.mzda)} průměru</InfoRow>
      <InfoRow label="Nájmy">{cislo(najemMesta(game.city.name))} průměru</InfoRow>
      <InfoRow label="Ceny domů a bytů">{cislo(cenyMesta(game.city.name))} průměru</InfoRow>
      <InfoRow label="Jídlo a domácnost">{cislo(typ.zivobyti)} průměru</InfoRow>
      {game.rodneMesto && <InfoRow label="Rodné město">{game.rodneMesto}</InfoRow>}
      {zdejsi.length > 0 && <InfoRow label="Místní práce">{zdejsi.map(([, j]) => j.zebricek[0][game.gender === 'm' ? 0 : 1]).join(', ')}</InfoRow>}
      <SectionTitle>Přestěhovat se</SectionTitle>
      <p className="m-0 mt-1 text-base text-zinc-400">Stěhováci stojí {formatKc(PRESTEHOVANI)}, k tomu kauce za pokoj. Vlastní dům ti zůstane, práce vázaná na místo ne.</p>
      {skupiny.filter(([, mesta]) => mesta.length).slice(0, vse ? 9 : 2).map(([key, mesta]) => (
        <div key={key}>
          <h4 className="m-0 mt-5 text-base font-semibold">{TYPY_MEST[key].label}</h4>
          <p className="m-0 mt-1 text-sm text-zinc-400">{TYPY_MEST[key].text}</p>
          <ul className="list-none m-0 p-0">
            {mesta.map((name) => <OfferRow key={name} title={name} detail={`Nájmy ${cislo(najemMesta(name))}, domy ${cislo(cenyMesta(name))}, platy ${cislo(TYPY_MEST[key].mzda)}`} price={formatKc(PRESTEHOVANI + kauceVeMeste(name))} blocker={fill(prestehovaniBlocker(game, name), game)} action="Stěhovat" onClick={() => on.mesto(name)} />)}
          </ul>
        </div>
      ))}
      {!vse && <div className="mt-4"><PrimaryButton tone="vedlejsi" onClick={() => setVse(true)}>Další města</PrimaryButton></div>}
    </div>
  );
}

/* --- Rod --- */
function DynastyView({ game, on }) {
  const domy = game.nemovitosti.filter((n) => n.typ !== 'garsoniera');
  const nastupci = zijici(game, 'child').filter((p) => p.age >= 15);
  const sidlo = game.nemovitosti.find((n) => n.id === game.rod.sidlo);
  return (
    <div>
      <p className="m-0 text-2xl font-semibold">{game.surnamePair[0]}</p>
      <p className="m-0 mt-1 text-base text-zinc-400">{game.generace}. generace. Dobrá pověst pomáhá u pohovorů i ve volbách a dědí se.</p>
      <Meter label="Pověst rodu" value={game.rod.povest} />
      <InfoRow label="Rodové sídlo">{sidlo ? PROPERTIES[sidlo.typ].label : 'zatím žádné'}</InfoRow>
      {rentaZFirmy(game) > 0 && <InfoRow label="Renta z rodinné firmy">{formatKc(rentaZFirmy(game))} ročně</InfoRow>}
      <SectionTitle>Co se v rodině dědí</SectionTitle>
      {game.rod.vlastnosti.length === 0 ? <p className="m-0 mt-1 text-base text-zinc-400">Zatím nic. Vlastnost vznikne podle toho, jak prožiješ život, a projeví se u další generace.</p> : (
        <ul className="list-none m-0 p-0">{game.rod.vlastnosti.map((id) => { const v = VLASTNOSTI.find((x) => x.id === id); return <li key={id} className="py-3 border-b border-zinc-800"><span className="block font-semibold">{v.label}</span><span className="block mt-1 text-sm text-zinc-400">{v.text}</span></li>; })}</ul>
      )}
      {domy.length > 0 && (
        <div>
          <SectionTitle>Vybrat sídlo</SectionTitle>
          <ul className="list-none m-0 p-0">{domy.map((n) => <OfferRow key={n.id} title={PROPERTIES[n.typ].label} detail={`${n.mesto || 'Na horách'}, hodnota ${formatKc(propertyValue(n))}`} blocker={sidloBlocker(game, n.id)} action="Zvolit" onClick={() => on.sidlo(n.id)} />)}</ul>
        </div>
      )}
      {(game.firma || nastupci.some((p) => p.firma)) && (
        <div>
          <SectionTitle>Rodinný podnik</SectionTitle>
          {nastupci.length === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Nástupce zatím chybí. Potomka jde ve firmě zaučit od 15 let.</p>}
          <ul className="list-none m-0 p-0">
            {nastupci.map((p) => (p.firma
              ? <li key={p.id} className="py-3 border-b border-zinc-800"><span className="block font-semibold">{p.firstName} {p.lastName}</span><span className="block mt-1 text-sm text-zinc-400">Vede podnik {FIRMY[p.firma.typ].jmeno}, pověst {p.firma.povest} %</span></li>
              : <OfferRow key={p.id} title={`Předat: ${p.firstName} ${p.lastName}`} detail={(p.zauceni || 0) >= 2 ? 'Zaučení hotové, firma změnu ustojí' : `Zaučení ${p.zauceni || 0} ze 2`} blocker={predaniBlocker(game, p.id)} action="Předat" onClick={() => on.predatFirmu(p.id)} />))}
          </ul>
        </div>
      )}
      <SectionTitle>Dobré jméno</SectionTitle>
      <AkceList game={game} skupina="rod" onAkce={on.akce} />
    </div>
  );
}

/* --- Stáří a závěť --- */
function SeniorView({ game, on }) {
  const potomci = zijici(game, 'child');
  const blok = zavetBlocker(game);
  return (
    <div>
      <InfoRow label="Závěť">{popisZaveti(game)}</InfoRow>
      <InfoRow label="Bydlení">{homeLabel(game)}</InfoRow>
      <InfoRow label="Vnoučata">{vnoucata(game).length ? vnoucata(game).map((p) => p.firstName).join(', ') : 'zatím žádná'}</InfoRow>
      <SectionTitle>Sepsat závěť</SectionTitle>
      <p className="m-0 mt-1 text-base text-zinc-400">Bez závěti se dědí, jak zákon káže, a sourozenci se u toho umí pohádat. Notářka bere {formatKc(ZAVET_CENA)}.</p>
      <ul className="list-none m-0 p-0">
        {potomci.length > 0 && <OfferRow title="Všem dětem stejně" detail="Klid v rodině, úspory se rozdělí" blocker={blok} action="Sepsat" onClick={() => on.zavet('rovne')} />}
        {potomci.length > 1 && potomci.map((p) => <OfferRow key={p.id} title={`Všechno: ${p.firstName}`} detail="Ostatní dostanou jen povinný díl" blocker={blok} action="Sepsat" onClick={() => on.zavet(p.id)} />)}
        <OfferRow title="Kočičí útulek" detail="Dětem zůstanou věci a povinný díl" blocker={blok} action="Sepsat" onClick={() => on.zavet('utulek')} />
      </ul>
      {game.age >= 70 && (
        <div>
          <SectionTitle>Domov Podzimní slunce</SectionTitle>
          <ul className="list-none m-0 p-0"><OfferRow title={HOUSING.senior.label} detail="Společnost, strava a pan Láďa na klávesy" price={`${formatKc(rentOf(game, 'senior'))} měsíčně`} blocker={fill(housingBlocker(game, 'senior'), game)} action="Nastěhovat" onClick={() => on.move('senior')} /></ul>
        </div>
      )}
      {viditelneAkce(game, 'stari').length > 0 && <div><SectionTitle>Volný čas</SectionTitle><AkceList game={game} skupina="stari" onAkce={on.akce} /></div>}
    </div>
  );
}

/* --- Nekrolog --- */
function Obituary({ game }) {
  const n = nekrolog(game);
  return (
    <article className="mt-7 rounded-2xl px-5 py-5" style={{ background: '#efe9dc', color: '#1d1b17' }}>
      <p className="m-0 text-sm font-medium" style={{ color: '#6d6557' }}>Místní zpravodaj, rok {rok(game)}</p>
      <h3 className="m-0 mt-1 mb-3 text-2xl font-semibold leading-tight">{n.titulek}</h3>
      {n.odstavce.map((t, i) => <p key={i} className="m-0 mb-3 text-base leading-snug">{t}</p>)}
      <p className="m-0 mt-4 pt-4 text-base leading-snug" style={{ borderTop: '1px solid #cfc6b3' }}><span className="block text-sm font-medium" style={{ color: '#6d6557' }}>Slovo má soused Vaněk</span>„{n.vanek}“</p>
    </article>
  );
}

// Nakreslí nekrolog jako výstřižek z novin, písmo se zmenšuje, dokud se text nevejde
async function nakresliNekrolog(game, avatarSvg) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext('2d');
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const n = nekrolog(game);
  const font = (size, weight) => { c.font = `${weight} ${size}px Geist, system-ui, sans-serif`; };
  const radky = (text, sirka) => text.split(' ').reduce((vysledek, slovo) => {
    const posledni = vysledek[vysledek.length - 1];
    if (posledni && c.measureText(`${posledni} ${slovo}`).width <= sirka) return [...vysledek.slice(0, -1), `${posledni} ${slovo}`];
    return [...vysledek, slovo];
  }, []);
  c.fillStyle = COLORS.pozadi; c.fillRect(0, 0, 1080, 1350);
  c.fillStyle = '#efe9dc'; c.fillRect(50, 50, 980, 1250);
  c.fillStyle = '#6d6557'; font(28, 500); c.fillText(`Místní zpravodaj, rok ${rok(game)}`, 100, 130);
  c.fillStyle = '#1d1b17'; c.fillRect(100, 156, 880, 3);
  const obrazek = await avatarNaObrazek(avatarSvg);
  if (obrazek) { c.save(); c.filter = 'grayscale(1)'; c.beginPath(); c.arc(190, 290, 90, 0, Math.PI * 2); c.clip(); c.drawImage(obrazek, 100, 200, 180, 180); c.restore(); }
  c.fillStyle = '#1d1b17';
  let titul = 54;
  font(titul, 600);
  while (radky(n.titulek, 660).length > 1 && titul > 34) { titul -= 2; font(titul, 600); }
  c.fillText(n.titulek, 315, 262);
  font(36, 500); c.fillText(fullName(game), 315, 322);
  c.fillStyle = '#6d6557'; font(30, 400); c.fillText(`${game.rokNarozeni} až ${rok(game)}, ${game.city.name}`, 315, 366);
  const sazba = (velikost) => { font(velikost, 400); return n.odstavce.map((t) => radky(t, 880)); };
  const vyska = (velikost) => (sazba(velikost).reduce((sum, r) => sum + r.length, 0) * 1.36 + n.odstavce.length * 0.55) * velikost;
  let velikost = 34;
  while (vyska(velikost) > 660 && velikost > 18) velikost -= 1;
  let y = 440 + velikost;
  c.fillStyle = '#1d1b17';
  sazba(velikost).forEach((odstavec) => { odstavec.forEach((r) => { c.fillText(r, 100, y); y += velikost * 1.36; }); y += velikost * 0.55; });
  c.fillStyle = '#cfc6b3'; c.fillRect(100, 1120, 880, 2);
  c.fillStyle = '#6d6557'; font(26, 500); c.fillText('Slovo má soused Vaněk', 100, 1164);
  c.fillStyle = '#1d1b17'; font(32, 500);
  radky(`„${n.vanek}“`, 880).slice(0, 2).forEach((r, i) => c.fillText(r, 100, 1208 + i * 42));
  c.fillStyle = '#6d6557'; font(26, 600); c.textAlign = 'right'; c.fillText('Životaběh', 980, 130);
  return canvas.toDataURL('image/png');
}

/* --- Minihra: houby --- */
function Houba({ houba, size = 150 }) {
  const { klobouk, noha, tvar: druh, tecky, sup } = houba;
  const tma = odstin(klobouk, -0.3);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Houba v mechu" style={{ flex: 'none' }}>
      <ellipse cx="50" cy="92" rx="42" ry="8" fill="#24402a" /><path d="M14 90q4-10 6 0q3-13 7 0M70 90q3-12 7 0q4-9 7 1" stroke="#3f7048" strokeWidth="3" fill="none" strokeLinecap="round" />
      {druh === 'hrib' && <g><path d="M40 48C38 66 32 78 35 90H65C68 78 62 66 60 48Z" fill={noha} /><path d="M56 48c2 18 6 30 4 42h5c3-12-3-24-5-42z" fill="#000" opacity=".12" />{sup && <path d="M43 62h4M52 68h4M41 74h4M50 80h5M45 86h4M55 60h3" stroke="#4b403a" strokeWidth="2" strokeLinecap="round" />}<path d="M16 50C16 26 32 14 50 14S84 26 84 50C70 57 30 57 16 50Z" fill={klobouk} /><path d="M16 50C30 57 70 57 84 50C78 60 22 60 16 50Z" fill={odstin(klobouk, 0.45)} /><path d="M26 38C28 28 38 22 48 21" stroke="#fff" strokeWidth="4" opacity=".3" fill="none" strokeLinecap="round" /></g>}
      {druh === 'liska' && <g><path d="M16 34C22 24 40 30 50 27C62 24 80 24 85 36C74 46 60 58 58 90H42C41 58 28 46 16 34Z" fill={klobouk} /><path d="M28 40C40 52 45 66 46 88M42 38C48 54 50 70 50 88M60 37C56 52 54 68 54 88M74 39C62 52 58 66 56 86" stroke={tma} strokeWidth="1.8" fill="none" opacity=".6" /><path d="M16 34C30 40 70 42 85 36C74 30 62 33 50 34C38 35 26 30 16 34Z" fill={odstin(klobouk, 0.25)} /></g>}
      {druh === 'bedla' && <g><path d="M46 42L43 90H57L54 42Z" fill={noha} /><path d="M45 55l3 3M53 62l3 3M44 70l4 3M52 78l4 3" stroke="#7d6240" strokeWidth="1.8" /><path d="M8 42C20 18 40 12 50 11S80 18 92 42C70 48 30 48 8 42Z" fill={klobouk} /><path d="M50 11c-5 0-9 2-9 5s4 4 9 4 9-1 9-4-4-5-9-5z" fill="#8d6b42" /><path d="M28 28l5 3M40 26l4 4M56 27l5 3M68 30l5 4M22 37l5 2M36 37l5 2M52 37l5 2M70 39l5 1" stroke="#9b7a4e" strokeWidth="3" strokeLinecap="round" /><path d="M38 58C42 54 58 54 62 58C60 63 40 63 38 58Z" fill={odstin(noha, 0.4)} /></g>}
      {druh === 'muchomurka' && <g><path d="M44 44L41 84C36 86 36 93 42 93H58C64 93 64 86 59 84L56 44Z" fill={noha} /><path d="M36 82C40 76 60 76 64 82C67 92 33 92 36 82Z" fill={odstin(noha, -0.06)} /><path d="M12 45C16 22 34 13 50 13S84 22 88 45C70 51 30 51 12 45Z" fill={klobouk} /><path d="M12 45C30 51 70 51 88 45C80 52 20 52 12 45Z" fill="#fff" opacity=".75" /><path d="M39 57C43 53 57 53 61 57L63 65C54 61 46 61 37 65Z" fill={odstin(noha, 0.3)} />{tecky && <g fill={tecky}><circle cx="34" cy="27" r="4.5" /><circle cx="52" cy="21" r="4" /><circle cx="67" cy="31" r="5" /><circle cx="46" cy="36" r="4" /><circle cx="24" cy="38" r="3.5" /><circle cx="79" cy="40" r="3" /><circle cx="59" cy="41" r="2.5" /></g>}<path d="M24 32C28 24 36 20 42 19" stroke="#fff" strokeWidth="3.5" opacity=".28" fill="none" strokeLinecap="round" /></g>}
    </svg>
  );
}

function HraHouby({ onDone }) {
  const [les] = useState(() => { const jedle = HOUBY.filter((h) => h.jedla); const jedy = HOUBY.filter((h) => !h.jedla); return zamichej([...jedle, jedle[0], ...jedy]); });
  const [krok, setKrok] = useState(-1);
  const [kos, setKos] = useState([]);
  const [chyby, setChyby] = useState([]);
  if (krok === -1) {
    return (
      <div>
        <p className="m-0 mb-1 text-base text-zinc-400">Prohlédni si atlas. V lese už popisky nebudou.</p>
        <ul className="list-none m-0 p-0">
          {HOUBY.map((h) => <li key={h.jmeno} className="flex items-center gap-3 py-2 border-b border-zinc-800"><Houba houba={h} size={52} /><span className="min-w-0"><span className="block font-semibold leading-tight">{h.jmeno}, <span style={{ color: h.jedla ? COLORS.zelena : COLORS.cervena }}>{h.jedla ? 'do košíku' : 'nechat stát'}</span></span><span className="block mt-1 text-sm text-zinc-400">{h.text}</span></span></li>)}
        </ul>
        <div className="mt-4"><PrimaryButton onClick={() => setKrok(0)}>Vyrazit do lesa</PrimaryButton></div>
      </div>
    );
  }
  if (krok >= les.length) {
    const jed = kos.some((h) => !h.jedla);
    const vyhra = !jed && chyby.length <= 2;
    return <KonecHry vyhra={vyhra} text={jed ? `V košíku skončila houba ${kos.find((h) => !h.jedla).jmeno}. Smaženici radši nikomu nenabízej.` : vyhra ? `Správně ${les.length - chyby.length} z ${les.length}. Košík voní po celé tramvaji.` : 'Jedlé houby zůstaly stát. Soused za tebou měl plno.'} onDone={onDone} />;
  }
  return <OtazkaHouby key={krok} houba={les[krok]} cislo={krok + 1} celkem={les.length} onAnswer={(vzit) => { const h = les[krok]; if (vzit) setKos([...kos, h]); if (Boolean(vzit) !== h.jedla) setChyby([...chyby, h.jmeno]); setKrok(krok + 1); }} />;
}

function OtazkaHouby({ houba, cislo, celkem, onAnswer }) {
  const zbyva = useOdpocet(6, true, () => onAnswer(false));
  return (
    <div>
      <Casomira zbyva={zbyva} celkem={6} />
      <p className="m-0 text-sm text-zinc-400">Houba {cislo} z {celkem}</p>
      <div className="flex justify-center rounded-2xl py-3 my-3" style={{ background: '#16241a' }}><Houba houba={houba} size={190} /></div>
      <div className="grid grid-cols-2 gap-2"><PrimaryButton tone="vedlejsi" onClick={() => onAnswer(false)}>Nechat stát</PrimaryButton><PrimaryButton onClick={() => onAnswer(true)}>Do košíku</PrimaryButton></div>
    </div>
  );
}

/* --- Minihra: gril --- každá klobása se peče jinak rychle, hotová je mezi 70 a 100 % */
function useCas(bezi) {
  const [cas, setCas] = useState(0);
  useEffect(() => {
    if (!bezi) return undefined;
    let id;
    let start = null;
    const krok = (t) => { if (start === null) start = t; setCas((t - start) / 1000); id = requestAnimationFrame(krok); };
    id = requestAnimationFrame(krok);
    return () => cancelAnimationFrame(id);
  }, [bezi]);
  return cas;
}

function HraGril({ onDone }) {
  const [klobasy] = useState(() => zamichej([5.2, 6.8, 8.6, 10.6, 12.6, 14.8]).map((doba) => ({ doba: doba + Math.random() * 0.8 })));
  const [sundano, setSundano] = useState({});
  const cas = useCas(Object.keys(sundano).length < 6);
  const peceni = (i) => (sundano[i] !== undefined ? sundano[i] : cas / klobasy[i].doba);
  useEffect(() => {
    const spalene = klobasy.map((_, i) => i).filter((i) => sundano[i] === undefined && cas / klobasy[i].doba > 1.25);
    if (spalene.length) setSundano((s) => ({ ...s, ...Object.fromEntries(spalene.map((i) => [i, 1.25])) }));
  }, [cas, klobasy, sundano]);
  const dobre = Object.values(sundano).filter((p) => p >= 0.7 && p <= 1).length;
  const konec = Object.keys(sundano).length === 6;
  const barva = (p) => (p < 0.35 ? '#e79a8c' : p < 0.7 ? '#cf7350' : p <= 1 ? '#a4511f' : p < 1.2 ? '#4a2a1c' : '#1c1512');
  const stav = (p) => (p < 0.7 ? 'syrová' : p <= 1 ? 'akorát' : 'spálená');
  return (
    <div>
      <p className="m-0 mb-3 text-base text-zinc-400">Sundej je do zlatova. Povedlo se: {dobre} ze 6</p>
      <div className="grid grid-cols-2 gap-2 rounded-2xl p-3" style={{ background: 'repeating-linear-gradient(90deg, #1b1210 0 14px, #3b3b41 14px 17px)', border: `1px solid ${COLORS.linka}` }}>
        {klobasy.map((_, i) => {
          const p = peceni(i);
          const pryc = sundano[i] !== undefined;
          return (
            <button key={i} type="button" disabled={pryc} aria-label={`Klobása ${i + 1}, ${stav(p)}`} onClick={() => setSundano((s) => (s[i] === undefined ? { ...s, [i]: cas / klobasy[i].doba } : s))} className="zb-press relative rounded-xl flex flex-col items-center justify-center" style={{ height: 78, background: 'rgba(10,10,11,.45)', opacity: pryc ? 0.65 : 1 }}>
              <svg viewBox="0 8 100 38" width="96" height="37" aria-hidden="true"><path d="M14 26C30 38 70 38 86 26" stroke={barva(p)} strokeWidth="17" strokeLinecap="round" fill="none" /><path d="M20 22C34 31 66 31 80 22" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".3" />{p > 0.55 && <path d="M30 26l4 10M46 29l3 10M62 29l2 10" stroke="#2a130b" strokeWidth="2.5" opacity=".7" />}</svg>
              {pryc && <span className="text-sm font-medium" style={{ color: p >= 0.7 && p <= 1 ? COLORS.zelena : COLORS.cervena }}>{stav(p)}</span>}
            </button>
          );
        })}
      </div>
      {konec && <KonecHry vyhra={dobre >= 4} text={dobre >= 4 ? 'Kůrka křupla a ulice zmlkla.' : 'Hosté statečně kousali a chválili hořčici.'} onDone={onDone} />}
    </div>
  );
}

/* --- Minihra: tanec --- šlápoty padají ve dvou pruzích, šlápnout je potřeba na čáře */
const KROKU_VALCIKU = 14;
function HraTanec({ onDone }) {
  const [kroky] = useState(() => Array.from({ length: KROKU_VALCIKU }, (_, i) => ({ cas: 2 + i * 0.78, strana: Math.random() < 0.5 ? 0 : 1 })));
  const [stavy, setStavy] = useState({});
  const [zprava, setZprava] = useState('Připravit…');
  const konec = Object.keys(stavy).length >= KROKU_VALCIKU;
  const cas = useCas(!konec);
  const casRef = useRef(0);
  casRef.current = cas;
  const dobre = Object.values(stavy).filter(Boolean).length;
  useEffect(() => {
    const zmeskane = kroky.map((_, i) => i).filter((i) => stavy[i] === undefined && cas > kroky[i].cas + 0.24);
    if (zmeskane.length) { setStavy((s) => ({ ...s, ...Object.fromEntries(zmeskane.map((i) => [i, false])) })); setZprava('Pozdě'); }
  }, [cas, kroky, stavy]);
  const slapni = (strana) => {
    if (konec) return;
    const i = kroky.findIndex((k, j) => stavy[j] === undefined && Math.abs(k.cas - casRef.current) <= 0.24);
    if (i < 0) { setZprava('Ještě ne'); return; }
    setStavy((s) => ({ ...s, [i]: kroky[i].strana === strana }));
    setZprava(kroky[i].strana === strana ? 'Přesně' : 'Druhá noha');
  };
  const klavesy = useRef(slapni);
  klavesy.current = slapni;
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'ArrowLeft') klavesy.current(0); if (e.key === 'ArrowRight') klavesy.current(1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div>
      <div className="flex justify-between text-base mb-3"><span>Kroky: {dobre} z {KROKU_VALCIKU}</span><span aria-live="polite" className="text-zinc-400">{zprava}</span></div>
      <svg viewBox="0 0 100 78" className="block w-full rounded-2xl" role="img" aria-label="Parket se dvěma pruhy kroků" style={{ background: '#2a1d14' }}>
        <path d="M0 13H100M0 26H100M0 39H100M0 52H100M0 65H100M25 0V13M75 13V26M40 26V39M20 39V52M80 52V65M55 65V78" stroke="#3d2b1e" strokeWidth=".8" />
        <path d="M50 0V78" stroke="#59402c" strokeWidth=".8" /><rect x="0" y="57" width="100" height="12" fill={COLORS.zelena} opacity=".22" /><path d="M0 63H100" stroke={COLORS.zelena} strokeWidth="1" />
        {kroky.map((k, i) => {
          const y = 63 - (k.cas - cas) * 32;
          if (y < -12 || y > 92 || stavy[i] === true) return null;
          return <g key={i} transform={`translate(${k.strana ? 75 : 25} ${y}) scale(${k.strana ? 1 : -1} 1) rotate(8)`} fill={stavy[i] === false ? COLORS.cervena : COLORS.text}><path d="M-3.5-8C-3.5-13 5-13 5.5-7.5C6-3 3.5-1.5 3.5 1H-2.5C-2.5-2-3.5-4-3.5-8Z" /><path d="M-2.6 2.2H3.6V5A3.1 3.1 0 0 1-2.6 5Z" /></g>;
        })}
      </svg>
      {konec ? <KonecHry vyhra={dobre >= 9} text={dobre >= 9 ? 'Mistr sundal brýle a otřel si oko.' : 'Kapela dohrála, ty ještě chvíli ne.'} onDone={onDone} /> : (
        <div className="grid grid-cols-2 gap-2 mt-3"><PrimaryButton tone="vedlejsi" onClick={() => slapni(0)}><Footprints size={20} aria-hidden="true" />Levá</PrimaryButton><PrimaryButton tone="vedlejsi" onClick={() => slapni(1)}><Footprints size={20} aria-hidden="true" />Pravá</PrimaryButton></div>
      )}
    </div>
  );
}

/* --- Minihra: pohovor na čas --- */
function HraPohovor({ game, onDone }) {
  const [otazky] = useState(() => {
    const job = JOBS[game.pending.eventId.split(':')[1]];
    const nejlepsi = [...job.odpovedi].sort((a, b) => b[1] - a[1]).map(([label]) => label);
    return [...zamichej(POHOVOR_OTAZKY).slice(0, 4), [job.otazka, nejlepsi]].map(([otazka, moznosti]) => ({ otazka, spravne: moznosti[0], moznosti: zamichej(moznosti) }));
  });
  const [cislo, setCislo] = useState(0);
  const [body, setBody] = useState(0);
  if (cislo >= otazky.length) return <KonecHry vyhra={body >= 4} text={`Personalistka si podtrhla ${body} z ${otazky.length} odpovědí.`} onDone={onDone} />;
  return <OtazkaPohovoru key={cislo} q={otazky[cislo]} cislo={cislo + 1} celkem={otazky.length} onAnswer={(m) => { if (m === otazky[cislo].spravne) setBody(body + 1); setCislo(cislo + 1); }} />;
}

function OtazkaPohovoru({ q, cislo, celkem, onAnswer }) {
  const zbyva = useOdpocet(9, true, () => onAnswer(null));
  return (
    <div>
      <Casomira zbyva={zbyva} celkem={9} />
      <p className="m-0 text-sm text-zinc-400">Otázka {cislo} z {celkem}</p>
      <p className="m-0 mt-2 mb-4 text-xl font-semibold leading-snug">{q.otazka}</p>
      <div className="flex flex-col gap-2">{q.moznosti.map((m) => <MoznostHry key={m} onClick={() => onAnswer(m)}>{m}</MoznostHry>)}</div>
    </div>
  );
}

/* --- Týdenní scénáře --- */
function ScenarioDialog({ sbirka, onStart, onClose }) {
  const [tyden] = useState(() => tydenText());
  const id = scenarTydne();
  const s = SCENARE[id];
  const [postava] = useState(() => scenarovaPostava(id, tyden));
  return (
    <Dialog title="Scénáře" onClose={onClose}>
      <div className="px-5 pb-6">
        <p className="m-0 text-sm text-zinc-400">Scénář týdne, stejný pro všechny</p>
        <h3 className="m-0 mt-1 text-2xl font-semibold leading-tight">{s.label}</h3>
        <div className="flex items-center gap-4 my-4"><Avatar gender={postava.gender} age={postava.age} look={postava.look} mood={postava.stats.stesti} size={76} prace={postava.job ? postava.job.id : null} /><p className="m-0"><span className="block text-lg font-semibold">{postava.firstName} {postava.lastName}</span><span className="block text-base text-zinc-400">{yearsLabel(postava.age)}, {postava.city.name}, {formatKc(postava.money)}</span></p></div>
        <p className="m-0 mb-2 text-base text-zinc-300">{fill(s.zacatek, postava)}</p>
        <InfoRow label="Cíl">{s.cil}</InfoRow>
        <InfoRow label="Tento týden">{sbirka.tydny[tyden] ? 'Splněno' : 'Zatím nesplněno'}</InfoRow>
        <div className="mt-4"><PrimaryButton onClick={() => onStart(postava)}>Přijmout scénář</PrimaryButton></div>
        <SectionTitle>Ostatní scénáře</SectionTitle>
        <ul className="list-none m-0 p-0">
          {Object.entries(SCENARE).filter(([key]) => key !== id).map(([key, x]) => <OfferRow key={key} title={x.label} detail={x.cil} price={sbirka.scenare[key] ? `Splněno ${sbirka.scenare[key]}×` : ''} action="Hrát" onClick={() => onStart(scenarovaPostava(key))} />)}
        </ul>
      </div>
    </Dialog>
  );
}

/* --- Výběr podoby v editoru --- */
function LookPicker({ label, candidate, vek, moznosti, hodnota, zmena, onChange }) {
  return (
    <fieldset className="m-0 mt-5 p-0 border-0">
      <legend className="p-0 mb-2 text-sm text-zinc-400">{label}</legend>
      <div className="grid gap-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))' }}>
        {moznosti.map((nazev, i) => (
          <button key={nazev} type="button" aria-pressed={hodnota === i} onClick={() => onChange(zmena(i))} className="zb-press flex flex-col items-center gap-2 rounded-2xl px-1 py-2 text-sm font-medium" style={{ background: hodnota === i ? COLORS.plocha2 : 'transparent', boxShadow: hodnota === i ? `inset 0 0 0 2px ${COLORS.text}` : `inset 0 0 0 1px ${COLORS.linka}`, color: hodnota === i ? COLORS.text : COLORS.starsi }}>
            <Avatar gender={candidate.gender} age={vek} look={{ ...candidate.look, ...zmena(i) }} mood={75} size={60} />{nazev}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/* --- Úřad: pět razítek během jednoho dne --- */
function HraUrad({ onDone }) {
  const [prepazky] = useState(() => vytvorUrad());
  const [cas, setCas] = useState(8);
  const [mam, setMam] = useState([]);
  const vyhra = mam.length === prepazky.length;
  const konec = vyhra || !uradJde(prepazky, cas, mam);
  const jdi = (key) => { setMam([...mam, key]); setCas(cas + 1); };
  return (
    <div>
      <div className="flex items-end justify-between mb-2">
        <p className="m-0"><span className="block text-sm text-zinc-400">Je</span><span className="text-3xl font-semibold">{cas}:00</span></p>
        <p className="m-0 text-base text-zinc-300">Razítka: {mam.length} z {prepazky.length}</p>
      </div>
      <div className="flex gap-1 mb-4" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i} className="flex-1 rounded-full" style={{ height: 6, background: i + 8 < cas ? COLORS.linka : i + 8 === cas ? COLORS.zluta : COLORS.starsi }} />)}</div>
      {konec ? <KonecHry vyhra={vyhra} text={vyhra ? 'Pět razítek, jeden pytlík od svačiny a povolení v ruce.' : 'Teď už se to dnes stihnout nedá, jedno okénko ti uteklo. Zítra je neúřední den a pozítří taky.'} onDone={onDone} /> : (
        <div>
          <ul className="list-none m-0 p-0">
            {prepazky.map((p) => {
              const blok = prepazkaBlocker(p, cas, mam);
              const hotovo = mam.includes(p.key);
              return (
                <li key={p.key} className="flex items-center gap-3 py-2 border-b border-zinc-800" style={{ minHeight: 62 }}>
                  <div className="flex-1 min-w-0">
                    <p className="m-0 font-semibold leading-tight">{PREPAZKY[p.key].label} <span className="font-normal text-zinc-400">{p.od}–{p.do} h</span></p>
                    <p className="m-0 mt-1 text-sm" style={{ color: p.chce && !mam.includes(p.chce) ? COLORS.zluta : COLORS.starsi }}>{p.chce ? `Chce ${PREPAZKY[p.chce].razitko}` : 'Nechce nic předem'}</p>
                  </div>
                  {hotovo ? <Check size={22} aria-label="Hotovo" style={{ color: COLORS.zelena, marginRight: 20 }} /> : blok ? <span className="text-sm text-right" style={{ color: COLORS.tlumeny }}>{blok.startsWith('Chybí') ? 'Nejde' : blok}</span> : <SmallButton onClick={() => jdi(p.key)} label={`Jít na přepážku: ${PREPAZKY[p.key].label}`}>Jít sem</SmallButton>}
                </li>
              );
            })}
          </ul>
          <div className="mt-4"><PrimaryButton tone="vedlejsi" onClick={() => setCas(cas + 1)}><Clock size={18} aria-hidden="true" />Počkat hodinu na lavičce</PrimaryButton></div>
        </div>
      )}
    </div>
  );
}

const HRY_UI = { bludiste: HraBludiste, autoskola: HraAutoskola, vypoved: HraVypoved, zamek: HraZamek, penalty: HraPenalty, houby: HraHouby, gril: HraGril, tanec: HraTanec, pohovor: HraPohovor, urad: HraUrad };

/* --- Pruh pod hlavičkou: ohrožení zdraví, rada průvodce nebo dění ve světě --- */
function Upozorneni({ game, rada, onSeen, onDoctor }) {
  if (game.dead) return null;
  const nemoc = nejhorsiNemoc(game);
  const styl = { flex: 'none', borderBottom: `1px solid ${COLORS.linka}` };
  if (nemoc && !game.vezeni) {
    const kriticke = hroziSmrt(game);
    return (
      <div role="status" className="flex items-center gap-3 px-5 py-2" style={{ ...styl, background: kriticke ? COLORS.cervenaPlocha : COLORS.plocha }}>
        <HeartPulse size={18} aria-hidden="true" style={{ color: COLORS.cervena, flex: 'none' }} />
        <p className="m-0 flex-1 min-w-0 text-sm leading-snug">{kriticke ? 'Příští rok nemusíš přežít. ' : ''}{ILLNESSES[nemoc].label}{game.nemoci.length > 1 ? ` a další (${game.nemoci.length - 1})` : ''}: zdraví klesá až o {Math.round(ubytekNemoci(game))} % ročně.</p>
        <SmallButton onClick={onDoctor}>K lékaři</SmallButton>
      </div>
    );
  }
  if (rada) {
    return (
      <div className="flex items-center gap-3 pl-5 pr-3 py-2" style={{ ...styl, background: COLORS.plocha }}>
        <Lightbulb size={18} aria-hidden="true" style={{ color: COLORS.zluta, flex: 'none' }} />
        <p className="m-0 flex-1 min-w-0 text-sm leading-snug">{rada.text}</p>
        <button type="button" onClick={() => onSeen(rada.id)} aria-label="Rozumím, skrýt radu" className="zb-press w-11 h-11 rounded-full flex items-center justify-center" style={{ flex: 'none', background: COLORS.plocha2 }}><Check size={18} aria-hidden="true" /></button>
      </div>
    );
  }
  return null;
}

function VarovaniSheet({ game, onClose, onDoctor, onRisk }) {
  return (
    <Dialog title="Tenhle rok může být poslední" onClose={onClose}>
      <div className="px-5 pb-6">
        <p className="m-0 mb-1 text-lg leading-snug text-zinc-300">Zdraví máš na {game.stats.zdravi} % a nemoc bez léčby ubere až {Math.round(ubytekNemoci(game))} %.</p>
        {game.nemoci.map((id) => <InfoRow key={id} label={ILLNESSES[id].label}>{doctorBlocker(game, id) || 'neléčeno'}</InfoRow>)}
        <div className="flex flex-col gap-2 mt-4">
          <PrimaryButton onClick={onDoctor}><HeartPulse size={20} aria-hidden="true" />Jít k lékaři</PrimaryButton>
          <PrimaryButton tone="nebezpeci" onClick={onRisk}>Přesto o rok zestárnout</PrimaryButton>
        </div>
      </div>
    </Dialog>
  );
}

/* --- Obrazovky nových systémů --- */
function UnderworldView({ game, on }) {
  const { gang } = game;
  return (
    <div>
      {gang ? (
        <div>
          <InfoRow label="Postavení">{gangTitul(game)}</InfoRow>
          <InfoRow label="Území">{gang.uzemi} z {MAX_UZEMI} ulic</InfoRow>
          <InfoRow label="Roční příjem">{formatKc(prijemGangu(game))}</InfoRow>
          <Meter label="Respekt" value={gang.respekt} />
        </div>
      ) : <p className="m-0 mt-1 text-base text-zinc-400">V herně za nádražím se rozdávají karty i úkoly. Vydělává se rychle a policie to ví taky.</p>}
      <Meter label="Podezření" value={game.policie.podezreni} spatne />
      <SectionTitle>Parta</SectionTitle>
      {game.age < 16 ? <p className="m-0 text-base text-zinc-400">Až od 16 let.</p> : <AkceList game={game} skupina="gang" onAkce={on.akce} />}
      <SectionTitle>Na vlastní pěst</SectionTitle>
      <ul className="list-none m-0 p-0">
        {Object.entries(CRIMES).filter(([, c]) => !c.skryty).map(([key, c]) => <OfferRow key={key} title={c.label} detail={c.hint} blocker={crimeBlocker(game, key)} action="Riskovat" onClick={() => on.crime(key)} />)}
      </ul>
    </div>
  );
}

function TravelView({ game, on }) {
  const { cizina } = game;
  return (
    <div>
      {cizina && (
        <div>
          <InfoRow label="Žiješ">{ZEME[cizina.zeme].label}</InfoRow>
          <InfoRow label="V cizině">{cizina.roky ? yearsLabel(cizina.roky) : 'první rok'}</InfoRow>
          <InfoRow label="Mzda proti Česku">{Math.round(ZEME[cizina.zeme].mzda * 100)} %</InfoRow>
          <InfoRow label="Výdaje proti Česku">{Math.round(ZEME[cizina.zeme].naklady * 100)} %</InfoRow>
          <Meter label="Stesk po domově" value={cizina.stesk} spatne />
          <AkceList game={game} skupina="cizina" onAkce={on.akce} />
          <ConfirmButton label="Vrátit se domů" question="Zabalit kufry a vrátit se do Česka?" yes="Vrátit se" onConfirm={on.navrat} />
        </div>
      )}
      <InfoRow label="Razítka v pasu">{game.procestovano.length} z {Object.keys(DESTINACE).length}</InfoRow>
      <SectionTitle>Dovolená</SectionTitle>
      <ul className="list-none m-0 p-0">
        {viditelneAkce(game, 'cesty').map((key) => <OfferRow key={key} title={AKCE[key].label} detail={game.procestovano.includes(key.replace('cesta-', '')) ? 'Tady už máš razítko' : ''} price={formatKc(AKCE[key].cena)} blocker={akceBlocker(game, key)} action="Vyrazit" onClick={() => on.akce(key)} />)}
      </ul>
      {!cizina && (
        <div>
          <SectionTitle>Přestěhovat se do ciziny</SectionTitle>
          <p className="m-0 text-base text-zinc-400">Práce ti zůstane, jen v místní pobočce. Stěhování stojí 60 000 Kč.</p>
          <OfferList offers={Object.entries(ZEME).map(([key, z]) => ({ id: key, title: z.label, detail: `Mzda ${Math.round(z.mzda * 100)} %, výdaje ${Math.round(z.naklady * 100)} % proti Česku`, blocker: fill(cizinaBlocker(game, key), game), action: 'Odjet', onClick: () => on.odjet(key) }))} />
        </div>
      )}
    </div>
  );
}

function CourtView({ game, on }) {
  const { spor } = game;
  return (
    <div>
      {spor ? (
        <div>
          <p className="m-0 mt-2 text-xl font-semibold">{SPORY[spor.typ].label}</p><p className="m-0 mt-1 mb-2 text-base text-zinc-300">{SPORY[spor.typ].text}</p>
          <InfoRow label="Protistrana">{SPORY[spor.typ].proti}</InfoRow>
          <InfoRow label={spor.strana === 'zaluju' ? 'Žádáš' : 'Žádají po tobě'}>{formatKc(SPORY[spor.typ].castka)}</InfoRow>
          <InfoRow label="Příští rok">{spor.faze === 0 ? 'Líčení' : 'Rozsudek'}</InfoRow>
          <Meter label="Síla tvých důkazů" value={spor.dukazy} />
          <SectionTitle>Příprava</SectionTitle>
          <AkceList game={game} skupina="spory" onAkce={on.akce} />
        </div>
      ) : (
        <div>
          <p className="m-0 mt-1 text-base text-zinc-400">Spor trvá dva roky. Mezi líčením a rozsudkem můžeš sbírat důkazy, nebo se domluvit.</p>
          <OfferList offers={Object.entries(SPORY).map(([key, s]) => ({ id: key, title: s.label, detail: `${s.proti}, hraje se o ${formatKc(s.castka)}`, blocker: sporBlocker(game, key), action: 'Žalovat', onClick: () => on.zalovat(key) }))} />
        </div>
      )}
    </div>
  );
}

function HealthView({ game, on }) {
  const { alkohol, automaty } = game.zavislost;
  return (
    <div>
      {alkohol + automaty === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Žádná závislost. Pozor na časté hospody, hernu a loterie.</p>}
      {alkohol > 0 && <Meter label="Alkohol" value={alkohol} spatne />}
      {automaty > 0 && <Meter label="Hazard" value={automaty} spatne />}
      <SectionTitle>Pomoc</SectionTitle>
      <AkceList game={game} skupina="zdravi" onAkce={on.akce} />
      <SectionTitle>Pojištění</SectionTitle>
      {game.age < 18 ? <p className="m-0 text-base text-zinc-400">Do osmnácti jsi {tvar(game, 'pojištěný', 'pojištěná')} přes rodiče.</p> : (
        <ul className="list-none m-0 p-0">
          {Object.entries(POJISTENI).map(([key, p]) => <OfferRow key={key} title={p.label} detail={p.hint} price={`${formatKc(p.cena(game))} ročně`} action={maPojisteni(game, key) ? 'Zrušit' : 'Sjednat'} onClick={() => on.pojistit(key)} />)}
        </ul>
      )}
    </div>
  );
}

/* --- Úvodní obrazovka a tvorba postavy --- */
function Swatches({ label, colors, value, onChange }) {
  return (
    <fieldset className="m-0 mt-5 p-0 border-0">
      <legend className="p-0 mb-2 text-sm text-zinc-400">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {colors.map((color, i) => <button key={color} type="button" aria-label={`${label} ${i + 1}`} aria-pressed={value === color} onClick={() => onChange(color)} className="zb-press rounded-full" style={{ width: 44, height: 44, background: color, border: `4px solid ${COLORS.plocha}`, boxShadow: value === color ? `0 0 0 2px ${COLORS.text}` : 'none' }} />)}
      </div>
    </fieldset>
  );
}

function CharacterEditor({ candidate, onChange, onClose }) {
  const zmen = (zmena) => onChange(upravPostavu(candidate, zmena));
  const p = podoba(candidate.look);
  const pole = { minHeight: 48, background: COLORS.plocha2, color: COLORS.text, border: `1px solid ${COLORS.linka}`, fontSize: 16 };
  return (
    <Dialog title="Tvoje postava" onClose={onClose}>
      <div className="px-5 pb-6">
        <div className="flex justify-center gap-2 mb-4">{[1, 9, 25, 75].map((age) => <Avatar key={age} gender={candidate.gender} age={age} look={candidate.look} mood={85} size={74} />)}</div>
        <Tabs tabs={[['f', 'Holka'], ['m', 'Kluk']]} value={candidate.gender} onChange={(gender) => zmen({ gender })} />
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm text-zinc-400">Jméno<input type="text" value={candidate.firstName} maxLength={20} autoComplete="off" onChange={(e) => zmen({ firstName: e.target.value })} className="block w-full mt-1 rounded-xl px-3" style={pole} /></label>
          <label className="block text-sm text-zinc-400">Příjmení<input type="text" value={candidate.lastName} maxLength={20} autoComplete="off" onChange={(e) => zmen({ lastName: e.target.value })} className="block w-full mt-1 rounded-xl px-3" style={pole} /></label>
        </div>
        <label className="block mt-4 text-sm text-zinc-400">Rodné město<select value={candidate.city.name} onChange={(e) => zmen({ city: e.target.value })} className="block w-full mt-1 rounded-xl px-3" style={pole}>{CITIES.map(([name]) => <option key={name} value={name}>{name}</option>)}</select></label>
        <Swatches label="Pleť" colors={SKIN_TONES} value={candidate.look.skin} onChange={(skin) => zmen({ look: { skin } })} />
        <Swatches label="Vlasy" colors={HAIR_COLORS} value={candidate.look.hair} onChange={(hair) => zmen({ look: { hair } })} />
        <Swatches label="Oči" colors={EYE_COLORS} value={candidate.look.eyes} onChange={(eyes) => zmen({ look: { eyes } })} />
        <Swatches label="Barva oblečení" colors={SHIRT_COLORS} value={candidate.look.shirt} onChange={(shirt) => zmen({ look: { shirt } })} />
        <LookPicker label="Účes" candidate={candidate} vek={25} moznosti={UCESY[candidate.gender]} hodnota={p.ucesNovy} zmena={(ucesNovy) => ({ ucesNovy })} onChange={(look) => zmen({ look })} />
        <LookPicker label="Tvář" candidate={candidate} vek={25} moznosti={TVARE} hodnota={p.tvar} zmena={(tvar_) => ({ tvar: tvar_ })} onChange={(look) => zmen({ look })} />
        {candidate.gender === 'm' && <LookPicker label="Vousy v dospělosti" candidate={candidate} vek={32} moznosti={VOUSY} hodnota={p.vousy} zmena={(vousy) => ({ vousy })} onChange={(look) => zmen({ look })} />}
        <LookPicker label="Oblečení" candidate={candidate} vek={25} moznosti={OBLECENI} hodnota={p.odev} zmena={(odev) => ({ odev })} onChange={(look) => zmen({ look })} />
        <div className="mt-4"><Toggle label="Brýle" icon={Glasses} value={p.bryle} onChange={(bryle) => zmen({ look: { bryle } })} /><Toggle label="Pihy" icon={Sparkles} value={p.pihy} onChange={(pihy) => zmen({ look: { pihy } })} /></div>
        <div className="mt-4"><PrimaryButton onClick={onClose}>Hotovo</PrimaryButton></div>
      </div>
    </Dialog>
  );
}

function StartScreen({ onStart, onCollection, denniRekord, sbirka }) {
  const [obtiznost, setObtiznost] = useState('normalni');
  const [denni] = useState(() => denniPostava(dnesniDatum()));
  const [candidate, setCandidate] = useState(createCharacter);
  const [vyzva, setVyzva] = useState(null);
  const [okno, setOkno] = useState(null);
  const [mother, father] = candidate.people;
  return (
    <div className="relative h-full overflow-hidden">
      <div className="h-full flex flex-col overflow-y-auto">
        <div className="relative px-6 pt-8 pb-6 flex flex-col justify-between overflow-hidden" style={{ flex: '1 0 auto', minHeight: 290 }}>
          <Skyline className="absolute inset-x-0 bottom-0 w-full" style={{ height: 150 }} />
          <div className="relative">
            <h1 className="m-0 text-5xl font-semibold leading-none" style={{ letterSpacing: '-.045em' }}>Životaběh</h1>
            <p className="m-0 mt-3 text-lg text-zinc-400">Jeden český život, rok po roku.</p>
          </div>
          <div className="relative self-center mt-5 rounded-full" style={{ boxShadow: `0 0 0 8px ${COLORS.pozadi}` }}><Avatar gender={candidate.gender} age={0} look={candidate.look} mood={90} size={136} /></div>
        </div>
        <div className="relative px-6 pt-5 pb-5" style={{ flex: 'none', background: COLORS.pozadi, borderTop: `1px solid ${COLORS.linka}` }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0"><h2 className="m-0 text-2xl font-semibold leading-tight break-words">{candidate.firstName} {candidate.lastName}</h2>
              <p className="m-0 mt-1 text-base text-zinc-400">{candidate.gender === 'm' ? 'Chlapeček' : 'Holčička'}, {candidate.city.name}</p></div>
            <SmallButton onClick={() => setOkno('postava')}>Upravit</SmallButton>
          </div>
          <p className="m-0 mt-3 text-base text-zinc-300">{mother.firstName} je {mother.job}, {father.firstName} je {father.job}.</p>
          <div className="flex flex-col gap-2 mt-4">
            <PrimaryButton onClick={() => onStart(hotovaPostava(candidate, vyzva, obtiznost))}>Začít život</PrimaryButton>
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton tone="vedlejsi" onClick={() => setCandidate(createCharacter())}><Dices size={20} aria-hidden="true" />Jiný osud</PrimaryButton>
              <PrimaryButton tone="vedlejsi" onClick={onCollection}><Trophy size={20} aria-hidden="true" />Sbírka</PrimaryButton>
              <PrimaryButton tone="vedlejsi" onClick={() => setOkno('denni')}><CalendarDays size={20} aria-hidden="true" />Denní život</PrimaryButton>
              <PrimaryButton tone="vedlejsi" onClick={() => setOkno('obtiznost')}><span><span className="block text-sm font-normal text-zinc-400">Obtížnost</span>{OBTIZNOSTI[obtiznost].label}</span></PrimaryButton>
            </div>
            <button type="button" onClick={() => setOkno('scenar')} className="zb-press flex items-center gap-3 w-full rounded-2xl px-4 py-3 text-left" style={{ background: COLORS.plocha2 }}><ScrollText size={20} aria-hidden="true" style={{ flex: 'none' }} /><span className="flex-1 min-w-0"><span className="block text-sm text-zinc-400">Scénář týdne</span><span className="block font-semibold leading-tight">{SCENARE[scenarTydne()].label}</span></span><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none' }} /></button>
            <button type="button" onClick={() => setOkno('vyzva')} className="zb-press text-sm text-zinc-400" style={{ minHeight: 44 }}>{vyzva ? `Výzva: ${VYZVY[vyzva].label}` : 'Přidat životní výzvu'}</button>
          </div>
        </div>
      </div>
      {okno === 'obtiznost' && (
        <Dialog title="Obtížnost" onClose={() => setOkno(null)}>
          <ul className="list-none m-0 px-5 pb-6">{Object.entries(OBTIZNOSTI).map(([key, o]) => <OfferRow key={key} title={o.label} detail={`${o.text} Skóre × ${String(o.skore).replace('.', ',')}.`} action={obtiznost === key ? 'Vybráno' : 'Vybrat'} onClick={() => { setObtiznost(key); setOkno(null); }} />)}</ul>
        </Dialog>
      )}
      {okno === 'denni' && (
        <Dialog title="Denní život" onClose={() => setOkno(null)}>
          <div className="px-5 pb-6">
            <p className="m-0 text-base text-zinc-400">{hezkeDatum(denni.denni)}. Dnes mají všichni stejnou postavu a ve stejných letech potkají stejné události ve světě. Zbytek je na tobě.</p>
            <div className="flex items-center gap-4 my-4"><Avatar gender={denni.gender} age={0} look={denni.look} mood={90} size={76} /><p className="m-0"><span className="block text-xl font-semibold">{denni.firstName} {denni.lastName}</span><span className="block text-base text-zinc-400">{denni.city.name}, {denni.people[0].job} a {denni.people[1].job}</span></p></div>
            <InfoRow label="Tvůj dnešní rekord">{denniRekord[denni.denni] || 'zatím žádný'}</InfoRow>
            <InfoRow label="Obtížnost">{OBTIZNOSTI.normalni.label}</InfoRow>
            <div className="mt-4"><PrimaryButton onClick={() => onStart(denni)}>Žít dnešní život</PrimaryButton></div>
          </div>
        </Dialog>
      )}
      {okno === 'scenar' && <ScenarioDialog sbirka={sbirka} onStart={onStart} onClose={() => setOkno(null)} />}
      {okno === 'postava' && <CharacterEditor candidate={candidate} onChange={setCandidate} onClose={() => setOkno(null)} />}
      {okno === 'vyzva' && <Dialog title="Životní výzva" onClose={() => setOkno(null)}><div className="px-5 pb-6"><ChallengePicker value={vyzva} onChange={(key) => { setVyzva(key); setOkno(null); }} /></div></Dialog>}
    </div>
  );
}

export default function App() {
  const [filtr, setFiltr] = useState(null);
  const [game, setGameState] = useState(loadGame);
  const [sbirka, setSbirka] = useState(() => nacti(COLLECTION_KEY, PRAZDNA_SBIRKA()));
  const [nastaveni, setNastaveni] = useState(() => nacti(SETTINGS_KEY, { zvuk: true, vibrace: true, rady: true, chvile: true, hlas: true, hvezdy: false, videno: [], oblibene: [] }));
  const [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text) => setToast({ text, id: newId() }), []);

  // Každá změna života projde sbírkou úspěchů, uloží ji a ozve se
  const setGame = (stav, druh = 'volba') => {
    const srovnany = stav && srovnejLidi(stav);
    const next = nastaveni.chvile ? zachytChvile(game, srovnany) : srovnany;
    const zapis = zapisDoSbirky(sbirka, next);
    if (zapis.sbirka !== sbirka) { setSbirka(zapis.sbirka); uloz(COLLECTION_KEY, zapis.sbirka); }
    if (zapis.nove.length) showToast(zapis.nove.length > 1 ? `${zapis.nove[0]} a další ${zapis.nove.length - 1}` : zapis.nove[0]);
    const hraChvile = next && next.chvile.length && !(game && game.chvile.length) && !(next.pending && next.pending.result);
    if (!hraChvile) prehraj(next && next.dead && game && !game.dead ? 'konec' : zapis.nove.length ? 'uspech' : druh, nastaveni);
    setGameState(zapis.g);
  };
  const zmenNastaveni = (next) => { setNastaveni(next); uloz(SETTINGS_KEY, next); prehraj('volba', next); };
  const vyber = (i) => {
    const next = resolveChoice(game, i);
    const { changes } = next.pending.result;
    const dojem = changes.reduce((sum, c) => sum + (c.jenText ? 1 : Math.sign(c.delta) * (c.spatne ? -1 : 1)), 0);
    setGame(next, dojem >= 0 ? 'dobre' : 'spatne');
  };

  useEffect(() => {
    if (game && !saveGame(game)) showToast('Prohlížeč nedovolil hru uložit.');
  }, [game, showToast]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const closeSheet = () => setSheet(null);
  const [okno, zalozka] = (sheet || '').split(':');
  const chvile = game && !sheet && !game.dead && game.chvile.length > 0 && !(game.pending && game.pending.result);
  const rada = game && nastaveni.rady && !game.dead ? [...PRUVODCE].reverse().find((x) => x.kdy(game) && !nastaveni.videno.includes(x.id)) : null;
  const napad = game && nastaveni.hlas && !chvile && !rada && !nejhorsiNemoc(game) ? hlasTed(game) : null;
  // Přečtením novější rady odpadnou i ty starší, které už nejsou potřeba
  const radaPrectena = (id) => zmenNastaveni({ ...nastaveni, videno: [...new Set([...nastaveni.videno, ...PRUVODCE.slice(0, PRUVODCE.findIndex((x) => x.id === id) + 1).filter((x) => x.kdy(game)).map((x) => x.id)])] });
  const zestarni = () => { setSheet(null); setGame(ageUp(game), 'rok'); };
  const restart = () => { clearSave(); setSheet(null); setGameState(null); };
  const manualSave = () => { showToast(saveGame(game) ? 'Hra je uložená.' : 'Prohlížeč nedovolil hru uložit.'); setSheet(null); };
  const prijmout = (key, zaklad = game) => {
    setGame(prijmiNapad(zaklad, key));
    setSheet(NAPADY[key].okno || null);
  };
  const krok = (k) => act((g) => udelejKrok(g, k));
  const jakoLoni = () => {
    const next = zopakujRok(game);
    const hotovo = next.yearly.kroky.length - game.yearly.kroky.length;
    showToast(`Zopakováno: ${hotovo} z ${game.loni.length}${next.opakovani.length ? ', zbytek po téhle události' : ''}`);
    setGame(next);
  };
  const oblibenost = {
    oblibene: nastaveni.oblibene,
    hvezdy: nastaveni.hvezdy,
    prepni: (k) => {
      const ma = nastaveni.oblibene.some((x) => klicKroku(x) === klicKroku(k));
      zmenNastaveni({ ...nastaveni, oblibene: ma ? nastaveni.oblibene.filter((x) => klicKroku(x) !== klicKroku(k)) : [...nastaveni.oblibene, k].slice(-12) });
      showToast(ma ? 'Odebráno z rychlé lišty.' : 'Přidáno do rychlé lišty.');
    },
  };
  const act = (fn) => { setGame(fn(game)); setSheet(null); };
  const schoolAndWork = {
    school: (k) => krok({ t: 'skola', k }),
    dropOut: () => act(dropOut),
    returnToSchool: () => act(returnToSchool),
    extend: () => act(startExtension),
    university: (key, dalkove) => act((g) => applyToUniversity(g, key, dalkove)),
    kurz: (key) => act((g) => udelejKurz(g, key)),
    akce: (k) => krok({ t: 'akce', k }),
    interview: (id) => act((g) => applyForJob(g, id)),
    work: (k) => krok({ t: 'prace', k }),
    promotion: () => act(askPromotion),
    quit: () => act(quitJob),
  };
  const relations = {
    interact: (id, k) => krok({ t: 'vztah', k, id }),
    blizci: () => krok({ t: 'blizci' }),
    partner: (key) => (key === 'rande' ? krok({ t: 'rande' }) : act((g) => startPartnerStep(g, key))),
    breakUp: () => act(breakUp),
    dating: (key) => setGame(openDating(game, key)),
    askOut: (id) => act((g) => askOut(g, id)),
    adopt: () => act(adopt),
    podnikni: (id, key) => act((g) => podnikni(g, id, key)),
    spolecne: (id, key) => act((g) => spolecne(g, id, key)),
    akce: (k) => krok({ t: 'akce', k }),
  };
  const property = {
    move: (key) => act((g) => moveTo(g, key)),
    buyCar: (offer) => act((g) => buyCar(g, offer)),
    repairCar: (id) => act((g) => repairCar(g, id)),
    sellCar: (id) => act((g) => sellCar(g, id)),
    drivingSchool: () => act(takeDrivingSchool),
    buyHome: (key, onCredit) => act((g) => buyProperty(g, key, onCredit)),
    moveHome: (id) => act((g) => moveIntoProperty(g, id)),
    hledatNajemnika: (id) => setGame(hledejNajemnika(game, id)),
    nastehovat: (id, kdo, uroven) => setGame(nastehujNajemnika(game, id, kdo, uroven)),
    ukoncitNajem: (id) => setGame(ukonciNajem(game, id)),
    cenaNajmu: (id, uroven) => setGame(nastavNajem(game, id, uroven)),
    spravce: () => setGame(prepniSpravce(game)),
    koupitPozemek: (id, najem) => setGame(ziskejPozemek(game, id, najem)),
    prodatPozemek: (id) => act((g) => prodejPozemek(g, id)),
    vyuzit: (id, key) => setGame(vyuzij(game, id, key)),
    naplanovat: (id, typ, styl) => setGame(naplanuj(game, id, typ, styl)),
    zrusitPlan: (id) => setGame(zrusPlan(game, id)),
    povoleni: (id, jak) => (jak === 'urad' ? act((g) => vyridPovoleni(g, id, jak)) : setGame(vyridPovoleni(game, id, jak))),
    stavet: (id, zpusob, uver) => setGame(zacniStavet(game, id, zpusob, uver)),
    renovate: (id, kdo) => act((g) => renovate(g, id, kdo)),
    vybavit: (id, key) => act((g) => vybav(g, id, key)),
    doplnek: (key) => act((g) => kupDoplnek(g, key)),
    sellHome: (id) => act((g) => sellProperty(g, id)),
    investovat: (key, castka) => setGame(investuj(game, key, castka)),
    poridPasivni: (key) => act((g) => poridPasivni(g, key)),
    zrusPasivni: (key) => act((g) => zrusPasivni(g, key)),
    zalozit: (typ) => act((g) => zalozFirmu(g, typ)),
    cenik: (key) => setGame(nastavCenik(game, key)),
    prodatFirmu: () => act(prodejFirmu),
    akce: (k) => krok({ t: 'akce', k }),
  };
  const activities = {
    activity: (k) => krok({ t: 'aktivita', k }),
    mesto: (name) => act((g) => prestehuj(g, name)),
    move: (key) => act((g) => moveTo(g, key)),
    sidlo: (id) => act((g) => zvolSidlo(g, id)),
    predatFirmu: (id) => act((g) => predejFirmu(g, id)),
    zavet: (komu) => act((g) => sepisZavet(g, komu)),
    doctor: (id) => act((g) => seeDoctor(g, id)),
    checkup: () => krok({ t: 'prohlidka' }),
    lottery: (key) => act((g) => playLottery(g, key)),
    crime: (key) => act((g) => startCrime(g, key)),
    prison: (key) => act((g) => doPrisonAction(g, key)),
    akce: (k) => krok({ t: 'akce', k }),
    interview: (id) => act((g) => applyForJob(g, id)),
    pripad: () => act(vezmiPripad),
    specializace: (key) => act((g) => zvolSpecializaci(g, key)),
    volit: (typ, key) => setGame(hlasuj(game, typ, key)),
    kandidovat: (typ) => act((g) => kandiduj(g, typ)),
    strana: (key) => act((g) => vstupDoStrany(g, key)),
    tema: (key) => setGame(zvolTema(game, key)),
    mise: () => act(naMisi),
    utvar: (key) => act((g) => prevelet(g, key)),
    slava: (key) => act((g) => zacniSlavu(g, key)),
    konecSlavy: () => act(ukonciSlavu),
    poridit: (druh) => act((g) => porid(g, druh)),
    pecovat: (id, key) => setGame(pecuj(game, id, key)),
    vyzva: (key) => setGame({ ...game, vyzva: key }),
    odjet: (key) => act((g) => odstehujSe(g, key)),
    navrat: () => act(navratDomu),
    zalovat: (key) => act((g) => zazaluj(g, key)),
    pojistit: (key) => setGame(prepniPojisteni(game, key)),
  };

  return (
    <Oblibene.Provider value={oblibenost}>
    <div className="zb-app flex justify-center h-screen" style={{ height: '100dvh', background: COLORS.pozadi, color: COLORS.text }}>
      <style>{GLOBAL_CSS}</style>
      <div className="relative w-full h-full flex flex-col overflow-hidden" style={{ maxWidth: 480, boxShadow: `0 0 0 1px ${COLORS.linka}` }}>
        {!game ? <StartScreen onStart={(g) => setGame(g, 'dobre')} onCollection={() => setSheet('sbirka')} denniRekord={sbirka.denni} sbirka={sbirka} /> : (
          <>
            <Header game={game} onMenu={() => setSheet('menu')} />
            <Upozorneni game={game} rada={rada} onSeen={radaPrectena} onDoctor={() => setSheet('aktivity:k-zdravi')} />
            <Journal key={game.generace} log={game.log} funkce={Boolean(game.politika.funkce)} filtr={filtr} onFiltr={setFiltr}>
              {napad && <HlasKarta key={`${game.age}-${napad.key}`} napad={napad} onPrijmout={() => prijmout(napad.key)} onOdmitnout={() => setGame(odmitniNapad(game, napad.key))} />}
            </Journal>
            {!game.dead && <QuickBar game={game} onKrok={krok} onRok={jakoLoni} />}
            <StatsPanel key={`${game.generace}-${game.firstName}`} stats={game.stats} />
            <BottomNav skola={game.age < 15 || studentDenni(game)} onOpen={setSheet} onAge={() => (game.nemoci.length && !game.vezeni && hroziSmrt(game) ? setSheet('varovani') : zestarni())} disabled={Boolean(game.pending || game.dead || chvile)} vek={game.age} />
            {sheet === 'varovani' && <VarovaniSheet game={game} onClose={closeSheet} onDoctor={() => setSheet('aktivity:k-zdravi')} onRisk={zestarni} />}
            {okno === 'skola' && <SchoolSheet game={game} zalozka={zalozka} onClose={closeSheet} on={schoolAndWork} />}
            {okno === 'majetek' && <PropertySheet game={game} zalozka={zalozka} onClose={closeSheet} on={property} />}
            {okno === 'vztahy' && <RelationsSheet game={game} zalozka={zalozka} onClose={closeSheet} on={relations} />}
            {okno === 'aktivity' && <ActivitiesSheet game={game} zalozka={zalozka} onClose={closeSheet} on={activities} />}
            {sheet === 'menu' && <MenuSheet onClose={closeSheet} onSave={manualSave} onOverview={() => setSheet('prehled')} onReset={restart} onTree={() => setSheet('rodokmen')} onCollection={() => setSheet('sbirka')} onFiltr={() => { setFiltr('vse'); setSheet(null); }} nastaveni={nastaveni} onNastaveni={zmenNastaveni} />}
            {sheet === 'rodokmen' && <FamilyTreeSheet game={game} onClose={closeSheet} />}
            {sheet === 'prehled' && <OverviewSheet game={game} onClose={closeSheet} />}
            {chvile && <VelkaChvile key={game.chvile[0].id} game={game} hlas={nastaveni.hlas} nastaveni={nastaveni} onClose={() => setGame(zavriChvili(game))} onNapad={(key) => prijmout(key, zavriChvili(game))} />}
            {!sheet && !chvile && game.pending && <EventModal game={game} onChoose={vyber} onClose={() => setGame(closeEvent(game))} />}
            {!sheet && !game.pending && game.dead && <Graveyard game={game} rekord={game.denni ? sbirka.denni[game.denni] : 0} onRestart={restart} onContinue={(id) => setGame(continueAsChild(game, id), 'dobre')} onToast={showToast} />}
          </>
        )}
        {sheet === 'sbirka' && <CollectionSheet sbirka={sbirka} onClose={closeSheet} />}
        {toast && <div key={toast.id} role="status" className="zb-up absolute left-4 right-4 z-30 rounded-2xl px-4 py-3 text-center text-base font-semibold" style={{ top: 16, background: COLORS.text, color: COLORS.pozadi }}>{toast.text}</div>}
      </div>
    </div>
    </Oblibene.Provider>
  );
}
