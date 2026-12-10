'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT } = require('./helpers');

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const html = read('docs/index.html');
const engines = JSON.parse(read('package.json')).engines.node;

test('the package requires the Node range the docs state', () => {
  assert.equal(engines, '^22.20.0 || >=24.5.0');
  for (const file of ['README.md', 'llms.txt', 'llms-full.txt', 'AGENTS.md', 'docs/getting-started.md', 'docs/index.html']) {
    assert.match(read(file), /22\.20/, `${file} states the Node 22.20 floor`);
    assert.doesNotMatch(read(file), /Node(\.js)? 18/, `${file} still says Node 18`);
  }
});

test('the docs site has a canonical link and absolute Open Graph and Twitter images', () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/nirholas\.github\.io\/gitpretty\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/nirholas\.github\.io\/gitpretty\/assets\/og-image\.png">/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  assert.equal(fs.readFileSync(path.join(ROOT, 'docs/assets/og-image.png')).subarray(1, 4).toString(), 'PNG');
});

test('the docs site JSON-LD parses and its FAQ questions are visible on the page', () => {
  const block = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1];
  const graph = JSON.parse(block)['@graph'];
  assert.ok(graph.some((n) => n['@type'] === 'SoftwareSourceCode'));
  const faq = graph.find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq.mainEntity.length >= 5);
  for (const q of faq.mainEntity) assert.ok(html.includes(`<summary>${q.name}</summary>`), q.name);
});

test('the site copy of llms.txt matches the root and the sitemap names the site', () => {
  assert.equal(read('docs/llms.txt'), read('llms.txt'));
  assert.match(read('docs/sitemap.xml'), /<loc>https:\/\/nirholas\.github\.io\/gitpretty\/<\/loc>/);
});

test('the README keeps a FAQ of five to nine questions', () => {
  const readme = read('README.md');
  const faq = readme.slice(readme.indexOf('## FAQ'), readme.indexOf('## 📄 License'));
  const n = (faq.match(/^### /gm) || []).length;
  assert.ok(n >= 5 && n <= 9, `FAQ has ${n} questions`);
});

test('no documented workflow file path points at a file this repository does not ship', () => {
  for (const file of ['docs/tutorials/GITHUB_ACTIONS.md', 'docs/tutorials/SETUP.md', 'docs/tutorials/SCENARIOS.md']) {
    assert.doesNotMatch(read(file), /cp\s+\S*gitpretty\/\.github\/workflows\//, file);
  }
});
