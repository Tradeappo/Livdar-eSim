// The operator of LIVDAR is one record given to the release build. The policies
// show it, this public repository does not hold it, and another company in
// another country needs no change of code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseOperator, controllerText } from '../lib/content/operator.js';

const all = (en) => ({ en, de: en + ' de', ro: en + ' ro' });
const sample = { name: 'Sample Operator Ltd', form: all('a limited company'), details: [{ label: all('Company number'), value: '01234567' }, { label: all('VAT'), value: all('not registered') }] };

test('a complete record is shown in each language, any country', () => {
  const o = parseOperator(JSON.stringify(sample));
  for (const l of ['en', 'de', 'ro']) {
    const text = controllerText(l, 'hello@livdar.com', o).join(' ');
    for (const v of ['Sample Operator Ltd', '01234567', sample.details[1].value[l], 'hello@livdar.com']) assert.ok(text.includes(v), l + ' ' + v);
    assert.doesNotMatch(text, /undefined|null|\[object/);
  }
});

test('an incomplete record stops the build', () => {
  assert.equal(parseOperator(''), null);
  assert.throws(() => parseOperator(JSON.stringify({ ...sample, details: [] })));
  assert.throws(() => parseOperator(JSON.stringify({ ...sample, form: { en: 'x' } })));
});

test('without a record the policy says so, and no longer denies that a company exists', () => {
  for (const l of ['en', 'de', 'ro']) {
    const text = controllerText(l, 'hello@livdar.com', null).join(' ');
    assert.ok(text.includes('hello@livdar.com'));
    assert.doesNotMatch(text, /not an incorporated|kein eingetragenes|nu o societate/);
  }
});

test('all six legal pages pass the gate with a record too', () => {
  const run = "import('./lib/content/index.js').then(({legalProblems:p})=>console.log(JSON.stringify(['en','de','ro'].flatMap(l=>['privacy','cookies'].flatMap(k=>p(l,k))))))";
  const real = { ...sample, details: [...sample.details, { label: all('Trade register'), value: 'J99/1/2000' }] };
  assert.equal(execFileSync(process.execPath, ['-e', run], { env: { ...process.env, LIVDAR_OPERATOR: JSON.stringify(real) } }).toString().trim(), '[]');
});

test('only the policies read the record', () => {
  const users = execFileSync('git', ['grep', '-l', "from '.*/operator.js'", '--', 'app', 'components', 'lib', 'scripts', 'cloudflare/src']).toString().trim().split('\n').sort();
  assert.deepEqual(users, ['lib/content/legal.js', 'scripts/operator-check.mjs']);
  assert.match(readFileSync('.gitignore', 'utf8'), /\.env\*\.local/);
});

test('every footer links the operator quietly, without naming the company', async () => {
  const { ui, englishNotices } = await import('../lib/content/ui.js');
  const { routes } = await import('../lib/routes.js');
  assert.equal(routes.legalNotice('de'), routes.privacy('de') + '#operator');
  for (const l of ['en', 'de', 'ro']) assert.ok(ui(l).legalNotice, l);
  for (const l of ['es', 'fr', 'it', 'ja', 'nl', 'pl', 'pt']) assert.ok(englishNotices(l).notice, l);
  const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.match(read('components/Footer.jsx'), /routes\.legalNotice\(locale\)/);
  assert.match(read('components/Footer.jsx'), /routes\.legalNotice\('en'\)/);
  assert.match(read('components/V41Marketplace.jsx'), /routes\.legalNotice\(locale\)/);
  assert.match(read('app/[lang]/[...slug]/page.jsx'), /<h2 id=\{data\.id\}>/);
  for (const l of ['en', 'de', 'ro']) assert.equal(read(`lib/content/${l}/legal.js`).split("id: 'operator',\n        body: CONTROLLER." + l).length, 2, l);
});
