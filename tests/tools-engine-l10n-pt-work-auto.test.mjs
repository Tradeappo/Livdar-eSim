// Brazilian Portuguese pages of the prorated salary ("calculadora dias
// trabalhados") and the ethanol or gasoline calculator: slugs, the market
// defaults, every field translated, and the figures of the short answers
// checked against the engines.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { mmProratedSalary } from '../lib/tools-engine/families/money_more/engines.js';
import { auEthanolVsGasoline } from '../lib/tools-engine/families/auto/engines.js';

const pt = (slug) => localizeTool(engineToolBySlug(slug), 'pt');

test('pt pages exist with the measured slugs', () => {
  assert.equal(pt('prorated-salary-calculator').slug, 'calculadora-dias-trabalhados');
  assert.equal(pt('ethanol-vs-gasoline-calculator').slug, 'etanol-ou-gasolina');
});

test('pt salary page opens on the 30 day month and in reais; English keeps calendar days', () => {
  const def = (t, name) => t.inputs.find((f) => f.name === name).default;
  const loc = pt('prorated-salary-calculator');
  assert.equal(def(loc, 'basis'), 'commercial30');
  assert.equal(def(loc, 'currency'), 'BRL');
  assert.equal(def(engineToolBySlug('prorated-salary-calculator'), 'basis'), 'calendar');
  assert.equal(def(pt('ethanol-vs-gasoline-calculator'), 'currency'), 'BRL');
});

test('pt pages translate every label, output, column, term and example', () => {
  for (const slug of ['prorated-salary-calculator', 'ethanol-vs-gasoline-calculator']) {
    const en = engineToolBySlug(slug);
    const loc = pt(slug);
    for (const k of ['name', 'line', 'title', 'description', 'h1', 'intro', 'answer']) assert.notEqual(loc[k], en[k], `${slug} ${k}`);
    en.inputs.forEach((f, i) => {
      assert.notEqual(loc.inputs[i].label, f.label, `${slug} label ${f.name}`);
      if (f.hint) assert.notEqual(loc.inputs[i].hint, f.hint, `${slug} hint ${f.name}`);
      if (f.suffix && f.suffix !== 'km') assert.notEqual(loc.inputs[i].suffix, f.suffix, `${slug} suffix ${f.name}`);
      if (Array.isArray(f.options) && f.options.length < 10 && f.name !== 'currency') f.options.forEach((o, j) => assert.notEqual(loc.inputs[i].options[j].label, o.label, `${slug} option ${o.value}`));
    });
    const outs = (t) => [t.output.headline, ...(t.output.stats || [])].map((s) => s.label);
    outs(en).forEach((l, i) => assert.notEqual(outs(loc)[i], l, `${slug} output ${l}`));
    (en.output.table?.columns || []).forEach((c, i) => assert.notEqual(loc.output.table.columns[i].label, c.label, `${slug} column ${c.path}`));
    for (const [k, v] of Object.entries(en.terms)) assert.notEqual(loc.terms[k], v, `${slug} term ${k}`);
    en.examples.forEach((e, i) => assert.notEqual(loc.examples[i].title, e.title, `${slug} example ${e.id}`));
    assert.equal(loc.method.length, en.method.length);
    assert.equal(loc.limits.length, en.limits.length);
  }
});

test('pt salary answer: 18 to 31 January 2027 at 3,000', () => {
  const pay = (basis) => mmProratedSalary({ salary: 3000, start: '2027-01-18', end: '2027-01-31', basis }).values.pay;
  assert.equal(pay('commercial30'), 1400);
  assert.equal(pay('calendar'), 1354.84);
  assert.equal(pay('workdays'), 1428.57);
  const a = pt('prorated-salary-calculator').answer;
  for (const s of ['1.400,00', '1.354,84', '1.428,57', '10 dos 21']) assert.ok(a.includes(s), s);
});

test('pt ethanol answer: rule of thumb and measured consumption', () => {
  const rule = auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 0, gasolineKml: 0, monthlyKm: 1000, thresholdPct: 70 }).values;
  assert.equal(rule.cheaper, 'ethanol');
  assert.equal(rule.ratioPct, 66.67);
  assert.equal(rule.breakEvenPrice, 4.2);
  const m = auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8, gasolineKml: 11.5, monthlyKm: 1000, thresholdPct: 70 }).values;
  assert.equal(m.ethanolPer100, 50);
  assert.equal(m.gasolinePer100, 52.17);
  assert.equal(m.monthlySaving, 21.74);
  const a = pt('ethanol-vs-gasoline-calculator').answer;
  for (const s of ['66,67%', '4,20', '50,00', '52,17', '21,74']) assert.ok(a.includes(s), s);
});

test('pt engine assumptions are translated', () => {
  const run = [
    ...mmProratedSalary({ salary: 3000, start: '2027-01-01', end: '2027-01-31', basis: 'commercial30' }).assumptions,
    ...mmProratedSalary({ salary: 3000, start: '2027-01-18', end: '2027-01-31', basis: 'calendar' }).assumptions,
    ...mmProratedSalary({ salary: 3000, start: '2027-01-18', end: '2027-01-31', basis: 'workdays' }).assumptions,
    ...auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8, gasolineKml: 0, monthlyKm: 1000, thresholdPct: 70 }).assumptions,
    ...auEthanolVsGasoline({ ethanolPrice: 4, gasolinePrice: 6, ethanolKml: 8, gasolineKml: 11.5, monthlyKm: 1000, thresholdPct: 70 }).assumptions,
  ];
  assert.ok(run.length >= 8);
  for (const s of run) assert.notEqual(translateAssumption('pt', s), s, s);
});
