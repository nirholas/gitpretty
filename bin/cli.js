#!/usr/bin/env node

const { spawnSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0] || 'help';

const scriptsDir = path.join(__dirname, '..', 'scripts');
const rootDir = path.join(__dirname, '..');

const commands = {
  'beautify': 'emoji-file-commits.sh',
  'commit': 'emoji-commit.sh',
  'log': 'emoji-log.sh',
  'stash': 'emoji-stash.sh',
  'branch': 'emoji-branch.sh',
  'merge': 'emoji-merge.sh',
  'tag': 'emoji-tag.sh',
  'hooks': 'emoji-hooks.sh',
};

function showHelp() {
  console.log(`
✨ gitpretty - Make your git history beautiful

Usage: gitpretty <command> [options]

Commands:
  beautify [path]     Add emojis to all files (visible in GitHub)
  commit <message>    Smart commit with auto-emoji
  log [style]         Beautiful git log (graph|today|week|author)
  stash <action>      Stash management (save|list|pop|apply)
  branch <type> <name> Create branch (feature|fix|docs)
  merge <branch>      Merge with emoji message
  tag <version> <type> Create release tag (major|minor|patch)
  hooks <action>      Git hooks (install|uninstall|status)
  version             Print the installed gitpretty version

Examples:
  gitpretty beautify .
  gitpretty commit "add user auth"
  gitpretty log graph
  gitpretty stash save wip "testing"

More info: https://github.com/nirholas/gitpretty
`);
}

if (command === 'help' || command === '--help' || command === '-h') {
  showHelp();
  process.exit(0);
}

if (command === 'version' || command === '--version' || command === '-v') {
  const { version } = require(path.join(rootDir, 'package.json'));
  console.log(`gitpretty ${version}`);
  process.exit(0);
}

// Arguments go to bash as an argv array, never through a shell string, so
// quotes, $, backticks and spaces in a commit message or path reach the script
// exactly as typed.
function runScript(script, scriptArgs) {
  const result = spawnSync('bash', [script, ...scriptArgs], { stdio: 'inherit' });
  if (result.error) {
    console.error(`Could not run ${path.basename(script)}: ${result.error.message}`);
    process.exit(1);
  }
  process.exit(result.status === null ? 1 : result.status);
}

if (command === 'beautify') {
  runScript(path.join(rootDir, 'emoji-file-commits.sh'), [args[1] || '.']);
} else if (commands[command]) {
  runScript(path.join(scriptsDir, commands[command]), args.slice(1));
} else {
  console.error(`Unknown command: ${command}`);
  console.error('Run "gitpretty help" for usage');
  process.exit(1);
}
