// Odehraje tisíce náhodných životů a kontroluje, že stav hry i texty zůstávají v pořádku
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const source = await readFile(new URL('../src/Zivotabeh.jsx', import.meta.url), 'utf8');
const out = await build({
  stdin: { contents: `${source}\nexport { EVENTS, MILESTONES, FLAG_LABELS, createCharacter, ageUp, resolveChoice, closeEvent, doSchoolAction, dropOut, returnToSchool, applyEffects, fill };`, resolveDir: new URL('..', import.meta.url).pathname, loader: 'jsx' },
  bundle: true, write: false, format: 'esm',
});
const G = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);

const ids = [...G.EVENTS, ...G.MILESTONES].map((e) => e.id);
assert.equal(new Set(ids).size, ids.length, 'duplicitní id události');
for (const e of [...G.EVENTS, ...G.MILESTONES]) {
  assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${e.id}: počet voleb`);
  for (const c of e.choices) for (const o of c.outcomes) if (o.fx.flag) assert.ok(G.FLAG_LABELS[o.fx.flag], `${e.id}: neznámý příznak`);
}

const LIVES = 4000;
const seen = {};
const ages = [];
const edu = {};
let childDeaths = 0;
let perChildhood = 0;
const at18 = { stesti: 0, zdravi: 0, inteligence: 0, vzhled: 0, money: 0 };
const rnd = (n) => Math.floor(Math.random() * n);
for (let i = 0; i < LIVES; i += 1) {
  let g = G.createCharacter();
  while (!g.dead) {
    const before = g.age;
    g = G.ageUp(g);
    assert.equal(g.age, before + 1);
    assert.ok(g.age < 125, 'nesmrtelnost');
    if (g.pending) {
      const { eventId } = g.pending;
      seen[eventId] = (seen[eventId] || 0) + 1;
      assert.strictEqual(G.ageUp(g), g, 'stárnout nejde s otevřenou událostí');
      g = JSON.parse(JSON.stringify(g));
      const event = [...G.EVENTS, ...G.MILESTONES].find((e) => e.id === eventId);
      G.fill(event.text, g);
      g = G.closeEvent(G.resolveChoice(g, rnd(event.choices.length)));
      assert.equal(g.pending, null);
    }
    if (!g.dead && Math.random() < 0.5) g = G.doSchoolAction(g, ['studovat', 'bavit', 'zaskolu'][rnd(3)]);
    if (!g.dead && Math.random() < 0.02) g = G.dropOut(g);
    for (const v of Object.values(g.stats)) assert.ok(Number.isInteger(v) && v >= 0 && v <= 100, `statistika ${v}`);
    assert.ok(Number.isFinite(g.money));
    if (g.age === 18) { perChildhood += g.usedEvents.length; for (const k of Object.keys(g.stats)) at18[k] += g.stats[k] / LIVES; at18.money += g.money / LIVES; }
  }
  if (g.age < 18) childDeaths += 1;
  ages.push(g.age);
  edu[g.education] = (edu[g.education] || 0) + 1;
  for (const b of g.log) { assert.ok(b.items.length, `prázdný rok ${b.age}`); for (const it of b.items) assert.ok(!/[{}|]|undefined|NaN/.test(it.text), it.text); }
}
const never = ids.filter((id) => !seen[id]);
assert.deepEqual(never, [], 'události, které nikdy nenastaly');
ages.sort((a, b) => a - b);
console.log(`OK: ${LIVES} životů, ${G.EVENTS.length} událostí + ${G.MILESTONES.length} milníky`);
console.log({ medianVeku: ages[LIVES / 2], min: ages[0], max: ages.at(-1), umrtiDo18: childDeaths, udalostiZaDetstvi: (perChildhood / LIVES).toFixed(1), edu, at18 });
console.log('Nejvzácnější:', Object.entries(seen).sort((a, b) => a[1] - b[1]).slice(0, 6));
