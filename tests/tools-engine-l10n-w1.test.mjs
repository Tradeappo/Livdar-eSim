// Localization of the first-wave tools with measured demand outside English
// (date, baggage size, inflation, sunrise and sunset, mortgage) and the
// decreasing-payment schedule the mortgage needed for those markets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineToolBySlug } from '../lib/tools-engine/tools.js';
import { mortgage } from '../lib/tools-engine/engines/money2.js';
import { localizeTool, translateAssumption } from '../lib/tools-engine/i18n/client.js';
import { formatLocalized } from '../lib/tools-engine/i18n/format.js';

test('mortgage: equal payments unchanged, decreasing payments by hand', () => {
  const a = mortgage({ price: 300000, downPayment: 60000, ratePct: 4, years: 25 }).values;
  assert.equal(a.monthly, 1266.81);
  assert.equal(a.lastMonthly, 1266.81);
  const d = mortgage({ price: 300000, downPayment: 60000, ratePct: 4, years: 25, schedule: 'decreasing' }).values;
  // 240,000 / 300 = 800 capital a month; first interest 240,000 x 0.04 / 12 = 800.
  assert.equal(d.monthly, 1600);
  assert.equal(d.lastMonthly, 802.67);
  assert.equal(d.totalInterest, 120400);
  assert.ok(d.totalInterest < a.totalInterest);
});

test('mortgage: Brazil defaults to SAC, Poland and Spain to equal payments', () => {
  const t = engineToolBySlug('mortgage-calculator');
  const def = (lang) => localizeTool(t, lang).inputs.find((f) => f.name === 'schedule').default;
  assert.equal(def('pt'), 'decreasing');
  assert.equal(def('pl'), 'annuity');
  assert.equal(def('es'), 'annuity');
  assert.equal(t.inputs.find((f) => f.name === 'schedule').default, 'annuity');
});

test('first-wave localized pages exist with the measured slugs', () => {
  const want = {
    'date-calculator': { de: 'datumsrechner', pl: 'kalkulator-dat', pt: 'calculadora-de-datas', es: 'calculadora-de-fechas' },
    'baggage-size-calculator': { de: 'handgepaeck-groesse', pl: 'wymiary-bagazu-podrecznego', pt: 'tamanho-mala-de-mao', es: 'medidas-equipaje-de-mano' },
    'inflation-calculator': { de: 'inflationsrechner', pl: 'kalkulator-inflacji', pt: 'calculadora-inflacao', es: 'calculadora-inflacion' },
    'sunrise-sunset-calculator': { pl: 'wschod-i-zachod-slonca' },
    'mortgage-calculator': { de: 'baufinanzierung-rechner', pl: 'kalkulator-kredytu-hipotecznego', es: 'calculadora-hipoteca', pt: 'simulador-financiamento-imobiliario' },
  };
  for (const [en, langs] of Object.entries(want)) for (const [lang, slug] of Object.entries(langs)) assert.equal(localizeTool(engineToolBySlug(en), lang).slug, slug, `${lang} ${en}`);
});

test('localized date, clock and fit formats', () => {
  assert.equal(formatLocalized('isoDate', '2027-02-28', { locale: 'de' }), 'So., 28. Februar 2027');
  assert.equal(formatLocalized('isoDate', '2027-02-28', { locale: 'pl' }), 'niedz., 28 lutego 2027');
  assert.equal(formatLocalized('yesNo', true, { locale: 'pt' }), 'Cabe');
  assert.equal(formatLocalized('yesNo', false, { locale: 'es' }), 'Demasiado grande');
  assert.equal(formatLocalized('clock', null, { locale: 'pl' }), 'Brak');
  assert.equal(formatLocalized('clock', { time: '04:43' }, { locale: 'pl' }), '04:43');
});

test('sunrise assumption with a time zone and a date is translated', () => {
  const en = "Times in Europe/Warsaw, from the sun's position for 2027-06-21; accurate to about a minute away from the polar regions.";
  assert.equal(translateAssumption('pl', en), 'Godziny w strefie Europe/Warsaw, obliczone z położenia słońca w dniu 21 czerwca 2027 r.; dokładność około minuty poza obszarami polarnymi.');
});
