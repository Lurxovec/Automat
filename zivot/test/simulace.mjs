// Odehraje tisíce náhodných životů a kontroluje, že stav hry i texty zůstávají v pořádku
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const source = await readFile(new URL('../src/Zivotabeh.jsx', import.meta.url), 'utf8');
const names = [...source.matchAll(/^(?:function|const) ([A-Za-z_]+)/gm)].map((m) => m[1]);
const out = await build({
  stdin: { contents: `${source}\nexport { ${names.join(', ')} };`, resolveDir: new URL('..', import.meta.url).pathname, loader: 'jsx' },
  bundle: true, write: false, format: 'esm',
});
const G = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);

const rnd = (n) => Math.floor(Math.random() * n);
const chance = (p) => Math.random() < p;
const any = (list) => list[rnd(list.length)];
const count = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };

/* --- Statická kontrola dat --- */
const all = [...G.EVENTS, ...G.MILESTONES, ...G.INICIATIVY, ...G.LIDE_UDALOSTI, ...G.NAJEM_UDALOSTI, ...G.STAVBA_UDALOSTI, ...G.STREDNI_VEK.slice(0, 2), ...G.INTIMNI_UDALOSTI, ...G.VECIREK, ...G.ZLOCINY_UDALOSTI, ...G.PESTOUNSKE_UDALOSTI, ...G.RADNICE, ...G.SRAZY, ...G.DOSPIVANI_DETI, ...G.DOMOV_UDALOSTI, ...G.TAJNE_NASLEDKY];
const osoba = G.createPerson ? { gender: 'f' } : null;
for (const e of [...G.INICIATIVY, ...G.LIDE_UDALOSTI, ...G.NAJEM_UDALOSTI, ...G.STAVBA_UDALOSTI]) for (const t of [e.title, e.text, ...e.choices.flatMap((c) => [c.label, ...c.outcomes.map((o) => o.text)])]) {
  for (const gender of ['m', 'f']) assert.ok(!/[[\]|{}]/.test(G.fillPerson(t, { ...osoba, gender, firstName: 'Jana', lastName: 'Nováková' }).replace(/\{osoba\}|\{skutek\}|\{jmenoHrace\}/g, 'Jana').replace(/\{([^{}|]*)\|([^{}]*)\}/g, '$1')), `${e.id}: ${t}`);
  assert.ok(e.rys === undefined || G.RYSY[e.rys], e.id);
}
for (const e of G.EVENTS) if (e.svet) assert.ok(G.SVET[e.svet], e.id);
for (const [q, moznosti] of G.OTAZKY) assert.equal(new Set(moznosti).size, 3, q);
assert.equal(new Set(all.map((e) => e.id)).size, all.length, 'duplicitní id události');
for (const e of all) {
  assert.ok(e.choices.length >= 2 && e.choices.length <= 5, `${e.id}: počet voleb`);
  for (const c of e.choices) for (const o of c.outcomes) for (const f of [o.fx.flag, o.fx.odebrat]) if (f) assert.ok(G.FLAG_LABELS[f], `${e.id}: neznámý příznak ${f}`);
}

// Každé povolání má právě jeden obor a každá cesta k němu existuje
assert.deepEqual(Object.values(G.SEKTORY).flatMap((x) => x.jobs).sort(), Object.keys(G.JOBS).sort(), 'povolání mimo obory');
for (const [id, j] of Object.entries(G.JOBS)) {
  for (const k of (j.kval && j.kval.skoly) || []) assert.ok(G.PROGRAMS[k], `${id}: ${k}`);
  for (const k of (j.kval && j.kval.kurzy) || []) assert.ok(G.KURZY[k], `${id}: ${k}`);
  for (const k of G.oboryPrace(id)) assert.ok(G.VS_PROGRAMS[k], `${id}: ${k}`);
}
for (const list of [G.KURZY, G.PRIVYDELKY, G.PASIVNI]) for (const x of Object.values(list)) for (const t of [x.label, x.text, x.k, x.hint, x.hotovo, ...(x.texty || []), ...(x.smula ? [x.smula[0]] : [])].filter(Boolean)) for (const gender of ['m', 'f']) assert.ok(!/[{}|]/.test(G.fill(t, { ...G.createCharacter(), gender })), t);

// Texty dospívání musí jít přečíst za kluka i holku, na obou stranách
for (const gender of ['m', 'f']) for (const pohlavi of ['m', 'f']) {
  const dite = { ...G.createPerson('child', pohlavi, ['Novák', 'Nováková'], 15, 60), inteligence: 60, puberta: { vzdor: 60, skola: 40, zajem: 'hudba', vecerka: 'rozumna', kapesne: 'bezne', bylo: [] } };
  const g = { ...G.createCharacter(), gender, age: 40, people: [dite], pending: { eventId: 'ds-laska', result: null, kdo: dite.id } };
  for (const e of [...G.DOSPIVANI_DETI, ...G.DOSPIVANI]) for (const t of [e.title, G.fill(e.text, g), ...e.choices.flatMap((c) => [G.fill(c.label, g), ...c.outcomes.map((o) => G.fill(o.text, g))])]) assert.ok(!/[{}|[\]§]|undefined/.test(t), `${e.id}: ${t}`);
  for (const a of Object.values(G.AKCE_PUBERTAK)) for (const t of a.texty) assert.ok(!/[{}|[\]§]/.test(G.fill(G.fillPerson(t.replace(/\{osoba\}/g, 'Jana'), dite), g)), t);
  for (const x of Object.values(G.PARTY_STYLY)) assert.ok(!/[{}|§]/.test(G.fill(x.text, g)));
}
// Hledání najde sekci i konkrétní činnost a každý cíl existuje
{
  const g = { ...G.createCharacter(), age: 30 };
  for (const slovo of ['hypo', 'krev', 'volby', 'tetov', 'JOGA', 'pujck']) assert.ok(G.najdiVeHre(g, slovo).length, `hledání: ${slovo}`);
  assert.equal(G.najdiVeHre(g, 'x').length, 0);
  assert.deepEqual(G.AKTIVITY_SKUPINY.flatMap(([, k]) => k).sort(), Object.keys(G.SYSTEMY).sort(), 'sekce mimo dlaždice');
  for (const a of Object.values(G.AKCE)) assert.ok(G.KDE_JE_AKCE[a.skupina], a.skupina);
}
// Úvěr se splatí přesně za slíbený počet let
{
  let g = { ...G.createCharacter(), age: 30, money: 0, bonita: 80, job: { id: 'kuchar', level: 1, plat: 60000, roky: 3, letNaPozici: 1, vykon: 60, approach: null } };
  g = G.vezmiUver(g, 'stredni');
  assert.equal(g.money, G.UVERY.stredni.castka);
  for (let i = 0; i < G.UVERY.stredni.roky; i += 1) { assert.equal(g.uvery.length, 1); g = G.advanceUvery(g); }
  assert.equal(g.uvery.length, 0);
}

function checkState(g) {
  for (const [k, v] of Object.entries(G.vlivBydleni(g))) assert.ok(Number.isInteger(v) && v <= G.STROP_BYDLENI[k] && v >= -14, `bydlení ${k} ${v}`);
  assert.ok(Number.isInteger(g.poradek) && g.poradek >= 0 && g.poradek <= 100 && new Set(g.luxus).size === g.luxus.length && g.luxus.every((k) => G.LUXUS[k]), 'pořádek a luxus');
  assert.ok(new Set(g.tajemstvi.map((t) => t.klic)).size === g.tajemstvi.length && g.tajemstvi.every((t) => G.TAJEMSTVI[t.klic] && G.sanceOdhaleni(g, t) >= 0 && G.sanceOdhaleni(g, t) <= 100), 'tajemství');
  if (g.skolni) for (const [k, u] of Object.entries(g.skolni.ucitele)) assert.ok(Number.isInteger(g.skolni.znamky[k]) && Number.isInteger(u.vztah) && u.vztah >= 0 && u.vztah <= 100 && G.PREDMETY[g.skolni.stage][k], `předmět ${k}`);
  assert.deepEqual(Object.keys(g.investice).sort(), Object.keys(G.INVESTICE).sort(), 'investice');
  { const e = g.ekonomika; assert.ok(G.FAZE_EKONOMIKY[e.faze] && e.ceny >= 0.88 && e.ceny <= 1.3 && e.byty >= 0.75 && e.byty <= 1.45 && e.sazba >= 1.9 && e.sazba <= 9.5 && e.nezam >= 2 && e.nezam <= 13, JSON.stringify(e)); }
  assert.ok(Number.isInteger(g.bonita) && g.bonita >= 0 && g.bonita <= 100 && Number.isInteger(g.penzijko) && g.penzijko >= 0 && g.uvery.length <= G.UVERU_NAJEDNOU, `bonita ${g.bonita}, penzijko ${g.penzijko}`);
  for (const u of g.uvery) assert.ok(Number.isInteger(u.zbyva) && u.zbyva > 0 && Number.isInteger(u.splatka) && u.roky > 0, JSON.stringify(u));
  assert.ok(g.jmeniVeku.every(([vek, n]) => Number.isInteger(vek) && Number.isInteger(n)));
  for (const k of ['vzdor', 'sebevedomi']) assert.ok(g.dospivani[k] === null || (Number.isInteger(g.dospivani[k]) && g.dospivani[k] >= 0 && g.dospivani[k] <= 100), `${k} ${g.dospivani[k]}`);
  for (const p of g.people) if (p.puberta) assert.ok([p.puberta.vzdor, p.puberta.skola].every((v) => Number.isInteger(v) && v >= 0 && v <= 100) && G.ZAJMY_DETI[p.puberta.zajem], JSON.stringify(p.puberta));
  assert.ok(new Set(g.kurzy).size === g.kurzy.length && g.kurzy.every((k) => G.KURZY[k]) && g.stredni.every((k) => G.PROGRAMS[k]));
  assert.ok(new Set(g.pasivni.map((p) => p.key)).size === g.pasivni.length && Number.isInteger(G.pasivniRocne(g)));
  assert.ok(G.privydelkuLetos(g) <= G.PRIVYDELKU_ZA_ROK);
  if (g.school.stage !== 'zadna' && !g.school.dalkove && g.job) assert.ok(G.JOBS[g.job.id].brigada, 'denní studium a práce');
  for (const [k, v] of Object.entries(g.stats)) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `${k} = ${v}`);
  assert.ok(Number.isInteger(g.money), `peníze ${g.money}`);
  for (const p of g.people) assert.ok(p.relation >= 0 && p.relation <= 100, `vztah ${p.relation}`);
  assert.ok(Number.isFinite(G.netWorth(g)), 'čisté jmění');
  assert.ok(g.znami.length <= G.MAX_ZNAMYCH + 1 && g.drby.length <= 14, `známých ${g.znami.length}`);
  assert.ok(g.dead || g.vezeni || G.srovnejLidi(g).znami.filter((p) => G.jeVanek(p) && p.alive).length === 1, 'Vaněk je vždycky právě jeden');
  for (const p of g.znami) {
    for (const v of [p.relation, p.uspech]) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `známý ${v}`);
    assert.ok(p.zasluhy >= -6 && p.zasluhy <= 6 && p.pamet.length <= 6 && G.RYSY[p.rys] && G.titulZnameho(p), 'známý');
    assert.ok(!/undefined|NaN|[{}|[\]]/.test(`${p.job || ''}${p.novinka}${p.pamet.map((v) => v.nazev).join()}`), `${p.novinka} ${p.job}`);
  }
  for (const n of g.nemovitosti) {
    assert.ok(G.PROPERTIES[n.typ] && Number.isInteger(n.hodnota) && n.hodnota > 0 && n.stav >= 0 && n.stav <= 100, `dům ${JSON.stringify(n)}`);
    assert.equal(Boolean(n.pronajem), n.typ === 'bytovka' || Boolean(n.najemnik || n.rezim || n.firma), 'pronájem bez nájemníka');
    assert.ok([n.najemnik, n.rezim, n.firma].filter(Boolean).length <= 1 && (!n.rezim || (G.REZIMY_NAJMU[n.rezim].kam.includes(n.typ) && n.plno >= 5 && n.plno <= 100)) && Boolean(G.FIREMNI_NAJEMCI[n.typ]) === Boolean(G.PROPERTIES[n.typ].komercni), 'režim pronájmu');
    assert.ok(Number.isInteger(G.rentIncome(n)) && (g.domov !== n.id || (!n.pronajem && G.obyvatelna(n))), 'nájem nebo domov');
    if (n.najemnik) { const p = n.najemnik; assert.ok(g.domov !== n.id && [p.spokojenost, p.poctivost, p.relation].every((v) => Number.isInteger(v) && v >= 0 && v <= 100) && p.job && p.prvniDojem && !/[{}|[\]]|undefined/.test(p.prvniDojem), JSON.stringify(p)); }
    if (n.typ === 'bytovka') assert.ok(n.obsazeno >= 0 && n.obsazeno <= G.BYTU && g.domov !== n.id);
    assert.ok(Number.isInteger(G.rentIncome(n)) && G.rentIncome(n) >= 0, 'nájem');
  }
  for (const p of g.pozemky) {
    assert.ok(G.POZEMKY[p.typ] && Number.isInteger(p.hodnota) && Number.isInteger(p.najem) && p.mesto && (p.vlastni ? p.najem === 0 : p.najem > 0), JSON.stringify(p));
    if (p.stavba) assert.ok([p.stavba.postup, p.stavba.kvalita, p.stavba.cena, p.stavba.zaplaceno, p.stavba.dluh].every((v) => Number.isInteger(v) && v >= 0) && p.stavba.postup < 100 && p.stavba.kvalita <= 100 && !(G.stavbaBezi(p) && p.vyuziti), JSON.stringify(p));
  }
  assert.ok(Number.isInteger(g.vyhoreni) && g.vyhoreni >= 0 && g.vyhoreni <= 100 && Object.values(g.vizaz).every((v) => Number.isInteger(v) && v >= 0 && v <= 100), 'hlava a vizáž');
  assert.ok(g.nakaza.every((id) => G.PRENOSNE[id] && !g.nemoci.includes(id)) && new Set([...g.nemoci, ...g.nakaza, ...g.trvale]).size === g.nemoci.length + g.nakaza.length + g.trvale.length, 'nákaza');
  if (g.age < 18) assert.ok(!g.nakaza.length && !g.cekani && !g.zazil.includes('bezOchrany'), 'intimita jen pro dospělé');
  if (g.pestoun) assert.ok(g.pestoun.celkem >= 0 && (!g.pestoun.dite || (g.pestoun.dite.age < 19 && g.pestoun.dite.relation <= 100 && !g.people.some((p) => p.id === g.pestoun.dite.id))), 'pěstoun');
  assert.ok(G.obchodyTady(g).length <= 6 && new Set(G.obchodyTady(g).map((o) => o.typ)).size === G.obchodyTady(g).length && G.promenyTady(g).length <= 7);
  if (G.posledniSraz(g)) { const o = G.osudyTridy(g, G.posledniSraz(g)); assert.deepEqual(o, G.osudyTridy(g, G.posledniSraz(g))); for (const x of o) cistyText(x.text); }
  for (const [a, b] of G.souhrnRodu(g)) { cistyText(a); cistyText(b); }
  for (const a of g.predci) if (a.kronika) for (const t of [a.kronika.titulek, a.kronika.zaver, ...a.kronika.kapitoly.map((k) => k.text), ...a.kronika.chvile.map((k) => k.text)]) cistyText(t);
  if (g.job && !g.dead) { const s = G.srovnejLidi(g); assert.ok(G.getSef(s), 'práce bez šéfa'); assert.equal(G.srovnejLidi(s), s, 'srovnání lidí se neustálí'); }
  if (g.pending && !g.pending.result) { const e = G.getEvent(g.pending.eventId); for (const t of [e.title, e.text, ...e.choices.map((c) => c.label)]) assert.ok(!/undefined|NaN|[{}|[\]]/.test(G.fill(t, g)), `${e.id}: ${G.fill(t, g)}`); }
  assert.ok(g.people.filter((p) => p.role === 'partner' && p.alive).length <= 1, 'víc partnerů');
  {
    const p = G.getPartner(g);
    if (p && (g.age < 18 || p.age < 18)) {
      assert.ok(p.status === 'chodime' && !g.tehotenstvi && Math.abs(p.age - g.age) <= 2 && Math.min(p.age, g.age) >= 11, 'školní láska');
      for (const k of ['zasnuby', 'svatba', 'dite']) assert.ok(G.partnerBlocker(g, k), k);
    }
    if (g.age < 18) assert.ok(!g.people.some((x) => x.role === 'child') && !g.tehotenstvi, 'dítě před osmnácti');
    assert.ok(g.nature.hlavni === null || G.POVAHY_HRACE[g.nature.hlavni]);
    for (const x of g.people.filter((y) => y.role === 'child')) assert.ok(Number.isInteger(x.inteligence) && x.inteligence >= 5 && x.inteligence <= 100 && (!x.osobnost || G.DITE_OSOBNOSTI[x.osobnost]));
  }
  if (g.housing === 'vlastni') assert.ok(g.nemovitosti.some((n) => n.id === g.domov), 'bydlí v prodaném domě');
  else assert.equal(g.domov, null);
  for (const v of [g.zavislost.alkohol, g.zavislost.automaty, ...(g.gang ? [g.gang.respekt] : []), ...(g.cizina ? [g.cizina.stesk] : []), ...(g.spor ? [g.spor.dukazy] : []), g.policie.podezreni, g.politika.podpora, g.politika.kauza, g.armada.vycvik, g.slava.popularita, ...(g.policie.vysetrovani ? [g.policie.vysetrovani.dukazy] : []), ...(g.firma ? [g.firma.povest, g.firma.kvalita] : []), ...g.mazlicci.flatMap((m) => [m.vztah, m.zdravi])]) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `ukazatel ${v}`);
  assert.ok(g.policie.body >= 0 && g.policie.body < 12 && g.armada.medaile <= G.MEDAILE.length && g.mazlicci.length <= G.MAX_MAZLICKU + 1);
  for (const v of Object.values(g.investice)) assert.ok(Number.isInteger(v) && v >= 0, `investice ${v}`);
  assert.ok(Math.abs(Object.values(g.politika.preference).reduce((a, b) => a + b, 0) - 100) < 1, 'průzkumy nedávají 100 %');
  if (g.politika.funkce) assert.ok(!g.vezeni && g.politika.mandatDo >= G.rok(g) - 1, 'funkce bez mandátu');
  if (g.job && g.politika.funkce) assert.ok(!G.FUNKCE[g.politika.funkce].plny, 'plná funkce i zaměstnání');
  if (g.cizina) assert.ok(!g.vezeni && !['vlastni', 'rodice', 'kolej'].includes(g.housing), 'v cizině bydlí doma');
  assert.ok(g.people.every((p) => G.RYSY[p.rys]), 'člověk bez povahy');
  assert.ok(g.svet.udalost === null || G.SVET[g.svet.udalost]);
  assert.ok(Number.isInteger(G.skore(g)) && G.skore(g) >= 0);
  if (g.vezeni) assert.ok(!g.job && g.school.stage === 'zadna', 've vězení s prací');
  assert.ok(G.homeLabel(g));
  for (const v of [g.rod.povest, g.zahrada.uroven, ...(g.parta ? [g.parta.drzi] : []), ...g.people.flatMap((p) => (p.firma ? [p.firma.povest, p.firma.kvalita] : []))]) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `nový ukazatel ${v}`);
  assert.ok(g.dead || g.pending || g.opakovani.length === 0, 'opakování zůstalo viset');
  assert.ok(!g.parta || g.age < 19, 'parta v dospělosti');
  assert.ok(g.people.every((p) => p.role !== 'grandchild' || p.rodic), 'vnouče bez rodiče');
  if (g.housing === 'vlastni') { const n = g.nemovitosti.find((x) => x.id === g.domov); assert.ok(!n.mesto || n.mesto === g.city.name, `dům v místě ${n.mesto}, bydliště ${g.city.name}`); }
  if (g.job && G.JOBS[g.job.id].mesto && !g.cizina) assert.ok(G.jeVeMeste(g, G.JOBS[g.job.id].mesto), 'místní práce v cizím městě');
  if (g.job) assert.ok(g.job.plat > 0 && G.jobTitle(g) && g.job.vykon >= 0 && g.job.vykon <= 100);
}

// Sezónní nápady závisí na datu, test si proto drží Štědrý den
G.nastavDatum(new Date(2026, 11, 24));
assert.ok(!/[^yYě]šel[{«[]\|a/.test(source), "přišel/přišla má tvar š{el|la}");
const stats = { lide: {}, stavby: {}, udalosti: {}, prace: {}, vzdelani: {}, obory: {}, konec: [], jmeni65: [], ve40: [], insolvence: 0, zazito: {}, nemoci: {}, akce: {}, funkce: {}, hodnosti: {}, slava: {}, bazar: [], vek: [], firmy: [], role: {}, ozveny: 0, vysetrovani: 0, stuhy: {}, generace: {}, priciny: {}, zeme: {}, spory: {}, svet: {}, synergie: {}, gang: {}, konecRole: {}, nove: {}, mesta: {}, povest: [], chvile: {}, napady: {}, kurzy: {}, dalkove: 0 };

// Velké chvíle se poznávají porovnáním života před změnou a po ní
const cistyText = (t) => assert.ok(t && !/[{}|«»[\]]|undefined|NaN|null/.test(t), t);
function vnimej(pred, g) {
  const po = G.zachytChvile(pred, g);
  assert.ok(po.chvile.length <= G.CHVIL_NAJEDNOU);
  for (const c of po.chvile) {
    count(stats.chvile, c.key);
    [c.nad, c.titul, c.text, ...c.fakta].forEach(cistyText);
    if (c.kdo) assert.ok(po.people.some((p) => p.id === c.kdo));
    const { napady } = G.vzhledChvile(c.key);
    for (const n of napady) assert.ok(G.NAPADY[n], `${c.key}: neznámý nápad ${n}`);
    for (const n of G.vyberNapady(po, 2, napady)) cistyText(n.text);
  }
  if (po.chvile.length && !po.dead) assert.equal(G.zavriChvili(po).chvile.length, po.chvile.length - 1);
  return { ...po, chvile: [] };
}
function poslechni(g) {
  for (let i = 0; i < 5; i += 1) {
    const n = G.hlasTed(g);
    if (!n) break;
    assert.deepEqual(n, G.hlasTed(g), 'hlas si pokaždé vymýšlí něco jiného');
    cistyText(n.text);
    count(stats.napady, n.key);
    const pred = g;
    g = chance(0.4) ? liveYear(G.prijmiNapad(g, n.key)) : G.odmitniNapad(g, n.key);
    assert.ok(g !== pred && g.yearly.hlas.includes(n.key) || g.dead);
    g = vnimej(pred, g);
  }
  assert.ok(g.yearly.hlas.length <= G.NAPADU_ZA_ROK);
  return g;
}

function liveYear(g) {
  let guard = 0;
  while (g.pending) {
    guard += 1;
    assert.ok(guard < 10, 'nekonečná fronta událostí');
    const { eventId } = g.pending;
    count(stats.udalosti, eventId);
    assert.strictEqual(G.ageUp(g), g, 'stárnout nejde s otevřenou událostí');
    const event = G.getEvent(eventId);
    assert.ok(event && event.choices.length >= 2, eventId);
    if (event.navaz) stats.ozveny += 1;
    assert.ok(!/[{}|]|undefined/.test(G.fill(event.text, g)), event.text);
    g = G.closeEvent(G.resolveChoice(JSON.parse(JSON.stringify(g)), rnd(event.choices.length)));
  }
  return g;
}

function act(g) {
  const step = (fn) => { if (!g.dead) { const pred = g; g = vnimej(pred, liveYear(fn(g))); } };
  if (chance(0.5)) step((s) => (s.school.stage === 'zadna' ? s : G.doSchoolAction(s, any(['studovat', 'studovat', 'bavit', 'zaskolu']))));
  if (chance(0.01)) step(G.dropOut);
  if (g.age >= 18 && g.age < 30 && chance(0.6)) step((s) => G.applyToUniversity(s, any(Object.keys(G.VS_PROGRAMS)), Boolean(s.job) && chance(0.7)));
  if (g.degrees.length && chance(0.08)) step((s) => G.applyToUniversity(s, 'doktorat', true));
  if (g.school.dalkove && g.job) stats.dalkove += 1;
  for (const [list, blok, fn, p] of [[G.KURZY, G.kurzBlocker, G.udelejKurz, 0.12], [G.PASIVNI, G.pasivniBlocker, G.poridPasivni, 0.06]]) if (chance(p)) { const jde = Object.keys(list).filter((k) => !blok(g, k)); if (jde.length) { const k = any(jde); count(stats.kurzy, k); step((s) => fn(s, k)); } }
  if (g.pasivni.length && chance(0.03)) step((s) => G.zrusPasivni(s, any(s.pasivni).key));
  if (g.age < 30 && chance(0.1)) step(G.startExtension);
  if (!g.job || chance(0.04)) {
    const open = Object.keys(G.JOBS).filter((id) => !G.jobBlocker(g, id)).sort((a, b) => G.JOBS[b].plat - G.JOBS[a].plat);
    if (open.length) step((s) => G.applyForJob(s, any(any([open.filter((id) => G.JOBS[id].mesto), open.filter((id) => !stats.prace[id]), open.filter((id) => !stats.prace[id]), open.slice(0, 1), open.slice(0, 1), open.slice(0, 1), open].filter((x) => x.length)))));
  }
  if (g.job) count(stats.prace, g.job.id);
  if (g.job && chance(0.6)) step((s) => G.doWorkAction(s, any(['makat', 'makat', 'kolegove', 'ulejvat'])));
  if (chance(0.3)) step(G.askPromotion);
  if (g.age >= 20 && chance(0.12)) step((s) => G.moveTo(s, any(Object.keys(G.HOUSING))));
  extraActions(step, () => g);
  return g;
}

// Každý život má povahu, aby se pokrylo spořádané rodinné i zločinecké hraní
const ROLE = ['politik', 'vojak', 'policista', 'hvezda', 'podnikatel', 'chovatel', 'investor', 'gangster', 'gangster', 'svetobeznik', 'pijan', 'sudic', null, null, null];
let povaha = { zlocin: 0, rodina: 1, role: null };
let sbirka = G.PRAZDNA_SBIRKA();
function systemy(step, now) {
  const { role } = povaha;
  const blazni = chance(0.1);
  const jde = (r, p) => (role === r ? chance(p) : blazni && chance(0.15));
  for (const [key, a] of Object.entries(G.AKCE)) {
    const zajem = { krasa: chance(0.12), klinika: chance(0.12), privydelek: chance(0.05), politika: jde('politik', key === 'obalka' ? 0.2 : 0.55), armada: jde('vojak', key === 'zalohaKonec' ? 0.1 : 0.7), sluzba: jde('policista', key === 'obalka' ? 0.12 : 0.6), slava: jde('hvezda', 0.6), firma: jde('podnikatel', key === 'propusteni' ? 0.05 : 0.5), policie: chance(0.12), pratele: chance(0.15), tradice: chance(0.15),
      gang: jde('gangster', key === 'gangSvedek' ? 0.03 : key === 'gangPovyseni' ? 0.9 : 0.55), zdravi: role === 'pijan' ? now().age > 45 && chance(0.3) : chance(0.2), cizina: chance(0.4), cesty: jde('svetobeznik', 0.3) || chance(0.01), spory: chance(0.4), domov: chance(0.12), burza: chance(0.1), parta: chance(0.35), zahrada: chance(0.35), rod: chance(0.12), stari: chance(0.25) }[a.skupina];
    if (zajem && !G.akceBlocker(now(), key)) { count(stats.akce, key); step((s) => (chance(0.5) ? G.doAkce(s, key) : G.udelejKrok(s, { t: 'akce', k: key }))); }
  }
  if (now().age >= 18 && jde('politik', 0.9)) {
    if (!now().politika.strana || chance(0.02)) step((s) => G.vstupDoStrany(s, any(Object.keys(G.STRANY))));
    if (!now().politika.tema) step((s) => G.zvolTema(s, any(Object.keys(G.TEMATA))));
    for (const typ of ['prezident', 'snemovna', 'senat', 'obec']) if (!G.kandidaturaBlocker(now(), typ)) step((s) => G.kandiduj(s, typ));
  }
  for (const typ of G.volbyLetos(G.rok(now()))) if (chance(0.5)) step((s) => G.hlasuj(s, typ, any(['obec', 'snemovna'].includes(typ) ? Object.keys(G.STRANY) : G.OSOBNOSTI)));
  if (now().politika.funkce) count(stats.funkce, now().politika.funkce);
  if (role === 'vojak' && now().age >= 18) {
    if (!G.jeVojak(now()) && !G.jobBlocker(now(), 'vojak')) step((s) => G.applyForJob(s, 'vojak'));
    if (chance(0.3)) step((s) => G.prevelet(s, any(Object.keys(G.UTVARY))));
    if (chance(0.45)) step(G.naMisi);
    step(G.askPromotion);
  }
  if (G.jeVojak(now())) count(stats.hodnosti, now().job.level);
  if (role === 'policista' && now().age >= 18) {
    if (!G.jePolicista(now()) && !G.jobBlocker(now(), 'policista')) step((s) => G.applyForJob(s, 'policista'));
    if (chance(0.2)) step((s) => G.zvolSpecializaci(s, any(Object.keys(G.SPECIALIZACE))));
    if (chance(0.7)) step(G.vezmiPripad);
  }
  if (jde('hvezda', 0.5) && !now().slava.obor) step((s) => G.zacniSlavu(s, any(Object.keys(G.SLAVA))));
  if (now().slava.obor) count(stats.slava, now().slava.obor);
  if (jde('podnikatel', 0.7) && !now().firma) step((s) => { const o = Object.keys(G.FIRMY).filter((k) => !G.firmaBlocker(s, k)); return o.length ? G.zalozFirmu(s, any(o)) : s; });
  if (now().firma) {
    assert.equal((now().firma.tym || []).length, now().firma.lide, 'tým nesedí s počtem lidí');
    for (const u of now().yearly.uchazeci || []) if (chance(0.4)) step((s) => { const po = G.najmiCloveka(s, u.id); if (po !== s) count(stats.nove, 'firma-najem'); return po; });
    for (const p of now().firma.tym || []) { count(stats.nove, `tym-${p.vlastnost}`); if (chance(0.15)) step((s) => { const k = any(['pochvalit', 'pochvalit', 'premie', 'zastupce', 'vyhodit']); const po = G.resTym(s, p.id, k); if (po !== s) count(stats.nove, `firma-${k}`); return po; }); if (!now().firma) break; }
    if (now().firma && now().firma.konkurence) count(stats.nove, 'firma-konkurence');
  }
  for (const [k, p] of Object.entries(now().pribehy)) if (p.konec && p.konecVek === now().age) count(stats.nove, `konec-${k}-${p.konec}`);
  if (now().firma) { stats.firmy.push(now().firma.zisk || 0); if (chance(0.1)) step((s) => G.nastavCenik(s, any(Object.keys(G.CENIK)))); if (chance(0.02)) step(G.prodejFirmu); }
  if (jde('investor', 0.7)) step((s) => G.investuj(s, any(Object.keys(G.INVESTICE)), any([10000, 100000, Math.floor(s.money / 2)])));
  if (chance(0.03)) step((s) => { const k = any(Object.keys(G.INVESTICE)); return G.investuj(s, k, -s.investice[k]); });
  if (jde('chovatel', 0.5) || chance(0.03)) step((s) => G.porid(s, any(Object.keys(G.MAZLICCI))));
  for (const m of now().mazlicci) if (chance(0.5)) step((s) => G.pecuj(s, m.id, any(Object.keys(G.PECE))));
  for (const p of now().people) if (chance(0.06)) step((s) => G.spolecne(s, p.id, any(Object.keys(G.SPOLECNE))));
  if (now().policie.vysetrovani) stats.vysetrovani += 1;
  if (jde('svetobeznik', 0.3)) step((s) => { const o = Object.keys(G.ZEME).filter((k) => !G.cizinaBlocker(s, k)); return o.length ? G.odstehujSe(s, any(o)) : s; });
  if (now().cizina) { count(stats.zeme, now().cizina.zeme); if (chance(0.08)) step(G.navratDomu); }
  if (role === 'pijan') { step((s) => G.doActivity(s, 'hospoda')); step((s) => G.doActivity(s, 'herna')); }
  if (jde('sudic', 0.5)) step((s) => { const o = Object.keys(G.SPORY).filter((k) => !G.sporBlocker(s, k)); return o.length ? G.zazaluj(s, any(o)) : s; });
  if (now().spor) count(stats.spory, now().spor.typ);
  if (now().svet.udalost) count(stats.svet, now().svet.udalost);
  for (const p of now().znami) {
    if (p.pamet.length) count(stats.lide, 'vzpominky');
    if (p.alive) for (const key of Object.keys(G.LIDE_AKCE)) if (chance(['naschval', 'drb', 'cas'].includes(key) ? 0.03 : 0.08)) step((s) => { const po = G.podnikni(s, p.id, key); if (po !== s) count(stats.lide, key); return po; });
  }
  // Pozemky, stavby a nájemníci
  const stavi = chance(['investor', 'podnikatel', 'bez role'].includes(role || 'bez role') ? 0.35 : 0.06);
  if (stavi && now().pozemky.length < 3) step((s) => { const n = any(G.nabidkaPozemku(s)); const najem = chance(0.3); const po = n ? G.ziskejPozemek(s, n.id, najem) : s; if (po !== s) count(stats.stavby, najem ? 'najato' : 'koupeno'); return po; });
  for (const p of now().pozemky) {
    if (chance(0.1)) step((s) => { const k = any(Object.keys(G.VYUZITI)); const po = G.vyuzij(s, p.id, k); if (po !== s) count(stats.stavby, k); return po; });
    if (!p.stavba && chance(0.5)) step((s) => G.naplanuj(s, p.id, any(Object.keys(G.STAVBY)), any(Object.keys(G.STYLY))));
    for (const jak of ['urad', 'znamy', any(['projektant', 'obalka', 'nic'])]) step((s) => { const po = G.vyridPovoleni(s, p.id, jak); if (po !== s) count(stats.stavby, `p-${jak}`); return po; });
    const ted = now().pozemky.find((x) => x.id === p.id);
    if (ted && ted.stavba && (ted.stavba.povoleni || chance(0.15))) for (const z of Object.keys(G.ZPUSOBY).sort(() => Math.random() - 0.5)) step((s) => { const uver = chance(0.4); const po = G.zacniStavet(s, p.id, z, uver); if (po !== s) { count(stats.stavby, `s-${z}`); if (uver) count(stats.stavby, 'uver'); } return po; });
    if (chance(0.01)) step((s) => G.prodejPozemek(s, p.id));
    if (chance(0.02)) step((s) => G.zrusPlan(s, p.id));
  }
  for (const n of now().nemovitosti) {
    if (chance(0.5)) step((s) => { const m = G.hledejNajemnika(s, n.id); const p = any(m.yearly.zajemci[n.id] || []); return p ? G.nastehujNajemnika(m, n.id, p.id, any(Object.keys(G.CENY_NAJMU))) : m; });
    if (n.typ === 'bytovka') { count(stats.stavby, 'bytovka'); if (chance(0.2)) step((s) => G.nastavNajem(s, n.id, any(Object.keys(G.CENY_NAJMU)))); }
    if (n.vlastni) count(stats.stavby, `h-${n.typ}`);
  }
  if (chance(0.03)) step(G.prepniSpravce);
  if (chance(0.05)) step((s) => G.prepniPojisteni(s, any(Object.keys(G.POJISTENI))));
  for (const x of G.SYNERGIE) if (x.kdy(now())) count(stats.synergie, x.id);
  if (now().gang) count(stats.gang, now().gang.hodnost);
  if (chance(0.03)) step((s) => { const o = G.CITIES.map(([n]) => n).filter((n) => !G.prestehovaniBlocker(s, n)); if (!o.length) return s; count(stats.nove, 'stehovani'); return G.prestehuj(s, any(o)); });
  if (chance(0.15)) step((s) => { const n = any(s.nemovitosti); const o = n ? Object.keys(G.VYBAVENI).filter((k) => !G.vybavBlocker(s, n.id, k)) : []; if (!o.length) return s; count(stats.nove, 'vybaveni'); return G.vybav(s, n.id, any(o)); });
  if (chance(0.05)) step((s) => { const o = Object.keys(G.DOPLNKY).filter((k) => !G.doplnekBlocker(s, k)); return o.length ? G.kupDoplnek(s, any(o)) : s; });
  if (chance(0.05)) step((s) => { const n = any(s.nemovitosti); if (!n || G.sidloBlocker(s, n.id)) return s; count(stats.nove, 'sidlo'); return G.zvolSidlo(s, n.id); });
  if (chance(0.06)) step((s) => { const komu = any(['rovne', 'utulek', ...G.zijici(s, 'child').map((p) => p.id)]); if (G.zavetBlocker(s)) return s; count(stats.nove, 'zavet'); return G.sepisZavet(s, komu); });
  if (chance(0.08)) step((s) => { const p = any(G.zijici(s, 'child')); if (!p || G.predaniBlocker(s, p.id)) return s; count(stats.nove, 'predani'); return G.predejFirmu(s, p.id); });
  if (chance(0.2)) step((s) => G.udelejKrok(s, any([{ t: 'blizci' }, { t: 'rande' }, { t: 'prohlidka' }, { t: 'aktivita', k: any(Object.keys(G.ACTIVITIES)) }, { t: 'lekar' }])));
  if (chance(0.2)) { const pred = now(); step((s) => G.zopakujRok(s)); if (now() !== pred) count(stats.nove, 'opakovani'); }
  if (now().parta) count(stats.nove, 'parta');
  if (G.vDomove(now())) count(stats.nove, 'domov');
  if (now().rod.vlastnosti.length) count(stats.nove, 'vlastnost');
  count(stats.mesta, G.typMesta(now().city.name));
  const zapis = G.zapisDoSbirky(sbirka, now());
  sbirka = zapis.sbirka;
}

function novinky(step, now) {
  const zkus = (fn, klic) => step((s) => { const po = fn(s); if (po !== s) count(stats.nove, klic); return po; });
  for (const k of now().zazil) if (/^(ucitel-|spoluzak-|tajne-|najem-|vyhazov|luxus|krach|jednorozec|lavice)/.test(k) && now().age % 10 === 9) count(stats.nove, `z-${k}`);
  if (now().skolni) {
    if (chance(0.5)) zkus((s) => G.akceUcitel(s, any(Object.keys(s.skolni.ucitele)), any(Object.keys(G.AKCE_UCITEL))), 'ucitel');
    if (chance(0.4)) { const jak = any(['poctive', 'tahak']); zkus((s) => G.napisPisemku(s, jak), `pisemka-${jak}`); }
    if (now().skolni && chance(0.3)) zkus((s) => G.sedniSi(s, any(Object.keys(s.skolni.role))), 'lavice');
  }
  for (const t of now().tajemstvi) if (chance(0.08)) zkus((s) => G.priznejTajemstvi(s, t.klic), 'priznani');
  if (now().age >= 18) {
    if (chance(0.25)) zkus((s) => G.kupLuxus(s, any(Object.keys(G.LUXUS))), 'luxus');
    for (const k of now().luxus) if (chance(0.06)) zkus((s) => G.prodejLuxus(s, k), 'luxus-prodej');
    for (const n of now().nemovitosti) if (!n.pronajem && n.id !== now().domov && chance(0.35)) { const k = any(Object.keys(G.REZIMY_NAJMU)); zkus((s) => G.nastavRezim(s, n.id, k), `rezim-${k}`); }
  }
}
function extraActions(step, now) {
  novinky(step, now);
  systemy(step, now);
  count(stats.nove, `eko-${now().ekonomika.faze}`);
  if (now().age === 40 || now().age === 60) (stats.bonita ||= []).push(now().bonita);
  if (chance(0.3) && now().age >= 12 && now().age < 18) step((s) => { const k = any(Object.keys(G.PARTY_STYLY)); const po = G.zvolPartuStyl(s, k); if (po !== s) count(stats.nove, `styl-${k}`); return po; });
  if (now().age === 18 && now().dospivani.konec) count(stats.nove, `puberta-${now().dospivani.konec}`);
  if (chance(0.06)) step((s) => G.nastavRozpocet(s, { utrata: any(Object.keys(G.UTRATA)), sporit: any([0, 10, 25, 50]), kam: any(['sporeni', 'akcie']), penzijko: any([0, 1000, 3000]) }));
  if (chance(0.04)) step((s) => { const k = any(Object.keys(G.UVERY)); const po = G.vezmiUver(s, k); if (po !== s) count(stats.nove, `uver-${k}`); return po; });
  for (const u of now().uvery) if (chance(0.1)) step((s) => { const po = G.splatUver(s, u.id); if (po !== s) count(stats.nove, 'uver-splacen'); return po; });
  for (const n of now().nemovitosti) if (n.hypoteka && chance(0.05)) step((s) => { const po = G.mimoradnaSplatka(s, n.id); if (po !== s) count(stats.nove, 'mimoradna'); return po; });
  for (const p of now().people) if (G.pubertak(p)) {
    if (chance(0.2)) step((s) => G.nastavPubertu(s, p.id, { vecerka: any(Object.keys(G.VECERKA)), kapesne: any(Object.keys(G.KAPESNE_DETI)) }));
    for (const k of Object.keys(G.AKCE_PUBERTAK)) if (chance(0.25)) step((s) => { const po = G.resPubertaka(s, p.id, k); if (po !== s) count(stats.nove, `pubertak-${k}`); return po; });
  }
  for (const p of now().people) if (chance(0.25)) step((s) => G.interact(s, p.id, any(['cas', 'cas', 'pochvala', 'darek', 'hadka', 'penize'].filter((k) => k !== 'penize' || p.allowance))));
  if (now().age >= 6 && now().age <= 17) for (const k of Object.keys(G.KROUZKY)) if (chance(0.25)) step((s) => { const po = G.choditDoKrouzku(s, k); if (po !== s) count(stats.nove, `krouzek-${k}${po.krouzky[k] === 3 ? '-mistr' : ''}`); return po; });
  for (const p of now().people) {
    if (p.role === 'friend' && chance(0.2)) step((s) => { const po = G.vyznej(s, p.id); if (po !== s && G.getPartner(po)) count(stats.nove, s.age < 18 ? 'laska-skola' : 'laska-pritel'); return po; });
    if (p.role === 'child' && p.age < 18 && chance(povaha.vychova ? 0.5 : 0)) step((s) => G.nastavVychovu(s, p.id, povaha.vychova));
    if (p.osobnost) count(stats.nove, `dite-${p.osobnost}`);
  }
  for (const p of now().znami) if (now().age < 18 && chance(0.04)) step((s) => { const po = G.podnikni(s, p.id, 'rande'); if (G.getPartner(po) && !G.getPartner(s)) count(stats.nove, 'laska-lavice'); return po; });
  if (G.getPartner(now()) && G.getPartner(now()).skolni && now().age >= 18 && G.getPartner(now()).status === 'manzele') count(stats.nove, 'laska-manzele');
  if (now().age >= 18 && !G.getPartner(now()) && chance(0.5 * povaha.rodina)) {
    step((s) => G.openDating(s, any(['m', 'f', 'oba'])));
    for (const c of now().yearly.seznamka || []) step((s) => G.askOut(s, c.id));
  }
  const partner = G.getPartner(now());
  if (partner) {
    count(stats.zazito, 'partner');
    if (chance(0.7)) step((s) => G.startPartnerStep(s, 'rande'));
    if (partner.status === 'chodime' && chance(0.4)) step((s) => G.startPartnerStep(s, 'zasnuby'));
    if (G.getPartner(now())?.status === 'zasnoubeni' && chance(0.6)) step((s) => G.startPartnerStep(s, 'svatba'));
    if (G.getPartner(now()) && chance(0.35 * povaha.rodina)) step((s) => G.startPartnerStep(s, 'dite'));
    if (chance(0.02)) step(G.breakUp);
    if (G.getPartner(now())?.status === 'manzele') count(stats.zazito, 'manzelstvi');
  }
  for (const n of (now().yearly.trh || []).map((x) => x.id)) if (chance(povaha.role === 'investor' ? 0.4 : 0.06)) {
    for (let i = 0; i < 5; i += 1) step((s) => { const tah = any(Object.keys(G.TAHY)); const po = G.smlouvej(s, n, tah); if (po !== s) count(stats.nove, `tah-${tah}`); return po; });
    step((s) => { const x = s.yearly.trh.find((y) => y.id === n); assert.ok(x.cena >= x.mez && x.cena > 0); G.tipOka(s, x); const po = G.kupVec(s, n); if (po !== s) { count(stats.nove, `vec-${x.stupen}`); stats.bazar.push(-x.cena); } return po; });
  }
  for (const v of now().veci) if (chance(0.5)) step((s) => { const co = any(['odhad', 'odhad', 'oprava', 'prodej']); const po = G.resVec(s, v.id, co); if (po !== s) { count(stats.nove, `bazar-${co}`); stats.bazar.push(po.money - s.money); } return po; });
  for (const o of G.obchodyTady(now())) if (chance(0.2)) step((s) => { const po = G.zajdiDoObchodu(s, o.id); if (po !== s) count(stats.nove, `obchod-${o.typ}`); return po; });
  if (chance(0.06)) step((s) => { const po = G.stanSePestounem(s); if (po !== s) count(stats.nove, 'pestoun'); return po; });
  if (chance(0.01)) step(G.skonciPestoun);
  for (const p of now().people) if (p.pece === 'druha' && chance(0.5)) step((s) => { const po = G.zadejStridavou(s, p.id); if (po !== s) count(stats.nove, 'pece-zadost'); return po; });
  for (const x of G.promenyTady(now())) count(stats.nove, `promena-${x.key}`);
  if (chance(0.3)) step(G.jdiNaVecirek);
  if (chance(0.5)) step((s) => { const k = G.smenaHra(s); const po = G.vezmiSmenu(s); if (po !== s) count(stats.nove, `smena-${k}`); return po; });
  if (chance(0.4)) step((s) => G.startPartnerStep(s, 'noc'));
  if (chance(0.2)) step(G.jdiDoBaru);
  for (const id of now().trvale) count(stats.nove, `trvale-${id}`);
  if (chance(0.1)) step((s) => { const c = any(Object.keys(G.ZIVOTNI_STYLY)); const k = any(Object.keys(G.ZIVOTNI_STYLY[c].volby)); const po = G.nastavStyl(s, c, k); if (po !== s) count(stats.nove, `styl-${k}`); return po; });
  if (chance(0.15)) step((s) => { const po = G.ucesat(s, any(Object.keys(G.KADERNIK)), { ucesNovy: 2, stats: 5 }); assert.ok(!po.look.stats); return po; });
  if (chance(0.15)) step((s) => G.nakupObleceni(s, any(Object.keys(G.SATNIK)), 2));
  for (const l of Object.values(G.coOvlivnuje(now()))) for (const [t, n] of l) assert.ok(t && Number.isInteger(n), t);
  if (chance(0.12)) step((s) => { const k = any(Object.keys(G.SEZONY)); const po = G.oslavSezonu(s, k); if (po !== s) count(stats.nove, `sezona-${k}`); return po; });
  if (chance(0.06)) step((s) => { const po = G.pozadejOAdopci(s); if (po !== s) count(stats.nove, 'adopce-zadost'); return po; });
  if (now().adopce) {
    assert.ok(['ceka', 'vyber'].includes(now().adopce.faze));
    if (now().adopce.faze === 'vyber' && chance(0.7)) step((s) => { const dite = any(s.adopce.deti); const po = G.prijmiDite(s, dite.id); if (po !== s) count(stats.nove, dite.sourozenec ? 'adopce-dva' : 'adopce-jedno'); return po; });
    else if (chance(0.03)) step(G.zrusAdopci);
  }
  if (now().nemoci.length && chance(0.4)) step((s) => G.vyberLecbu(s, any(Object.keys(G.LECBA))));
  if (chance(povaha.zavzhled ? 0.35 : 0.01)) step((s) => { const id = any(Object.keys(G.PLASTIKY)); const po = G.zacniPlastiku(s, id, any(Object.keys(G.PLASTICKE_KLINIKY))); if (po !== s) count(stats.nove, `plastika-${id}`); return po; });
  if (!now().flags.includes('ridicak') && chance(0.3)) step(G.takeDrivingSchool);
  if (now().auta.length < 2 && chance(0.2)) step((s) => { const o = [...s.yearly.bazar, ...G.newCarOffers()].filter((c) => !G.carBlocker(s, c)); return o.length ? G.buyCar(s, any(o)) : s; });
  for (const c of now().auta) { count(stats.zazito, 'auto'); if (c.stav < 50 && chance(0.6)) step((s) => G.repairCar(s, c.id)); else if (chance(0.03)) step((s) => G.sellCar(s, c.id)); }
  if (now().nemovitosti.length < 3 && chance(0.4)) step((s) => { const o = Object.keys(G.PROPERTIES).flatMap((k) => [[k, true], [k, false]]).filter(([k, c]) => !G.propertyBlocker(s, k, c)); return o.length ? G.buyProperty(s, ...any(o)) : s; });
  for (const n of now().nemovitosti) {
    count(stats.zazito, n.hypoteka ? 'hypoteka' : 'splaceno');
    if (n.stav < 60) step((s) => G.renovate(s, n.id, any(Object.keys(G.REMESLNICI))));
    if (chance(0.1)) step((s) => any([G.moveIntoProperty, G.ukonciNajem])(s, n.id));
    if (chance(0.02)) step((s) => G.sellProperty(s, n.id));
  }
  for (const k of Object.keys(G.ACTIVITIES)) if (chance(0.15)) step((s) => (s.age >= 6 ? G.doActivity(s, k) : s));
  for (const id of now().nemoci) { count(stats.nemoci, id); if (chance(0.8)) step((s) => G.seeDoctor(s, id)); }
  if (chance(0.2)) step(G.checkup);
  if (chance(0.2)) step((s) => G.playLottery(s, any(['los', 'sportka'])));
  if (chance(povaha.zlocin)) step((s) => G.startCrime(s, any(Object.keys(G.CRIMES))));
  if (now().vezeni) { count(stats.zazito, 'vezeni'); if (chance(0.7)) step((s) => G.doPrisonAction(s, any([...Object.keys(G.PRISON_ACTIONS), 'utek']))); }
}

for (const [jmeno, pohlavi, par] of [['Nejezchleba', 'm', 'Nejezchlebová'], ['Hájek', 'm', 'Hájková'], ['Zlatý', 'm', 'Zlatá'], ['Kuřátková', 'f', 'Kuřátek'], ['Nováčková', 'f', 'Nováček'], ['Slaná', 'f', 'Slaný'], ['Martinů', 'm', 'Martinů']]) assert.ok(G.tvaryPrijmeni(jmeno, pohlavi).includes(par), jmeno);

// Úřední den jde vždycky zvládnout, ale ne bezhlavě
if (isMainThread) {
  let pastí = 0;
  const stihne = [];
  const cest = (u, cas, mam) => (mam.length === 5 ? 1 : cas >= 16 ? 0 : u.filter((p) => !G.prepazkaBlocker(p, cas, mam)).reduce((n, p) => n + cest(u, cas + 1, [...mam, p.key]), 0) + cest(u, cas + 1, mam));
  for (let i = 0; i < 3000; i += 1) {
    const u = G.vytvorUrad();
    stihne.push(cest(u, 8, []));
    assert.ok(G.uradJde(u, 8, []), JSON.stringify(u));
    assert.ok(u.every((p) => p.od >= 8 && p.do <= 16 && p.do > p.od && (!p.chce || u.some((x) => x.key === p.chce))));
    let cas = 8; const mam = [];
    while (cas < 16 && mam.length < 5) { const p = u.find((x) => !G.prepazkaBlocker(x, cas, mam)); if (p) mam.push(p.key); cas += 1; }
    if (mam.length < 5) pastí += 1;
  }
  console.log('Úřad: bez rozmyslu nevyjde', Math.round(pastí / 30), '% | počet správných cest (10 %, medián, 90 %):', [0.1, 0.5, 0.9].map((x) => stihne.sort((a, b) => a - b)[Math.floor(stihne.length * x)]).join(', '));
  assert.ok(pastí > 2900, 'úřad je příliš snadný');
}

/* --- Simulace --- */
const LIVES = Number(process.env.ZIVOTY || 700);
// Životy se rozdělí mezi vlákna, výsledky se sečtou a kontroluje se až celek
const VLAKEN = isMainThread ? Math.max(1, Math.min(4, availableParallelism())) : 1;
const secti = (a, b) => (typeof b === 'number' ? (a || 0) + b : Array.isArray(b) ? [...(a || []), ...b] : b && typeof b === 'object' ? Object.fromEntries([...new Set([...Object.keys(a || {}), ...Object.keys(b)])].map((k) => [k, k in b ? secti((a || {})[k], b[k]) : a[k]])) : b);
if (VLAKEN > 1) {
  const casti = await Promise.all(Array.from({ length: VLAKEN }, (_, i) => new Promise((ok, chyba) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { zivotu: Math.floor((LIVES + i) / VLAKEN) } });
    w.on('message', (vysledky) => { w.postMessage('převzato'); ok(vysledky); }); w.on('error', chyba); w.on('exit', (kod) => kod && chyba(new Error(`vlákno skončilo s kódem ${kod}`)));
  })));
  for (const c of casti) { Object.assign(stats, secti(stats, c.stats)); sbirka = secti(sbirka, c.sbirka); }
}
const TADY = isMainThread ? (VLAKEN > 1 ? 0 : LIVES) : workerData.zivotu;
for (let i = 0; i < TADY; i += 1) {
  let g = G.hotovaPostava(G.upravPostavu(G.createCharacter(), any([{}, { firstName: '  {x|y}[a] ' }, { firstName: '', lastName: '' }, { gender: 'f' }, { city: 'Brno' }])), any([null, ...Object.keys(G.VYZVY)]), process.env.OBTIZNOST || any(['normalni', 'normalni', 'pohoda', 'realita']));
  povaha = { zlocin: chance(0.2) ? 0.35 : 0, rodina: chance(0.75) ? 1 : 0.1, role: any(ROLE), zavzhled: chance(0.1), vychova: any([null, ...Object.keys(G.VYCHOVA)]) };
  for (let rod = 1; rod <= 3; rod += 1) {
  while (!g.dead) {
    const before = g.age;
    { const pred = g; g = vnimej(pred, G.ageUp(g)); const mezi = g; g = vnimej(mezi, liveYear(g)); }
    if (!g.dead && chance(0.4)) g = poslechni(g);
    assert.equal(g.age, before + 1);
    assert.ok(g.age < 125, 'nesmrtelnost');
    if (!g.dead) g = act(g);
    checkState(g);
    if (g.age === 65) stats.jmeni65.push(g.money);
    if (g.age === 65 && rod === 1) (stats.role[povaha.role || 'bez role'] ||= []).push(G.netWorth(g));
    if (g.age % 20 === 0) stats.vek.push({ ...g.stats, vek: g.age });
    if (g.age === 40) stats.ve40.push({ ...g.stats, money: g.money });
  }
  { const z = G.zapisDoSbirky(sbirka, g); sbirka = z.sbirka; g = z.g; assert.ok(g.zapsano && G.zapisDoSbirky(sbirka, g).sbirka === sbirka, 'život zapsaný dvakrát'); }
  stats.konec.push(g.age); (stats.konecRole[povaha.role || 'bez role'] ||= []).push(g.age);
  count(stats.vzdelani, g.education);
  g.degrees.forEach((d) => count(stats.obory, d));
  if (g.flags.includes('insolvence')) stats.insolvence += 1;
  { const z = G.zivotopis(g); assert.deepEqual(z, G.zivotopis(g)); for (const t of [z.titulek, z.zaver, ...z.kapitoly.flatMap((k) => [k.nadpis, k.text]), ...z.kronika.map((r) => r.text)]) assert.ok(t && !/[{}|«»]|undefined|NaN|null|\[/.test(t), t); if (i < 1) console.log('Životopis:', JSON.stringify(z)); }
  { const n = G.nekrolog(g); assert.deepEqual(n, G.nekrolog(g)); for (const t of [n.titulek, n.vanek, ...n.odstavce]) assert.ok(t && !/[{}|«»]|undefined|NaN|null|\[/.test(t), t); if (i < 3) stats.ukazky = [...(stats.ukazky || []), n]; }
  stats.povest.push(g.rod.povest);
  count(stats.stuhy, G.getRibbon(g).label);
  count(stats.priciny, g.dead.cause);
  for (const b of g.log) {
    assert.ok(b.items.length, `prázdný rok ${b.age}`);
    for (const it of b.items) assert.ok(!/[{}|«»]|undefined|NaN|null|\[/.test(it.text), it.text);
  }
  const heirs = g.people.filter((p) => p.role === 'child' && p.alive);
  if (!heirs.length) break;
  { const pred = g; g = G.continueAsChild(JSON.parse(JSON.stringify(g)), any(heirs).id); g = vnimej(pred, g); }
  assert.ok(!g.dead && g.predci.length === rod && g.predci.at(-1).kronika.kapitoly.length);
  assert.ok(!g.scenar && !g.triumf && !g.zavet && !g.loni.length);
  if (g.pending) count(stats.nove, 'dedicove');
  g = liveYear(g);
  checkState(g);
  count(stats.generace, g.age < 6 ? 'batole' : g.age < 19 ? 'školák' : 'dospělý');
  g = act(g);
  }
}

if (!isMainThread) { parentPort.postMessage({ stats, sbirka }); await new Promise((ok) => parentPort.once('message', ok)); process.exit(0); }

/* --- Všechno se musí dát zažít --- */
// Sebere všechny mezery najednou, ať je vidět celý seznam, a selže až na konci
const mezery = [];
console.log('Bazar, čistý součet na nákup:', Math.round(stats.bazar.reduce((a, b) => a + b, 0) / Math.max(1, Object.entries(stats.nove).filter(([k]) => k.startsWith('vec-')).reduce((a, [, n]) => a + n, 0))));
for (let m = 1; m <= 12; m += 1) for (let d = 1; d <= 31; d += 1) { const k = G.sezonaDne(m, d); assert.ok(k === null || G.SEZONNI_UDALOSTI[k].length); }
assert.equal(G.sezonaDne(12, 24), 'vanoce');
assert.equal(G.sezonaDne(5, 20), null);
function uplne(chybi, popis) { if (chybi.length) mezery.push(`${popis}: ${chybi.join(', ')}`); }

// Ministrů je za běh málo, jejich nejvzácnější událost se proto ověřuje přímo
{
  const ministr = { ...G.createCharacter(), age: 50 };
  assert.ok(G.availableEvents({ ...ministr, politika: { ...ministr.politika, funkce: 'ministr', nejvyssi: 'ministr' } }).some((e) => e.id === 'pl-krize'));
  count(stats.udalosti, 'pl-krize');
  // Kuřáků je málo a přestat jde jen občas, proto se ověří přímo i odvykání
  assert.ok(G.availableEvents({ ...G.createCharacter(), age: 30, flags: ['koureni'] }).some((e) => e.id === 'prestat-kourit'));
  count(stats.udalosti, 'prestat-kourit');
}
{
  // Nezletilí a nezletilý protějšek: žádná společná noc, žádný bar
  const mladi = { ...G.createCharacter(), age: 17 };
  assert.equal(G.jdiDoBaru(mladi), mladi);
  const s = { ...mladi, people: [...mladi.people, { ...G.createPerson('partner', 'f', ['Novák', 'Nováková'], 17, 90), status: 'chodime' }] };
  assert.equal(G.startPartnerStep(s, 'noc'), s);
  assert.equal(G.startPartnerStep({ ...s, age: 18 }, 'noc').pending, null);
  assert.deepEqual(G.FX_SYSTEMY.noc(s, 'ne').g, s);
}
uplne(Object.keys(G.ILLNESSES).filter((id) => !stats.nemoci[id]), 'nemoc, kterou nikdo nedostal');
uplne(all.map((e) => e.id).filter((id) => !stats.udalosti[id]), 'události, které nikdy nenastaly');
// Práce vázané na místo si náhodný život vybere málokdy, proto se ověří přímo, že na ně s kvalifikací dosáhne
for (const id of Object.keys(G.JOBS).filter((k) => !stats.prace[k] && G.JOBS[k].mesto)) {
  const kde = G.CITIES.map(([n]) => n).find((n) => G.JOBS[id].mesto.some((m) => m === n || m === G.typMesta(n)));
  const c = G.createCharacter();
  const znalec = { ...c, age: 35, education: 'vysoka', degrees: Object.keys(G.VS_PROGRAMS), stredni: Object.keys(G.PROGRAMS), kurzy: Object.keys(G.KURZY), flags: ['ridicak'], stats: { stesti: 90, zdravi: 90, inteligence: 95, vzhled: 90 }, city: G.najdiMesto(kde) };
  assert.equal(G.jobBlocker(znalec, id), '', `${id}: nedosažitelná práce`);
  count(stats.prace, id);
}
uplne(Object.keys(G.JOBS).filter((id) => !stats.prace[id]), 'práce, kterou nikdo nezískal');

/* --- Vrchol podsvětí je vzácný, proto se ověřuje zvlášť --- */
{
  let g = { ...G.createCharacter(), age: 40, gang: { hodnost: 3, respekt: 100, uzemi: 5, roky: 9 } };
  for (let i = 0; i < 100 && g.gang.hodnost < 4; i += 1) { g = liveYear(G.doAkce({ ...g, gang: { ...g.gang, respekt: 100 }, yearly: G.novyRok() }, 'gangPovyseni')); }
  assert.equal(G.gangTitul(g), G.GANG_HODNOSTI[4][g.gender]);
  assert.ok(['Kmotr', 'Kmotra'].includes(G.getRibbon({ ...g, dead: { age: 40, cause: 'stáří' } }).label));
  count(stats.gang, 4); count(stats.stuhy, 'Kmotr');
}

/* --- Uložená hra z fáze 1 se musí načíst a jít hrát --- */
const memory = {};
globalThis.window = { localStorage: { getItem: (k) => memory[k] ?? null, setItem: (k, v) => { memory[k] = v; }, removeItem: (k) => { delete memory[k]; } } };
const old = G.createCharacter();
for (const key of Object.keys(G.NOVA_POLE())) delete old[key];
memory[G.SAVE_KEY] = JSON.stringify({ ...old, version: 1, age: 40, money: 5000, education: 'maturita' });
let loaded = G.loadGame();
assert.ok(loaded, 'starý save se nenačetl');
for (let i = 0; i < 20 && !loaded.dead; i += 1) loaded = act(liveYear(G.ageUp(loaded)));

/* --- Uložená hra ze třetí verze: pes z útulku se stane mazlíčkem --- */
const v3 = G.createCharacter();
for (const key of ['rokNarozeni', 'vysluha', 'stopy', 'zazil', 'pujcky', 'mazlicci', 'firma', 'investice', 'vyzva', 'vyzvaStav', 'zapsano', 'policie', 'politika', 'armada', 'slava']) delete v3[key];
delete v3.yearly.hotovo;
memory[G.SAVE_KEY] = JSON.stringify({ ...v3, version: 3, age: 30, flags: ['pes', 'zastupitel'], money: 900000 });
loaded = G.loadGame();
assert.equal(loaded.mazlicci[0].jmeno, 'Řízek');
povaha = { zlocin: 0.2, rodina: 1, role: 'politik' };
loaded = act(loaded);
for (let i = 0; i < 30 && !loaded.dead; i += 1) { loaded = act(liveYear(G.ageUp(loaded))); checkState(loaded); }

/* --- Uložená hra ze čtvrté verze dostane nové systémy i povahy --- */
const v4 = G.createCharacter();
for (const key of ['obtiznost', 'denni', 'svet', 'zavislost', 'pojisteni', 'gang', 'cizina', 'procestovano', 'spor']) delete v4[key];
memory[G.SAVE_KEY] = JSON.stringify({ ...v4, version: 4, age: 28, money: 700000, people: v4.people.map(({ rys, ...p }) => p) });
loaded = G.loadGame();
assert.equal(loaded.obtiznost, 'normalni');
checkState(loaded);
povaha = { zlocin: 0.1, rodina: 1, role: 'gangster' };
for (let i = 0; i < 30 && !loaded.dead; i += 1) { loaded = act(liveYear(G.ageUp(loaded))); checkState(loaded); }

/* --- Denní život: stejná postava i stejný svět pro všechny, jiný den jiná postava --- */
const bezId = (g) => JSON.stringify(g, (k, v) => (k === 'id' || k === 'kdo' ? undefined : v));
assert.equal(bezId(G.denniPostava('2026-12-25')), bezId(G.denniPostava('2026-12-25')));
assert.equal(new Set(['2026-12-25', '2026-12-26', '2026-12-27'].map((d) => bezId(G.denniPostava(d)))).size, 3);
const kronika = () => { let g = G.denniPostava('2026-12-25'); const zaznam = []; for (let i = 0; i < 60; i += 1) { g = G.advanceWorld({ ...g, age: g.age + 1 }); zaznam.push(g.svet.udalost); } return zaznam.join(); };
assert.equal(kronika(), kronika());

/* --- Minihry: výhra a prohra dělají to, co slibují --- */
{
  const vezen = { ...G.createCharacter(), age: 30, vezeni: { zbyva: 4, celkem: 5, chovani: 0 } };
  const utek = G.doPrisonAction(vezen, 'utek');
  assert.equal(utek.pending.eventId, 'hra:utek');
  const venku = G.resolveChoice(utek, 0);
  assert.ok(!venku.vezeni && venku.flags.includes('uprchlik'));
  const chycen = G.resolveChoice(utek, 1);
  assert.ok(chycen.vezeni.zbyva > 4 && !chycen.flags.includes('uprchlik'));
  const skola = G.takeDrivingSchool({ ...G.createCharacter(), age: 20, money: 90000 });
  assert.equal(skola.pending.eventId, 'hra:ridicak');
  assert.ok(G.resolveChoice(skola, 0).flags.includes('ridicak') && !G.resolveChoice(skola, 1).flags.includes('ridicak'));
  for (let i = 0; i < 200; i += 1) { const b = G.vytvorBludiste(9, 9); const videl = new Set(['0-0']); const fronta = [[0, 0]]; while (fronta.length) { const [x, y] = fronta.pop(); for (const d of b[y][x]) { const n = [x + G.SMERY[d][0], y + G.SMERY[d][1]]; if (!videl.has(n.join('-'))) { videl.add(n.join('-')); fronta.push(n); } } } assert.equal(videl.size, 81); }
}

/* --- Uprchlík dopadený v roce závěrečné zkoušky nesmí hru shodit --- */
for (let i = 0; i < 300; i += 1) {
  let g = { ...G.createCharacter(), age: 22, education: 'maturita', flags: ['uprchlik'] };
  g = { ...g, school: { ...G.PRAZDNA_SKOLA, stage: 'vs', program: 'prava', year: 4, prospech: 80 } };
  g = liveYear(G.ageUp(g));
  if (g.vezeni) assert.equal(g.school.stage, 'zadna');
}

/* --- Hra z páté verze dostane rod, zahradu i rychlé ovládání --- */
const v5 = G.createCharacter();
for (const key of ['parta', 'prvniLaska', 'rodneMesto', 'doplnky', 'zahrada', 'zavet', 'rod', 'loni', 'opakovani', 'triumf', 'prehmat', 'scenar', 'scenarStav']) delete v5[key];
delete v5.yearly.kroky;
memory[G.SAVE_KEY] = JSON.stringify({ ...v5, version: 5, age: 45, money: 3000000, housing: 'vlastni', domov: 'd1', nemovitosti: [{ id: 'd1', typ: 'dum', hodnota: 5000000, stav: 70, pronajem: false, hypoteka: null }], people: v5.people.map((p) => ({ ...p, age: p.age + 45, look: { skin: p.look.skin, hair: p.look.hair, eyes: p.look.eyes, shirt: p.look.shirt, style: 0, beard: true } })) });
loaded = G.loadGame();
assert.equal(loaded.version, 6);
assert.ok(Array.isArray(loaded.chvile) && Array.isArray(loaded.yearly.hlas));
checkState(loaded);
povaha = { zlocin: 0, rodina: 1, role: 'podnikatel' };
for (let i = 0; i < 40 && !loaded.dead; i += 1) { loaded = act(liveYear(G.ageUp(loaded))); checkState(loaded); }

/* --- Scénáře: každý jde začít, dohrát a žádný není splněný hned --- */
const uspesnost = {};
for (const id of Object.keys(G.SCENARE)) {
  assert.equal(bezId(G.scenarovaPostava(id, '2026-T52')), bezId(G.scenarovaPostava(id, '2026-T52')));
  for (let i = 0; i < 14; i += 1) {
    let g = G.scenarovaPostava(id);
    checkState(g);
    assert.ok(!G.SCENARE[id].splneno(g) && !G.SCENARE[id].selhalo(g), `${id}: rozhodnuto předem`);
    povaha = { zlocin: 0, rodina: 0.4, role: { exekutor: 'investor', kriminal: 'politik', hvezda: 'hvezda', duchodce: 'investor', hrad: 'politik', zverinec: 'chovatel', vojin: 'vojak' }[id] || null };
    let s = G.PRAZDNA_SBIRKA();
    g = act(g);
    while (!g.dead) { g = liveYear(G.ageUp(g)); if (!g.dead) g = act(g); checkState(g); const z = G.zapisDoSbirky(s, g); s = z.sbirka; g = z.g; }
    assert.ok(g.scenarStav, `${id}: bez výsledku`);
    if (g.scenarStav === 'splneno') count(uspesnost, id);
  }
}
assert.equal(new Set(Array.from({ length: 10 }, (_, i) => G.scenarTydne(new Date(2026, 0, 5 + i * 7)))).size, 10, 'týdny se neopakují po sobě');
for (let i = 0; i < 40; i += 1) { const d = new Date(2026, 0, 5 + i * 7); assert.equal(G.scenarTydne(d), G.scenarTydne(new Date(2026, 0, 11 + i * 7)), 'scénář se mění uprostřed týdne'); }

/* --- Závěť: součet dílů sedí a kdo nedědí, nedostane dům --- */
{
  const dite = (id) => ({ ...G.createPerson('child', 'm', 30, 'Novák'), id, relation: 70 });
  const zaklad = { ...G.createCharacter(), age: 70, money: 900000, dead: { age: 70, cause: 'stáří' } };
  const g = { ...zaklad, people: [dite('a'), dite('b'), dite('c')] };
  assert.equal(G.dedickyPodil({ ...g, zavet: { komu: 'rovne' } }, 'a').cast, 1 / 3);
  assert.equal(G.dedickyPodil({ ...g, zavet: { komu: 'b' } }, 'a').veci, false);
  assert.equal(G.dedickyPodil({ ...g, zavet: { komu: 'a' } }, 'a').cast, 1);
  assert.equal(G.continueAsChild({ ...g, zavet: { komu: 'rovne' } }, 'a').money <= 300000, true);
}

/* --- Záloha přenese celý život a nesmysly odmítne --- */
{
  let g = G.createCharacter();
  for (let i = 0; i < 30 && !g.dead; i++) g = liveYear(G.ageUp(g));
  const sbirka = { ...G.PRAZDNA_SBIRKA(), zivoty: 3, stuhy: { 'Magnát': 2 } };
  const text = G.vytvorZalohu(g, sbirka);
  const zpet = G.prectiZalohu(text);
  assert.equal(zpet.game.age, g.age);
  assert.equal(zpet.game.money, g.money);
  assert.equal(zpet.game.people.length, g.people.length);
  assert.deepEqual(zpet.sbirka, sbirka);
  if (!g.dead) assert.ok(liveYear(G.ageUp(zpet.game)));
  const s = JSON.parse(text);
  for (const spatne of ['', 'ahoj', 'null', '{}', text.slice(0, -40), JSON.stringify({ ...s, hra: 'jina' }), JSON.stringify({ ...s, verze: 999 }), JSON.stringify({ ...s, game: { ...s.game, stats: {} } }), JSON.stringify({ ...s, game: { ...s.game, money: 'moc' } }), JSON.stringify({ ...s, game: { ...s.game, city: null } })]) assert.equal(G.prectiZalohu(spatne), null);
  const spojena = G.spojSbirky({ ...G.PRAZDNA_SBIRKA(), zivoty: 1, stuhy: { 'Magnát': 1, 'Hvězda': 1 } }, sbirka);
  assert.deepEqual([spojena.zivoty, spojena.stuhy], [3, { 'Magnát': 2, 'Hvězda': 1 }]);
}

/* --- Zopakování roku udělá totéž co loni --- */
{
  let g = { ...G.createCharacter(), age: 30, money: 500000, education: 'maturita' };
  g = G.udelejKrok(g, { t: 'aktivita', k: Object.keys(G.ACTIVITIES)[0] });
  g = liveYear(g);
  const kroky = g.yearly.kroky.length;
  g = liveYear(G.ageUp(g));
  if (kroky && !g.dead) { assert.equal(g.loni.length, kroky); if (G.zopakovatelne(g).length) assert.ok(liveYear(G.zopakujRok(g)).yearly.kroky.length >= 1); }
}

const q = (list, p) => [...list].sort((a, b) => a - b)[Math.floor(list.length * p)];
for (const vek of [20, 40, 60, 80]) console.log(`Rozložení ve ${vek} (10 %, medián, 90 %):`, ['stesti', 'zdravi', 'inteligence', 'vzhled'].map((k) => `${k} ${[0.1, 0.5, 0.9].map((x) => q(stats.vek.filter((y) => y.vek === vek).map((y) => y[k]), x)).join('/')}`).join(', '));
const avg = (key) => Math.round(stats.ve40.reduce((s, x) => s + x[key], 0) / stats.ve40.length);
console.log(`OK: ${LIVES} životů, ${G.EVENTS.length} událostí + ${G.MILESTONES.length} milníky, ${Object.keys(G.JOBS).length} povolání`);
console.log('Věk úmrtí (min, 10 %, medián, 90 %, max):', q(stats.konec, 0), q(stats.konec, 0.1), q(stats.konec, 0.5), q(stats.konec, 0.9), q(stats.konec, 0.9999));
console.log('Statistiky ve 40:', ['stesti', 'zdravi', 'inteligence', 'vzhled'].map((k) => `${k} ${avg(k)}`).join(', '));
console.log('Hotovost v 65 (10 %, medián, 90 %):', q(stats.jmeni65, 0.1), q(stats.jmeni65, 0.5), q(stats.jmeni65, 0.9), '| oddlužení:', stats.insolvence);
console.log('Jmění v 65 podle povahy (medián, tis. Kč):', Object.entries(stats.role).map(([k, v]) => `${k} ${Math.round(q(v, 0.5) / 1000)}`).join(', '));
console.log('Vzdělání:', JSON.stringify(stats.vzdelani), JSON.stringify(stats.obory));
console.log('Nejvzácnější události:', Object.entries(stats.udalosti).filter(([k]) => !k.includes(':')).sort((a, b) => a[1] - b[1]).slice(0, 14).map((x) => x.join(' ')).join(', '));
console.log('Zažito (v letech):', JSON.stringify(stats.zazito));
console.log('Nemoci:', JSON.stringify(stats.nemoci));
console.log('Stuhy:', JSON.stringify(stats.stuhy));
console.log('Funkce (roky):', JSON.stringify(stats.funkce), '| hodnosti:', JSON.stringify(stats.hodnosti), '| sláva:', JSON.stringify(stats.slava));
console.log('Zisk firem (10 %, medián, 90 %):', stats.firmy.length ? [0.1, 0.5, 0.9].map((p) => q(stats.firmy, p)).join(', ') : '-', '| ozvěny:', stats.ozveny, '| roky vyšetřování:', stats.vysetrovani);
console.log('Nezískané úspěchy:', G.USPECHY.filter((u) => !sbirka.uspechy[u.id]).map((u) => u.id).join(', ') || 'žádné', '| výzvy:', JSON.stringify(sbirka.vyzvy));
uplne(Object.keys(G.AKCE).filter((k) => !stats.akce[k]), 'akce, kterou nikdo neudělal');
console.log('Nové systémy:', JSON.stringify(stats.nove), '| města (roky):', JSON.stringify(stats.mesta), '| scénáře ze 14:', JSON.stringify(uspesnost), '| pověst rodu:', [0.1, 0.5, 0.9].map((x) => q(stats.povest, x)).join(', '));
if (process.env.UKAZKY) console.log(JSON.stringify(stats.ukazky, null, 1));
console.log('Bonita ve 40 a 60 (10 %, medián, 90 %):', [0.1, 0.5, 0.9].map((x) => q(stats.bonita, x)).join(', '));
uplne([...Object.keys(G.FAZE_EKONOMIKY).map((k) => `eko-${k}`), ...Object.keys(G.PARTY_STYLY).map((k) => `styl-${k}`), ...['jisty', 'normalni', 'nejisty'].map((k) => `puberta-${k}`), ...Object.keys(G.UVERY).map((k) => `uver-${k}`), 'uver-splacen', 'mimoradna', ...Object.keys(G.AKCE_PUBERTAK).map((k) => `pubertak-${k}`)].filter((k) => !stats.nove[k]), 'ekonomika a dospívání');
uplne([...Object.keys(G.KROUZKY).map((k) => `krouzek-${k}-mistr`), 'laska-skola', 'laska-pritel', 'laska-lavice', 'laska-manzele', ...Object.keys(G.DITE_OSOBNOSTI).map((k) => `dite-${k}`), 'adopce-zadost', 'adopce-jedno', 'adopce-dva', ...Object.keys(G.PLASTIKY).map((k) => `plastika-${k}`), 'firma-najem', 'firma-konkurence', ...Object.keys(G.TYM_AKCE).map((k) => `firma-${k}`), ...Object.keys(G.SEZONY).map((k) => `sezona-${k}`), 'pestoun', 'pece-zadost', ...Object.keys(G.OBCHODY).map((k) => `obchod-${k}`), ...Object.keys(G.PROMENY).map((k) => `promena-${k}`), ...Object.keys(G.SMENY).map((k) => `smena-${k}`), 'trvale-hiv', ...Object.values(G.ZIVOTNI_STYLY).flatMap((c) => Object.keys(c.volby)).map((k) => `styl-${k}`), ...Object.keys(G.TAHY).map((k) => `tah-${k}`), ...G.KVALITA_VECI.map((k) => `vec-${k[3]}`), ...['odhad', 'oprava', 'prodej'].map((k) => `bazar-${k}`), ...Object.keys(G.POVAHY_TYMU).map((k) => `tym-${k}`), ...Object.entries(G.PRIBEHY).flatMap(([k, x]) => Object.keys(x.konce).map((e) => `konec-${k}-${e}`))].filter((k) => !stats.nove[k]), 'dětství a výchova, které nikdo nezažil');
console.log('Kurzy a pasivní příjmy:', JSON.stringify(stats.kurzy), '| dálkově a v práci (roky):', stats.dalkove, '| práce:', JSON.stringify(stats.prace));
uplne([...Object.keys(G.KURZY), ...Object.keys(G.PASIVNI)].filter((k) => !stats.kurzy[k]), 'kurz nebo příjem, který si nikdo nepořídil');
assert.ok(stats.dalkove > 0);
console.log('Lidé kolem:', JSON.stringify(stats.lide));
uplne(Object.keys(G.LIDE_AKCE).filter((k) => !stats.lide[k]), 'akce s lidmi, kterou nikdo neudělal');
console.log('Stavby a nájmy:', JSON.stringify(stats.stavby));
uplne(['najato', 'koupeno', 'uver', ...Object.keys(G.VYUZITI), ...['urad', 'znamy', 'projektant', 'obalka'].map((x) => `p-${x}`), ...Object.keys(G.ZPUSOBY).map((x) => `s-${x}`), ...Object.keys(G.STAVBY).map((x) => `h-${x}`)].filter((k) => !stats.stavby[k]), 'stavění, které nikdo nezažil');
// Starý pronájem bez nájemníka dostane po načtení konkrétního člověka
{
  memory[G.SAVE_KEY] = JSON.stringify({ ...G.createCharacter(), age: 40, nemovitosti: [{ id: 'x1', typ: 'byt31', hodnota: 4000000, stav: 80, pronajem: true, hypoteka: null }] });
  const s = G.loadGame();
  assert.ok(s.nemovitosti[0].najemnik && s.pozemky.length === 0);
  checkState(s);
}
console.log('Velké chvíle:', JSON.stringify(stats.chvile), '| nápady:', JSON.stringify(stats.napady));
assert.equal(G.zachytChvile(null, G.createCharacter()).chvile[0].key, 'narozeni');
uplne(Object.keys(G.CHVILE).filter((k) => !stats.chvile[k] && !['kmotr', 'stovka', 'scenar'].includes(k)), 'chvíle, kterou nikdo nezažil');
uplne(Object.keys(G.NAPADY).filter((k) => !stats.napady[k]), 'nápad, který nikoho nenapadl');
console.log('Počty povah:', Object.entries(stats.role).map(([k, v]) => `${k} ${v.length}`).join(', '));
console.log('Věk úmrtí podle povahy (medián):', Object.entries(stats.konecRole).map(([k, v]) => `${k} ${q(v, 0.5)}`).join(', '));
console.log('Svět:', JSON.stringify(stats.svet), '| cizina:', JSON.stringify(stats.zeme), '| spory:', JSON.stringify(stats.spory), '| gang:', JSON.stringify(stats.gang), '| propojení:', JSON.stringify(stats.synergie));
for (const [nazev, vse, zazite] of [['svět', G.SVET, stats.svet], ['země', G.ZEME, stats.zeme], ['spor', G.SPORY, stats.spory], ['hodnost v partě', Object.fromEntries(G.GANG_HODNOSTI.map((_, i) => [i, 1])), stats.gang], ['propojení', Object.fromEntries(G.SYNERGIE.map((x) => [x.id, 1])), stats.synergie]]) assert.deepEqual(Object.keys(vse).filter((k) => !zazite[k]), [], `nezažito: ${nazev}`);
console.log('Příčiny:', JSON.stringify(stats.priciny), '| pokračování jako:', JSON.stringify(stats.generace));
uplne(G.RIBBONS.flatMap((r) => (stats.stuhy[r.label] ? [] : [r.label])), 'stuhy, které nikdo nezískal');
uplne(['ucitel', 'pisemka-poctive', 'pisemka-tahak', 'lavice', 'priznani', 'luxus', 'luxus-prodej', 'rezim-studenti', 'rezim-turiste', ...['ucitel-priprava', 'ucitel-kytka', 'ucitel-odmlouvat', 'spoluzak-sef', 'spoluzak-kolega', 'spoluzak-soused', 'najem-firma', 'vyhazov', 'krach', 'jednorozec', 'tajne-venku', 'tajne-priznani', 'tajne-zaplaceno', ...Object.keys(G.TAJEMSTVI).map((k) => `tajne-${k}`)].map((k) => `z-${k}`)].filter((k) => !stats.nove[k]), 'novinky: škola, bydlení, tajemství');
// Vlastní bydlení musí být víc než u rodičů, dražší víc než levnější a zanedbané míň než udržované
{
  const g = { ...G.createCharacter(), age: 30, poradek: 60 };
  const doma = G.vlivBydleni(g).stesti;
  const v = (typ, stav = 100, vybaveni = []) => G.vlivBydleni({ ...g, housing: 'vlastni', domov: 'a', nemovitosti: [{ id: 'a', typ, stav, vybaveni, hodnota: 1 }] }).stesti;
  assert.ok(v('garsoniera') > doma + 5 && v('byt31') > v('garsoniera') && v('dum') > v('byt31') && v('vila') > v('dum') && v('zamek') > v('vila'), 'žebříček vlastního bydlení');
  assert.ok(v('dum', 20) < v('dum', 90) - 6 && v('dum', 90, ['krb', 'gauc']) > v('dum', 90), 'stav a vybavení');
  const n = (k) => G.vlivBydleni({ ...g, housing: k }).stesti;
  assert.ok(n('ubytovna') < n('pokoj') && n('pokoj') < n('garsonka') && n('garsonka') < n('byt') && n('byt') < n('najemPenthouse') && n('najemPenthouse') < n('najemVila'), 'žebříček nájmů');
  const spatne = { ...g, varovani: 28, people: g.people.map((p) => ({ ...p, relation: 5 })) };
  let vyhozeni = 0;
  for (let i = 0; i < 200; i += 1) if (G.advanceDoma(spatne).fronta.includes('vyhazov')) vyhozeni += 1;
  assert.ok(vyhozeni > 100, `vyhození ${vyhozeni}`);
  assert.ok(!G.advanceDoma({ ...spatne, people: g.people.map((p) => ({ ...p, relation: 90 })) }).fronta.length, 'hodného nevyhodí');
  assert.equal(G.housingBlocker({ ...spatne, housing: 'pokoj' }, 'rodice'), 'Rodiče tě teď zpátky nevezmou');
  const stara = G.pripravHru(JSON.parse(JSON.stringify({ ...G.createCharacter(), age: 30, investice: { sporeni: 5, akcie: 0, krypto: 0, stryc: 0 }, luxus: undefined, skolni: undefined, poradek: undefined })));
  assert.equal(stara.investice.sporeni, 5); checkState(stara);
}
assert.equal(mezery.join('\n'), '', 'nepokryté části hry');
