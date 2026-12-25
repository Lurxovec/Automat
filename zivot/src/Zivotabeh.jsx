import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity, Baby, BookOpen, Brain, Briefcase, Cake, CalendarPlus, Car, ChevronRight, Coins, Dices, Dumbbell,
  DoorOpen, GraduationCap, Heart, HeartPulse, Home, Landmark, MapPin, Menu, PartyPopper, Plus, RotateCcw,
  Save, ScrollText, Smile, Sparkles, Star, Users, Wallet, X,
} from 'lucide-react';

/* =====================================================================================
   1) DATOVÉ KONSTANTY
   ===================================================================================== */

const SAVE_KEY = 'zivotabeh-ulozena-hra';
const SAVE_VERSION = 1;
const EVENT_CHANCE = 0.8;

const COLORS = {
  modra: '#11457e',
  modraSvetla: '#2a659f',
  cervena: '#d7141a',
  cervenaTmava: '#9d0d12',
  zelena: '#1b8a4b',
  zluta: '#e3a008',
  obloha: '#bcd9f2',
};

const FIRST_NAMES = {
  m: ['Jakub', 'Jan', 'Tomáš', 'Matěj', 'Vojtěch', 'Adam', 'Ondřej', 'Filip', 'David', 'Lukáš', 'Martin', 'Petr',
    'Štěpán', 'Marek', 'Daniel', 'Václav', 'Šimon', 'Dominik', 'Kryštof', 'Antonín', 'Jiří', 'Radek', 'Matyáš', 'Honza'],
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
  stesti: 'Štěstí', zdravi: 'Zdraví', inteligence: 'Inteligence', vzhled: 'Vzhled', prospech: 'Prospěch',
  otec: 'Vztah s tátou', matka: 'Vztah s mámou', kamarad: 'Přátelství', sourozenec: 'Vztah se sourozencem',
};

const EDUCATION_LABELS = {
  zadne: 'Bez vzdělání', zakladni: 'Základní', vyucen: 'Střední s výučním listem', maturita: 'Střední s maturitou',
};

const PROGRAMS = {
  gymnazium: { label: 'Gymnázium', years: 4, exam: 'maturita', enter: 'na gymnázium' },
  prumyslovka: { label: 'Střední průmyslovka', years: 4, exam: 'maturita', enter: 'na průmyslovku' },
  uciliste: { label: 'Střední odborné učiliště', years: 3, exam: 'vyucen', enter: 'na učiliště' },
};

const FLAG_LABELS = {
  pes: 'Má psa z útulku', fotbal: 'Hraje fotbal', housle: 'Hraje na housle', sachy: 'Hraje šachy', skaut: 'Je ve skautu',
  koureni: 'Kouří', kapela: 'Hraje v kapele', ridicak: 'Má řidičák', tetovani: 'Má tetování', tanecni: 'Prošel si tanečními',
  brigada: 'Má za sebou první brigádu', volby: 'Byl u voleb',
};

const ROLE_LABELS = {
  father: () => 'Otec',
  mother: () => 'Matka',
  sibling: (p) => (p.gender === 'm' ? 'Mladší bratr' : 'Mladší sestra'),
  friend: (p) => (p.gender === 'm' ? 'Nejlepší kamarád' : 'Nejlepší kamarádka'),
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

/* --- Pomocníci pro stručný zápis událostí ---
   volba(popisek, výsledek, výsledek)  – hráč vybírá volbu, výsledek se losuje podle váhy
   vysledek(váha nebo funkce stavu, text, dopady)
   V textech: {mužský|ženský} tvar podle pohlaví, {otec}, {matka}, {kamarad}, {vmeste} */
const volba = (label, ...outcomes) => ({ label, outcomes });
const vysledek = (w, text, fx = {}) => ({ w, text, fx });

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
    cond: (g) => !g.people.some((p) => p.role === 'sibling') && g.people.find((p) => p.role === 'mother').age <= 44,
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
    id: 'hadka-rodicu', min: 8, max: 15, title: 'Hádka za zdí',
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
];

const EVENT_INDEX = Object.fromEntries([...EVENTS, ...MILESTONES].map((e) => [e.id, e]));

/* =====================================================================================
   2) HERNÍ LOGIKA (čisté funkce, bez Reactu)
   ===================================================================================== */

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
    const person = g.people.find((p) => p.role === role);
    return person ? person.firstName : fallback;
  };
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => (g.gender === 'm' ? m : f))
    .replace(/\{otec\}/g, nameOf('father', 'Táta'))
    .replace(/\{matka\}/g, nameOf('mother', 'Máma'))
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
    school: { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 },
    education: 'zadne',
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
function applyEffects(g, fx) {
  let next = { ...g, stats: { ...g.stats }, school: { ...g.school }, people: g.people, flags: g.flags };
  const changes = [];
  const roleOf = { otec: 'father', matka: 'mother', kamarad: 'friend', sourozenec: 'sibling' };

  STATS.forEach(({ key }) => {
    if (!fx[key]) return;
    const before = next.stats[key];
    next.stats[key] = clamp(before + fx[key]);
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
  if (fx.flag && !next.flags.includes(fx.flag)) next.flags = [...next.flags, fx.flag];
  if (fx.nastup) {
    next.school = { stage: 'ss', program: fx.nastup, year: 1, prospech: clamp(next.school.prospech || next.stats.inteligence), approach: null, attempts: 0 };
  }
  if (fx.nastup === null) next.school = { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 };
  if (fx.slozenaZkouska) {
    next.education = PROGRAMS[next.school.program].exam;
    next.school = { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 };
  }
  if (fx.neslozenaZkouska) {
    next.school.attempts += 1;
    if (next.school.attempts >= 3) {
      next = addLog(next, 'skola', fill('Vyčerpal{|a} jsi všechny opravné termíny. Škola pro tebe končí bez závěrečné zkoušky.', next));
      next.school = { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 };
    }
  }
  return { g: next, changes };
}

function checkDeath(g) {
  if (g.dead || g.stats.zdravi > 0) return g;
  const next = addLog({ ...g, dead: { age: g.age, cause: 'podlomené zdraví' } }, 'smrt', 'Tvoje tělo to vzdalo. Příčina: podlomené zdraví.');
  return next;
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

function advanceSchool(g) {
  let next = g;
  if (next.age === 6) {
    const prospech = clamp(Math.round(next.stats.inteligence * 0.7 + rand(15, 35)));
    next = { ...next, school: { stage: 'zs', program: null, year: 1, prospech, approach: null, attempts: 0 } };
    return addLog(next, 'skola', fill('Nastoupil{|a} jsi na základní školu {vmeste}. Kornout sladkostí je větší než ty a aktovka těžší.', next));
  }
  if (next.school.stage === 'zadna') return next;

  const { prospech } = next.school;
  next = addLog(next, 'skola', fill(reportCard(prospech), next));
  if (gradeAverage(prospech) <= 1.5) next = { ...next, money: next.money + 500 };
  const drifted = clamp(prospech + (next.stats.inteligence - prospech) * 0.2 + rand(-4, 4));

  if (next.school.stage === 'zs' && next.school.year >= 9) {
    next = { ...next, education: 'zakladni', school: { ...next.school, year: 9, prospech: drifted, approach: null } };
    next = addLog(next, 'skola', fill('Dokončil{|a} jsi základní školu. Na rozloučenou jste zpívali a nikdo neplakal, jen třídní.', next));
    return { ...next, pending: { eventId: 'vyber-stredni', result: null } };
  }

  next = { ...next, school: { ...next.school, year: next.school.year + 1, prospech: drifted, approach: null } };
  if (next.school.stage === 'ss') {
    const program = PROGRAMS[next.school.program];
    if (next.school.year >= program.years) {
      next = addLog(next, 'skola', next.school.attempts ? 'Čeká tě opravný termín závěrečné zkoušky.' : `Poslední ročník (${program.label.toLowerCase()}). Čeká tě ${program.exam === 'maturita' ? 'maturita' : 'závěrečná zkouška'}.`);
      return { ...next, pending: { eventId: program.exam === 'maturita' ? 'zkouska-maturita' : 'zkouska-vyucen', result: null } };
    }
  }
  return next;
}

function advancePeople(g) {
  let next = { ...g, people: g.people.map((p) => (p.alive ? { ...p, age: p.age + 1, relation: clamp(p.relation + rand(-2, 1)) } : p)) };
  next.people.forEach((p) => {
    if (!p.alive || p.age < 62) return;
    if (Math.random() < ((p.age - 60) / 100) ** 1.6) {
      next = { ...next, people: next.people.map((q) => (q.id === p.id ? { ...q, alive: false } : q)), stats: { ...next.stats, stesti: clamp(next.stats.stesti - 18) } };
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

// Roční bilance. V dětství jen kapesné, od fáze 2 sem přibudou platy a výdaje.
function advanceFinance(g) {
  if (g.age < 6 || g.age > 18) return g;
  const parents = g.people.filter((p) => (p.role === 'father' || p.role === 'mother') && p.alive);
  const base = parents.reduce((sum, p) => sum + (p.allowance * p.relation) / 100, 0) / 2;
  const amount = Math.round((base * (0.35 + g.age / 14)) / 10) * 10;
  if (amount <= 0) return g;
  return addLog({ ...g, money: g.money + amount }, 'penize', `Na kapesném ti rodiče za rok dali ${formatKc(amount)}.`);
}

const availableEvents = (g) => EVENTS.filter((e) => g.age >= e.min && g.age <= e.max && !g.usedEvents.includes(e.id) && (!e.cond || e.cond(g)));

function ageUp(g) {
  if (g.dead || g.pending) return g;
  let next = { ...g, age: g.age + 1 };
  next = { ...next, log: [...next.log, { age: next.age, items: [] }] };
  next = advancePeople(next);
  next = advanceStats(next);
  next = advanceFinance(next);
  next = advanceSchool(next);
  next = checkDeath(next);
  if (!next.dead && next.age > 65 && Math.random() < ((next.age - 60) / 60) ** 3) {
    next = addLog({ ...next, dead: { age: next.age, cause: 'stáří' }, pending: null }, 'smrt', fill('Usnul{|a} jsi v křesle u televize a už ses neprobudil{|a}. Příčina: stáří.', next));
  }
  if (next.dead) return { ...next, pending: null };
  if (next.pending) return next;

  const pool = availableEvents(next);
  if (pool.length && Math.random() < EVENT_CHANCE) {
    return { ...next, pending: { eventId: pick(pool).id, result: null } };
  }
  const group = QUIET_YEARS.find((q) => next.age >= q.min && next.age <= q.max);
  next = addLog(next, 'klid', fill(pick(group.lines), next));
  return next;
}

function resolveChoice(g, choiceIndex) {
  if (!g.pending || g.pending.result) return g;
  const event = EVENT_INDEX[g.pending.eventId];
  const choice = event.choices[choiceIndex];
  const outcome = pickWeighted(choice.outcomes, g);
  const text = fill(outcome.text, g);
  let next = addLog(g, 'udalost', `${event.title}${/[?!]$/.test(event.title) ? '' : ':'} ${text}`);
  const applied = applyEffects(next, outcome.fx);
  next = applied.g;
  next = {
    ...next,
    decisions: g.decisions + 1,
    usedEvents: MILESTONES.some((m) => m.id === event.id) ? g.usedEvents : [...g.usedEvents, event.id],
    pending: { eventId: event.id, result: { choice: fill(choice.label, g), text, changes: applied.changes } },
  };
  return checkDeath(next);
}

const closeEvent = (g) => (g.pending && g.pending.result ? { ...g, pending: null } : g);

function doSchoolAction(g, actionKey) {
  if (g.dead || g.pending || g.school.stage === 'zadna' || g.school.approach) return g;
  const outcome = pickWeighted(SCHOOL_ACTIONS[actionKey].outcomes, g);
  let next = applyEffects(addLog(g, 'skola', fill(outcome.text, g)), outcome.fx).g;
  next = { ...next, school: { ...next.school, approach: actionKey } };
  if (actionKey === 'zaskolu' && next.school.stage === 'ss' && next.school.prospech < 25 && Math.random() < 0.4) {
    next = addLog(next, 'skola', fill('Ředitel ti s lítostí v hlase oznámil vyloučení ze školy. Lítost byla hraná.', next));
    next = { ...next, school: { stage: 'zadna', program: null, year: 0, prospech: 0, approach: null, attempts: 0 } };
  }
  return next;
}

function dropOut(g) {
  if (g.dead || g.pending || g.school.stage !== 'ss') return g;
  const next = addLog(g, 'skola', fill('Ukončil{|a} jsi střední školu. Vrátný ti zamával a řekl, že se tam za rok stejně vrátíš.', g));
  return applyEffects(next, { otec: -10, matka: -10, stesti: 4, nastup: null }).g;
}

const canReturnToSchool = (g) => g.school.stage === 'zadna' && g.education === 'zakladni' && g.age >= 15;
const returnToSchool = (g) => (canReturnToSchool(g) && !g.pending && !g.dead 
  ? { ...g, school: { ...g.school, prospech: g.stats.inteligence }, pending: { eventId: 'vyber-stredni', result: null } } : g);

/* --- Ukládání --- */
function loadGame() {
  try {
    const data = JSON.parse(window.localStorage.getItem(SAVE_KEY));
    if (!data || !data.stats || !Array.isArray(data.people) || !Array.isArray(data.log) || !data.school) return null;
    if (data.pending && !EVENT_INDEX[data.pending.eventId]) data.pending = null;
    return { flags: [], usedEvents: [], decisions: 0, dead: null, pending: null, ...data, version: SAVE_VERSION };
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
  html, body, #root { height: 100%; margin: 0; }
  .zb-app { font-family: 'Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif; color-scheme: light; }
  .zb-app button:focus-visible { outline: 3px solid ${COLORS.zluta}; outline-offset: 2px; }
  .zb-app [tabindex="-1"]:focus { outline: none; }
  @keyframes zb-up { from { transform: translateY(24px); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes zb-fade { from { opacity: 0; } to { opacity: 1; } }
  .zb-up { animation: zb-up .24s ease-out; }
  .zb-fade { animation: zb-fade .18s ease-out; }
  .zb-bar { transition: width .5s ease-out, background-color .3s; }
  .zb-press { transition: transform .1s; }
  .zb-press:active { transform: scale(.95); }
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
        <rect width="100" height="100" fill={COLORS.obloha} />
        <circle cx="80" cy="20" r="26" fill="#d8eafa" />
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
          <g><ellipse cx="50" cy={mouthY} rx="7" ry="5" fill={COLORS.cervena} /><circle cx="50" cy={mouthY} r="2.6" fill="#fff" /></g>
        ) : (
          <path d={`M43 ${mouthY} Q50 ${mouthY + curve} 57 ${mouthY} ${mood > 80 ? 'Z' : ''}`} fill={mood > 80 ? '#fff' : 'none'} stroke="#8f2f2a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {/* vlasy vpředu */}
        {stage === 'baby' && <path d={`M50 ${top + 2} q-9 -3 -5 -9 q5 -5 8 0 q1 4 -4 4`} stroke={hair} strokeWidth="3" fill="none" strokeLinecap="round" />}
        {stage === 'child' && male && <path d={`M27 ${face.cy - 3} Q25 ${top - 7} 50 ${top - 6} Q75 ${top - 7} 73 ${face.cy - 3} Q69 ${top + 11} 50 ${top + 11} Q31 ${top + 11} 27 ${face.cy - 3} Z`} fill={hair} />}
        {stage === 'child' && !male && (
          <g><path d={`M27 ${face.cy} Q24 ${top - 6} 50 ${top - 5} Q76 ${top - 6} 73 ${face.cy} Q68 ${top + 14} 50 ${top + 5} Q32 ${top + 14} 27 ${face.cy} Z`} fill={hair} /><circle cx="26" cy="47" r="3.5" fill={COLORS.cervena} /><circle cx="74" cy="47" r="3.5" fill={COLORS.cervena} /></g>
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

// Silueta města: kopce, panelák, kostel a chalupy
function Skyline({ className = '', style }) {
  return (
    <svg viewBox="0 0 480 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className} style={style}>
      <path d="M0 62 Q70 30 150 56 T310 46 T480 58 V90 H0 Z" fill="#fff" opacity=".08" />
      <g fill="#fff" opacity=".14">
        <path d="M18 90 V34 H72 V90 Z M78 90 V46 H122 V90 Z" />
        <path d="M214 90 V46 L223 18 L232 46 V60 H268 V90 Z M221 18 h4 v-8 h-4 Z" />
        <path d="M300 90 V64 L320 48 L340 64 V90 Z M346 90 V68 L364 54 L382 68 V90 Z" />
        <path d="M410 90 V30 H424 V90 Z M430 90 V52 H474 V90 Z" />
      </g>
      <g fill={COLORS.modra} opacity=".55">
        {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}-${c}`} x={24 + c * 12} y={40 + r * 10} width="6" height="5" />))}
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`b${r}-${c}`} x={84 + c * 12} y={52 + r * 10} width="6" height="5" />))}
      </g>
    </svg>
  );
}

function Header({ game, onMenu }) {
  return (
    <header className="relative overflow-hidden text-white" style={{ background: COLORS.modra, flex: 'none' }}>
      <Skyline className="absolute inset-x-0 bottom-0 w-full h-full" />
      <div className="relative flex items-center gap-3 px-4 py-3">
        <div className="rounded-full border-4 border-white" style={{ flex: 'none' }}>
          <Avatar gender={game.gender} age={game.age} look={game.look} mood={game.stats.stesti} dead={Boolean(game.dead)} size={64} />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-extrabold leading-tight break-words m-0">{game.firstName} {game.lastName}</h1>
          <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium m-0">
            <span>{yearsLabel(game.age)}</span>
            <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{game.city.name}</span>
          </p>
          <p className="inline-flex items-center gap-1 mt-1 mb-0 px-2 rounded-full bg-white text-base font-extrabold" style={{ color: game.money < 0 ? COLORS.cervena : COLORS.zelena }}>
            <Wallet size={15} aria-hidden="true" />{formatKc(game.money)}
          </p>
        </div>
        <button type="button" onClick={onMenu} aria-label="Otevřít menu" className="zb-press w-11 h-11 rounded-full flex items-center justify-center text-white self-start" style={{ background: COLORS.modraSvetla, flex: 'none' }}>
          <Menu size={22} />
        </button>
      </div>
    </header>
  );
}

const LOG_ICONS = {
  narozeni: { icon: Baby, color: COLORS.cervena }, rodina: { icon: Heart, color: '#c2255c' }, skola: { icon: GraduationCap, color: COLORS.modra },
  penize: { icon: Coins, color: COLORS.zelena }, udalost: { icon: Star, color: '#b7791f' }, klid: { icon: Cake, color: '#78716c' }, smrt: { icon: Activity, color: '#1c1917' },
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
    <main ref={ref} tabIndex={0} aria-label="Deník života" className="flex-1 min-h-0 overflow-y-auto bg-white px-4 pt-3 pb-6">
      {log.map((block) => (
        <section key={block.age} className="mb-4">
          <h2 className="text-lg font-extrabold m-0 mb-1 pb-1 border-b-2 border-stone-200" style={{ color: COLORS.modra }}>Věk {block.age}</h2>
          <ul className="list-none m-0 p-0">
            {block.items.map((item, i) => {
              const { icon: Icon, color } = LOG_ICONS[item.kind] || LOG_ICONS.klid;
              return (
                <li key={i} className="flex gap-2 py-1 text-base leading-snug text-stone-800">
                  <Icon size={17} aria-hidden="true" style={{ color, flex: 'none', marginTop: 2 }} />
                  <span className="min-w-0 break-words">{item.text}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}

function Bar({ value, label, height = 10 }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="w-full rounded-full bg-stone-200 overflow-hidden" style={{ height }}>
      <div className="zb-bar h-full rounded-full" style={{ width: `${value}%`, background: statColor(value) }} />
    </div>
  );
}

function StatsPanel({ stats }) {
  return (
    <section aria-label="Statistiky" className="grid grid-cols-2 gap-x-4 gap-y-2 px-4 pt-3 pb-5 bg-stone-50 border-t border-stone-200" style={{ flex: 'none' }}>
      {STATS.map(({ key, label, icon: Icon }) => (
        <div key={key} className="min-w-0">
          <div className="flex items-center gap-1 text-sm font-bold text-stone-800 mb-1">
            <Icon size={16} aria-hidden="true" /><span className="flex-1">{label}</span><span>{Math.round(stats[key])} %</span>
          </div>
          <Bar value={stats[key]} label={label} />
        </div>
      ))}
    </section>
  );
}

function NavButton({ icon: Icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className="zb-press flex flex-col items-center justify-center gap-1 py-2 font-bold text-white min-w-0" style={{ minHeight: 60, fontSize: 13, lineHeight: 1.1 }}>
      <Icon size={22} aria-hidden="true" /><span>{label}</span>
    </button>
  );
}

function BottomNav({ onOpen, onAge, disabled }) {
  return (
    <nav aria-label="Hlavní ovládání" className="relative grid grid-cols-5 items-center px-1" style={{ background: COLORS.modra, flex: 'none' }}>
      <NavButton icon={GraduationCap} label="Škola / Práce" onClick={() => onOpen('skola')} />
      <NavButton icon={Home} label="Majetek" onClick={() => onOpen('majetek')} />
      <div className="flex justify-center">
        <button type="button" id="plus-rok" onClick={onAge} disabled={disabled} aria-label="Zestárnout o jeden rok" className="zb-press absolute flex flex-col items-center justify-center rounded-full text-white border-4 border-white shadow-lg disabled:opacity-60" style={{ width: 80, height: 80, bottom: 8, background: COLORS.cervena, boxShadow: `0 5px 0 ${COLORS.cervenaTmava}` }}>
          <Plus size={26} strokeWidth={3.5} aria-hidden="true" /><span className="text-sm font-extrabold leading-none">1 ROK</span>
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
    <div className={`zb-fade absolute inset-0 z-20 flex justify-center ${bottom ? 'items-end' : 'items-center p-4'}`} style={{ background: 'rgba(12, 32, 56, .62)' }} onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={`zb-up w-full bg-white overflow-hidden flex flex-col shadow-2xl ${bottom ? 'rounded-t-3xl' : 'rounded-3xl'}`} style={{ maxHeight: bottom ? '82%' : '100%' }}>
        {onClose && (
          <div className="flex items-center justify-between pl-5 pr-2 pt-2" style={{ flex: 'none' }}>
            <h2 className="text-xl font-extrabold m-0" style={{ color: COLORS.modra }}>{title}</h2>
            <button type="button" onClick={onClose} aria-label="Zavřít" className="w-11 h-11 flex items-center justify-center rounded-full text-stone-600"><X size={22} /></button>
          </div>
        )}
        <div className="overflow-y-auto min-h-0">{children}</div>
      </div>
    </div>
  );
}

function PrimaryButton({ children, onClick, tone = 'modra' }) {
  return (
    <button type="button" onClick={onClick} className="zb-press w-full rounded-2xl px-4 py-3 text-base font-extrabold text-white flex items-center justify-center gap-2" style={{ background: COLORS[tone], minHeight: 48 }}>
      {children}
    </button>
  );
}

function ChoiceButton({ children, onClick }) {
  return (
    <button type="button" onClick={onClick} className="zb-press w-full rounded-2xl px-4 py-3 text-base font-bold text-left border-2 bg-white flex items-center justify-between gap-2" style={{ borderColor: COLORS.modra, color: COLORS.modra, minHeight: 48 }}>
      <span className="min-w-0">{children}</span><ChevronRight size={18} aria-hidden="true" style={{ flex: 'none' }} />
    </button>
  );
}

function EventModal({ game, onChoose, onClose }) {
  const event = EVENT_INDEX[game.pending.eventId];
  const { result } = game.pending;
  return (
    <Dialog title={event.title} key={result ? 'vysledek' : 'volba'}>
      <div className="relative overflow-hidden px-5 py-4 text-white" style={{ background: result ? COLORS.modra : COLORS.cervena }}>
        <Skyline className="absolute inset-x-0 bottom-0 w-full h-full" />
        <p className="relative m-0 text-sm font-bold">{result ? `Tvoje volba: ${result.choice}` : `Věk ${game.age}`}</p>
        <h2 className="relative m-0 text-2xl font-extrabold leading-tight">{event.title}</h2>
      </div>
      <div className="p-5">
        <p className="m-0 mb-4 text-lg leading-snug text-stone-800">{result ? result.text : fill(event.text, game)}</p>
        {result ? (
          <div>
            {result.changes.length > 0 && (
              <ul className="list-none flex flex-wrap gap-2 m-0 mb-5 p-0">
                {result.changes.map((c) => (
                  <li key={c.label} className="rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: c.delta > 0 ? COLORS.zelena : COLORS.cervena }}>
                    {c.label} {c.delta > 0 ? '+' : '−'}{c.money ? formatKc(Math.abs(c.delta)) : Math.abs(Math.round(c.delta))}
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
    <div className="flex justify-between gap-4 py-2 border-b border-stone-200 text-base">
      <span className="text-stone-600">{label}</span><span className="font-bold text-stone-900 text-right">{children}</span>
    </div>
  );
}

function PhaseNote({ icon: Icon, title, children }) {
  return (
    <div className="flex gap-3 rounded-2xl p-4 mt-4" style={{ background: '#fff4d1' }}>
      <Icon size={22} aria-hidden="true" style={{ flex: 'none', color: '#7a5200' }} />
      <div><p className="m-0 font-extrabold text-stone-900">{title}</p><p className="m-0 text-base leading-snug text-stone-800">{children}</p></div>
    </div>
  );
}

function SchoolSheet({ game, onClose, onAction, onDropOut, onReturn }) {
  const [confirming, setConfirming] = useState(false);
  const { school } = game;
  const inSchool = school.stage !== 'zadna';
  const chosen = school.approach && SCHOOL_ACTIONS[school.approach];
  return (
    <Dialog title="Škola a práce" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <InfoRow label="Nejvyšší vzdělání">{EDUCATION_LABELS[game.education]}</InfoRow>
        {inSchool && (
          <div>
            <InfoRow label="Škola">{school.stage === 'zs' ? 'Základní škola' : PROGRAMS[school.program].label}</InfoRow>
            <InfoRow label={school.stage === 'zs' ? 'Třída' : 'Ročník'}>{school.year}. {school.stage === 'zs' ? 'třída' : 'ročník'}</InfoRow>
            <div className="py-3">
              <div className="flex justify-between text-base mb-1"><span className="text-stone-600">Prospěch</span><span className="font-bold">průměr {formatGrade(school.prospech)}</span></div>
              <Bar value={school.prospech} label="Prospěch" />
            </div>
            <h3 className="text-base font-extrabold mt-2 mb-2">Jak letos přistoupíš ke škole?</h3>
            {chosen ? (
              <p className="m-0 rounded-2xl bg-stone-100 p-4 text-base">Pro tento rok už máš vybráno: <strong>{chosen.label.toLowerCase()}</strong>. Další volba přijde s novým školním rokem.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {Object.entries(SCHOOL_ACTIONS).map(([key, a]) => (
                  <button key={key} type="button" onClick={() => onAction(key)} className="zb-press flex items-center gap-3 w-full text-left rounded-2xl border-2 border-stone-200 bg-white px-4 py-3">
                    <a.icon size={24} aria-hidden="true" style={{ color: COLORS.modra, flex: 'none' }} />
                    <span className="min-w-0"><span className="block font-extrabold text-stone-900">{a.label}</span><span className="block text-sm text-stone-600">{a.hint}</span></span>
                  </button>
                ))}
              </div>
            )}
            {school.stage === 'ss' && (
              <div className="mt-4">
                {confirming ? (
                  <div className="rounded-2xl p-4" style={{ background: '#fde8e8' }}>
                    <p className="m-0 mb-3 font-bold">Opravdu ukončit školu bez závěrečné zkoušky?</p>
                    <div className="grid grid-cols-2 gap-2">
                      <PrimaryButton onClick={() => setConfirming(false)}>Zůstat</PrimaryButton>
                      <PrimaryButton tone="cervena" onClick={onDropOut}>Ukončit</PrimaryButton>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirming(true)} className="w-full py-3 font-bold underline" style={{ color: COLORS.cervena }}>Ukončit školu</button>
                )}
              </div>
            )}
          </div>
        )}
        {!inSchool && game.age < 6 && <p className="text-base">Do školy nastoupíš v šesti letech. Zatím si užívej, že nejtěžší úkol dne je oběd.</p>}
        {canReturnToSchool(game) && (
          <div className="mt-4"><PrimaryButton onClick={onReturn}><GraduationCap size={20} aria-hidden="true" />Podat přihlášku na střední</PrimaryButton></div>
        )}
        {game.age >= 15 && <PhaseNote icon={Briefcase} title="Práce a vysoká škola">Trh práce, pohovory, platy a vysoké školy přibudou ve fázi 2.</PhaseNote>}
      </div>
    </Dialog>
  );
}

function PropertySheet({ game, onClose }) {
  return (
    <Dialog title="Majetek" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <InfoRow label="Hotovost">{formatKc(game.money)}</InfoRow>
        <InfoRow label="Čisté jmění">{formatKc(game.money)}</InfoRow>
        <InfoRow label="Bydlení">{game.age < 19 ? 'U rodičů' : 'Bez vlastního bydlení'}</InfoRow>
        <PhaseNote icon={Car} title="Autobazar a reality">Auta, opravy, nemovitosti a hypotéky přibudou ve fázi 4.</PhaseNote>
      </div>
    </Dialog>
  );
}

function RelationsSheet({ game, onClose }) {
  return (
    <Dialog title="Vztahy" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <ul className="list-none m-0 p-0">
          {game.people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3 border-b border-stone-200">
              <Avatar gender={p.gender} age={p.age} look={p.look} mood={p.relation} dead={!p.alive} size={56} />
              <div className="flex-1 min-w-0">
                <p className="m-0 font-extrabold text-stone-900">{p.firstName} {p.lastName}</p>
                <p className="m-0 mb-1 text-sm text-stone-600">{ROLE_LABELS[p.role](p)}{p.alive ? `, ${yearsLabel(p.age)}` : `, ${p.gender === 'm' ? 'zesnul' : 'zesnula'} ve věku ${yearsGen(p.age)}`}{p.alive && p.job ? `, ${p.job}` : ''}</p>
                {p.alive && <Bar value={p.relation} label={`Vztah: ${p.firstName}`} height={8} />}
              </div>
            </li>
          ))}
        </ul>
        <PhaseNote icon={Heart} title="Interakce a partneři">Trávení času, dárky, seznamka, svatba a děti přibudou ve fázi 3. Zatím vztahy ovlivňují tvoje volby v událostech.</PhaseNote>
      </div>
    </Dialog>
  );
}

function ActivitiesSheet({ onClose }) {
  return (
    <Dialog title="Aktivity" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <PhaseNote icon={Dumbbell} title="Volný čas a zdraví">Posilovna, knihovna, lékař, plastika a Sportka přibudou ve fázi 5.</PhaseNote>
        <PhaseNote icon={Landmark} title="Podsvětí">Krádeže, soud a vězení přibudou taky ve fázi 5. Do té doby sekej dobrotu.</PhaseNote>
      </div>
    </Dialog>
  );
}

function MenuSheet({ onClose, onSave, onOverview, onReset }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <Dialog title="Menu" onClose={onClose} bottom>
      <div className="px-5 pt-2 pb-6 flex flex-col gap-2">
        <PrimaryButton onClick={onSave}><Save size={20} aria-hidden="true" />Uložit hru</PrimaryButton>
        <PrimaryButton onClick={onOverview}><ScrollText size={20} aria-hidden="true" />Přehled života</PrimaryButton>
        {confirming ? (
          <div className="rounded-2xl p-4" style={{ background: '#fde8e8' }}>
            <p className="m-0 mb-3 font-bold">Současný život se nenávratně smaže. Začít znovu?</p>
            <div className="grid grid-cols-2 gap-2">
              <PrimaryButton onClick={() => setConfirming(false)}>Zpět</PrimaryButton>
              <PrimaryButton tone="cervena" onClick={onReset}>Smazat</PrimaryButton>
            </div>
          </div>
        ) : (
          <PrimaryButton tone="cervena" onClick={() => setConfirming(true)}><RotateCcw size={20} aria-hidden="true" />Nový život</PrimaryButton>
        )}
        <p className="m-0 mt-1 text-sm text-stone-600">Hra se ukládá sama po každém kroku, do tohoto prohlížeče.</p>
      </div>
    </Dialog>
  );
}

function OverviewSheet({ game, onClose }) {
  return (
    <Dialog title="Přehled života" onClose={onClose} bottom>
      <div className="px-5 pb-6">
        <InfoRow label="Jméno">{game.firstName} {game.lastName}</InfoRow>
        <InfoRow label="Věk">{yearsLabel(game.age)}</InfoRow>
        <InfoRow label="Rodné město">{game.city.name}</InfoRow>
        <InfoRow label="Vzdělání">{EDUCATION_LABELS[game.education]}</InfoRow>
        <InfoRow label="Čisté jmění">{formatKc(game.money)}</InfoRow>
        <InfoRow label="Životní rozhodnutí">{game.decisions}</InfoRow>
        <h3 className="text-base font-extrabold mt-4 mb-2">Co o tobě platí</h3>
        {game.flags.length ? (
          <ul className="list-none flex flex-wrap gap-2 m-0 p-0">
            {game.flags.map((f) => <li key={f} className="rounded-full px-3 py-1 text-sm font-bold bg-stone-200 text-stone-900">{game.gender === 'm' ? FLAG_LABELS[f] : FLAG_LABELS[f].replace('Prošel', 'Prošla').replace('Byl ', 'Byla ')}</li>)}
          </ul>
        ) : <p className="m-0 text-base text-stone-600">Zatím nic zvláštního. Koníčky a zlozvyky se tu objeví podle tvých rozhodnutí.</p>}
      </div>
    </Dialog>
  );
}

function DeathModal({ game, onRestart }) {
  return (
    <Dialog title="Konec života">
      <div className="p-6 text-center">
        <div className="flex justify-center mb-3"><Avatar gender={game.gender} age={game.age} look={game.look} dead size={96} /></div>
        <h2 className="m-0 text-2xl font-extrabold">{game.firstName} {game.lastName}</h2>
        <p className="mt-1 mb-4 text-lg text-stone-700">Dožitý věk: {yearsLabel(game.dead.age)}. Příčina: {game.dead.cause}.</p>
        <div className="text-left mb-5">
          <InfoRow label="Vzdělání">{EDUCATION_LABELS[game.education]}</InfoRow>
          <InfoRow label="Čisté jmění">{formatKc(game.money)}</InfoRow>
          <InfoRow label="Životní rozhodnutí">{game.decisions}</InfoRow>
        </div>
        <PrimaryButton tone="cervena" onClick={onRestart}><Baby size={20} aria-hidden="true" />Začít nový život</PrimaryButton>
      </div>
    </Dialog>
  );
}

function StartScreen({ onStart }) {
  const [candidate, setCandidate] = useState(createCharacter);
  const [mother, father] = candidate.people;
  return (
    <div className="relative h-full flex flex-col overflow-y-auto text-white" style={{ background: COLORS.modra }}>
      <div className="relative px-6 pt-8 pb-10 text-center" style={{ flex: '1 0 auto' }}>
        <Skyline className="absolute inset-x-0 bottom-0 w-full h-40" />
        <div className="relative">
          <h1 className="m-0 text-5xl font-extrabold leading-none">Životaběh</h1>
          <p className="mt-2 mb-6 text-lg">Jeden český život. Rok po roku, volbu po volbě.</p>
          <div className="inline-block rounded-full border-8 border-white"><Avatar gender={candidate.gender} age={0} look={candidate.look} mood={90} size={168} /></div>
        </div>
      </div>
      <div className="relative bg-white text-stone-900 rounded-t-3xl px-5 pt-5 pb-6" style={{ flex: 'none' }}>
        <h2 className="m-0 text-2xl font-extrabold leading-tight">{candidate.firstName} {candidate.lastName}</h2>
        <p className="m-0 mb-2 text-base text-stone-600">{candidate.gender === 'm' ? 'Chlapeček' : 'Holčička'}, {candidate.city.name}</p>
        <InfoRow label="Matka">{mother.firstName}, {mother.job}</InfoRow>
        <InfoRow label="Otec">{father.firstName}, {father.job}</InfoRow>
        <div className="flex flex-col gap-2 mt-4">
          <PrimaryButton tone="cervena" onClick={() => onStart(candidate)}><CalendarPlus size={20} aria-hidden="true" />Začít život</PrimaryButton>
          <button type="button" onClick={() => setCandidate(createCharacter())} className="zb-press w-full rounded-2xl border-2 py-3 text-base font-extrabold flex items-center justify-center gap-2" style={{ borderColor: COLORS.modra, color: COLORS.modra }}>
            <Dices size={20} aria-hidden="true" />Narodit se jinde
          </button>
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

  return (
    <div className="zb-app flex justify-center h-screen" style={{ height: '100dvh', background: COLORS.obloha }}>
      <style>{GLOBAL_CSS}</style>
      <div className="relative w-full h-full flex flex-col overflow-hidden bg-white text-stone-900 shadow-2xl" style={{ maxWidth: 480 }}>
        {!game ? <StartScreen onStart={setGame} /> : (
          <>
            <Header game={game} onMenu={() => setSheet('menu')} />
            <Journal log={game.log} />
            <StatsPanel stats={game.stats} />
            <BottomNav onOpen={setSheet} onAge={() => setGame(ageUp(game))} disabled={Boolean(game.pending || game.dead)} />
            {sheet === 'skola' && <SchoolSheet game={game} onClose={closeSheet} onAction={(key) => act((g) => doSchoolAction(g, key))} onDropOut={() => act(dropOut)} onReturn={() => act(returnToSchool)} />}
            {sheet === 'majetek' && <PropertySheet game={game} onClose={closeSheet} />}
            {sheet === 'vztahy' && <RelationsSheet game={game} onClose={closeSheet} />}
            {sheet === 'aktivity' && <ActivitiesSheet onClose={closeSheet} />}
            {sheet === 'menu' && <MenuSheet onClose={closeSheet} onSave={manualSave} onOverview={() => setSheet('prehled')} onReset={restart} />}
            {sheet === 'prehled' && <OverviewSheet game={game} onClose={closeSheet} />}
            {!sheet && game.pending && <EventModal game={game} onChoose={(i) => setGame(resolveChoice(game, i))} onClose={() => setGame(closeEvent(game))} />}
            {!sheet && !game.pending && game.dead && <DeathModal game={game} onRestart={restart} />}
          </>
        )}
        {toast && <div key={toast.id} role="status" className="zb-up absolute left-4 right-4 z-30 rounded-2xl px-4 py-3 text-center text-base font-bold text-white" style={{ top: 112, background: '#1c1917' }}>{toast.text}</div>}
      </div>
    </div>
  );
}
