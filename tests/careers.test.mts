import assert from 'node:assert/strict';
import { cleanUrl, normalizeImprint, validateApplication } from '../lib/careers.ts';

const good = {
  full_name: 'Ada Artist', email: 'Ada@Example.com', location_timezone: 'United Kingdom (GMT)',
  primary_role: 'Comic Book Colorist', preferred_imprint: 'knightverge', referring_imprint: 'Occult-Inc',
  portfolio_url: 'ada.artstation.com', sequential_sample_url: 'https://ada.example.com/pages',
  page_rate: '$40/page Colors', weekly_capacity: '3–4 pages/week', notes: '', human_art_wfh_agreed: true,
};

const ok = validateApplication(good);
assert.ok(ok.ok);
if (ok.ok) {
  assert.equal(ok.data.email, 'ada@example.com');
  assert.equal(ok.data.portfolio_url, 'https://ada.artstation.com/');
  assert.equal(ok.data.referring_imprint, 'occultinc');
}

assert.ok(!validateApplication({ ...good, human_art_wfh_agreed: false }).ok);
assert.ok(!validateApplication({ ...good, human_art_wfh_agreed: 'true' }).ok);
assert.ok(!validateApplication({ ...good, primary_role: 'Wizard' }).ok);
assert.ok(!validateApplication({ ...good, email: 'nope' }).ok);
assert.ok(!validateApplication({ ...good, weekly_capacity: 'lots' }).ok);
assert.ok(!validateApplication(null).ok);
assert.ok(!validateApplication('x').ok);

const bad = validateApplication({ ...good, portfolio_url: 'javascript:alert(1)' });
assert.ok(!bad.ok && bad.errors.portfolio_url);
assert.equal(cleanUrl('data:text/html,hi'), null);
assert.equal(cleanUrl('https://user:pw@x.com'), null);
assert.equal(cleanUrl('localhost'), null);
assert.equal(cleanUrl('https://a.com/x y'), null);

// Unknown imprints never pass through.
const unk = validateApplication({ ...good, referring_imprint: '<script>', preferred_imprint: 'evil' });
assert.ok(unk.ok && unk.data.referring_imprint === 'direct' && unk.data.preferred_imprint === 'all');
assert.equal(normalizeImprint('KnightVerge'), 'knightverge');
assert.equal(normalizeImprint('vast-sands'), 'vastsands');
assert.equal(normalizeImprint(['shadeveil', 'x']), 'shadeveil');
assert.equal(normalizeImprint('nope'), null);
assert.equal(normalizeImprint(undefined), null);

console.log('careers tests passed');
