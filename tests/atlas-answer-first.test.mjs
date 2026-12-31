// A cost of living, ranking or best time page answers in its title and first sentence: the
// figure, its year and who published it. Checked on the stored pages, in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forCountry as climateFor } from '../lib/atlas/climate.js';

const pages = ['001', '002', '003', '004'].flatMap((n) => JSON.parse(readFileSync(new URL('../data/atlas/cohorts/cohort-' + n + '-pages.json', import.meta.url), 'utf8')).pages);
const of = (family) => pages.filter((p) => p.family === family);
const BANK = /World Bank|Weltbank|Banque mondiale|Banco Mundial|Banca mondiale|Wereldbank|Banku? Światow|世界銀行/;

test('a country price page states the gap, the year and the source', () => {
  const list = of('cost-of-living.country').filter((p) => p.entity !== 'US');
  assert.ok(list.length > 150);
  for (const p of list) {
    assert.match(p.title, /\d+\s?%|level with|EU-Schnitt|moyenne UE|media UE|média da UE|EU-gemiddelde|średniej UE|EU平均/, p.path + ': ' + p.title);
    assert.match(p.paragraphs[0], /20\d\d/, p.path);
    assert.ok(/Eurostat/.test(p.paragraphs[0]) || BANK.test(p.paragraphs[0]), p.path + ': ' + p.paragraphs[0]);
    assert.ok(p.description.length <= 180, p.path);
  }
});

test('a best time page names the best months of every city in the data', () => {
  for (const p of of('weather.country-best-time')) {
    const c = climateFor(p.entity);
    const n = new Intl.NumberFormat(p.locale).format(c.cityCount);
    assert.ok(p.paragraphs[0].includes(n) && p.paragraphs[0].includes('NASA POWER') && p.paragraphs[0].includes(c.period), p.path + ': ' + p.paragraphs[0]);
    const months = p.facts[0].value;
    assert.ok(p.title.endsWith(months), p.path + ': ' + p.title);
  }
});
