'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { makeRepo, writeFile, git, cli, script, cleanup, plain } = require('./helpers');

const SPARKLES = '✨';
const BUG = '\u{1F41B}';

function withRepo(commits, fn) {
  const dir = makeRepo(commits);
  try {
    return fn(dir);
  } finally {
    cleanup(dir);
  }
}

// ---------------------------------------------------------------- log graph

test('log graph keeps slashes, pipes and asterisks in commit subjects', () => {
  const subject = `${SPARKLES} feat(api): handle a/b | c \\ d * e`;
  withRepo([{ file: 'a.txt', message: subject }], (dir) => {
    const r = cli(dir, ['log', 'graph']);
    assert.equal(r.status, 0, r.output);
    assert.ok(plain(r.stdout).includes(subject), `subject was altered:\n${r.stdout}`);
  });
});

test('log graph ends its last line with a newline', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} one` }, { file: 'b.txt', message: `${BUG} two` }], (dir) => {
    const r = cli(dir, ['log', 'graph']);
    assert.equal(r.status, 0, r.output);
    assert.ok(r.stdout.endsWith('\n'), JSON.stringify(r.stdout.slice(-40)));
    assert.equal(r.stdout.trim().split('\n').length, 2);
  });
});

test('log graph decorates real branch structure with box-drawing characters', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    git(dir, 'checkout', '-q', '-b', 'side');
    writeFile(dir, 'b.txt', 'b\n');
    git(dir, 'add', 'b.txt');
    git(dir, 'commit', '-q', '-m', `${BUG} on side`);
    git(dir, 'checkout', '-q', 'main');
    writeFile(dir, 'c.txt', 'c\n');
    git(dir, 'add', 'c.txt');
    git(dir, 'commit', '-q', '-m', `${SPARKLES} on main`);
    git(dir, 'merge', '-q', '--no-ff', '-m', 'merge side', 'side');
    const out = plain(cli(dir, ['log', 'graph', '--all']).stdout);
    assert.match(out, /\u{1F538}/u);
    assert.match(out, /[│╲╱]/);
    assert.ok(out.includes('on side') && out.includes('on main'));
  });
});

test('log compact prints a single-commit repository', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} only` }], (dir) => {
    const r = cli(dir, ['log']);
    assert.match(plain(r.stdout), /only/);
  });
});

// -------------------------------------------- prompts with no terminal attached

test('branch creates the branch and exits 0 when there is no terminal to answer the prompt', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    const r = cli(dir, ['branch', 'feature', 'login']);
    assert.equal(r.status, 0, r.output);
    assert.equal(git(dir, 'rev-parse', '--abbrev-ref', 'HEAD'), 'feature/login');
    assert.equal(git(dir, 'rev-list', '--count', 'HEAD'), '1', 'the default answer is no initial commit');
  });
});

test('branch creates the initial commit when the answer is y', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    const r = cli(dir, ['branch', 'fix', 'crash'], { input: 'y' });
    assert.equal(r.status, 0, r.output);
    assert.match(git(dir, 'log', '-1', '--format=%s'), /Start fix: crash/);
  });
});

test('tag lists the commits since the previous tag and exits 0 without a terminal', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} first change` }, { file: 'b.txt', message: `${BUG} second change` }], (dir) => {
    const r = cli(dir, ['tag', '1.0.0', 'minor']);
    assert.equal(r.status, 0, r.output);
    assert.ok(r.stdout.includes('- ✨ first change'), r.stdout);
    assert.ok(r.stdout.includes(`- ${BUG} second change`), r.stdout);
    assert.equal(git(dir, 'tag'), '', 'the default answer is not to tag');
  });
});

test('tag release notes stop at the previous tag', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} before the tag` }], (dir) => {
    git(dir, 'tag', 'v0.1.0');
    writeFile(dir, 'b.txt', 'b\n');
    git(dir, 'add', 'b.txt');
    git(dir, 'commit', '-q', '-m', `${BUG} after the tag`);
    const r = cli(dir, ['tag', '0.2.0', 'patch']);
    assert.equal(r.status, 0, r.output);
    assert.ok(r.stdout.includes('after the tag'));
    assert.ok(!r.stdout.includes('before the tag'));
  });
});

test('tag accepts a version that already starts with v instead of creating vv1.0.0', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} change` }], (dir) => {
    const r = cli(dir, ['tag', 'v1.0.0', 'major'], { input: 'y' });
    assert.equal(r.status, 0, r.output);
    assert.equal(git(dir, 'tag'), 'v1.0.0');
  });
});

test('tag creates an annotated tag when the answer is y', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} change` }], (dir) => {
    const r = cli(dir, ['tag', '2.0.0', 'major'], { input: 'y' });
    assert.equal(r.status, 0, r.output);
    assert.equal(git(dir, 'tag'), 'v2.0.0');
    assert.match(git(dir, 'tag', '-n1', 'v2.0.0'), /Breaking Release 2\.0\.0/);
  });
});

test('merge declines cleanly and exits 0 without a terminal', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    git(dir, 'checkout', '-q', '-b', 'feature/login');
    writeFile(dir, 'b.txt', 'b\n');
    git(dir, 'add', 'b.txt');
    git(dir, 'commit', '-q', '-m', `${SPARKLES} login`);
    git(dir, 'checkout', '-q', 'main');
    const r = cli(dir, ['merge', 'feature/login']);
    assert.equal(r.status, 0, r.output);
    assert.equal(git(dir, 'log', '--oneline', '-n', '5').split('\n').length, 1, 'nothing was merged');
  });
});

test('merge with y merges the branch with an emoji message', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    git(dir, 'checkout', '-q', '-b', 'feature/login');
    writeFile(dir, 'b.txt', 'b\n');
    git(dir, 'add', 'b.txt');
    git(dir, 'commit', '-q', '-m', `${SPARKLES} login`);
    git(dir, 'checkout', '-q', 'main');
    const r = cli(dir, ['merge', 'feature/login', '--no-ff'], { input: 'yn' });
    assert.equal(r.status, 0, r.output);
    assert.match(git(dir, 'log', '-1', '--format=%s'), /Merge feature: login/);
  });
});

// ---------------------------------------------------------------- commit-lint

test('commit-lint counts only the commits that exist when history is shorter than -n', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} feat: one` }, { file: 'b.txt', message: `${BUG} fix: two` }], (dir) => {
    const r = script(dir, 'commit-lint.sh');
    const out = plain(r.stdout);
    assert.equal(r.status, 0, r.output);
    assert.match(out, /Passed:\s+2/);
    assert.match(out, /Failed:\s+0/);
    assert.match(out, /All commits follow emoji conventions/);
  });
});

test('commit-lint --strict passes a clean short history', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} feat: one` }], (dir) => {
    assert.equal(script(dir, 'commit-lint.sh', ['--strict']).status, 0);
  });
});

test('commit-lint reports a commit without an emoji and --strict fails on it', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} feat: one` }, { file: 'b.txt', message: 'plain message' }], (dir) => {
    const r = script(dir, 'commit-lint.sh');
    const out = plain(r.stdout);
    assert.match(out, /Passed:\s+1/);
    assert.match(out, /Failed:\s+1/);
    assert.equal(script(dir, 'commit-lint.sh', ['--strict']).status, 1);
    assert.match(plain(script(dir, 'commit-lint.sh', ['--fix']).stdout), /Suggested: /);
  });
});

test('commit-lint does not accept a letter or an unlisted symbol as an emoji', () => {
  withRepo([{ file: 'a.txt', message: 'F is not an emoji' }, { file: 'b.txt', message: '\u{1F984} unicorn is not a listed gitmoji' }], (dir) => {
    const out = plain(script(dir, 'commit-lint.sh').stdout);
    assert.match(out, /Failed:\s+2/);
  });
});

// ------------------------------------------------------------- changelog-gen

test('changelog-gen groups emoji commits under their category', () => {
  withRepo(
    [
      { file: 'a.txt', message: `${SPARKLES} feat(auth): add login` },
      { file: 'b.txt', message: `${BUG} fix: stop the crash` },
      { file: 'c.txt', message: 'no emoji here' },
    ],
    (dir) => {
      const r = script(dir, 'changelog-gen.sh');
      assert.equal(r.status, 0, r.output);
      const md = r.stdout;
      const features = md.indexOf('### ✨ Features');
      const fixes = md.indexOf(`### ${BUG} Bug Fixes`);
      const other = md.indexOf('### \u{1F4CC} Other');
      assert.ok(features >= 0 && fixes >= 0 && other >= 0, md);
      assert.ok(md.indexOf('feat(auth): add login') > features && md.indexOf('feat(auth): add login') < fixes);
      assert.ok(md.indexOf('fix: stop the crash') > fixes && md.indexOf('fix: stop the crash') < other);
      assert.ok(md.indexOf('no emoji here') > other);
    },
  );
});

test('changelog-gen --format json emits valid JSON for subjects with quotes and backslashes', () => {
  const subject = `${SPARKLES} feat: handle "quotes" and C:\\temp\\new and a\ttab`;
  withRepo([{ file: 'a.txt', message: subject }], (dir) => {
    const r = script(dir, 'changelog-gen.sh', ['--format', 'json']);
    assert.equal(r.status, 0, r.output);
    const data = JSON.parse(r.stdout);
    assert.equal(data.commits.length, 1);
    assert.equal(data.commits[0].message, subject);
  });
});

// -------------------------------------------------------------- repo-stats

test('repo-stats renders its progress bars as valid UTF-8 block characters', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} a` }, { file: 'b.md', message: `${SPARKLES} b` }, { file: 'c.md', message: `${SPARKLES} c` }], (dir) => {
    const r = script(dir, 'repo-stats.sh');
    assert.equal(r.status, 0, r.output);
    const out = plain(r.stdout);
    assert.ok(!out.includes('\uFFFD'), 'output contains replacement characters');
    assert.match(out, /\.md\s+2 files\s+\[█{30}\] 100%/);
    assert.match(out, /\.txt\s+1 files\s+\[█{15}░{15}\]  50%/);
  });
});

// ------------------------------------------------------------ smart-commit

test('smart-commit infers no scope for a file at the repository root', () => {
  withRepo([{ file: 'seed.txt', message: 'seed' }], (dir) => {
    writeFile(dir, 'notes.txt', 'x\n');
    git(dir, 'add', 'notes.txt');
    const r = script(dir, 'smart-commit.sh', ['feat', 'add notes']);
    assert.equal(r.status, 0, r.output);
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `${SPARKLES} feat: Add notes`);
  });
});

test('smart-commit infers the scope from the first directory, looking inside src/', () => {
  withRepo([{ file: 'seed.txt', message: 'seed' }], (dir) => {
    writeFile(dir, 'lib/util.js', 'x\n');
    git(dir, 'add', 'lib/util.js');
    script(dir, 'smart-commit.sh', ['feat', 'add util']);
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `${SPARKLES} feat(lib): Add util`);

    writeFile(dir, 'src/auth/login.js', 'x\n');
    git(dir, 'add', 'src/auth/login.js');
    script(dir, 'smart-commit.sh', ['fix', 'handle expiry']);
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `${BUG} fix(auth): Handle expiry`);

    writeFile(dir, 'src/index.js', 'x\n');
    git(dir, 'add', 'src/index.js');
    script(dir, 'smart-commit.sh', ['feat', 'wire index']);
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `${SPARKLES} feat(src): Wire index`);
  });
});

test('smart-commit honours an explicit scope and --dry-run does not commit', () => {
  withRepo([{ file: 'seed.txt', message: 'seed' }], (dir) => {
    writeFile(dir, 'a.txt', 'x\n');
    git(dir, 'add', 'a.txt');
    const r = script(dir, 'smart-commit.sh', ['-d', 'feat', 'billing', 'add invoices']);
    assert.equal(r.status, 0, r.output);
    assert.match(plain(r.stdout), /feat\(billing\): Add invoices/);
    assert.equal(git(dir, 'rev-list', '--count', 'HEAD'), '1');
  });
});

test('smart-commit rejects an unknown type', () => {
  withRepo([{ file: 'seed.txt', message: 'seed' }], (dir) => {
    const r = script(dir, 'smart-commit.sh', ['bogus', 'thing']);
    assert.equal(r.status, 1);
    assert.match(plain(r.output), /Unknown type 'bogus'/);
  });
});

// ---------------------------------------------------------------- hooks

test('hooks install, report status and uninstall', () => {
  withRepo([{ file: 'a.txt', message: `${SPARKLES} base` }], (dir) => {
    assert.equal(cli(dir, ['hooks', 'install']).status, 0);
    assert.match(plain(cli(dir, ['hooks', 'status']).stdout), /commit-msg/);
    writeFile(dir, 'b.txt', 'b\n');
    git(dir, 'add', 'b.txt');
    git(dir, 'commit', '-q', '-m', 'add a feature');
    assert.equal(git(dir, 'log', '-1', '--format=%s'), `${SPARKLES} add a feature`);
    assert.equal(cli(dir, ['hooks', 'uninstall']).status, 0);
  });
});

// ---------------------------------------------------------------- file-tree

test('file-tree lists the files and exits 0', () => {
  withRepo([{ file: 'src/app.js', message: `${SPARKLES} add app` }, { file: 'README.md', message: `${SPARKLES} add readme` }], (dir) => {
    const r = script(dir, 'file-tree.sh');
    assert.equal(r.status, 0, r.output);
    const out = plain(r.stdout);
    assert.ok(out.includes('README.md'), out);
    assert.ok(out.includes('app.js'), out);
  });
});
