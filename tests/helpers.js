'use strict';

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const CLI = path.join(ROOT, 'bin', 'cli.js');
const SCRIPTS = path.join(ROOT, 'scripts');

const GIT_ENV = {
  GIT_AUTHOR_NAME: 'Test Author',
  GIT_AUTHOR_EMAIL: 'author@example.test',
  GIT_COMMITTER_NAME: 'Test Author',
  GIT_COMMITTER_EMAIL: 'author@example.test',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_TERMINAL_PROMPT: '0',
};

function run(cmd, args, options = {}) {
  const result = spawnSync(cmd, args, {
    cwd: options.cwd,
    input: options.input === undefined ? '' : options.input,
    encoding: 'utf8',
    env: { ...process.env, ...GIT_ENV, ...(options.env || {}) },
    timeout: 30000,
  });
  return {
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    output: (result.stdout || '') + (result.stderr || ''),
  };
}

function git(cwd, ...args) {
  const result = run('git', args, { cwd });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed: ${result.output}`);
  }
  return result.stdout.trim();
}

// A throwaway repository on branch "main" with an optional list of commits.
// Each entry is { file, content, message }; the file is created and committed
// with the message exactly as given.
function makeRepo(commits = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gitpretty-test-'));
  git(dir, 'init', '-q', '-b', 'main');
  for (const c of commits) {
    writeFile(dir, c.file, c.content || `${c.message}\n`);
    git(dir, 'add', '--', c.file);
    git(dir, 'commit', '-q', '-m', c.message);
  }
  return dir;
}

function writeFile(dir, file, content) {
  const full = path.join(dir, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

function cli(cwd, args, options = {}) {
  return run('node', [CLI, ...args], { cwd, ...options });
}

function script(cwd, name, args = [], options = {}) {
  return run('bash', [path.join(SCRIPTS, name), ...args], { cwd, ...options });
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

// Strip ANSI colour sequences so assertions read the visible text.
function plain(text) {
  return text.replace(/\x1b\[[0-9;]*m/g, '');
}

module.exports = { ROOT, CLI, SCRIPTS, run, git, makeRepo, writeFile, cli, script, cleanup, plain };
