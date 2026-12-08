'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { makeRepo, writeFile, git, cli, cleanup } = require('./helpers');
const pkg = require('../package.json');

test('help lists every command and exits 0', () => {
  const r = cli(process.cwd(), ['--help']);
  assert.equal(r.status, 0);
  for (const word of ['beautify', 'commit', 'log', 'stash', 'branch', 'merge', 'tag', 'hooks']) {
    assert.match(r.stdout, new RegExp(`\\b${word}\\b`));
  }
});

test('version prints the package.json version', () => {
  const r = cli(process.cwd(), ['version']);
  assert.equal(r.status, 0);
  assert.equal(r.stdout.trim(), `gitpretty ${pkg.version}`);
});

test('an unknown command exits 1 and points at help', () => {
  const r = cli(process.cwd(), ['nonsense']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Unknown command: nonsense/);
});

test('commit passes the message to git verbatim, with no shell expansion', () => {
  const dir = makeRepo();
  const marker = path.join(dir, 'PWNED');
  try {
    writeFile(dir, 'a.txt', 'one\n');
    git(dir, 'add', 'a.txt');
    const message = `fix "quoted" $HOME $(touch ${marker}) \`touch ${marker}\` it's`;
    const r = cli(dir, ['commit', message]);
    assert.equal(r.status, 0, r.output);
    assert.equal(fs.existsSync(marker), false, 'the message was executed by a shell');
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `\u{1F41B} Fix "quoted" $HOME $(touch ${marker}) \`touch ${marker}\` it's`);
  } finally {
    cleanup(dir);
  }
});

test('commit picks the emoji from the message keywords', () => {
  const cases = [
    ['add user dashboard', '✨'],
    ['fix login error', '\u{1F41B}'],
    ['update readme', '\u{1F4DD}'],
    ['refactor auth module', '♻️'],
    ['feat: ship it', '✨'],
  ];
  for (const [message, emoji] of cases) {
    const dir = makeRepo();
    try {
      writeFile(dir, 'x.txt', `${message}\n`);
      git(dir, 'add', 'x.txt');
      const r = cli(dir, ['commit', message]);
      assert.equal(r.status, 0, r.output);
      assert.ok(git(dir, 'log', '-1', '--format=%s').startsWith(`${emoji} `), `${message} -> ${git(dir, 'log', '-1', '--format=%s')}`);
    } finally {
      cleanup(dir);
    }
  }
});

test('commit with no message exits 1 without committing', () => {
  const dir = makeRepo();
  try {
    const r = cli(dir, ['commit']);
    assert.equal(r.status, 1);
    assert.match(r.output, /No commit message provided/);
  } finally {
    cleanup(dir);
  }
});

test('beautify accepts a path that contains spaces and quotes', () => {
  const dir = makeRepo([{ file: 'seed.txt', message: 'seed' }]);
  const spaced = path.join(dir, 'my "repo"');
  try {
    fs.mkdirSync(spaced);
    git(spaced, 'init', '-q', '-b', 'main');
    writeFile(spaced, 'f.txt', 'x\n');
    git(spaced, 'add', 'f.txt');
    git(spaced, 'commit', '-q', '-m', 'seed');
    const r = cli(dir, ['beautify', spaced]);
    assert.equal(r.status, 0, r.output);
    assert.ok(r.stdout.includes(`Working in: ${spaced}`), r.output);
    assert.doesNotMatch(r.output, /No such file/, r.output);
  } finally {
    cleanup(dir);
  }
});
