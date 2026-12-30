const {test} = require('node:test');
const assert = require('node:assert/strict');
const {triage, ROUTES} = require('../scenario-triage.js');

test('searching retest matches the retest path, not only a discontinuance mention', () => {
  const result = triage('retest');
  assert.equal(result.hits[0], 'retest');
  assert.match(ROUTES.retest.title, /Retest after failed knowledge or practical test/i);
  assert.match(ROUTES.retest.gate, /60-day rule after discontinuance is credit for passed areas, not a waiting period/i);
  assert.match(ROUTES.retest.gate, /A\.77/);
});

test('foreign license, 61.41 training credit, and military competency are distinct searchable paths', () => {
  assert.ok(triage('foreign license').hits.includes('foreign-license'));
  assert.ok(triage('61.41').hits.includes('non-faa-training'));
  assert.ok(triage('military competency').hits.includes('military'));
  assert.match(ROUTES['foreign-license'].gate, /never a substitute for foreign-license eligibility/i);
  assert.match(ROUTES.military.gate, /not automatic credit for any military training/i);
  assert.match(ROUTES['non-faa-training'].gate, /only that the training was given/i);
});

test('TSA citizenship search stays distinct from foreign-license eligibility', () => {
  const tsa = triage('noncitizen TSA');
  assert.ok(tsa.hits.includes('tsa'));
  assert.equal(tsa.hits.includes('foreign-license'), false);
});
