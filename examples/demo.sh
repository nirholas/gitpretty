#!/bin/bash
#
# End-to-end tour of gitpretty in a throwaway repository.
#
#   bash examples/demo.sh
#
# It creates a temporary git repo, makes emoji commits with the gitpretty CLI,
# branches and merges, then prints the pretty log, lints the history and
# generates a changelog. Nothing outside the temporary directory is touched and
# the directory is removed on exit. Requires bash 4+, git and node.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CLI=(node "$HERE/../bin/cli.js")

DEMO_DIR="$(mktemp -d "${TMPDIR:-/tmp}/gitpretty-demo.XXXXXX")"
trap 'rm -rf "$DEMO_DIR"' EXIT

# The demo never reads or writes your git configuration.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME="Demo User" GIT_AUTHOR_EMAIL="demo@example.test"
export GIT_COMMITTER_NAME="Demo User" GIT_COMMITTER_EMAIL="demo@example.test"

step() { printf '\n\033[1m== %s\033[0m\n' "$1"; }

cd "$DEMO_DIR"
git init -q -b main

step "1. gitpretty commit picks an emoji from the message"
echo "# demo" > README.md
git add README.md
"${CLI[@]}" commit "add project readme" < /dev/null > /dev/null
mkdir -p src
echo "console.log('hi')" > src/app.js
git add src/app.js
"${CLI[@]}" commit "fix startup crash" < /dev/null > /dev/null
git log --format='   %s'

step "2. gitpretty branch + merge use emoji messages"
"${CLI[@]}" branch feature login-page < /dev/null > /dev/null
echo "login" > src/login.js
git add src/login.js
git commit -q -m "✨ Add login page"
git checkout -q main
printf 'y\nn\n' | "${CLI[@]}" merge feature/login-page --no-ff > /dev/null
git log -1 --format='   %s'

step "3. gitpretty log graph"
"${CLI[@]}" log graph

step "4. commit-lint checks every commit starts with a gitmoji"
bash "$HERE/../scripts/commit-lint.sh" --strict

step "5. changelog-gen groups commits by emoji"
bash "$HERE/../scripts/changelog-gen.sh"

step "6. repo-stats"
bash "$HERE/../scripts/repo-stats.sh"
