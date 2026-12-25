import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity, ArrowLeft, Baby, Beer, BookOpen, Brain, Briefcase, Cake, Car, Castle, ChevronDown, ChevronRight, Clock, Clover,
  Dices, DoorOpen, Dumbbell, Flame, Flower2, Footprints, Gavel, Gift, GraduationCap, Heart, HeartPulse, Home, Landmark, Library, Lock,
  Menu, PartyPopper, Plus, RotateCcw, Save, ScrollText, Smile, Sparkles, Star, ThumbsUp, Ticket, TrendingUp, Users, Wallet, X,
} from 'lucide-react';

/* =====================================================================================
   1) DATOVÉ KONSTANTY
   ===================================================================================== */

const SAVE_KEY = 'zivotabeh-ulozena-hra';
const SAVE_VERSION = 3;
const EVENT_CHANCE = 0.8;

const COLORS = {
  pozadi: '#0a0a0b', plocha: '#161618', plocha2: '#232327', linka: '#2a2a2e',
  text: '#fafafa', starsi: '#b4b4bb', tlumeny: '#8e8e97',
  zelena: '#4ade80', zelenaPlocha: '#12301f', zluta: '#facc15', cervena: '#ff7a73', cervenaPlocha: '#3a1a1a',
};

const FIRST_NAMES = {
  m: ['Jakub', 'Jan', 'Tomáš', 'Matěj', 'Vojtěch', 'Adam', 'Ondřej', 'Filip', 'David', 'Lukáš', 'Martin', 'Petr',
    'Štěpán', 'Marek', 'Daniel', 'Václav', 'Šimon', 'Dominik', 'Kryštof', 'Antonín', 'Jiří', 'Radek', 'Matyáš'],
  f: ['Eliška', 'Tereza', 'Anna', 'Adéla', 'Karolína', 'Kristýna', 'Natálie', 'Lucie', 'Barbora', 'Veronika', 'Markéta',
    'Kateřina', 'Julie', 'Klára', 'Zuzana', 'Nela', 'Johana', 'Magdaléna', 'Viktorie', 'Šárka', 'Alžběta', 'Denisa', 'Ema', 'Hana'],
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
  prumyslovka: { label: 'Střední průmyslovka', years: 4, exam: 'maturita' },
  uciliste: { label: 'Střední odborné učiliště', years: 3, exam: 'vyucen' },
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
  sibling: (p) => (p.gender === 'm' ? 'Bratr' : 'Sestra'),
  friend: (p) => (p.gender === 'm' ? 'Kamarád' : 'Kamarádka'),
  partner: (p) => (p.gender === 'm' ? 'Partner' : 'Partnerka'),
  ex: (p) => (p.gender === 'm' ? 'Bývalý partner' : 'Bývalá partnerka'),
  child: (p) => (p.gender === 'm' ? 'Syn' : 'Dcera'),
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
const VS_PROGRAMS = {
  informatika: { label: 'Informatika', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 60, text: 'Fakulta informačních technologií. V testu je otázka, kolik žárovek je potřeba na výměnu programátora.' },
  prava: { label: 'Práva', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 68, text: 'Právnická fakulta. Uchazeči v oblecích si před aulou opakují paragrafy a měří se pohledem.' },
  medicina: { label: 'Medicína', years: 6, exam: 'vysoka', title: 'MUDr.', minInt: 76, text: 'Lékařská fakulta. Na jedno místo je sedm uchazečů a všichni už umí latinsky kostru.' },
  ekonomie: { label: 'Ekonomie', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 52, text: 'Vysoká škola ekonomická. Matematika, angličtina a otázka, proč zase zdražilo máslo.' },
  stavebnictvi: { label: 'Stavební inženýrství', years: 5, exam: 'vysoka', title: 'Ing.', minInt: 55, text: 'Stavební fakulta. Deskriptivní geometrie je předmět, o kterém se starší ročníky baví jen šeptem.' },
  pedagogika: { label: 'Učitelství', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 42, text: 'Pedagogická fakulta. Přijímačky zahrnují didaktický test a zkoušku trpělivosti.' },
  filozofie: { label: 'Filozofie a žurnalistika', years: 5, exam: 'vysoka', title: 'Mgr.', minInt: 46, text: 'Filozofická fakulta. Porota se ptá, co jsi {četl|četla} naposledy, a návod k pračce se nepočítá.' },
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
    minEdu: 'vysoka', minInt: 42, obory: ['pedagogika'], plat: 46000, firma: 'ZŠ Komenského',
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

/* --- Bydlení (nájmy za měsíc, ve velkých městech se násobí) --- */
const HOUSING = {
  rodice: { label: 'U rodičů', najem: 0, zivobyti: 3500, pohoda: 0 },
  kolej: { label: 'Vysokoškolská kolej', najem: 3800, zivobyti: 5000, pohoda: 1 },
  pokoj: { label: 'Pokoj ve spolubydlení', najem: 7000, zivobyti: 8000, pohoda: 0 },
  garsonka: { label: 'Pronajatá garsonka', najem: 12000, zivobyti: 9000, pohoda: 2 },
  byt: { label: 'Pronajatý byt 2+kk', najem: 17500, zivobyti: 10000, pohoda: 4 },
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
  vila: { label: 'Vila s bazénem', cena: 21000000, provoz: 260000, radost: 9 },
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
      { w: 3, text: 'V hospodě U Lva máš vlastní hák na kabát a názor na všechno.', fx: { stesti: 8, zdravi: -3, kamarad: 6, kamaradNovy: true } },
      { w: 1, text: 'Prozpíval{|a} jsi celou noc. Ráno sis {slíbil|slíbila}, že nikdy víc. Už podvacáté.', fx: { stesti: 6, zdravi: -6 } },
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
  kapsa: { label: 'Kapesní krádež', hint: 'Malý zisk, menší trest', min: 15, icon: Wallet, trest: [1, 2] },
  auto: { label: 'Krádež auta', hint: 'Slušný zisk, vážný trest', min: 16, icon: Car, trest: [2, 5] },
  banka: { label: 'Vykradení banky', hint: 'Jednou a dost, nebo dlouho sedět', min: 18, icon: Landmark, trest: [7, 14] },
};
const JOBS_BEZ_ZAZNAMU = ['policista', 'ucitel', 'pravnik', 'lekar'];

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
  { label: 'Kriminálník', text: 'Policejní spis by vydal na trilogii.', test: (g) => g.zlociny >= 4 || g.trestLet >= 6 },
  { label: 'Život přetržený v půli', text: 'Příliš brzy a s příliš mnoha plány.', test: (g) => g.age < 45 },
  { label: 'Magnát', text: 'Majetek, o kterém se píše v novinách. Jednou i pravdivě.', test: (g) => netWorth(g) >= 60000000 },
  { label: 'Zachránce životů', text: 'Bílý plášť, noční služby a stovky lidí, kteří díky nim přišli domů.', test: (g) => g.kariera === 'lekar' && g.age > 45 },
  { label: 'Hlava rodu', text: 'U nedělního stolu nikdy nebylo dost židlí.', test: (g) => g.people.filter((p) => p.role === 'child').length >= 4 },
  { label: 'Úspěšný podnikatel', text: 'Peníze uměl tenhle život vydělat, a dokonce i udržet.', zena: 'Úspěšná podnikatelka', test: (g) => netWorth(g) >= 20000000 },
  { label: 'Věčný student', text: 'Víc titulů než volných víkendů.', zena: 'Věčná studentka', test: (g) => g.degrees.length >= 2 },
  { label: 'Smolař', text: 'Chleba padal vždycky máslem dolů. Pak i exekutorovi do kapsy.', zena: 'Smolařka', test: (g) => g.flags.includes('insolvence') || netWorth(g) < -50000 },
  { label: 'Metuzalém', text: 'Přežil{|a} několik režimů, měn i vlastních doktorů.', test: (g) => g.age >= 92 },
  { label: 'Hlas lidu', text: 'Ten chodník u školy tu bude stát ještě dlouho.', test: (g) => g.flags.includes('zastupitel') },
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

const EVENTS = [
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
    id: 'pes-utekl', min: 6, max: 18, title: 'Řízek je pryč',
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
    id: 'cigareta', min: 12, max: 16, title: 'Za tělocvičnou',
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
    id: 'osmnactiny', min: 18, max: 18, title: 'Osmnáctiny',
    text: 'Je to tady: osmnáct. Rodina i kamarádi čekají, jak to oslavíš.',
    choices: [
      volba('Velká oslava v hospodě', vysledek(1, 'Kulečník, dort ve tvaru půllitru a dojemný projev táty. Účet byl taky dojemný.', { stesti: 12, penize: -2500, kamarad: 6, otec: 4, zdravi: -3 })),
      volba('Rodinný oběd', vysledek(1, 'Řízek, bramborový salát a obálka od babičky. „Kup si něco pořádného na sebe.“', { stesti: 6, penize: 5000, matka: 7, otec: 7 })),
      volba('Výlet na Sněžku na východ slunce', vysledek(1, 'Nahoře foukalo tak, že ti uletěla čepice. Ale to slunce stálo za to.', { stesti: 9, zdravi: 6, penize: -400 })),
    ],
  },
  {
    id: 'ridicak', min: 18, max: 18, title: 'Závěrečná jízda',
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
    id: 'prvni-volby', min: 18, max: 18, title: 'První volby',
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
    id: 'prestat-kourit', min: 19, max: 65, opakovat: 5, title: 'Poslední krabička?',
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
    id: 'tridni-sraz', min: 28, max: 55, opakovat: 16, title: 'Třídní sraz',
    text: 'Salónek hospody, jmenovky a bývalý třídní premiant, který teď prodává bazény. Všichni se ptají, co děláš.',
    choices: [
      volba('Říct pravdu', vysledek(1, 'Zjistil{|a} jsi, že každý si o ostatních myslel, že to mají vyřešené. Nemá to nikdo.', { stesti: 9 })),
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
    id: 'kandidatura', min: 28, max: 63, title: 'Kandidátka do zastupitelstva',
    text: 'Místní sdružení „Chodníky pro všechny“ hledá někoho na kandidátku. Plakáty by byly s tvojí tváří.',
    choices: [
      volba('Kandidovat', vysledek((g) => (g.stats.vzhled + g.stats.inteligence) / 2, 'Zvolili tě! Schůze trvají šest hodin, ale chodník u školy je tvoje dílo.', { stesti: 11, inteligence: 4, penize: 24000, flag: 'zastupitel' }),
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
    id: 'stary-rizek', min: 20, max: 36, title: 'Řízek zestárl',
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
  {
    id: 'najemnik', min: 21, max: 90, opakovat: 9, title: 'Nájemník neplatí',
    text: 'Nájem nepřišel už třetí měsíc. Nájemník tvrdí, že čeká na výhru.',
    cond: (g) => g.nemovitosti.some((n) => n.pronajem),
    choices: [
      volba('Domluvit splátky', vysledek(1, 'Zaplatil všechno, jen o rok později. K tomu lahev domácí medoviny.', { penize: -12000, stesti: 3 })),
      volba('Řešit to právně', vysledek(1, 'Soud ti dal za pravdu. Rychlostí šneka a za cenu notebooku.', { penize: -32000, stesti: -5 })),
      volba('Zajít za ním osobně', vysledek((g) => g.stats.inteligence, 'Zjistil{|a} jsi, že přišel o práci, a pomohl{|a} mu ji najít. Platí na den přesně.', { stesti: 9 }),
        vysledek(35, 'Zabarikádoval se i s papouškem. Papoušek je sprostý.', { penize: -20000, stesti: -6 })),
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
];

// Milníky: přijdou v pevně daný čas a mají přednost před náhodnou událostí
const MILESTONES = [
  {
    id: 'vyber-stredni', title: 'Kam po základce?',
    text: 'Základní škola je za tebou a na stole leží přihláška. Kam ji pošleš? O přijetí rozhodne tvůj prospěch.',
    choices: [
      volba('Gymnázium (4 roky, maturita)',
        vysledek((g) => Math.max(3, g.school.prospech * 1.5 - 40), 'Přijali tě na gymnázium! Od září tě čeká latina a existenciální krize.', { stesti: 8, nastup: 'gymnazium' }),
        vysledek((g) => Math.max(3, 90 - g.school.prospech), 'Na gympl to o pár bodů nevyšlo. Přijali tě na průmyslovku, kde měli ještě volno.', { stesti: -6, nastup: 'prumyslovka' })),
      volba('Průmyslovka (4 roky, maturita)',
        vysledek((g) => Math.max(5, g.school.prospech * 1.5), 'Přijali tě na průmyslovku! Pravítko, šuplera a sny o vlastních robotech.', { stesti: 6, nastup: 'prumyslovka' }),
        vysledek((g) => Math.max(1, 45 - g.school.prospech), 'Průmyslovka měla plno. Skončil{|a} jsi na učilišti, a možná to bude ještě výhra.', { stesti: -4, nastup: 'uciliste' })),
      volba('Učiliště (3 roky, výuční list)', vysledek(1, 'Nastupuješ na učiliště. Zlaté české ručičky mají pořád zlaté české ceny.', { stesti: 5, nastup: 'uciliste' })),
      volba('Už žádná škola', vysledek(1, 'Školní docházku máš splněnou a dál studovat nehodláš. Rodiče počítají do deseti.', { stesti: 4, otec: -10, matka: -10, nastup: null })),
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
];

const EVENT_INDEX = Object.fromEntries([...EVENTS, ...MILESTONES].map((e) => [e.id, e]));

/* =====================================================================================
   2) HERNÍ LOGIKA (čisté funkce, bez Reactu)
   ===================================================================================== */

const PRAZDNA_SKOLA = { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 };
const novyRok = () => ({ pohovory: [], interakce: {}, aktivity: [], lekar: [], loterie: {}, vezeni: [], seznamka: null, bazar: makeCarOffers() });
const NOVA_POLE = () => ({
  fronta: [], hleda: null, tehotenstvi: null, auta: [], nemovitosti: [], domov: null, nemoci: [], vezeni: null, zlociny: 0, trestLet: 0, kariera: null, predci: [], generace: 1,
  job: null, housing: 'rodice', degrees: [], yearly: novyRok(), eventAges: {}, bilance: null, pension: 0, lastPlat: 0,
});

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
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
  let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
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
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => (g.gender === 'm' ? m : f))
    .replace(/\{otec\}/g, nameOf('father', 'Táta'))
    .replace(/\{matka\}/g, nameOf('mother', 'Máma'))
    .replace(/\{partner\}/g, nameOf('partner', 'Partner'))
    .replace(/\{dite\}/g, (g.people.find((p) => p.id === (g.pending && g.pending.kdo)) || { firstName: 'Tvoje dítě' }).firstName)
    .replace(/\{kamarad\}/g, nameOf('friend', 'Kamarád'))
    .replace(/\{vmeste\}/g, g.city.where);
}

function createPerson(role, gender, surnamePair, age, relation, extra = {}) {
  const names = age > 20 ? PARENT_NAMES : FIRST_NAMES;
  return {
    id: newId(), role, gender, firstName: extra.firstName || pick(names[gender]), lastName: surnamePair[gender === 'm' ? 0 : 1],
    age, relation, alive: true, job: null, allowance: 0, ...extra,
    look: { skin: pick(SKIN_TONES.slice(0, 4)), hair: pick(HAIR_COLORS), eyes: pick(EYE_COLORS), shirt: pick(SHIRT_COLORS), style: rand(0, 1), beard: Math.random() < 0.4 },
  };
}

function createCharacter() {
  const gender = Math.random() < 0.5 ? 'm' : 'f';
  const surname = pick(SURNAMES);
  const [cityName, cityWhere] = pick(CITIES);
  const motherAge = rand(20, 39);
  const fatherAge = clamp(motherAge + rand(-2, 8), 20, 47);
  const fatherJob = pick(PARENT_JOBS);
  const motherJob = pick(PARENT_JOBS);
  const father = createPerson('father', 'm', surname, fatherAge, rand(50, 95), { job: fatherJob[0], allowance: fatherJob[2] });
  const mother = createPerson('mother', 'f', surname, motherAge, rand(60, 100), { job: motherJob[1], allowance: motherJob[2] });
  const parent = Math.random() < 0.5 ? father : mother;
  const g = {
    version: SAVE_VERSION,
    gender,
    firstName: pick(FIRST_NAMES[gender]),
    lastName: surname[gender === 'm' ? 0 : 1],
    surnamePair: surname,
    city: { name: cityName, where: cityWhere },
    look: { skin: parent.look.skin, hair: parent.look.hair, eyes: parent.look.eyes, shirt: pick(SHIRT_COLORS), style: rand(0, 1), beard: Math.random() < 0.45 },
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
  const born = gender === 'm' ? 'Narodil ses' : 'Narodila ses';
  g.log = [{
    age: 0,
    items: [
      { kind: 'narozeni', text: `${born} ${cityWhere} jako ${g.firstName} ${g.lastName}. V porodnici tě sestřička označila za „${pick(['zdravého řvouna', 'nejhlasitější miminko směny', 'drobka s názorem', 'budoucí celebritu'])}“.` },
      { kind: 'rodina', text: `Tvoje matka je ${mother.firstName} ${mother.lastName}, ${mother.job} (${yearsLabel(mother.age)}).` },
      { kind: 'rodina', text: `Tvůj otec je ${father.firstName} ${father.lastName}, ${father.job} (${yearsLabel(father.age)}).` },
    ],
  }];
  return g;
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
  if (fx.zlocin) next.zlociny += 1;
  if (fx.zatceni) next.fronta = [...next.fronta, `soud:${fx.zatceni}`];
  if (fx.vezeni) next = imprison(next, fx.vezeni);
  if (fx.kamaradNovy && !next.people.some((p) => p.role === 'friend')) {
    const friend = createPerson('friend', next.gender, pick(SURNAMES), next.age, rand(60, 85));
    next.people = [...next.people, friend];
    next = addLog(next, 'rodina', `${friend.firstName} ${friend.lastName}: takhle se jmenuje ${friend.gender === 'm' ? 'tvůj nový nejlepší kamarád' : 'tvoje nová nejlepší kamarádka'}.`);
  }
  if (fx.sourozenecNovy) {
    const sibGender = Math.random() < 0.5 ? 'm' : 'f';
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
  if ((fx.nastup || fx.nastupVs) && pracuje(next)) next = endJob(next, 'Kvůli dennímu studiu opouštíš zaměstnání.');
  if (fx.nastupVs) next.school = { ...PRAZDNA_SKOLA, stage: 'vs', program: fx.nastupVs, prospech: clamp(next.stats.inteligence - 8) };
  if (fx.flag && !next.flags.includes(fx.flag)) next.flags = [...next.flags, fx.flag];
  if (fx.nastup) {
    next.school = { stage: 'ss', program: fx.nastup, year: 1, prospech: clamp(next.school.prospech || next.stats.inteligence), approach: null, attempts: 0 };
  }
  if (fx.nastup === null) next.school = { ...PRAZDNA_SKOLA };
  if (fx.slozenaZkouska) {
    const { exam } = getProgram(next.school.program);
    if (EDUCATION_RANK[exam] > EDUCATION_RANK[next.education]) next.education = exam;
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
  if (next.school.stage === 'vs' && prospech < 24 && Math.random() < 0.55) {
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
  let next = { ...g, people: g.people.map((p) => (p.alive ? { ...p, age: p.age + 1, relation: clamp(p.relation + rand(-2, 1)) } : p)) };
  next.people.forEach((p) => {
    if (!p.alive || p.age < 62) return;

    if (Math.random() < ((p.age - 60) / 100) ** 1.6) {
      next = { ...next, people: next.people.map((q) => (q.id === p.id ? { ...q, alive: false } : q)), stats: { ...next.stats, stesti: clamp(next.stats.stesti - (p.role === 'ex' ? 4 : p.role === 'partner' ? 28 : 18)) } };
      next = addLog(next, 'smrt', `${ROLE_LABELS[p.role](p)} ${p.firstName} ${p.lastName}: smutná zpráva, úmrtí ve věku ${yearsGen(p.age)}.`);
    }
  });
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
  if (g.flags.includes('pes')) s.stesti = clamp(s.stesti + 1);
  return { ...g, stats: s };
}

/* --- Práce, studium a peníze --- */
const maRodice = (g) => g.people.some((p) => (p.role === 'father' || p.role === 'mother') && p.alive);
const getProgram = (key) => PROGRAMS[key] || VS_PROGRAMS[key];
const schoolActions = (g) => (g.school.stage === 'vs' ? STUDY_ACTIONS_VS : SCHOOL_ACTIONS);
const studentDenni = (g) => g.school.stage !== 'zadna';
const bydliSam = (g) => g.housing !== 'rodice';

function jobTitle(g, job = g.job) {
  const step = JOBS[job.id].zebricek[job.level];
  return step[g.gender === 'm' ? 0 : 1];
}

const academicTitle = (g) => (g.degrees.length ? VS_PROGRAMS[g.degrees[g.degrees.length - 1]].title : '');
const fullName = (g) => `${academicTitle(g)} ${g.firstName} ${g.lastName}`.trim();

// Roční čistá mzda a odvody z hrubé měsíční mzdy
function yearlyPay(jobId, grossMonthly) {
  const gross = grossMonthly * 12;
  if (JOBS[jobId].brigada) return { gross, tax: 0, net: gross };
  const income = Math.min(gross, TAX.hranice) * TAX.sazba + Math.max(0, gross - TAX.hranice) * TAX.vyssiSazba;
  const tax = Math.round(gross * TAX.pojisteni + Math.max(0, income - TAX.sleva));
  return { gross, tax, net: gross - tax };
}

const monthlyNet = (g) => (g.job ? Math.round(yearlyPay(g.job.id, g.job.plat).net / 12) : 0);
const rentOf = (g, key) => Math.round((HOUSING[key].najem * (key === 'kolej' ? 1 : RENT_FACTOR[g.city.name] || 1)) / 100) * 100;

// Důvod, proč na práci nejde dosáhnout. Prázdný výsledek znamená, že se hráč může hlásit.
function jobBlocker(g, id) {
  const job = JOBS[id];
  const minAge = job.minAge || (job.brigada ? 15 : job.minEdu === 'vyucen' ? 17 : 18);
  if (g.job && g.job.id === id) return 'Tady už pracuješ';
  if (g.age >= RETIREMENT_AGE) return 'Jsi v důchodu';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.flags.includes('trestany') && JOBS_BEZ_ZAZNAMU.includes(id)) return 'Vyžaduje čistý rejstřík';
  if (g.age < minAge) return `Až od ${minAge} let`;
  if (!job.brigada && studentDenni(g)) return 'Při denním studiu to nejde';
  if (EDUCATION_RANK[g.education] < EDUCATION_RANK[job.minEdu]) return `Chybí vzdělání: ${EDUCATION_LABELS[job.minEdu].toLowerCase()}`;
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
  return {
    id: `pohovor:${id}`, title: 'Pohovor', stitek: `${job.firma}`, text: `Hlásíš se na pozici „{${job.zebricek[0][0]}|${job.zebricek[0][1]}}“. Personalistka se nakloní přes stůl: ${job.otazka}`,
    choices: job.odpovedi.map(([label, chance]) => volba(label,
      vysledek((g) => clamp(chance + (g.stats.inteligence - job.minInt) / 5 - 5, 5, 97), `Vzali tě! ${job.firma} má novou posilu a ty nástupní plat ${formatKc(job.plat)} hrubého.`, { stesti: 8, prace: id }),
      vysledek((g) => 100 - clamp(chance + (g.stats.inteligence - job.minInt) / 5 - 5, 5, 97), 'Personalistka si něco zapsala, usmála se a řekla: „My se vám ozveme.“ Neozvali se.', { stesti: -5, odmitnuto: id }))),
  };
}

function admissionEvent(key) {
  const prog = VS_PROGRAMS[key];
  const chance = (bonus) => (g) => clamp(50 + (g.stats.inteligence - prog.minInt) * 2.2 + bonus, 4, 97);
  const outcomes = (bonus, luck) => [
    vysledek(chance(bonus), `Přijali tě! Obor ${prog.label}, začínáš v září.${luck}`, { stesti: 11, nastupVs: key }),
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
  if (kind === 'porod') return birthEvent(key);
  if (kind === 'soud' && CRIMES[key]) return trialEvent(key);
  if (kind === 'pohovor' && JOBS[key]) return interviewEvent(key);
  if (kind === 'prijimacky' && VS_PROGRAMS[key]) return admissionEvent(key);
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
  if (g.degrees.includes(key)) return 'Vystudováno';
  if (g.age > 60) return 'Přijímají do 60 let';
  if (g.yearly.prijimacky) return 'Letos už jsi přijímačky zkusil{|a}';
  return '';
}

function applyToUniversity(g, key) {
  if (!isFree(g) || vsBlocker(g, key)) return g;
  return { ...g, yearly: { ...g.yearly, prijimacky: true }, pending: { eventId: `prijimacky:${key}`, result: null } };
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

const canBePromoted = (g) => Boolean(g.job) && g.job.level < JOBS[g.job.id].zebricek.length - 1;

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
  const chance = ((g.job.vykon - 25) / 90) * Math.min(1, 0.5 + g.job.letNaPozici * 0.2);
  if (Math.random() < chance) return promote(next);
  return applyEffects(addLog(next, 'prace', pick(['Šéf řekl, že na povýšení „teď není ten správný kvartál“.', 'Povýšení nevyšlo. Místo něj máš novou zodpovědnost za skartovačku.'])), { stesti: -6, vykon: -4 }).g;
}

function endJob(g, text, severance = 0) {
  if (!g.job) return g;
  const amount = Math.round((monthlyNet(g) * severance) / 100) * 100;
  let next = { ...g, lastPlat: JOBS[g.job.id].brigada ? g.lastPlat : g.job.plat, job: null, money: g.money + amount };
  if (text) next = addLog(next, 'prace', text);
  if (amount) next = addLog(next, 'penize', `Na odstupném jsi ${g.gender === 'm' ? 'dostal' : 'dostala'} ${formatKc(amount)}.`);
  return next;
}

const quitJob = (g) => (isFree(g) && g.job ? endJob(g, fill(`{Dal|Dala} jsi výpověď (${JOBS[g.job.id].firma}). Kolegové ti podepsali přání s kočkou.`, g)) : g);

function housingBlocker(g, key) {
  if (g.housing === key) return 'Tady bydlíš';
  if (key === 'vlastni') return 'Vyžaduje vlastní nemovitost';
  if (g.age < 18) return 'Až od 18 let';
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.yearly.stehovani) return 'Letos už ses {stěhoval|stěhovala}';
  if (key === 'rodice' && !maRodice(g)) return 'Rodiče už nežijí';
  if (key === 'kolej' && g.school.stage !== 'vs') return 'Jen pro studenty VŠ';
  if (g.money < rentOf(g, key)) return `Chybí na kauci ${formatKc(rentOf(g, key))}`;
  return '';
}

function moveTo(g, key) {
  if (!isFree(g) || housingBlocker(g, key)) return g;
  const deposit = rentOf(g, key);
  const next = { ...g, housing: key, domov: null, money: g.money - deposit, yearly: { ...g.yearly, stehovani: true } };
  return addLog(next, 'penize', key === 'rodice'
    ? 'Stěhuješ se zpátky k rodičům. Plyšáci tam pořád sedí na posteli.'
    : `Stěhování! Nové bydlení: ${HOUSING[key].label.toLowerCase()}. ${key === 'kolej' ? 'První platba' : 'Kauce'} ${formatKc(deposit)}.`);
}

// Sestaví roční bilanci: seznam příjmů a výdajů, kladná čísla v obou sloupcích
function computeBudget(g) {
  const prijmy = [];
  const vydaje = [];
  const parents = g.people.filter((p) => (p.role === 'father' || p.role === 'mother') && p.alive);
  const student = g.school.stage !== 'zadna';
  const round = (n) => Math.round(n / 10) * 10;

  if (g.age >= 6 && (g.age <= 18 || (student && g.age <= 26))) {
    const base = parents.reduce((sum, p) => sum + (p.allowance * p.relation) / 100, 0) / 2;
    const amount = g.age <= 18 ? round(base * (0.35 + g.age / 14)) : round(base * 12);
    if (amount > 0) prijmy.push([g.age <= 18 ? 'Kapesné' : 'Podpora od rodičů', amount]);
  }
  let net = 0;
  if (g.job) {
    const pay = yearlyPay(g.job.id, g.job.plat);
    net = pay.net;
    prijmy.push(['Hrubá mzda', pay.gross]);
    if (pay.tax) vydaje.push(['Daň a pojištění', pay.tax]);
  } else if (g.pension && !g.vezeni) {
    net = g.pension * 12;
    prijmy.push(['Důchod', net]);
  } else if (g.age > 18 && !student && !g.vezeni) {
    prijmy.push(['Dávky z úřadu práce', 78000]);
  }
  const shared = partnerShare(g);
  if (shared && !g.vezeni) prijmy.push(['Příspěvek partnera', shared]);
  const letted = g.nemovitosti.filter((n) => n.pronajem).reduce((sum, n) => sum + rentIncome(n), 0);
  if (letted) prijmy.push(['Od nájemníků', letted]);
  const payments = g.nemovitosti.reduce((sum, n) => sum + (n.hypoteka ? n.hypoteka.splatka : 0), 0);
  if (payments) vydaje.push(['Splátky hypotéky', payments]);
  if (g.nemovitosti.length) vydaje.push(['Energie a údržba domu', g.nemovitosti.reduce((sum, n) => sum + (n.pronajem ? round(PROPERTIES[n.typ].provoz * 0.3) : PROPERTIES[n.typ].provoz), 0)]);
  if (g.auta.length) vydaje.push(['Provoz aut', g.auta.reduce((sum, c) => sum + CARS[c.model].provoz, 0)]);
  const kids = zijici(g, 'child').filter((p) => p.age < 19);
  const alimony = kids.filter((p) => p.vyzivne).length;
  if (kids.length - alimony) vydaje.push(['Péče o děti', (kids.length - alimony) * 58000]);
  if (alimony) vydaje.push(['Výživné', alimony * 66000]);

  if (g.age > 18 && !g.vezeni) {
    const home = HOUSING[g.housing];
    const rent = rentOf(g, g.housing) * 12;
    if (rent) vydaje.push([g.housing === 'kolej' ? 'Kolej' : 'Nájem', rent]);
    if (bydliSam(g) || !student) vydaje.push(['Jídlo a domácnost', home.zivobyti * 12]);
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
  if (next.money < -400000 && (next.auta.length || next.nemovitosti.length)) next = forcedSale(next);
  if (next.money < -400000) {
    next = applyEffects({ ...next, money: 0, domov: null, housing: maRodice(next) ? 'rodice' : 'pokoj' }, { stesti: -25, zdravi: -5, flag: 'insolvence' }).g;
    return addLog(next, 'penize', 'Dluhy přerostly přes hlavu. Soud schválil oddlužení, přišel exekutor a odnesl i toustovač. Začínáš od nuly.');
  }
  if (next.money < 0) next = applyEffects(next, { stesti: -5 }).g;
  return next;
}

function advanceHousing(g) {
  if (g.vezeni) return g;
  let next = g;
  if ((next.housing === 'kolej' && next.school.stage !== 'vs') || (next.housing === 'rodice' && !maRodice(next) && next.age >= 18)) {
    const target = maRodice(next) ? 'rodice' : 'pokoj';
    next = addLog({ ...next, housing: target }, 'penize', `${next.housing === 'kolej' ? 'Na koleji ti skončil nárok na pokoj' : 'V bytě po rodičích nejde zůstat'}. Nové bydlení: ${HOUSING[target].label.toLowerCase()}.`);
  }
  if (next.age > 18) {
    const bonus = HOUSING[next.housing].pohoda - (next.housing === 'rodice' && next.age > 28 ? 3 : 0);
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
    if (g.age <= 18 || g.pension || g.vezeni || studentDenni(g)) return g;
    return { ...g, stats: { ...g.stats, stesti: clamp(g.stats.stesti - 4) } };
  }
  const { job } = g;
  const vykon = clamp(Math.round(job.vykon + (45 - job.vykon) * 0.12 + (g.stats.inteligence - 50) / 20 + rand(-4, 4)));
  const plat = Math.round((job.plat * (1.004 + vykon / 8000)) / 100) * 100;
  const next = { ...g, job: { ...job, vykon, plat, roky: job.roky + 1, letNaPozici: job.letNaPozici + 1, approach: null } };
  if (vykon < 22 && Math.random() < 0.55) {
    return applyEffects(endJob(next, `${JOBS[job.id].firma} se s tebou rozloučila. Důvod: „nesoulad s tempem firmy“.`, 1), { stesti: -12 }).g;
  }
  if (canBePromoted(next) && vykon >= 72 && next.job.letNaPozici >= 3 && Math.random() < 0.3) return promote(next);
  return next;
}

const availableEvents = (g) => EVENTS.filter((e) => g.age >= e.min && g.age <= e.max && Boolean(e.vezeni) === Boolean(g.vezeni) && (!e.dite || zijici(g, 'child').some(e.dite)) && (!g.usedEvents.includes(e.id) || (e.opakovat && g.age - (g.eventAges[e.id] ?? g.age) >= e.opakovat)) && (!e.cond || e.cond(g)));

// Povinné události (porod, soud, rozvod) čekají ve frontě a otevírají se jedna po druhé
function openNext(g) {
  const [eventId, ...fronta] = g.fronta;
  if (eventId === 'rozvod' && !getPartner(g)) return { ...g, fronta };
  return { ...g, fronta, pending: { eventId, result: null } };
}

function ageUp(g) {
  if (g.dead || g.pending) return g;
  let next = { ...g, age: g.age + 1, yearly: novyRok() };
  next = { ...next, log: [...next.log, { age: next.age, items: [] }] };
  next = advancePeople(next);
  next = advanceRelations(next);
  next = advanceStats(next);
  next = advanceHealth(next);
  next = advanceFinance(next);
  next = advanceAssets(next);
  next = advanceWork(next);
  next = advanceSchool(next);
  next = advanceHousing(next);
  next = advancePrison(next);
  next = checkDeath(next);
  if (!next.dead && next.age > 65 && Math.random() < ((next.age - 60) / 60) ** 3) {
    next = addLog({ ...next, dead: { age: next.age, cause: 'stáří' }, pending: null }, 'smrt', fill('Usnul{|a} jsi v křesle u televize a už ses neprobudil{|a}. Příčina: stáří.', next));
  }
  if (next.dead) return { ...next, pending: null };
  if (next.pending) return next;
  if (next.fronta.length) return openNext(next);

  const pool = availableEvents(next);
  if (pool.length && Math.random() < EVENT_CHANCE) {
    const event = pick(pool);
    return { ...next, pending: { eventId: event.id, result: null, kdo: event.dite ? pick(zijici(next, 'child').filter(event.dite)).id : null } };
  }
  if (next.vezeni) return next;
  const group = QUIET_YEARS.find((q) => next.age >= q.min && next.age <= q.max);
  next = addLog(next, 'klid', fill(pick(group.lines), next));
  return next;
}

function resolveChoice(g, choiceIndex) {
  if (!g.pending || g.pending.result) return g;
  const event = getEvent(g.pending.eventId);
  const choice = event.choices[choiceIndex];
  const outcome = pickWeighted(choice.outcomes, g);
  const text = fill(outcome.text, g);
  const kind = event.id.startsWith('pohovor:') ? 'prace' : /^(soud:|zlocin-)/.test(event.id) ? 'zlocin' : event.id.startsWith('porod:') ? 'rodina' : 'udalost';
  let next = addLog(g, kind, `${event.title}${/[?!]$/.test(event.title) ? '' : ':'} ${text}`);
  const applied = applyEffects(next, outcome.fx);
  next = applied.g;
  next = {
    ...next,
    decisions: g.decisions + 1,
    usedEvents: EVENTS.includes(event) && !g.usedEvents.includes(event.id) ? [...g.usedEvents, event.id] : g.usedEvents,
    eventAges: EVENTS.includes(event) ? { ...g.eventAges, [event.id]: g.age } : g.eventAges,
    pending: { ...g.pending, result: { choice: fill(choice.label, g), text, changes: applied.changes } },
  };
  return checkDeath(next);
}

function closeEvent(g) {
  if (!g.pending || !g.pending.result) return g;
  const next = { ...g, pending: null };
  return next.dead || !next.fronta.length ? next : openNext(next);
}

function doSchoolAction(g, actionKey) {
  if (g.dead || g.pending || g.school.stage === 'zadna' || g.school.approach) return g;
  const outcome = pickWeighted(schoolActions(g)[actionKey].outcomes, g);
  let next = applyEffects(addLog(g, 'skola', fill(outcome.text, g)), outcome.fx).g;
  next = { ...next, school: { ...next.school, approach: actionKey } };
  if (actionKey === 'zaskolu' && next.school.stage === 'ss' && next.school.prospech < 25 && Math.random() < 0.4) {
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
const updatePerson = (g, id, change) => ({ ...g, people: g.people.map((p) => (p.id === id ? { ...p, ...change } : p)) });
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
    if (Math.random() * 100 < person.relation - 25) {
      const amount = Math.max(50, Math.round((person.allowance * (g.age < 18 ? 0.4 : 3) * (0.6 + Math.random())) / 50) * 50);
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
  if (Math.random() * 100 < matchChance(g, person)) {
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
    if (Math.random() < chance) return addLog(applyEffects({ ...next, tehotenstvi: { druhyRodic: p.id } }, { stesti: 12, partner: 6 }).g, 'laska', 'Dvě čárky na testu! Příští rok vás bude víc.');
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
  const from = other && Math.random() < 0.5 ? other.look : g.look;
  return otherId ? { ...child, look: { ...child.look, skin: from.skin, hair: from.hair, eyes: from.eyes } } : child;
}

const pickChildNames = (g, gender) => {
  const taken = g.people.map((p) => p.firstName).concat(g.firstName);
  return FIRST_NAMES[gender].filter((n) => !taken.includes(n)).sort(() => Math.random() - 0.5).slice(0, 3);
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
  if (Math.random() > 0.55 + (spolu(g) ? 0.15 : 0)) return addLog(applyEffects(next, { stesti: -7 }).g, 'rodina', 'Adopční řízení letos nevyšlo. Úřednice řekla, ať to nevzdáváš.');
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
    const fields = Object.keys(VS_PROGRAMS).filter((k) => c.inteligence >= VS_PROGRAMS[k].minInt);
    if (maturita && fields.length && Math.random() < 0.75) {
      c = { ...c, obor: pick(fields) };
      text = `{jmeno} [odmaturoval|odmaturovala] a jde studovat vysokou školu, obor ${VS_PROGRAMS[c.obor].label}.`;
    } else {
      c = { ...c, jobId: pick(maturita ? ['urednik', 'ucetni', 'policista', 'makler', 'grafik', 'pokladni'] : ['kuchar', 'automechanik', 'instalater', 'skladnik']) };
      text = `{jmeno} má po škole a nastupuje do práce: ${JOBS[c.jobId].zebricek[0][c.gender === 'm' ? 0 : 1].toLowerCase()}.`;
    }
  }
  if (c.obor && !c.jobId && c.age >= 25) {
    const match = Object.keys(JOBS).filter((id) => (JOBS[id].obory || []).includes(c.obor));
    c = { ...c, vzdelani: 'vysoka', jobId: match[0] || 'manazer' };
    text = `{jmeno} má diplom a první opravdovou práci: ${JOBS[c.jobId].zebricek[0][c.gender === 'm' ? 0 : 1].toLowerCase()}.`;
  }
  return { child: c, text: text && fillPerson(text, c) };
}

function personJob(p) {
  if (p.role === 'child' || p.jobId) {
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
    next = updatePerson(next, partner.id, { relation });
    if (relation < 18 && Math.random() < 0.5) {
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
const cityPrice = (g, key) => Math.round((PROPERTIES[key].cena * (CITY_PRICES[g.city.name] || 1) * (1 + 0.012 * Math.max(0, g.age - 18))) / 10000) * 10000;
const carValue = (car) => Math.round((CARS[car.model].cena * car.zachovalost * (0.35 + (0.65 * car.stav) / 100)) / 1000) * 1000;
const propertyValue = (n) => Math.round((n.hodnota * (0.7 + (0.3 * n.stav) / 100)) / 1000) * 1000;
const equity = (n) => propertyValue(n) - (n.hypoteka ? n.hypoteka.zbyva : 0);

function netWorth(g) {
  return g.money + g.auta.reduce((sum, c) => sum + carValue(c), 0) + g.nemovitosti.reduce((sum, n) => sum + equity(n), 0);
}

function makeCarOffers() {
  const used = ['felicie', 'fabie', 'octavie', 'dodavka', 'superb', 'suv'].sort(() => Math.random() - 0.5).slice(0, 3);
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
  if (Math.random() * 100 < 50 + g.stats.inteligence / 2) return addLog(applyEffects(next, { stesti: 9, flag: 'ridicak' }).g, 'majetek', 'Autoškola hotová a řidičák v kapse! Instruktor popřál hodně štěstí tobě i ostatním řidičům.');
  return addLog(applyEffects(next, { stesti: -6 }).g, 'majetek', 'Zkouška v autoškole nevyšla. Kužel, který to odnesl, se uzdravuje.');
}

// Splátka hypotéky (anuita, ročně)
function yearlyPayment(principal, years) {
  const r = MORTGAGE.sazba;
  return Math.round((principal * r) / (1 - (1 + r) ** -years));
}

const householdNet = (g) => (g.job ? yearlyPay(g.job.id, g.job.plat).net : g.pension * 12) + partnerShare(g);
const partnerShare = (g) => (spolu(g) ? Math.round(((getPartner(g).age >= RETIREMENT_AGE ? 14000 : (getPartner(g).plat || 26000) * 0.78) * 12 * 0.55) / 100) * 100 : 0);
const mortgageYears = (g) => Math.min(MORTGAGE.roky, MORTGAGE.maxVek - g.age);

function propertyBlocker(g, key, onCredit) {
  const price = cityPrice(g, key);
  if (g.vezeni) return 'Jsi ve vězení';
  if (g.age < 18) return 'Až od 18 let';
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
  const property = { id: newId(), typ: key, hodnota: price, stav: 100, pronajem: false, hypoteka: onCredit ? { zbyva: loan, splatka: yearlyPayment(loan, years), roky: years } : null };
  let next = { ...g, money: g.money - down, nemovitosti: [...g.nemovitosti, property] };
  next = addLog(applyEffects(next, { stesti: 14 }).g, 'majetek', `Klíče v ruce! ${PROPERTIES[key].label} za ${formatKc(price)}${onCredit ? `, z toho hypotéka ${formatKc(loan)} na ${yearsLabel(years)}` : ' na dřevo'}.`);
  return g.domov ? next : { ...next, housing: 'vlastni', domov: property.id };
}

const updateProperty = (g, id, change) => ({ ...g, nemovitosti: g.nemovitosti.map((n) => (n.id === id ? { ...n, ...change } : n)) });

function leaveHome(g) {
  return { ...g, domov: null, housing: maRodice(g) && g.age < 30 ? 'rodice' : 'pokoj' };
}

function moveIntoProperty(g, id) {
  if (!isFree(g) || g.vezeni || g.domov === id) return g;
  return addLog({ ...updateProperty(g, id, { pronajem: false }), housing: 'vlastni', domov: id }, 'majetek', `Stěhuješ se do vlastního: ${PROPERTIES[g.nemovitosti.find((n) => n.id === id).typ].label.toLowerCase()}.`);
}

function toggleRent(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || g.domov === id) return g;
  return addLog(updateProperty(g, id, { pronajem: !n.pronajem }), 'majetek', `${PROPERTIES[n.typ].label}: ${n.pronajem ? 'nájemníci se odstěhovali' : `pronajato za ${formatKc(rentIncome(n) / 12)} měsíčně`}.`);
}
const rentIncome = (n) => Math.round((propertyValue(n) * 0.038) / 12 / 100) * 100 * 12;
const renovationCost = (n) => Math.max(5000, Math.round((n.hodnota * 0.12 * (100 - n.stav)) / 100 / 1000) * 1000);

function renovate(g, id) {
  const n = g.nemovitosti.find((x) => x.id === id);
  if (!isFree(g) || !n || n.stav >= 95 || g.money < renovationCost(n)) return g;
  return addLog({ ...updateProperty(g, id, { stav: 100 }), money: g.money - renovationCost(n) }, 'majetek', `${PROPERTIES[n.typ].label}: rekonstrukce za ${formatKc(renovationCost(n))}. Řemeslníci přišli dokonce ve stejném měsíci, který slíbili.`);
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
    }
    next = updateProperty(next, n.id, change);
  });
  const joy = Math.max(0, ...next.auta.map((c) => Math.round(CARS[c.model].radost / 3)), 0) + (next.domov ? Math.round(PROPERTIES[next.nemovitosti.find((n) => n.id === next.domov).typ].radost / 2) : 0);
  return joy && !next.vezeni ? { ...next, stats: { ...next.stats, stesti: clamp(next.stats.stesti + joy) } } : next;
}

// Při velkých dluzích se nejdřív prodá majetek. Až když nestačí, přichází oddlužení.
function forcedSale(g) {
  const gain = g.auta.reduce((sum, c) => sum + carValue(c) * 0.7, 0) + g.nemovitosti.reduce((sum, n) => sum + equity(n) - propertyValue(n) * 0.1, 0);
  let next = { ...g, auta: [], nemovitosti: [], money: Math.round(g.money + gain) };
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
  if (g.age >= 18 && g.money < ILLNESSES[id].cena) return `Chybí ${formatKc(ILLNESSES[id].cena - g.money)}`;
  return '';
}

function seeDoctor(g, id) {
  if (!isFree(g) || !g.nemoci.includes(id) || doctorBlocker(g, id)) return g;
  const ill = ILLNESSES[id];
  let next = { ...g, yearly: { ...g.yearly, lekar: [...g.yearly.lekar, id] }, money: g.money - (g.age >= 18 ? ill.cena : 0) };
  if (Math.random() * 100 < ill.lecba - Math.max(0, g.age - 65) * 0.8) {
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
  g.nemoci.forEach((id) => { next = applyEffects(next, { zdravi: -rand(Math.ceil(ILLNESSES[id].ubytek * 0.6), ILLNESSES[id].ubytek), stesti: -2 }).g; });
  const risk = 0.03 + Math.max(0, g.age - 35) * 0.0028 + (100 - g.stats.zdravi) * 0.0008 + (g.flags.includes('koureni') ? 0.05 : 0);
  if (Math.random() < risk) {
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
  let roll = Math.random();
  const win = l.vyhry.find(([p]) => { roll -= p; return roll < 0; });
  if (!win) return addLog(next, 'loterie', `${l.label}: ${pick(['nic. Ani jedno číslo.', 'těsně vedle. Jako vždycky.', 'výhra se vyhnula o dvě trafiky.'])}`);
  next = applyEffects({ ...next, money: next.money + win[1] }, { stesti: win[1] >= 250000 ? 35 : win[1] >= 4000 ? 8 : 2 }).g;
  return addLog(next, 'loterie', win[1] >= 250000 ? `${l.label}: VÝHRA ${formatKc(win[1])}! Paní v trafice si musela sednout.` : `${l.label}: výhra ${formatKc(win[1])}.`);
}

/* --- Zločin, soud a vězení --- */
function crimeBlocker(g, key) {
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
  const free = key === 'kapsa' ? 45 : key === 'auto' ? 22 : 7;
  const parole = key === 'banka' ? 0 : 40;
  const result = (bonus, factor, extra = {}) => [
    vysledek((g) => Math.max(1, free + bonus - g.zlociny * 4), 'Soudkyně zavřela spis: pro nedostatek důkazů jsi {osvobozen|osvobozena}. Venku svítí slunce nějak jinak.', { stesti: 14, ...extra }),
    vysledek((g) => Math.max(0, parole + bonus / 2 - g.zlociny * 6), 'Podmínka. Zůstáváš na svobodě, ale rejstřík už čistý není.', { stesti: 2, flag: 'trestany', ...extra }),
    vysledek(Math.max(10, 70 - bonus), '{Vinen|Vinna} v plném rozsahu. Klíče, tkaničky a volnost necháváš na vrátnici.', { stesti: -20, flag: 'trestany', vezeni: sentence(factor), ...extra }),
  ];
  return {
    id: `soud:${key}`, title: 'Soud', stitek: crime.label,
    text: 'Všichni povstali. Soudkyně si nasadila brýle, zapisovatelka natáhla prsty a státní zástupce se usmál. Jak se budeš hájit?',
    choices: [
      { label: 'Obhájce ex offo', outcomes: result(0, 1) },
      { label: 'Drahý advokát (120 000 Kč)', outcomes: result(32, 0.8, { penize: -120000 }) },
      { label: 'Přiznat se a litovat', outcomes: [vysledek(key === 'banka' ? 5 : 60, 'Soudkyně ocenila lítost. Odcházíš s podmínkou a slibem.', { stesti: 3, flag: 'trestany' }), vysledek(50, 'Lítost trest zkrátila, ale nezrušila.', { stesti: -15, flag: 'trestany', vezeni: sentence(0.5) })] },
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
  next = { ...next, pending: null, vezeni: { zbyva, celkem: zbyva, chovani: 40 }, flags: next.flags.filter((f) => f !== 'uprchlik') };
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
  if (g.flags.includes('uprchlik') && Math.random() < 0.25) {
    return imprison(addLog({ ...g }, 'zlocin', 'Zazvonil soused pro vajíčka. Nebyl to soused. Útěk skončil.'), rand(3, 6));
  }
  return g;
}

function doPrisonAction(g, key) {
  if (!isFree(g) || !g.vezeni || g.yearly.vezeni.includes(key)) return g;
  const next = { ...g, yearly: { ...g.yearly, vezeni: [...g.yearly.vezeni, key] } };
  if (key === 'utek') {
    if (Math.random() * 100 < 8 + g.stats.inteligence * 0.14 + g.stats.zdravi * 0.1) {
      return addLog(applyEffects({ ...next, vezeni: null }, { stesti: 20, flag: 'uprchlik' }).g, 'zlocin', 'Koš na prádlo, dodávka a svoboda! Jsi venku. Policie to ale nevzdá.');
    }
    const extra = rand(1, 3);
    return addLog(applyEffects({ ...next, vezeni: { ...g.vezeni, zbyva: g.vezeni.zbyva + extra, celkem: g.vezeni.celkem + extra, chovani: 0 } }, { stesti: -12, zdravi: -5 }).g, 'zlocin', fill(`Tunel vyústil v kanceláři ředitele. Trest se prodlužuje o ${yearsLabel(extra)}.`, g));
  }
  const outcome = pickWeighted(PRISON_ACTIONS[key].outcomes, g);
  return applyEffects(addLog(next, 'zlocin', fill(outcome.text, g)), outcome.fx).g;
}

/* --- Konec života a dědictví --- */
const getRibbon = (g) => {
  const r = RIBBONS.find((x) => x.test(g));
  return { label: g.gender === 'f' && r.zena ? r.zena : r.label, text: fill(r.text, g) };
};
const inheritanceOf = (g) => {
  const worth = netWorth(g);
  const tax = Math.max(0, Math.round(worth * INHERITANCE_TAX));
  return { worth, tax, net: worth - tax };
};

function continueAsChild(g, childId) {
  const child = g.people.find((p) => p.id === childId && p.role === 'child' && p.alive);
  if (!g.dead || !child) return g;
  const { worth, tax, net } = inheritanceOf(g);
  const age = child.age;
  const other = g.people.find((p) => p.id === child.druhyRodic);
  const asParent = (p) => ({ ...p, role: p.gender === 'm' ? 'father' : 'mother', status: null, allowance: Math.round(Math.max(300, ((p.plat || 26000) - 21000) / 11)) });
  const people = [
    ...(other ? [asParent(other)] : []),
    { id: newId(), role: g.gender === 'm' ? 'father' : 'mother', gender: g.gender, firstName: g.firstName, lastName: g.lastName, age: g.age, relation: child.relation, alive: false, job: null, allowance: 0, look: g.look },
    ...g.people.filter((p) => p.role === 'child' && p.id !== childId).map((p) => ({ ...p, role: 'sibling' })),
  ];
  const accepts = worth >= 0;
  const base = createCharacter();
  let next = {
    ...base, gender: child.gender, firstName: child.firstName, lastName: child.lastName, surnamePair: g.surnamePair, city: g.city, look: child.look, age, people,
    stats: { stesti: rand(35, 60), zdravi: clamp(rand(78, 100) - Math.max(0, age - 35)), inteligence: child.inteligence, vzhled: clamp(child.vzhled - Math.max(0, Math.round((age - 45) / 2))) },
    money: accepts ? g.money - tax : 0, auta: accepts ? g.auta : [], nemovitosti: accepts ? g.nemovitosti : [], domov: null,
    education: age < 15 ? 'zadne' : child.vzdelani === 'zadne' ? 'zakladni' : child.vzdelani, degrees: child.vzdelani === 'vysoka' && child.obor ? [child.obor] : [],
    flags: age >= 19 && Math.random() < 0.7 ? ['ridicak'] : [], generace: g.generace + 1,
    predci: [...g.predci, { jmeno: fullName(g), vek: g.age, stuha: getRibbon(g).label, jmeni: worth }],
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
  next = addLog(next, 'narozeni', `${yearsLabel(age)}, ${next.generace}. generace. Od teď žiješ jako ${next.firstName} ${next.lastName}.`);
  next = addLog(next, 'smrt', `Rozloučení s rodičem: ${fullName(g)}, ${yearsLabel(g.age)}.`);
  next = addLog(next, 'penize', accepts ? `Dědictví ${formatKc(worth)}, z toho daň ${formatKc(tax)}. Čistě dědíš ${formatKc(net)}.` : 'Po rodiči zůstaly jen dluhy, dědictví proto odmítáš.');
  if (age < 18 && !maRodice(next)) next = addLog(next, 'rodina', 'Do plnoletosti tě vychovává teta. Má přísná pravidla a výborné buchty.');
  return next;
}

/* --- Ukládání --- */
function loadGame() {
  try {
    const data = JSON.parse(window.localStorage.getItem(SAVE_KEY));
    if (!data || !data.stats || !Array.isArray(data.people) || !Array.isArray(data.log) || !data.school) return null;
    if (data.pending && !getEvent(data.pending.eventId)) data.pending = null;
    return { ...NOVA_POLE(), flags: [], usedEvents: [], decisions: 0, dead: null, pending: null, ...data, yearly: { ...novyRok(), ...data.yearly }, kariera: data.kariera || (data.job && !JOBS[data.job.id].brigada ? data.job.id : null), version: SAVE_VERSION };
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
  .zb-app h1, .zb-app h2 { letter-spacing: -.02em; text-wrap: balance; }
  .zb-app * { scrollbar-width: thin; scrollbar-color: ${COLORS.linka} transparent; }
  .zb-app li:last-child, .zb-app .zb-row:last-child { border-bottom-color: transparent; }
  @media (max-width: 389px) { .zb-stat { gap: 4px; font-size: 13px; } .zb-stat svg { display: none; } }
  @keyframes zb-up { from { transform: translateY(32px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-fade { from { opacity: 0; } to { opacity: 1; } }
  .zb-up { animation: zb-up .3s cubic-bezier(.2, .8, .2, 1); }
  .zb-fade { animation: zb-fade .2s ease-out; }
  .zb-bar { transition: width .6s cubic-bezier(.2, .8, .2, 1), background-color .3s; }
  .zb-press { transition: transform .12s, background-color .15s, opacity .15s; }
  .zb-press:active:not(:disabled) { transform: scale(.96); }
  @media (hover: hover) { .zb-press:hover:not(:disabled) { filter: brightness(1.12); } }
  @media (prefers-reduced-motion: reduce) { .zb-up, .zb-fade { animation: none; } .zb-bar, .zb-press { transition: none; } }
`;

const statColor = (v) => (v > 60 ? COLORS.zelena : v >= 30 ? COLORS.zluta : COLORS.cervena);

function Avatar({ gender, age, look, mood = 70, dead = false, size = 64 }) {
  const uid = useRef(`av${newId()}`).current;
  const stage = age < 3 ? 'baby' : age < 12 ? 'child' : age < 20 ? 'teen' : age < 62 ? 'adult' : 'senior';
  const male = gender === 'm';
  const hair = stage === 'senior' ? '#d9d9d6' : age > 48 ? '#8d8a86' : look.hair;
  const face = { baby: { rx: 25, ry: 23, cy: 52 }, child: { rx: 22, ry: 23, cy: 50 }, teen: { rx: 20, ry: 24, cy: 48 }, adult: { rx: 20, ry: 25, cy: 48 }, senior: { rx: 20, ry: 25, cy: 49 } }[stage];
  const eyeY = face.cy + 1;
  const eyeX = stage === 'baby' ? 10 : 8;
  const mouthY = face.cy + (stage === 'baby' ? 12 : 13);
  const curve = mood > 60 ? 6 : mood >= 30 ? 1 : -5;
  const top = face.cy - face.ry;
  const long = !male && stage !== 'baby';

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="Podobizna postavy" className="block rounded-full" style={{ flex: 'none', filter: dead ? 'grayscale(1)' : 'none' }}>
      <defs>
        <clipPath id={`${uid}c`}><circle cx="50" cy="50" r="50" /></clipPath>
        <clipPath id={`${uid}f`}><ellipse cx="50" cy={face.cy} rx={face.rx} ry={face.ry} /></clipPath>
      </defs>
      <g clipPath={`url(#${uid}c)`}>
        <rect width="100" height="100" fill="#34343c" />
        <circle cx="80" cy="20" r="26" fill="#42424c" />
        {/* vlasy vzadu */}
        {long && stage === 'child' && (<g fill={hair}><ellipse cx="22" cy="58" rx="8" ry="13" /><ellipse cx="78" cy="58" rx="8" ry="13" /></g>)}
        {long && (stage === 'teen' || stage === 'adult') && (
          <path d={look.style ? `M26 50 Q24 18 50 18 Q76 18 74 50 L78 88 Q50 96 22 88 Z` : `M27 46 Q25 18 50 18 Q75 18 73 46 L74 68 Q50 76 26 68 Z`} fill={hair} />
        )}
        {long && stage === 'senior' && <circle cx="50" cy="17" r="10" fill={hair} />}
        {/* tělo */}
        <path d={stage === 'baby' ? 'M22 100 Q24 76 50 76 Q76 76 78 100 Z' : stage === 'child' ? 'M20 100 Q22 78 50 77 Q78 78 80 100 Z' : 'M10 100 Q14 80 38 76 L62 76 Q86 80 90 100 Z'} fill={look.shirt} />
        <path d="M62 76 Q90 80 92 100 L70 100 Z" fill="#000" opacity=".12" />
        <path d={`M42 ${face.cy + 14} L42 78 Q50 86 58 78 L58 ${face.cy + 14} Z`} fill={look.skin} />
        <path d={`M42 ${face.cy + 20} Q50 ${face.cy + 30} 58 ${face.cy + 20} L58 78 Q54 82 50 82 L42 74 Z`} fill="#000" opacity=".1" />
        {/* hlava */}
        <circle cx={50 - face.rx} cy={face.cy + 2} r="4.5" fill={look.skin} />
        <circle cx={50 + face.rx} cy={face.cy + 2} r="4.5" fill={look.skin} />
        <ellipse cx="50" cy={face.cy} rx={face.rx} ry={face.ry} fill={look.skin} />
        <g clipPath={`url(#${uid}f)`}>
          <ellipse cx="80" cy={face.cy + 6} rx="18" ry="32" fill="#000" opacity=".07" />
          {male && look.beard && (stage === 'adult' || stage === 'senior') && (
            <path d={`M28 ${face.cy + 6} Q34 ${face.cy + 8} 38 ${face.cy + 8} Q50 ${face.cy + 5} 62 ${face.cy + 8} Q68 ${face.cy + 8} 72 ${face.cy + 6} L72 90 L28 90 Z`} fill={hair} />
          )}
        </g>
        <g fill="#e4574d" opacity={stage === 'baby' || stage === 'child' ? 0.3 : 0.14}>
          <circle cx={50 - eyeX - 5} cy={eyeY + 7} r="4" /><circle cx={50 + eyeX + 5} cy={eyeY + 7} r="4" />
        </g>
        {/* oči */}
        {dead ? (
          <g stroke="#333" strokeWidth="2" strokeLinecap="round"><path d={`M${50 - eyeX - 3} ${eyeY} h6 M${50 + eyeX - 3} ${eyeY} h6`} /></g>
        ) : (
          <g>
            {[-1, 1].map((side) => (
              <g key={side}>
                <ellipse cx={50 + side * eyeX} cy={eyeY} rx="3.6" ry="4" fill="#fff" />
                <circle cx={50 + side * eyeX} cy={eyeY + 0.4} r="2.6" fill={look.eyes} />
                <circle cx={50 + side * eyeX} cy={eyeY + 0.4} r="1.3" fill="#1c1917" />
                <circle cx={50 + side * eyeX - 0.9} cy={eyeY - 0.8} r=".8" fill="#fff" />
                {!male && stage !== 'baby' && <path d={`M${50 + side * eyeX - 4} ${eyeY - 3} Q${50 + side * eyeX} ${eyeY - 6} ${50 + side * eyeX + 4} ${eyeY - 3}`} stroke="#2b211d" strokeWidth="1.5" fill="none" strokeLinecap="round" />}
              </g>
            ))}
          </g>
        )}
        <g stroke={stage === 'baby' ? '#a9764f' : hair} strokeWidth={male ? 2.2 : 1.5} strokeLinecap="round" fill="none">
          <path d={`M${46 - eyeX} ${eyeY - 7 + (mood < 30 ? -1 : 0)} L${54 - eyeX} ${eyeY - 7 - (mood < 30 ? 2 : 0)}`} />
          <path d={`M${46 + eyeX} ${eyeY - 7 - (mood < 30 ? 2 : 0)} L${54 + eyeX} ${eyeY - 7 + (mood < 30 ? -1 : 0)}`} />
        </g>
        <path d={`M50 ${eyeY + 3} q2.4 4 -.6 4.6`} stroke="#000" strokeOpacity=".28" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        {/* ústa */}
        {stage === 'baby' ? (
          <g><ellipse cx="50" cy={mouthY} rx="7" ry="5" fill="#e5484d" /><circle cx="50" cy={mouthY} r="2.6" fill="#fff" /></g>
        ) : (
          <path d={`M43 ${mouthY} Q50 ${mouthY + curve} 57 ${mouthY} ${mood > 80 ? 'Z' : ''}`} fill={mood > 80 ? '#fff' : 'none'} stroke="#8f2f2a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {/* vlasy vpředu */}
        {stage === 'baby' && <path d={`M50 ${top + 2} q-9 -3 -5 -9 q5 -5 8 0 q1 4 -4 4`} stroke={hair} strokeWidth="3" fill="none" strokeLinecap="round" />}
        {stage === 'child' && male && <path d={`M27 ${face.cy - 3} Q25 ${top - 7} 50 ${top - 6} Q75 ${top - 7} 73 ${face.cy - 3} Q69 ${top + 11} 50 ${top + 11} Q31 ${top + 11} 27 ${face.cy - 3} Z`} fill={hair} />}
        {stage === 'child' && !male && (
          <g><path d={`M27 ${face.cy} Q24 ${top - 6} 50 ${top - 5} Q76 ${top - 6} 73 ${face.cy} Q68 ${top + 14} 50 ${top + 5} Q32 ${top + 14} 27 ${face.cy} Z`} fill={hair} /><circle cx="26" cy="47" r="3.5" fill="#e5484d" /><circle cx="74" cy="47" r="3.5" fill="#e5484d" /></g>
        )}
        {stage === 'teen' && male && <path d={`M29 ${face.cy - 1} Q24 ${top - 8} 46 ${top - 8} Q74 ${top - 12} 72 ${face.cy - 2} Q69 ${top + 13} 62 ${top + 9} Q44 ${top + 18} 36 ${top + 12} Q32 ${top + 18} 29 ${face.cy - 1} Z`} fill={hair} />}
        {stage === 'adult' && male && <path d={`M29 ${face.cy - 3} Q26 ${top - 5} 50 ${top - 6} Q74 ${top - 5} 71 ${face.cy - 3} Q69 ${top + 13} 64 ${top + 8} Q48 ${top + 10} 40 ${top + 6} Q31 ${top + 10} 29 ${face.cy - 3} Z`} fill={hair} />}
        {long && (stage === 'teen' || stage === 'adult') && <path d={`M28 ${face.cy + 3} Q26 ${top - 6} 52 ${top - 6} Q75 ${top - 4} 72 ${face.cy + 3} Q70 ${top + 14} 56 ${top + 6} Q42 ${top + 17} 33 ${top + 17} Q29 ${top + 20} 28 ${face.cy + 3} Z`} fill={hair} />}
        {stage === 'senior' && male && (<g fill={hair}><ellipse cx="29" cy={face.cy - 6} rx="4" ry="9" /><ellipse cx="71" cy={face.cy - 6} rx="4" ry="9" /></g>)}
        {stage === 'senior' && !male && <path d={`M28 ${face.cy} Q27 ${top - 5} 50 ${top - 5} Q73 ${top - 5} 72 ${face.cy} Q68 ${top + 11} 50 ${top + 7} Q32 ${top + 11} 28 ${face.cy} Z`} fill={hair} />}
        {stage === 'senior' && (
          <g fill="none" stroke="#3f3f46" strokeWidth="1.6">
            <circle cx={50 - eyeX} cy={eyeY} r="6.4" /><circle cx={50 + eyeX} cy={eyeY} r="6.4" />
            <path d={`M${50 - eyeX + 6.4} ${eyeY} h${eyeX * 2 - 12.8}`} />
          </g>
        )}
      </g>
    </svg>
  );
}

// Noční silueta města: kopce, paneláky, kostel a pár rozsvícených oken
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

function Header({ game, onMenu }) {
  const role = game.vezeni ? `Ve vězení, zbývá ${yearsLabel(game.vezeni.zbyva)}` : game.job ? jobTitle(game) : game.pension > 0 ? tvar(game, 'Důchodce', 'Důchodkyně')
    : game.school.stage === 'vs' ? tvar(game, 'Student VŠ', 'Studentka VŠ') : game.school.stage === 'ss' ? tvar(game, 'Středoškolák', 'Středoškolačka') : game.school.stage === 'zs' ? tvar(game, 'Školák', 'Školačka') : game.age < 6 ? 'Předškolní věk' : 'Bez práce';
  return (
    <header className="px-5 pt-4 pb-4" style={{ flex: 'none', borderBottom: `1px solid ${COLORS.linka}` }}>
      <div className="flex items-center gap-3">
        <Avatar gender={game.gender} age={game.age} look={game.look} mood={game.stats.stesti} dead={Boolean(game.dead)} size={52} />
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold leading-tight break-words m-0">{fullName(game)}</h1>
          <p className="text-sm m-0 text-zinc-400">{role}, {game.city.name}</p>
        </div>
        <button type="button" onClick={onMenu} aria-label="Otevřít menu" className="zb-press w-11 h-11 rounded-full flex items-center justify-center" style={{ background: COLORS.plocha, flex: 'none' }}>
          <Menu size={20} />
        </button>
      </div>
      <div className="flex items-end justify-between gap-4 mt-4">
        <p className="m-0 min-w-0"><span className="block text-sm text-zinc-400">Na účtu</span><span className="block text-2xl font-semibold leading-tight" style={{ color: game.money < 0 ? COLORS.cervena : game.money > 0 ? COLORS.zelena : COLORS.text, letterSpacing: '-.02em' }}>{formatKc(game.money)}</span></p>
        <p className="m-0 text-right" style={{ flex: 'none' }}><span className="block text-sm text-zinc-400">Věk</span><span className="block text-2xl font-semibold leading-tight" style={{ letterSpacing: '-.02em' }}>{yearsLabel(game.age)}</span></p>
      </div>
    </header>
  );
}

const LOG_ICONS = {
  narozeni: Baby, rodina: Users, skola: GraduationCap, prace: Briefcase, laska: Heart, majetek: Home, aktivita: Dumbbell, zdravi: HeartPulse,
  loterie: Clover, zlocin: Gavel, penize: Wallet, udalost: Star, klid: Cake, smrt: Activity,
};

function Journal({ log }) {
  const ref = useRef(null);
  const first = useRef(true);
  const count = log.reduce((n, block) => n + 1 + block.items.length, 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: el.scrollHeight, behavior: first.current || reduced ? 'auto' : 'smooth' });
    first.current = false;
  }, [count]);

  return (
    <main ref={ref} tabIndex={0} aria-label="Deník života" className="flex-1 min-h-0 overflow-y-auto px-5 pt-5 pb-4">
      {log.map((block, index) => {
        const current = index === log.length - 1;
        return (
          <section key={block.age} className="grid gap-x-3 pb-6" style={{ gridTemplateColumns: '44px minmax(0, 1fr)' }}>
            <h2 className="m-0 font-semibold leading-none" style={{ color: current ? COLORS.text : COLORS.tlumeny }}><span className="block font-normal mb-1" style={{ fontSize: 13, letterSpacing: 0, color: COLORS.tlumeny }}>Věk </span><span className="text-2xl leading-none">{block.age}</span></h2>
            <ul className="list-none m-0 p-0">
              {block.items.map((item, i) => {
                const Icon = LOG_ICONS[item.kind] || Cake;
                return (
                  <li key={i} className="flex gap-3 pb-2 text-base leading-snug" style={{ color: current ? COLORS.text : COLORS.starsi }}>
                    <Icon size={16} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none', marginTop: 3 }} />
                    <span className="min-w-0 break-words">{item.text}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </main>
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
    <section aria-label="Statistiky" className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 pt-4 pb-4" style={{ flex: 'none', borderTop: `1px solid ${COLORS.linka}` }}>
      {STATS.map(({ key, label, icon: Icon }) => (
        <div key={key} className="min-w-0">
          <div className="zb-stat flex items-center gap-2 text-sm mb-2 leading-none whitespace-nowrap">
            <Icon size={15} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none' }} /><span className="flex-1 text-zinc-300">{label}</span>
            {delta[key] ? <span className="font-medium" style={{ color: delta[key] > 0 ? COLORS.zelena : COLORS.cervena, fontSize: 13 }}>{delta[key] > 0 ? '+' : '−'}{Math.abs(delta[key])}</span> : null}
            <span className="font-semibold">{Math.round(stats[key])} %</span>
          </div>
          <Bar value={stats[key]} label={label} />
        </div>
      ))}
    </section>
  );
}

function NavButton({ icon: Icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="zb-press flex flex-col items-center justify-center gap-1 font-medium text-zinc-300 min-w-0" style={{ height: 64, fontSize: 13, lineHeight: 1.1 }}>
      <Icon size={21} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span>
    </button>
  );
}

function BottomNav({ onOpen, onAge, disabled }) {
  return (
    <nav aria-label="Hlavní ovládání" className="grid items-center mx-3 mb-3 px-1 rounded-3xl" style={{ gridTemplateColumns: '1fr 1fr 80px 1fr 1fr', background: COLORS.plocha, flex: 'none' }}>
      <NavButton icon={GraduationCap} label="Škola / Práce" onClick={() => onOpen('skola')} />
      <NavButton icon={Home} label="Majetek" onClick={() => onOpen('majetek')} />
      <div className="flex justify-center">
        <button type="button" id="plus-rok" onClick={onAge} disabled={disabled} aria-label="Zestárnout o jeden rok" className="zb-press flex flex-col items-center justify-center rounded-full disabled:opacity-60" style={{ width: 68, height: 68, margin: '-8px 0', flex: 'none', background: COLORS.text, color: COLORS.pozadi, boxShadow: `0 0 0 6px ${COLORS.pozadi}` }}>
          <Plus size={24} strokeWidth={2.6} aria-hidden="true" /><span className="font-semibold leading-none" style={{ fontSize: 13 }}>1 ROK</span>
        </button>
      </div>
      <NavButton icon={Users} label="Vztahy" onClick={() => onOpen('vztahy')} />
      <NavButton icon={Dumbbell} label="Aktivity" onClick={() => onOpen('aktivity')} />
    </nav>
  );
}

// Společný obal dialogů: zamkne fokus uvnitř, Esc zavírá (pokud to okno dovoluje)
function Dialog({ title, onClose, children, bottom = false }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    if (ref.current) ref.current.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && closeRef.current) closeRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll('button:not([disabled])');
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

  return (
    <div className={`zb-fade absolute inset-0 z-20 flex justify-center ${bottom ? 'items-end' : 'items-center p-4'}`} style={{ background: 'rgba(0, 0, 0, .66)' }} onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={`zb-up w-full overflow-hidden flex flex-col ${bottom ? 'rounded-t-3xl' : 'rounded-3xl'}`} style={{ background: COLORS.plocha, maxHeight: bottom ? '88%' : '100%' }}>
        {onClose && (
          <div className="flex items-center justify-between pl-5 pr-3 pt-4 pb-2" style={{ flex: 'none' }}>
            <h2 className="text-2xl font-semibold m-0">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Zavřít" className="zb-press w-11 h-11 flex items-center justify-center rounded-full" style={{ background: COLORS.plocha2 }}><X size={20} /></button>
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
  const event = getEvent(game.pending.eventId);
  const { result } = game.pending;
  return (
    <Dialog title={event.title} key={result ? 'vysledek' : 'volba'} bottom>
      <div className="px-5 pt-7 pb-5">
        <p className="m-0 mb-2 text-sm text-zinc-400">{result ? result.choice : event.stitek || `Věk ${game.age}`}</p>
        <h2 className="m-0 mb-3 text-3xl font-semibold leading-tight">{event.title}</h2>
        <p className="m-0 mb-6 text-lg leading-snug text-zinc-300">{result ? result.text : fill(event.text, game)}</p>
        {result ? (
          <div>
            {result.changes.length > 0 && (
              <ul className="list-none flex flex-wrap gap-2 m-0 mb-6 p-0">
                {result.changes.map((c) => (
                  <li key={c.label} className="rounded-full px-3 py-1 text-sm font-medium" style={{ background: c.delta > 0 ? COLORS.zelenaPlocha : COLORS.cervenaPlocha, color: c.delta > 0 ? COLORS.zelena : COLORS.cervena }}>
                    {c.label} {c.delta > 0 ? '+' : '−'}{c.money ? formatKc(Math.abs(c.delta)) : `${Math.abs(Math.round(c.delta))}${c.percent ? ' %' : ''}`}
                  </li>
                ))}
              </ul>
            )}
            <PrimaryButton onClick={onClose}>Pokračovat</PrimaryButton>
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


function ActionList({ actions, onAction }) {
  return (
    <div className="flex flex-col gap-2">
      {Object.entries(actions).map(([key, a]) => (
        <button key={key} type="button" onClick={() => onAction(key)} className="zb-press flex items-center gap-4 w-full text-left rounded-2xl px-4 py-3" style={{ background: COLORS.plocha2 }}>
          <a.icon size={24} aria-hidden="true" style={{ color: COLORS.tlumeny, flex: 'none' }} />
          <span className="min-w-0"><span className="block font-semibold">{a.label}</span><span className="block text-sm text-zinc-400">{a.hint}</span></span>
        </button>
      ))}
    </div>
  );
}

// Řádek nabídky (práce, obor, bydlení). Nedostupná položka rovnou říká proč.
function OfferRow({ title, detail, price, blocker, action, onClick }) {
  return (
    <li className="flex items-center gap-3 py-3 border-b border-zinc-800">
      <div className="flex-1 min-w-0" style={{ opacity: blocker ? 0.75 : 1 }}>
        <p className="m-0 font-semibold leading-tight">{title}</p>
        {detail && <p className="m-0 mt-1 text-sm text-zinc-400">{detail}</p>}
        {price && <p className="m-0 mt-1 text-sm font-medium">{price}</p>}
        {blocker && <p className="m-0 mt-1 text-sm flex items-center gap-1" style={{ color: COLORS.zluta }}><Lock size={13} aria-hidden="true" style={{ flex: 'none' }} />{blocker}</p>}
      </div>
      {!blocker && <SmallButton onClick={onClick} label={`${action}: ${title}`}>{action}</SmallButton>}
    </li>
  );
}

// Dostupné nabídky nahoře, zamčené schované pod jedním tlačítkem
function OfferList({ offers }) {
  const [showLocked, setShowLocked] = useState(false);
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
const educationText = (g) => (g.degrees.length ? `${EDUCATION_LABELS[g.education]} (${g.degrees.map((d) => VS_PROGRAMS[d].label).join(', ')})` : EDUCATION_LABELS[g.education]);

function SchoolTab({ game, on }) {
  const { school } = game;
  const inSchool = school.stage !== 'zadna';
  const actions = schoolActions(game);
  const chosen = school.approach && actions[school.approach];
  const showVs = !inSchool && EDUCATION_RANK[game.education] >= EDUCATION_RANK.maturita;
  return (
    <div>
      <InfoRow label="Nejvyšší vzdělání">{educationText(game)}</InfoRow>
      {inSchool && (
        <div>
          <InfoRow label="Škola">{school.stage === 'zs' ? 'Základní škola' : getProgram(school.program).label}</InfoRow>
          <InfoRow label={school.stage === 'zs' ? 'Třída' : 'Ročník'}>{school.year === 0 ? 'nastupuješ v září' : `${school.year}. ${school.stage === 'zs' ? 'třída' : 'ročník'}`}</InfoRow>
          <div className="py-3">
            <div className="flex justify-between text-base mb-1"><span className="text-zinc-400">Prospěch</span><span className="font-medium">průměr {formatGrade(school.prospech)}</span></div>
            <Bar value={school.prospech} label="Prospěch" />
          </div>
          <h3 className="text-base font-semibold mt-2 mb-2">Jak letos přistoupíš ke škole?</h3>
          {chosen
            ? <p className="m-0 rounded-2xl bg-zinc-800 p-4 text-base">Pro tento rok už máš vybráno: <strong>{chosen.label.toLowerCase()}</strong>. Další volba přijde s novým školním rokem.</p>
            : <ActionList actions={actions} onAction={on.school} />}
          {school.stage !== 'zs' && <ConfirmButton label="Ukončit školu" question="Opravdu ukončit školu bez závěrečné zkoušky?" yes="Ukončit" onConfirm={on.dropOut} />}
        </div>
      )}
      {!inSchool && game.age < 6 && <p className="text-base">Do školy nastoupíš v šesti letech. Zatím si užívej, že nejtěžší úkol dne je oběd.</p>}
      {canReturnToSchool(game) && <div className="mt-4"><PrimaryButton onClick={on.returnToSchool}><GraduationCap size={20} aria-hidden="true" />Podat přihlášku na střední</PrimaryButton></div>}
      {canExtend(game) && <div className="mt-4"><PrimaryButton onClick={on.extend}><GraduationCap size={20} aria-hidden="true" />Nástavba s maturitou (2 roky)</PrimaryButton></div>}
      {!inSchool && pracuje(game) && (canExtend(game) || canReturnToSchool(game) || showVs) && <p className="m-0 mt-3 text-sm text-zinc-400">Studium je denní. Nástupem do školy skončíš v práci, brigáda ti zůstane.</p>}
      {showVs && (
        <div>
          <h3 className="text-base font-semibold mt-4 mb-0">Vysoké školy</h3>
          <OfferList offers={Object.entries(VS_PROGRAMS).map(([key, p]) => ({
            id: key, title: p.label, detail: `${yearsLabel(p.years)}, titul ${p.title}, doporučená inteligence ${p.minInt} %`, blocker: fill(vsBlocker(game, key), game), action: 'Přihláška', onClick: () => on.university(key),
          }))} />
        </div>
      )}
    </div>
  );
}

function WorkTab({ game, on }) {
  const { job } = game;
  const offers = Object.keys(JOBS).filter((id) => !job || job.id !== id).map((id) => ({ id, blocker: jobBlocker(game, id) })).sort((a, b) => JOBS[b.id].plat - JOBS[a.id].plat);
  return (
    <div>
      {game.pension > 0 && <InfoRow label="Důchod">{formatKc(game.pension)} měsíčně</InfoRow>}
      {job && (
        <div>
          <InfoRow label="Pozice">{jobTitle(game)}</InfoRow>
          <InfoRow label="Zaměstnavatel">{JOBS[job.id].firma}</InfoRow>
          <InfoRow label="Hrubá mzda">{formatKc(job.plat)} měsíčně</InfoRow>
          <InfoRow label="Čistá mzda">{formatKc(monthlyNet(game))} měsíčně</InfoRow>
          <InfoRow label="Odpracováno">{job.roky ? yearsLabel(job.roky) : 'méně než rok'}</InfoRow>
          <div className="py-3">
            <div className="flex justify-between text-base mb-1"><span className="text-zinc-400">Pracovní výkon</span><span className="font-medium">{Math.round(job.vykon)} %</span></div>
            <Bar value={job.vykon} label="Pracovní výkon" />
          </div>
          <h3 className="text-base font-semibold mt-2 mb-2">Jak letos přistoupíš k práci?</h3>
          {job.approach
            ? <p className="m-0 rounded-2xl bg-zinc-800 p-4 text-base">Pro tento rok už máš vybráno: <strong>{WORK_ACTIONS[job.approach].label.toLowerCase()}</strong>.</p>
            : <ActionList actions={WORK_ACTIONS} onAction={on.work} />}
          {canBePromoted(game) && (
            <div className="mt-3">
              {game.yearly.povyseni
                ? <p className="m-0 text-sm text-zinc-400">O povýšení už letos padlo slovo. Zkus to zase za rok.</p>
                : <PrimaryButton tone="vedlejsi" onClick={on.promotion}><TrendingUp size={20} aria-hidden="true" />Říct si o povýšení</PrimaryButton>}
            </div>
          )}
          <ConfirmButton label="Dát výpověď" question="Opravdu odejít z práce?" yes="Odejít" onConfirm={on.quit} />
        </div>
      )}
      {game.age < 15 && <p className="text-base">Na první brigádu můžeš od patnácti let.</p>}
      {game.age >= 15 && game.age < RETIREMENT_AGE && (
        <div>
          <h3 className="text-base font-semibold mt-4 mb-0">{job ? 'Jiné nabídky práce' : 'Nabídky práce'}</h3>
          <OfferList offers={offers.map(({ id, blocker }) => ({
            id, blocker, title: JOBS[id].zebricek[0][game.gender === 'm' ? 0 : 1], detail: `${JOBS[id].firma}${JOBS[id].brigada ? ', jde i při škole' : ''}`, price: `${formatKc(JOBS[id].plat)} hrubého`, action: 'Pohovor', onClick: () => on.interview(id),
          }))} />
        </div>
      )}
    </div>
  );
}

function SchoolSheet({ game, onClose, on }) {
  const [tab, setTab] = useState(game.school.stage === 'zadna' && game.age >= 15 && (game.job || game.age > 19) ? 'prace' : 'skola');
  return (
    <Dialog title="Škola a práce" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <Tabs tabs={[['skola', 'Škola'], ['prace', 'Práce']]} value={tab} onChange={setTab} />
        {tab === 'skola' ? <SchoolTab game={game} on={on} /> : <WorkTab game={game} on={on} />}
      </div>
    </Dialog>
  );
}

function SectionTitle({ children }) {
  return <h3 className="text-lg font-semibold mt-7 mb-1">{children}</h3>;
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

function PersonView({ game, person, on, onBack }) {
  const isParent = person.role === 'father' || person.role === 'mother';
  const isPartner = person.role === 'partner';
  return (
    <div>
      <button type="button" onClick={onBack} className="zb-press flex items-center gap-1 text-sm text-zinc-400 mb-2" style={{ minHeight: 44 }}><ArrowLeft size={18} aria-hidden="true" />Zpět na vztahy</button>
      <PersonLine person={person} status={personStatus(person)} />
      {isPartner && <p className="m-0 mt-3 text-base">Povaha: {person.povaha}.</p>}
      {person.role === 'child' && <InfoRow label="Inteligence">{person.inteligence} %</InfoRow>}
      {person.vyzivne && <InfoRow label="Výživné">{formatKc(5500)} měsíčně</InfoRow>}
      {canInteract(person) ? (
        <ul className="list-none m-0 mt-2 p-0">
          {isPartner && <OfferRow title="Jít na rande" detail="1 800 Kč, vztah a štěstí" blocker={partnerBlocker(game, 'rande')} action="Vyrazit" onClick={() => on.partner('rande')} />}
          {Object.entries(INTERACTIONS).map(([key, i]) => (
            <OfferRow key={key} title={i.label} detail={key === 'darek' ? `${i.hint} (${formatKc(giftCost(game))})` : i.hint} blocker={interactionBlocker(game, person, key)} action="Udělat" onClick={() => on.interact(person.id, key)} />
          ))}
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

function DatingView({ game, on, onBack }) {
  const offers = game.yearly.seznamka;
  return (
    <div>
      <button type="button" onClick={onBack} className="zb-press flex items-center gap-1 text-sm text-zinc-400 mb-2" style={{ minHeight: 44 }}><ArrowLeft size={18} aria-hidden="true" />Zpět na vztahy</button>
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

function RelationsSheet({ game, onClose, on }) {
  const [view, setView] = useState(null);
  const person = game.people.find((p) => p.id === view);
  const groups = [
    ['Partner', game.people.filter((p) => p.role === 'partner')], ['Děti', game.people.filter((p) => p.role === 'child')],
    ['Rodina', game.people.filter((p) => ['mother', 'father', 'sibling'].includes(p.role))], ['Přátelé a minulost', game.people.filter((p) => ['friend', 'ex'].includes(p.role))],
  ].filter(([, list]) => list.length);
  return (
    <Dialog title="Vztahy" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        {person && <PersonView game={game} person={person} on={on} onBack={() => setView(null)} />}
        {view === 'seznamka' && <DatingView game={game} on={on} onBack={() => setView(null)} />}
        {!person && view !== 'seznamka' && (
          <div>
            {game.age >= 18 && !getPartner(game) && (
              <div className="mt-2">
                {datingBlocker(game) ? <p className="m-0 text-zinc-400">{datingBlocker(game)}</p>
                  : <PrimaryButton onClick={() => setView('seznamka')}><Heart size={20} aria-hidden="true" />Otevřít seznamku</PrimaryButton>}
              </div>
            )}
            {game.tehotenstvi && <p className="m-0 mt-2 rounded-2xl p-3 text-base font-medium" style={{ background: COLORS.plocha2 }}>Příští rok čekáte miminko.</p>}
            {groups.map(([label, list]) => (
              <div key={label}>
                <SectionTitle>{label}</SectionTitle>
                <ul className="list-none m-0 p-0">
                  {list.map((p) => (
                    <li key={p.id} className="border-b border-zinc-800">
                      <button type="button" onClick={() => setView(p.id)} className="flex items-center gap-2 w-full py-3">
                        <PersonLine person={p} status={personStatus(p)} /><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none' }} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {game.age >= 25 && (
              <div>
                <SectionTitle>Rozšířit rodinu</SectionTitle>
                <ul className="list-none m-0 p-0"><OfferRow title="Adoptovat dítě" detail={`Řízení stojí ${formatKc(ADOPTION_COST)} a nemusí vyjít`} blocker={adoptionBlocker(game)} action="Požádat" onClick={on.adopt} /></ul>
              </div>
            )}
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

function HomesTab({ game, on }) {
  return (
    <div>
      <SectionTitle>Tvoje nemovitosti</SectionTitle>
      {game.nemovitosti.length === 0 && <p className="m-0 mt-1 text-base text-zinc-400">Zatím nic. Realitní kancelář je níž.</p>}
      {game.nemovitosti.map((n) => {
        const home = game.domov === n.id;
        return (
          <div key={n.id} className="py-3 border-b border-zinc-800">
            <div className="flex justify-between gap-3 text-base font-semibold"><span>{PROPERTIES[n.typ].label}</span><span>{formatKc(propertyValue(n))}</span></div>
            <p className="m-0 text-sm text-zinc-400">{home ? 'Tady bydlíš' : n.pronajem ? `Pronajato, ${formatKc(rentIncome(n) / 12)} měsíčně` : 'Stojí prázdné'}</p>
            {n.hypoteka && <p className="m-0 text-sm text-zinc-400">Hypotéka: zbývá {formatKc(n.hypoteka.zbyva)}, {yearsLabel(n.hypoteka.roky)}, splátka {formatKc(n.hypoteka.splatka / 12)} měsíčně</p>}
            <div className="flex justify-between text-sm text-zinc-400 my-1"><span>Stav</span><span className="font-medium">{n.stav} %</span></div>
            <Bar value={n.stav} label={`Stav: ${PROPERTIES[n.typ].label}`} />
            <div className="flex flex-wrap gap-2 mt-3">
              {!home && <SmallButton onClick={() => on.moveHome(n.id)}>Nastěhovat se</SmallButton>}
              {!home && <SmallButton onClick={() => on.toggleRent(n.id)}>{n.pronajem ? 'Ukončit pronájem' : 'Pronajmout'}</SmallButton>}
              {n.stav < 95 && <SmallButton onClick={() => on.renovate(n.id)} disabled={game.money < renovationCost(n)}>Opravit za {formatKc(renovationCost(n))}</SmallButton>}
              <SmallButton tone="nebezpeci" onClick={() => on.sellHome(n.id)}>Prodat</SmallButton>
            </div>
          </div>
        );
      })}
      <SectionTitle>Realitní kancelář ({game.city.name})</SectionTitle>
      {Object.entries(PROPERTIES).map(([key, p]) => {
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
      {game.age >= 18 && !game.vezeni && (
        <div>
          <SectionTitle>Nájem</SectionTitle>
          <OfferList offers={Object.entries(HOUSING).filter(([key]) => key !== 'vlastni').map(([key, h]) => ({
            id: key, title: h.label, price: h.najem ? `${formatKc(rentOf(game, key))} měsíčně` : 'Bez nájmu', blocker: fill(housingBlocker(game, key), game), action: 'Nastěhovat', onClick: () => on.move(key),
          }))} />
        </div>
      )}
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
      <InfoRow label="Auta">{formatKc(cars)}</InfoRow>
      <InfoRow label="Nemovitosti">{formatKc(homes)}</InfoRow>
      <InfoRow label="Hypotéky">{debt ? `−${formatKc(debt)}` : formatKc(0)}</InfoRow>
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
  return (
    <div className="grid gap-1 p-1 mb-3 rounded-2xl bg-zinc-950" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
      {tabs.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className="rounded-xl text-base font-semibold" style={{ minHeight: 44, background: value === key ? COLORS.plocha2 : 'transparent', color: value === key ? COLORS.text : COLORS.starsi }}>{label}</button>
      ))}
    </div>
  );
}

function PropertySheet({ game, onClose, on }) {
  const [tab, setTab] = useState('finance');
  return (
    <Dialog title="Majetek" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <Tabs tabs={[['finance', 'Finance'], ['auta', 'Auta'], ['bydleni', 'Bydlení']]} value={tab} onChange={setTab} />
        {tab === 'finance' && <MoneyTab game={game} />}
        {tab === 'auta' && <CarsTab game={game} on={on} />}
        {tab === 'bydleni' && <HomesTab game={game} on={on} />}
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

function ActivitiesSheet({ game, onClose, on }) {
  const groups = [...new Set(Object.values(ACTIVITIES).map((a) => a.skupina))];
  return (
    <Dialog title={game.vezeni ? 'Vězení' : 'Aktivity'} onClose={onClose} bottom>
      <div className="px-5 pb-6">
        {game.vezeni ? <PrisonView game={game} on={on} /> : (
          <div>
            <SectionTitle>Lékař</SectionTitle>
            <ul className="list-none m-0 p-0">
              {game.nemoci.map((id) => <OfferRow key={id} title={ILLNESSES[id].label} detail={`Zdraví klesá až o ${ILLNESSES[id].ubytek} % ročně`} price={game.age >= 18 ? formatKc(ILLNESSES[id].cena) : 'Hradí rodiče a pojišťovna'} blocker={doctorBlocker(game, id)} action="Léčit" onClick={() => on.doctor(id)} />)}
              <OfferRow title="Preventivní prohlídka" detail="Hradí pojišťovna" blocker={game.yearly.lekar.includes('prohlidka') ? 'Letos už máš hotovo' : ''} action="Objednat" onClick={on.checkup} />
            </ul>
            {groups.map((group) => (
              <div key={group}>
                <SectionTitle>{group}</SectionTitle>
                <ul className="list-none m-0 p-0">
                  {Object.entries(ACTIVITIES).filter(([, a]) => a.skupina === group).map(([key, a]) => (
                    <OfferRow key={key} title={a.label} price={activityCost(game, key) ? formatKc(activityCost(game, key)) : 'Zdarma'} blocker={activityBlocker(game, key)} action="Vyrazit" onClick={() => on.activity(key)} />
                  ))}
                </ul>
              </div>
            ))}
            <SectionTitle>Loterie</SectionTitle>
            <ul className="list-none m-0 p-0">
              {Object.entries(LOTTERY).map(([key, l]) => <OfferRow key={key} title={l.label} detail={`Hlavní výhra ${formatKc(Math.max(...l.vyhry.map((v) => v[1])))}, letos ${game.yearly.loterie[key] || 0} z ${l.limit}`} price={formatKc(l.cena)} blocker={lotteryBlocker(game, key)} action="Vsadit" onClick={() => on.lottery(key)} />)}
            </ul>
            {game.age >= 15 && (
              <div>
                <SectionTitle>Podsvětí</SectionTitle>
                <ul className="list-none m-0 p-0">
                  {Object.entries(CRIMES).map(([key, c]) => <OfferRow key={key} title={c.label} detail={c.hint} blocker={crimeBlocker(game, key)} action="Riskovat" onClick={() => on.crime(key)} />)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}

function Graveyard({ game, onRestart, onContinue }) {
  const ribbon = getRibbon(game);
  const heirs = game.people.filter((p) => p.role === 'child' && p.alive);
  const { worth, tax, net } = inheritanceOf(game);
  const spouses = game.people.filter((p) => p.role === 'partner' && p.status === 'manzele').length;
  return (
    <div className="absolute inset-0 z-20 overflow-y-auto zb-fade" style={{ background: COLORS.pozadi }} role="dialog" aria-modal="true" aria-label="Hřbitov">
      <div className="relative overflow-hidden px-5 pt-10 text-center">
        <Skyline className="absolute inset-x-0 bottom-0 w-full" style={{ height: 150 }} />
        <span aria-hidden="true" className="absolute rounded-full" style={{ width: 44, height: 44, top: 36, right: 28, background: '#f4f1e6' }} />
        <div className="relative mx-auto px-5 pt-10 pb-7" style={{ width: 'min(100%, 290px)', background: '#3a3a40', borderRadius: '145px 145px 0 0', boxShadow: 'inset -10px 0 0 #2f2f35, inset 0 2px 0 #55555e' }}>
          <div className="flex justify-center"><Avatar gender={game.gender} age={game.age} look={game.look} dead size={92} /></div>
          <h2 className="m-0 mt-4 text-2xl font-semibold leading-tight">{fullName(game)}</h2>
          <p className="m-0 mt-2 text-base text-zinc-300">{yearsLabel(game.dead.age)}, {game.city.name}</p>
          <p className="m-0 text-base text-zinc-300">Příčina: {game.dead.cause}</p>
        </div>
      </div>
      <div className="px-5 pb-8">
        <div className="relative rounded-2xl px-5 py-4 text-center" style={{ background: COLORS.text, color: COLORS.pozadi }}>
          <p className="m-0 text-2xl font-semibold" style={{ letterSpacing: '-.02em' }}>{ribbon.label}</p><p className="m-0 text-base">{ribbon.text}</p>
        </div>
        <div className="mt-3">
          <InfoRow label="Čisté jmění">{formatKc(worth)}</InfoRow>
          <InfoRow label="Vzdělání">{educationText(game)}</InfoRow>
          <InfoRow label="Povolání">{game.kariera ? JOBS[game.kariera].zebricek[0][game.gender === 'm' ? 0 : 1] : 'Žádné stálé'}</InfoRow>
          <InfoRow label="Rodina">{spouses ? 'v manželství, ' : ''}{childrenLabel(game.people.filter((p) => p.role === 'child').length)}</InfoRow>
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
                  <button type="button" onClick={() => onContinue(p.id)} className="flex items-center gap-2 w-full py-3"><PersonLine person={p} status={personStatus(p)} /><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none' }} /></button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="mt-5"><PrimaryButton onClick={onRestart}><Baby size={20} aria-hidden="true" />Začít úplně nový život</PrimaryButton></div>
      </div>
    </div>
  );
}

function MenuSheet({ onClose, onSave, onOverview, onReset }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog title="Menu" onClose={onClose} bottom>
      <div className="px-5 pt-2 pb-6 flex flex-col gap-2">
        <PrimaryButton tone="vedlejsi" onClick={onSave}><Save size={20} aria-hidden="true" />Uložit hru</PrimaryButton>
        <PrimaryButton tone="vedlejsi" onClick={onOverview}><ScrollText size={20} aria-hidden="true" />Přehled života</PrimaryButton>
        {confirming ? (
          <div className="rounded-2xl p-4" style={{ background: COLORS.plocha2 }}>
            <p className="m-0 mb-3 font-medium">Současný život se nenávratně smaže. Začít znovu?</p>
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton tone="vedlejsi" onClick={() => setConfirming(false)}>Zpět</PrimaryButton>
              <PrimaryButton tone="nebezpeci" onClick={onReset}>Smazat</PrimaryButton>
            </div>
          </div>
        ) : (
          <PrimaryButton tone="nebezpeci" onClick={() => setConfirming(true)}><RotateCcw size={20} aria-hidden="true" />Nový život</PrimaryButton>
        )}
        <p className="m-0 mt-1 text-sm text-zinc-400">Hra se ukládá sama po každém kroku, do tohoto prohlížeče.</p>
      </div>
    </Dialog>
  );
}

function OverviewSheet({ game, onClose }) {
  return (
    <Dialog title="Přehled života" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <InfoRow label="Jméno">{fullName(game)}</InfoRow>
        <InfoRow label="Věk">{yearsLabel(game.age)}</InfoRow>
        <InfoRow label="Práce">{game.job ? jobTitle(game) : game.pension ? 'V důchodu' : 'Bez práce'}</InfoRow>
        <InfoRow label="Rodné město">{game.city.name}</InfoRow>
        <InfoRow label="Vzdělání">{educationText(game)}</InfoRow>
        <InfoRow label="Čisté jmění">{formatKc(netWorth(game))}</InfoRow>
        <InfoRow label="Životní rozhodnutí">{game.decisions}</InfoRow>
        <InfoRow label="Rodina">{childrenLabel(game.people.filter((p) => p.role === 'child').length)}</InfoRow>
        <InfoRow label="Generace">{game.generace}.</InfoRow>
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

function StartScreen({ onStart }) {
  const [candidate, setCandidate] = useState(createCharacter);
  const [mother, father] = candidate.people;
  return (
    <div className="relative h-full flex flex-col overflow-y-auto">
      <div className="relative px-6 pt-10 pb-8 flex flex-col justify-between overflow-hidden" style={{ flex: '1 0 auto', minHeight: 330 }}>
        <Skyline className="absolute inset-x-0 bottom-0 w-full" style={{ height: 170 }} />
        <div className="relative">
          <h1 className="m-0 text-5xl font-semibold leading-none" style={{ letterSpacing: '-.045em' }}>Životaběh</h1>
          <p className="m-0 mt-3 text-lg text-zinc-400">Jeden český život, rok po roku.</p>
        </div>
        <div className="relative self-center mt-6 rounded-full" style={{ boxShadow: `0 0 0 8px ${COLORS.pozadi}` }}><Avatar gender={candidate.gender} age={0} look={candidate.look} mood={90} size={168} /></div>
      </div>
      <div className="relative px-6 pt-6 pb-6" style={{ flex: 'none', background: COLORS.pozadi, borderTop: `1px solid ${COLORS.linka}` }}>
        <h2 className="m-0 text-2xl font-semibold leading-tight">{candidate.firstName} {candidate.lastName}</h2>
        <p className="m-0 mt-1 mb-3 text-base text-zinc-400">{candidate.gender === 'm' ? 'Chlapeček' : 'Holčička'}, {candidate.city.name}</p>
        <InfoRow label="Matka">{mother.firstName}, {mother.job}</InfoRow>
        <InfoRow label="Otec">{father.firstName}, {father.job}</InfoRow>
        <div className="flex flex-col gap-2 mt-4">
          <PrimaryButton onClick={() => onStart(candidate)}>Začít život</PrimaryButton>
          <PrimaryButton tone="vedlejsi" onClick={() => setCandidate(createCharacter())}><Dices size={20} aria-hidden="true" />Narodit se jinde</PrimaryButton>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [game, setGame] = useState(loadGame);
  const [sheet, setSheet] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text) => setToast({ text, id: newId() }), []);

  useEffect(() => {
    if (game && !saveGame(game)) showToast('Prohlížeč nedovolil hru uložit.');
  }, [game, showToast]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const closeSheet = () => setSheet(null);
  const restart = () => { clearSave(); setSheet(null); setGame(null); };
  const manualSave = () => { showToast(saveGame(game) ? 'Hra je uložená.' : 'Prohlížeč nedovolil hru uložit.'); setSheet(null); };
  const act = (fn) => { setGame(fn(game)); setSheet(null); };
  const schoolAndWork = {
    school: (key) => act((g) => doSchoolAction(g, key)),
    dropOut: () => act(dropOut),
    returnToSchool: () => act(returnToSchool),
    extend: () => act(startExtension),
    university: (key) => act((g) => applyToUniversity(g, key)),
    interview: (id) => act((g) => applyForJob(g, id)),
    work: (key) => act((g) => doWorkAction(g, key)),
    promotion: () => act(askPromotion),
    quit: () => act(quitJob),
  };
  const relations = {
    interact: (id, key) => act((g) => interact(g, id, key)),
    partner: (key) => act((g) => startPartnerStep(g, key)),
    breakUp: () => act(breakUp),
    dating: (key) => setGame(openDating(game, key)),
    askOut: (id) => act((g) => askOut(g, id)),
    adopt: () => act(adopt),
  };
  const property = {
    move: (key) => act((g) => moveTo(g, key)),
    buyCar: (offer) => act((g) => buyCar(g, offer)),
    repairCar: (id) => act((g) => repairCar(g, id)),
    sellCar: (id) => act((g) => sellCar(g, id)),
    drivingSchool: () => act(takeDrivingSchool),
    buyHome: (key, onCredit) => act((g) => buyProperty(g, key, onCredit)),
    moveHome: (id) => act((g) => moveIntoProperty(g, id)),
    toggleRent: (id) => act((g) => toggleRent(g, id)),
    renovate: (id) => act((g) => renovate(g, id)),
    sellHome: (id) => act((g) => sellProperty(g, id)),
  };
  const activities = {
    activity: (key) => act((g) => doActivity(g, key)),
    doctor: (id) => act((g) => seeDoctor(g, id)),
    checkup: () => act(checkup),
    lottery: (key) => act((g) => playLottery(g, key)),
    crime: (key) => act((g) => startCrime(g, key)),
    prison: (key) => act((g) => doPrisonAction(g, key)),
  };

  return (
    <div className="zb-app flex justify-center h-screen" style={{ height: '100dvh', background: COLORS.pozadi, color: COLORS.text }}>
      <style>{GLOBAL_CSS}</style>
      <div className="relative w-full h-full flex flex-col overflow-hidden" style={{ maxWidth: 480, boxShadow: `0 0 0 1px ${COLORS.linka}` }}>
        {!game ? <StartScreen onStart={setGame} /> : (
          <>
            <Header game={game} onMenu={() => setSheet('menu')} />
            <Journal log={game.log} />
            <StatsPanel key={`${game.generace}-${game.firstName}`} stats={game.stats} />
            <BottomNav onOpen={setSheet} onAge={() => setGame(ageUp(game))} disabled={Boolean(game.pending || game.dead)} />
            {sheet === 'skola' && <SchoolSheet game={game} onClose={closeSheet} on={schoolAndWork} />}
            {sheet === 'majetek' && <PropertySheet game={game} onClose={closeSheet} on={property} />}
            {sheet === 'vztahy' && <RelationsSheet game={game} onClose={closeSheet} on={relations} />}
            {sheet === 'aktivity' && <ActivitiesSheet game={game} onClose={closeSheet} on={activities} />}
            {sheet === 'menu' && <MenuSheet onClose={closeSheet} onSave={manualSave} onOverview={() => setSheet('prehled')} onReset={restart} />}
            {sheet === 'prehled' && <OverviewSheet game={game} onClose={closeSheet} />}
            {!sheet && game.pending && <EventModal game={game} onChoose={(i) => setGame(resolveChoice(game, i))} onClose={() => setGame(closeEvent(game))} />}
            {!sheet && !game.pending && game.dead && <Graveyard game={game} onRestart={restart} onContinue={(id) => setGame(continueAsChild(game, id))} />}
          </>
        )}
        {toast && <div key={toast.id} role="status" className="zb-up absolute left-4 right-4 z-30 rounded-2xl px-4 py-3 text-center text-base font-semibold" style={{ top: 16, background: COLORS.text, color: COLORS.pozadi }}>{toast.text}</div>}
      </div>
    </div>
  );
}
