// Odehraje tisíce náhodných životů a kontroluje, že stav hry i texty zůstávají v pořádku
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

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
const all = [...G.EVENTS, ...G.MILESTONES];
assert.equal(new Set(all.map((e) => e.id)).size, all.length, 'duplicitní id události');
for (const e of all) {
  assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${e.id}: počet voleb`);
  for (const c of e.choices) for (const o of c.outcomes) for (const f of [o.fx.flag, o.fx.odebrat]) if (f) assert.ok(G.FLAG_LABELS[f], `${e.id}: neznámý příznak ${f}`);
}

function checkState(g) {
  for (const [k, v] of Object.entries(g.stats)) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `${k} = ${v}`);
  assert.ok(Number.isInteger(g.money), `peníze ${g.money}`);
  for (const p of g.people) assert.ok(p.relation >= 0 && p.relation <= 100, `vztah ${p.relation}`);
  assert.ok(Number.isFinite(G.netWorth(g)), 'čisté jmění');
  assert.ok(g.people.filter((p) => p.role === 'partner' && p.alive).length <= 1, 'víc partnerů');
  if (g.housing === 'vlastni') assert.ok(g.nemovitosti.some((n) => n.id === g.domov), 'bydlí v prodaném domě');
  else assert.equal(g.domov, null);
  if (g.vezeni) assert.ok(!g.job && g.school.stage === 'zadna', 've vězení s prací');
  assert.ok(G.homeLabel(g));
  if (g.job) assert.ok(g.job.plat > 0 && G.jobTitle(g) && g.job.vykon >= 0 && g.job.vykon <= 100);
}

const stats = { udalosti: {}, prace: {}, vzdelani: {}, obory: {}, konec: [], jmeni65: [], ve40: [], insolvence: 0, zazito: {}, nemoci: {}, stuhy: {}, generace: {}, priciny: {} };

function liveYear(g) {
  let guard = 0;
  while (g.pending) {
    guard += 1;
    assert.ok(guard < 10, 'nekonečná fronta událostí');
    const { eventId } = g.pending;
    count(stats.udalosti, eventId);
    assert.strictEqual(G.ageUp(g), g, 'stárnout nejde s otevřenou událostí');
    const event = G.getEvent(eventId);
    assert.ok(!/[{}|]|undefined/.test(G.fill(event.text, g)), event.text);
    g = G.closeEvent(G.resolveChoice(JSON.parse(JSON.stringify(g)), rnd(event.choices.length)));
  }
  return g;
}

function act(g) {
  const step = (fn) => { if (!g.dead) g = liveYear(fn(g)); };
  if (chance(0.5)) step((s) => (s.school.stage === 'zadna' ? s : G.doSchoolAction(s, any(['studovat', 'studovat', 'bavit', 'zaskolu']))));
  if (chance(0.01)) step(G.dropOut);
  if (g.age >= 18 && g.age < 30 && chance(0.6)) step((s) => G.applyToUniversity(s, any(Object.keys(G.VS_PROGRAMS))));
  if (g.age < 30 && chance(0.1)) step(G.startExtension);
  if (!g.job || chance(0.04)) {
    const open = Object.keys(G.JOBS).filter((id) => !G.jobBlocker(g, id)).sort((a, b) => G.JOBS[b].plat - G.JOBS[a].plat);
    if (open.length) step((s) => G.applyForJob(s, chance(0.6) ? open[0] : any(open)));
  }
  if (g.job) count(stats.prace, g.job.id);
  if (g.job && chance(0.6)) step((s) => G.doWorkAction(s, any(['makat', 'makat', 'kolegove', 'ulejvat'])));
  if (chance(0.3)) step(G.askPromotion);
  if (g.age >= 20 && chance(0.12)) step((s) => G.moveTo(s, any(Object.keys(G.HOUSING))));
  extraActions(step, () => g);
  return g;
}

// Každý život má povahu, aby se pokrylo spořádané rodinné i zločinecké hraní
let povaha = { zlocin: 0, rodina: 1 };
function extraActions(step, now) {
  for (const p of now().people) if (chance(0.25)) step((s) => G.interact(s, p.id, any(['cas', 'cas', 'pochvala', 'darek', 'hadka', 'penize'].filter((k) => k !== 'penize' || p.allowance))));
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
  if (chance(0.04)) step(G.adopt);
  if (!now().flags.includes('ridicak') && chance(0.3)) step(G.takeDrivingSchool);
  if (now().auta.length < 2 && chance(0.2)) step((s) => { const o = [...s.yearly.bazar, ...G.newCarOffers()].filter((c) => !G.carBlocker(s, c)); return o.length ? G.buyCar(s, any(o)) : s; });
  for (const c of now().auta) { count(stats.zazito, 'auto'); if (c.stav < 50 && chance(0.6)) step((s) => G.repairCar(s, c.id)); else if (chance(0.03)) step((s) => G.sellCar(s, c.id)); }
  if (now().nemovitosti.length < 3 && chance(0.4)) step((s) => { const o = Object.keys(G.PROPERTIES).flatMap((k) => [[k, true], [k, false]]).filter(([k, c]) => !G.propertyBlocker(s, k, c)); return o.length ? G.buyProperty(s, ...any(o)) : s; });
  for (const n of now().nemovitosti) {
    count(stats.zazito, n.hypoteka ? 'hypoteka' : 'splaceno');
    if (n.stav < 60) step((s) => G.renovate(s, n.id));
    if (chance(0.1)) step((s) => any([G.moveIntoProperty, G.toggleRent, G.toggleRent])(s, n.id));
    if (chance(0.02)) step((s) => G.sellProperty(s, n.id));
  }
  for (const k of Object.keys(G.ACTIVITIES)) if (chance(0.15)) step((s) => (s.age >= 6 ? G.doActivity(s, k) : s));
  for (const id of now().nemoci) { count(stats.nemoci, id); if (chance(0.8)) step((s) => G.seeDoctor(s, id)); }
  if (chance(0.2)) step(G.checkup);
  if (chance(0.2)) step((s) => G.playLottery(s, any(['los', 'sportka'])));
  if (chance(povaha.zlocin)) step((s) => G.startCrime(s, any(Object.keys(G.CRIMES))));
  if (now().vezeni) { count(stats.zazito, 'vezeni'); if (chance(0.7)) step((s) => G.doPrisonAction(s, any([...Object.keys(G.PRISON_ACTIONS), 'utek']))); }
}

/* --- Simulace --- */
const LIVES = Number(process.env.ZIVOTY || 700);
for (let i = 0; i < LIVES; i += 1) {
  let g = G.createCharacter();
  povaha = { zlocin: chance(0.2) ? 0.35 : 0, rodina: chance(0.75) ? 1 : 0.1 };
  for (let rod = 1; rod <= 3; rod += 1) {
  while (!g.dead) {
    const before = g.age;
    g = liveYear(G.ageUp(g));
    assert.equal(g.age, before + 1);
    assert.ok(g.age < 125, 'nesmrtelnost');
    if (!g.dead) g = act(g);
    checkState(g);
    if (g.age === 65) stats.jmeni65.push(g.money);
    if (g.age === 40) stats.ve40.push({ ...g.stats, money: g.money });
  }
  stats.konec.push(g.age);
  count(stats.vzdelani, g.education);
  g.degrees.forEach((d) => count(stats.obory, d));
  if (g.flags.includes('insolvence')) stats.insolvence += 1;
  count(stats.stuhy, G.getRibbon(g).label);
  count(stats.priciny, g.dead.cause);
  for (const b of g.log) {
    assert.ok(b.items.length, `prázdný rok ${b.age}`);
    for (const it of b.items) assert.ok(!/[{}|]|undefined|NaN|null|\[/.test(it.text), it.text);
  }
  const heirs = g.people.filter((p) => p.role === 'child' && p.alive);
  if (!heirs.length) break;
  g = G.continueAsChild(JSON.parse(JSON.stringify(g)), any(heirs).id);
  assert.ok(!g.dead && g.predci.length === rod);
  checkState(g);
  count(stats.generace, g.age < 6 ? 'batole' : g.age < 19 ? 'školák' : 'dospělý');
  g = act(g);
  }
}

/* --- Všechno se musí dát zažít --- */
assert.deepEqual(all.map((e) => e.id).filter((id) => !stats.udalosti[id]), [], 'události, které nikdy nenastaly');
assert.deepEqual(Object.keys(G.JOBS).filter((id) => !stats.prace[id]), [], 'práce, kterou nikdo nezískal');

/* --- Uložená hra z fáze 1 se musí načíst a jít hrát --- */
const memory = {};
globalThis.window = { localStorage: { getItem: (k) => memory[k] ?? null, setItem: (k, v) => { memory[k] = v; }, removeItem: (k) => { delete memory[k]; } } };
const old = G.createCharacter();
for (const key of Object.keys(G.NOVA_POLE())) delete old[key];
memory[G.SAVE_KEY] = JSON.stringify({ ...old, version: 1, age: 40, money: 5000, education: 'maturita' });
let loaded = G.loadGame();
assert.ok(loaded, 'starý save se nenačetl');
for (let i = 0; i < 20 && !loaded.dead; i += 1) loaded = act(liveYear(G.ageUp(loaded)));

/* --- Uprchlík dopadený v roce závěrečné zkoušky nesmí hru shodit --- */
for (let i = 0; i < 300; i += 1) {
  let g = { ...G.createCharacter(), age: 22, education: 'maturita', flags: ['uprchlik'] };
  g = { ...g, school: { ...G.PRAZDNA_SKOLA, stage: 'vs', program: 'prava', year: 4, prospech: 80 } };
  g = liveYear(G.ageUp(g));
  if (g.vezeni) assert.equal(g.school.stage, 'zadna');
}

const q = (list, p) => [...list].sort((a, b) => a - b)[Math.floor(list.length * p)];
const avg = (key) => Math.round(stats.ve40.reduce((s, x) => s + x[key], 0) / stats.ve40.length);
console.log(`OK: ${LIVES} životů, ${G.EVENTS.length} událostí + ${G.MILESTONES.length} milníky, ${Object.keys(G.JOBS).length} povolání`);
console.log('Věk úmrtí (min, 10 %, medián, 90 %, max):', q(stats.konec, 0), q(stats.konec, 0.1), q(stats.konec, 0.5), q(stats.konec, 0.9), q(stats.konec, 0.9999));
console.log('Statistiky ve 40:', ['stesti', 'zdravi', 'inteligence', 'vzhled'].map((k) => `${k} ${avg(k)}`).join(', '));
console.log('Hotovost v 65 (10 %, medián, 90 %):', q(stats.jmeni65, 0.1), q(stats.jmeni65, 0.5), q(stats.jmeni65, 0.9), '| oddlužení:', stats.insolvence);
console.log('Vzdělání:', JSON.stringify(stats.vzdelani), JSON.stringify(stats.obory));
console.log('Nejvzácnější události:', Object.entries(stats.udalosti).sort((a, b) => a[1] - b[1]).slice(0, 6).map((x) => x.join(' ')).join(', '));
console.log('Zažito (v letech):', JSON.stringify(stats.zazito));
console.log('Nemoci:', JSON.stringify(stats.nemoci));
console.log('Stuhy:', JSON.stringify(stats.stuhy));
console.log('Příčiny:', JSON.stringify(stats.priciny), '| pokračování jako:', JSON.stringify(stats.generace));
assert.deepEqual(G.RIBBONS.flatMap((r) => (stats.stuhy[r.label] ? [] : [r.label])), [], 'stuhy, které nikdo nezískal');
