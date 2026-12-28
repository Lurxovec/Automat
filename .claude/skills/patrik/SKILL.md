---
name: patrik
description: Vyrobí krátké svislé video (reel/TikTok/Shorts) s detektivní záhadou ve stylu „Patrik" – kreslený Patrick Jane s čajem, tři podezřelí s alibi, jeden lže, diváci hádají 1, 2 nebo 3 v komentářích. Plochá vektorová animace, svižný český hlas, titulky po slovech, hudba a zvuky, vše generované kódem. Použij vždy, když uživatel řekne „Patrik", „Patrick Jane", chce další záhadu, hádanku, díl s řešením nebo reel ve stejném stylu, i když skill výslovně nejmenuje.
---

# Patrik: videa se záhadou

Výstup: MP4 1080×1920, 30 fps, 25–30 s, česky (pokud uživatel nechce jinak).

## Postup

`K` je složka tohoto skillu, `D` pracovní složka ve scratchpadu (ne v repozitáři).

1. **Vymysli záhadu** (pravidla níže). Když téma nezadal, vyber sám a neopakuj příklad s náhrdelníkem.
2. `bash $K/scripts/patrik.sh new $D` zkopíruje základ a příklad a stáhne písmo a hlas.
3. Přepiš `$D/script.json` a `$D/scenes.js`. `engine.js` měň, jen když je to nutné.
4. `patrik.sh voice $D` vyrobí hlas, časování a zvuk a vypíše délku.
5. `patrik.sh sheet $D` a **prohlédni `sheet.jpg`**: překryvy, uříznuté texty, ruce mimo předměty. Oprav a opakuj.
6. `patrik.sh render $D nazev` (asi půl minuty), prohlédni `final.jpg` a pošli MP4 uživateli.
7. V odpovědi uveď řešení a připomeň, ať si pustí zvuk, protože hlas nejde odsud poslechnout.

## Záhada

- Jeden fakt o místě činu (nešel proud, čerstvý sníh, zamčeno zevnitř) vyvrací právě jedno alibi. Zbylá dvě musí s faktem prokazatelně jít dohromady, jinak se komentáře hádají o chybě, ne o viníkovi.
- Dej jednomu nevinnému podezřele znějící alibi jako falešnou stopu a střídej číslo viníka mezi díly.
- Řešení ve videu nezazní. Důvod říct nahlas až v samostatném dílu s řešením, pokud ho uživatel chce.
- Bez krve a skutečných lidí či případů: krádeže, zmizení, sabotáže.

## Stavba

| Část | Scéna | Obsah |
|---|---|---|
| Háček | `intro` | „Patrick Jane tohle vyřešil za vteřinu. Dokážeš to i ty?“ Štítek PŘÍPAD Č. N, razítko, stopky, přiblížení a otazník |
| Čin | vlastní | Co zmizelo, předmět se rozplyne na daném slově |
| Klíčový fakt | 1–2 vlastní | Fakt je vidět v obraze i ve štítku |
| Řada | `lineup` | „Máme tři podezřelé.“ Siluety se postupně rozsvítí |
| Alibi 1–3 | 3 vlastní | Každý ve svém prostředí, štítek PODEZŘELÝ/PODEZŘELÁ N a bublina s výpovědí |
| Lež | `lens` | „Jeden z nich lže.“ Lupa přejíždí po tvářích |
| Patrik ví | `knew` | Ťuká si na spánek, stopky, paprsky |
| Výzva | `cta` | KDO LŽE? Komentuj 1, 2 nebo 3 |

`intro`, `lineup`, `lens`, `knew` a `cta` nech z příkladu, měň v nich jen číslo případu a kulisu za Patrikem (v příkladu `villa` + `ground`).

## script.json

Pole vět v pořadí. `id`, `scene` (klíč v `S`; po sobě jdoucí stejné scény se spojí), `text` (`*hvězdičky*` = žlutě), volitelně `say` (výslovnost pro hlas: „Petrik Džejn“, číslice slovy), `gap` (pauza před větou, výchozí 0.13 s) a `sfx`: `[["zvuk","začátek slova",posun]]`.

Zvuky: `stamp ticks sparkle thunder powerdown chime reveal stomps pop blips hum piano thud whoosh`. Další se přidají do `SFX` v `scripts/audio.py`. Střihové švihy a hudba jsou automatické.

Věty krátké, dohromady asi 60 slov. `id` háčku `hook`/`hook2`, `knew` a `cta` zachovej, scény na ně odkazují.

## scenes.js

Každá scéna je `nazev(t,s,e)` (čas, začátek, konec) a vrací SVG řetězec. Nemá žádný stav, takže stejný čas dá vždy stejný obrázek; náhodu ber z `R(n)`. Obraz spouštěj podle řeči: `word('id','začátek slova')` vrací čas slova.

- Tvary: `rc ci el pa ln tx g`, animace `P(t,start,delka)`, `ez`, `L`, `pop`, prolnutí barev `mix`.
- Prvky: `badge`, `bubble(x,y,k,[řádky],ocásek)`, `clock`, `watch`, `rain`, `sky`, `steam`, `cup`.
- Postavy: `person({skin,body,legs,skirt,shoe,bc,mouth,brow,torso,hair,hairBack,back,front,hold},t)`. Chodidla jsou v 0,0, hlava kolem y −690, ruce jsou `[rameno,loket,dlaň]`. Definuj tři zřetelně odlišné (barva oblečení, účes, silueta) a dej je do `SUSPECTS` v pořadí 1–3. Musí brát `(t,{look,back,front})`.

## Vzhled

- Ploché tvary bez obrysů, sytá tmavá pozadí, jedna převládající barva na scénu, teplý kontrast u důležitého předmětu.
- Patrik: zlaté kudrny, šedomodrá vesta, světlá košile s vyhrnutými rukávy, tyrkysový šálek, úšklebek. Zůstává vždy stejný a kreslený, ne podoba skutečného herce.
- Titulky kolem y 1530, štítek y 232, bubliny y 470–505, postavy s chodidly kolem y 1500. Nad 200 a pod 1650 nic důležitého, překrývá to rozhraní aplikace.
- Dole „Fiktivní případ pro zábavu“. Žádná cizí loga.

## Hlas

Výchozí hlas je v `hlas/patrik.pt` (otisk hlasu pro model XTTS-v2). Když soubor chybí, použije se záložní počítačový hlas Piper.

- **Čí je:** skutečný hlas autora instagramového účtu, který uživateli podle jeho slov dovolil použít ho z reelu do těchto videí. Používej ho jen pro videa Patrik, neříkej jím nic jménem toho člověka a do popisku videa navrhni uvést autora a že jde o AI hlas.
- **Soubor nepatří do gitu:** repozitář je veřejný a otisk by si mohl vzít kdokoli. Proto ho `.gitignore` vynechává a je jen v balíčku `patrik.skill`. Když v čerstvém klonu chybí, požádej uživatele o ten balíček.
- **Licence:** XTTS-v2 je pod Coqui Public Model License, jen pro nekomerční použití. Pro výdělečný účet je potřeba jiný model nebo nahrávka přímo od autora.
- **Generování trvá několik minut**, takže `patrik.sh voice` pouštěj na pozadí. Každá věta má až 8 pokusů a vybere se ten, kterému přepis rozumí nejlíp. Věty se skóre pod 0.9 přegeneruj: `JEN=s1,s3 MAXT=16 patrik.sh voice $D`, nebo je přeformuluj. Velmi krátké věty (do 3 slov) modelu nejdou.
- **Tempo:** uživatel chce svižný hlas. Výchozí `TEMPO` je 1.1 (Piper 1.27), vyšší číslo zrychlí. `HLAS=piper` vynutí záložní hlas.
- **Vlastní nahrávka:** rozděl ji na `vo_<id>.wav` (mono, 16 bit), zapiš délky do `durs.json` a spusť jen `timeline.py` a `audio.py`.

## Potíže

- Hlas se nestáhne: síť musí povolit `huggingface.co` a `us.aws.cdn.hf.co`.
- Prázdné snímky nebo `ERR` ve výpisu: chyba v `scenes.js` nebo `word()` hledá slovo, které ve větě není.
