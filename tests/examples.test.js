'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { run, plain } = require('./helpers');

test('examples/demo.sh runs the whole tour and exits 0', () => {
  const r = run('bash', [path.join(__dirname, '..', 'examples', 'demo.sh')]);
  const out = plain(r.stdout);
  assert.equal(r.status, 0, r.output);
  assert.match(out, /\u{1F41B} Fix startup crash/u);
  assert.match(out, /✨ Merge feature: login page/);
  assert.match(out, /Passed:\s+4/);
  assert.match(out, /Failed:\s+0/);
  assert.match(out, /### ✨ Features/);
  assert.match(out, /### \u{1F41B} Bug Fixes/u);
});
