# AGENTS.md - gitpretty

## Project Overview

**gitpretty** is a command-line toolkit that adds gitmoji emoji to a git workflow: emoji commits, branches, merges, tags, stashes, pretty logs, a commit linter and a changelog generator. It is bash scripts behind a Node launcher (`bin/cli.js`), published on npm as `gitglow` (the command is `gitpretty`). Requirements: bash 4+, git, Node.js `^22.20.0 || >=24.5.0` (see `engines`). There are no dependencies and no build step.

## Commands

```bash
npm test                      # node --test tests/*.test.js, drives the real CLI and scripts in temporary git repos
bash examples/demo.sh         # guided tour in a throwaway repository
node bin/cli.js --help        # every CLI command
```

## Repository Structure

```
gitpretty/
├── bin/cli.js               # `gitpretty` launcher: dispatches to the scripts with argv (no shell string)
├── emoji-file-commits.sh    # `gitpretty beautify`: one emoji commit per tracked file (modifies files)
├── emoji-commits.sh         # Safe variant: empty commits with emojis
├── scripts/
│   ├── emoji-commit.sh      # Commit with an emoji chosen from the message
│   ├── smart-commit.sh      # Conventional commit with an inferred or explicit scope
│   ├── emoji-log.sh         # Log views (compact, detailed, graph, stats, today, week, author)
│   ├── emoji-stash.sh       # Stash management
│   ├── emoji-branch.sh      # Branch creation
│   ├── emoji-merge.sh       # Merge with emojis
│   ├── emoji-tag.sh         # Release tags (accepts 1.0.0 or v1.0.0)
│   ├── emoji-hooks.sh       # Git hooks installer
│   ├── commit-lint.sh       # Lint emoji conventions
│   ├── changelog-gen.sh     # Generate changelogs (md or json)
│   ├── repo-stats.sh        # Repository statistics
│   ├── git-beautify.sh      # Beautified git log
│   ├── file-tree.sh         # Enhanced tree
│   └── gitpretty-cli.sh     # Interactive menu for all the tools
├── tests/                   # cli, scripts and examples tests, helpers.js builds temp repos
├── examples/demo.sh         # Runnable demo
├── docs/                    # Pages site (index.html), guides and tutorials
└── plugins/gitpretty-emoji-git/  # Claude Code plugin with an emoji git workflow skill
```

The repository ships no `.github/workflows` files. `docs/tutorials/GITHUB_ACTIONS.md` has example workflows for users to create in their own repositories.

## Coding Guidelines

- All scripts are bash
- Include usage/help with `-h` flag
- Use associative arrays for emoji mappings
- Support both interactive and non-interactive modes: prompts must take their default answer when no terminal is attached
- Under `set -e`, never use a bare `((i++))` (it exits 1 when `i` is 0); write `i=$((i + 1))`
- Pass user text to git as argv, never through `eval` or a shell string
- A bug fix comes with a test in `tests/scripts.test.js` that fails first

## Emoji Conventions

- 468 unique emojis in `emoji-file-commits.sh`
- Tech/builder focused
- No faces, no rainbows
- Common: ✨ feat, 🐛 fix, 📝 docs, ♻️ refactor, ⚡ perf, ✅ test

## Testing

`npm test` builds its own temporary repositories. To try a script by hand, use a throwaway repository, never a real one:

```bash
mkdir /tmp/test-repo && cd /tmp/test-repo
git init && echo "test" > file.txt && git add . && git commit -m "init"
bash /path/to/gitpretty/scripts/emoji-log.sh graph
```

### Terminal Management

- **Always use background terminals** (`isBackground: true`) for every command so a terminal ID is returned
- **Always kill the terminal** after the command completes, whether it succeeds or fails — never leave terminals open
- Do not reuse foreground shell sessions — stale sessions block future terminal operations in Codespaces
- In GitHub Codespaces, agent-spawned terminals may be hidden — they still work. Do not assume a terminal is broken if you cannot see it
- If a terminal appears unresponsive, kill it and create a new one rather than retrying in the same terminal
