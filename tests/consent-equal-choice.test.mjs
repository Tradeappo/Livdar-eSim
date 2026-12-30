// "Reject" must look like "Accept": same button class, so refusing is as visible as agreeing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const banner = readFileSync(new URL('../components/ConsentBanner.jsx', import.meta.url), 'utf8');
const classOf = (label) => banner.match(new RegExp(`<button type="button" className="([^"]+)"[^\\n]*>\\s*\\{strings\\.${label}\\}`))?.[1];

test('the refuse button has the same look as the accept and save buttons', () => {
  assert.equal(classOf('consentAccept'), 'btn btn-primary');
  assert.equal(classOf('consentReject'), classOf('consentAccept'));
  assert.equal(classOf('consentReject'), classOf('consentSave'));
});
