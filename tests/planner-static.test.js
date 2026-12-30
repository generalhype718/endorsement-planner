const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('AC 61-65K retest endorsement is A.77 and A.2 remains knowledge-test deficiency review', () => {
  assert.match(html, /"A\.77": \{"t": "Retesting after failure of a knowledge or practical test: 14 CFR § 61\.49\."/);
  assert.match(html, /I certify that \[First name, MI, Last name\] has received the additional \[flight and\/or ground, as appropriate\] training as required by 14 CFR § 61\.49/);
  assert.match(html, /"A\.2": \{"t": "Review of deficiencies identified on airman knowledge test: 14 CFR § 61\.39\(a\)\(6\)\(iii\), as required\."/);
});

test('special paths and 61.63 caveats are present in the planner source', () => {
  for (const needle of [
    'Foreign license basis (61.75)',
    'Non-FAA instructor training credit (61.41)',
    'Military competency (61.73)',
    'Retest after failed knowledge or practical test (61.49)',
    '61.75(b)(3)',
    'private pilot privileges only',
    '61.41(b)',
    '61.73(b)(2)',
    '61.73(h)',
    'not a waiting period before retesting',
    '61.49(b)',
    'other than at the ATP certification level',
    'balloon-to-airship exception',
    'does <b>not</b> exempt glider ratings'
  ]) {
    assert.ok(html.includes(needle), 'missing: ' + needle);
  }
});

test('aircraft-specific planner text does not introduce PA-28-161 or C172', () => {
  assert.equal(/PA-28-161|C172|C-172/.test(html), false);
});

test('service worker cache version is bumped so clients receive the planner update', () => {
  assert.match(sw, /const CACHE = PREFIX \+ "v11";/);
});
