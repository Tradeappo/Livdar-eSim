// Fuel range: the tank and the reserve follow the measure of the consumption.
// Before, they stayed in litres with mpg, so 12 (gallons meant) at 30 mpg gave
// 55 miles instead of about 330, and a tank below the 5 L default reserve was
// refused.
import test from 'node:test';
import assert from 'node:assert/strict';

import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { runTool } from '../lib/tools-engine/run.js';
import { staticState, isShown } from '../lib/tools-engine/form-state.js';
import { applyPresets } from '../lib/tools-engine/presets.js';
import { MESSAGES } from '../lib/tools-engine/format.js';
import { localizeTool, messageFor } from '../lib/tools-engine/i18n/index.js';

const tool = engineToolBySlug('fuel-range-calculator');
const shownNames = (state) => tool.inputs.filter((f) => isShown(f, state)).map((f) => f.name);
const field = (name) => tool.inputs.find((f) => f.name === name);

test('fuel range: US mpg takes the tank and the reserve in US gallons', () => {
  const r = runTool(tool, { usGallons: 12, economy: 30, unit: 'mpg_us', reserveUsGallons: 0 }, {});
  assert.equal(r.ok, true);
  assert.equal(r.values.miles, 360);
  // With the default reserve of one gallon: 11 gallons, 330 miles.
  const d = runTool(tool, { usGallons: 12, economy: 30, unit: 'mpg_us' }, {});
  assert.equal(d.values.miles, 330);
  assert.deepEqual(d.values.usableGallons, { n: 11, u: 'US gal' });
  assert.equal(d.values.usableLitres, null);
  // The answer text's own case: 10 gallons at 30 mpg go 300 miles.
  assert.equal(runTool(tool, { usGallons: 10, economy: 30, unit: 'mpg_us', reserveUsGallons: 0 }, {}).values.miles, 300);
});

test('fuel range: UK mpg takes UK gallons, L/100 km and km/L take litres', () => {
  assert.equal(runTool(tool, { ukGallons: 10, economy: 50, unit: 'mpg_uk', reserveUkGallons: 0 }, {}).values.miles, 500);
  const l = runTool(tool, { litres: 40, economy: 6.5, unit: 'l100km', reserveLitres: 5 }, {});
  assert.equal(l.values.km, 538);
  assert.equal(l.values.usableLitres, 35);
  assert.equal(l.values.usableGallons, null);
  assert.equal(runTool(tool, { litres: 45, economy: 15, unit: 'kml', reserveLitres: 0 }, {}).values.km, 675);
  // A litre value left behind in a hidden field changes nothing in mpg.
  const a = runTool(tool, { litres: 400, reserveLitres: 0, usGallons: 12, economy: 30, unit: 'mpg_us', reserveUsGallons: 0 }, {});
  assert.equal(a.values.miles, 360);
});

test('fuel range: the form shows the tank and reserve fields of the chosen unit, each naming its unit', () => {
  const state = staticState(tool);
  assert.deepEqual(shownNames(state), ['litres', 'economy', 'unit', 'reserveLitres']);
  assert.deepEqual(shownNames({ ...state, unit: 'kml' }), ['litres', 'economy', 'unit', 'reserveLitres']);
  assert.deepEqual(shownNames({ ...state, unit: 'mpg_us' }), ['usGallons', 'economy', 'unit', 'reserveUsGallons']);
  assert.deepEqual(shownNames({ ...state, unit: 'mpg_uk' }), ['ukGallons', 'economy', 'unit', 'reserveUkGallons']);
  assert.equal(field('litres').suffix, 'L');
  assert.equal(field('reserveLitres').suffix, 'L');
  assert.equal(field('usGallons').suffix, 'US gal');
  assert.equal(field('reserveUsGallons').suffix, 'US gal');
  assert.equal(field('ukGallons').suffix, 'UK gal');
  assert.equal(field('reserveUkGallons').suffix, 'UK gal');
});

test('fuel range: the default consumption follows a unit switch, a typed one is kept', () => {
  const state = staticState(tool);
  assert.equal(applyPresets(tool, state, 'unit', 'mpg_us').economy, '36.2');
  assert.equal(applyPresets(tool, state, 'unit', 'mpg_uk').economy, '43.5');
  assert.equal(applyPresets(tool, state, 'unit', 'kml').economy, '15.4');
  const us = applyPresets(tool, state, 'unit', 'mpg_us');
  assert.equal(applyPresets(tool, us, 'unit', 'l100km').economy, '6.5');
  assert.equal(applyPresets(tool, { ...state, economy: '7.2' }, 'unit', 'mpg_us').economy, '7.2');
  // The defaults agree with each other: about the same range in every unit.
  const miles = ['l100km', 'mpg_us', 'mpg_uk'].map((u) => runTool(tool, { ...applyPresets(tool, state, 'unit', u) }, {}).values.miles);
  for (const m of miles) assert.ok(m > 300 && m < 400, String(miles));
});

test('fuel range: a tank below the reserve gives the range on all of it, with a note', () => {
  const r = runTool(tool, { litres: 3, economy: 6.5, unit: 'l100km', reserveLitres: 5 }, {});
  assert.equal(r.ok, true);
  assert.equal(r.values.km, 46);
  assert.deepEqual(r.warnings, ['reserve_above_tank']);
  assert.match(MESSAGES.reserve_above_tank, /less fuel than the reserve/);
  const g = runTool(tool, { usGallons: 0.5, economy: 30, unit: 'mpg_us' }, {});
  assert.equal(g.values.miles, 15);
  assert.deepEqual(g.warnings, ['reserve_above_tank']);
});

test('fuel range: localized pages label the new fields and the note', () => {
  for (const lang of ['de', 'pt']) {
    const t = localizeTool(tool, lang);
    const lab = (n) => t.inputs.find((f) => f.name === n).label;
    assert.equal(lab('usGallons'), lab('litres'), lang);
    assert.equal(lab('reserveUkGallons'), lab('reserveLitres'), lang);
    const out = [t.output.headline, ...t.output.stats];
    const st = (p) => out.find((s) => s.path === p).label;
    assert.equal(st('usableGallons'), st('usableLitres'), lang);
  }
  for (const lang of ['de', 'es', 'pl', 'pt', 'ja', 'id', 'ko', 'fr', 'it']) {
    const msg = messageFor(lang, 'reserve_above_tank', null);
    assert.ok(msg && msg !== MESSAGES.reserve_above_tank, lang);
  }
});

test('fuel range: the usable fuel and the field units are named in the page language', async () => {
  const { formatValue } = await import('../lib/tools-engine/format.js');
  const { labelInState } = await import('../lib/tools-engine/mode-labels.js');
  const { UNIT_NAMES, unitNameIn } = await import('../lib/tools-engine/i18n/symbols.js');
  const { TM } = await import('../lib/tools-engine/i18n/tm/index.js');
  const { LOCALE_PACKS } = await import('../lib/tools-engine/i18n/index.js');
  const LANGS = ['de', 'es', 'fr', 'it', 'pl', 'pt', 'ja', 'ko', 'id'];
  const stat = [tool.output.headline, ...tool.output.stats].find((s) => s.path === 'usableGallons');
  // English is unchanged.
  assert.equal(formatValue(stat.format, { n: 11, u: 'US gal' }), '11 US gal');
  assert.equal(formatValue(stat.format, { n: 1, u: 'UK gal' }), '1 UK gal');
  for (const lang of LANGS) {
    for (const u of ['US gal', 'UK gal']) {
      const names = UNIT_NAMES[lang][u];
      assert.ok(names, `${lang} ${u}`);
      // The same name as the translation memory gives the field (in the plural).
      const plural = Array.isArray(names) ? names[1] : names;
      assert.equal(plural, TM[lang].strings[u], `${lang} ${u}`);
      // The stat no longer prints the English symbol.
      const shown = formatValue(stat.format, { n: 11, u }, { locale: lang });
      assert.ok(!shown.includes(u), `${lang}: ${shown}`);
      assert.ok(shown.endsWith(unitNameIn(lang, u, 11)), `${lang}: ${shown}`);
    }
    // The litre stat keeps the language's litre symbol.
    assert.match(formatValue('litres', 35, { locale: lang }), lang === 'de' ? / l$/ : / L$/);
  }
  // Singular and plural follow Intl.PluralRules.
  const de = (n) => formatValue(stat.format, { n, u: 'US gal' }, { locale: 'de' });
  assert.equal(de(1), '1 US-Gallone');
  assert.equal(de(11), '11 US-Gallonen');
  assert.equal(de(1.5), '1,5 US-Gallonen');
  assert.equal(formatValue(stat.format, { n: 1, u: 'UK gal' }, { locale: 'de' }), '1 brit. Gallone');
  const pt = (n) => formatValue(stat.format, { n, u: 'US gal' }, { locale: 'pt' });
  assert.equal(pt(1), '1 galão (EUA)');
  assert.equal(pt(11), '11 galões (EUA)');
  assert.equal(pt(0), '0 galões (EUA)');
  // The field unit agrees with the number typed: "1 US-Gallone", "10 US-Gallonen".
  for (const lang of ['de', 'pt']) {
    const t = localizeTool(tool, lang);
    const unit = (name, v) => labelInState(t.inputs.find((f) => f.name === name), { unit: 'mpg_us', [name]: v }, lang).suffix;
    const [one, many] = UNIT_NAMES[lang]['US gal'];
    assert.equal(unit('reserveUsGallons', '1'), one, lang);
    assert.equal(unit('usGallons', '10'), many, lang);
    assert.equal(unit('usGallons', ''), many, `${lang}: an empty field names the unit in the plural`);
    assert.equal(unit('usGallons', '2,5'), many, lang);
    const [ukOne] = UNIT_NAMES[lang]['UK gal'];
    assert.equal(labelInState(t.inputs.find((f) => f.name === 'reserveUkGallons'), { reserveUkGallons: '1' }, lang).suffix, ukOne, lang);
    // The pack's own suffix is one of the names.
    assert.ok(UNIT_NAMES[lang]['US gal'].includes(LOCALE_PACKS[lang].tools['fuel-range-calculator'].suffixes.usGallons), lang);
    // The litre field keeps its symbol.
    assert.equal(unit('litres', '1'), t.inputs.find((f) => f.name === 'litres').suffix, lang);
  }
  // English fields keep the symbol whatever the number.
  assert.equal(labelInState(field('reserveUsGallons'), { reserveUsGallons: '1' }).suffix, 'US gal');
  assert.equal(labelInState(field('reserveUsGallons'), { reserveUsGallons: '1' }, 'en').suffix, 'US gal');
  // The default run of a localized page: 1 gallon of reserve reads in the singular.
  const r = runTool(tool, { usGallons: 2, economy: 30, unit: 'mpg_us', reserveUsGallons: 1 }, {});
  assert.equal(formatValue(stat.format, r.values.usableGallons, { locale: 'de' }), '1 US-Gallone');
});

test('fuel range: the reserve notice says the reserve is larger than the fuel, so the range uses all of it', async () => {
  const { UI } = await import('../lib/tools-engine/i18n/index.js');
  const msg = (lang) => messageFor(lang, 'reserve_above_tank', null);
  // The wording the review found awkward is gone.
  assert.doesNotMatch(msg('de'), /nutzt diese Reichweite alles/);
  assert.doesNotMatch(msg('pt'), /usa todo ele/);
  assert.equal(msg('de'), 'Die Reserve unter Weitere Optionen ist größer als der Kraftstoff im Tank, daher rechnet diese Reichweite mit dem gesamten Kraftstoff.');
  assert.equal(msg('pt'), 'A reserva definida em Mais opções é maior que o combustível no tanque, então esta autonomia considera todo o combustível.');
  // Every language names the panel as the page does and says the fuel is used in full.
  const ALL = { de: /gesamten Kraftstoff/, pt: /todo o combustível/, es: /todo el combustible/, fr: /tout le carburant/, it: /tutto il carburante/, pl: /całego paliwa/, id: /seluruh bahan bakar/, ja: /すべて/, ko: /모두/ };
  for (const [lang, all] of Object.entries(ALL)) {
    assert.match(msg(lang), all, lang);
    assert.ok(msg(lang).includes(UI[lang].moreOptions), `${lang}: names ${UI[lang].moreOptions}`);
    // No pronoun left standing for the fuel ("lo usa todo", "usa todo ele", "memakai semuanya").
    assert.doesNotMatch(msg(lang), /lo usa tutto|lo usa todo|usa todo ele|memakai semuanya|zużywa całe/, lang);
  }
});
