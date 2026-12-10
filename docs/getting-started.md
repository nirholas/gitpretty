# Getting started with gitpretty

gitpretty adds gitmoji emoji to your git workflow: commits, branches, merges, tags, stashes, pretty logs, a commit linter and a changelog generator. It is a Node CLI wrapper (`gitpretty`) around bash scripts, so you need `bash` 4 or newer, `git` and Node 22.20 or newer (or 24.5 and newer, as set in `engines`).

## Install

```bash
npm install -g gitglow     # installs the `gitpretty` command
gitpretty --help
```

Or run it from a clone, with no install step:

```bash
git clone https://github.com/nirholas/gitpretty.git ~/.gitpretty
node ~/.gitpretty/bin/cli.js --help
```

## Your first emoji commit

```bash
cd your-repo
git add src/auth.js
gitpretty commit "fix login redirect"
# Message: 🐛 Fix login redirect
```

The emoji is chosen from the message keywords (or an explicit prefix such as `feat:`). With no terminal attached the preview is shown and the default answer (yes) is taken.

## Try everything in a throwaway repository

```bash
bash examples/demo.sh
```

[`examples/demo.sh`](../examples/demo.sh) creates a temporary repo, makes emoji commits, branches and merges, prints the pretty log graph, lints the history, generates a changelog and prints repository stats. It deletes the repo when it finishes and never touches your git configuration. The same script is exercised by the test suite.

## Commands

| Command | Does |
|---|---|
| `gitpretty commit <message>` | Commit with an emoji picked from the message |
| `gitpretty log [compact\|detailed\|graph\|stats\|today\|week\|author]` | Pretty history |
| `gitpretty branch <type> <name>` | Create `type/name` and optionally an initial commit |
| `gitpretty merge <branch> [--squash] [--no-ff]` | Merge with an emoji message |
| `gitpretty tag <version> [major\|minor\|patch\|...]` | Annotated tag with release notes from the commits since the last tag |
| `gitpretty stash <save\|list\|pop\|apply>` | Emoji stash messages |
| `gitpretty hooks <install\|uninstall\|status>` | Auto-emoji `commit-msg` hook |
| `gitpretty beautify <path>` | Give every tracked file its own emoji commit (modifies files) |

Prompts for branch, merge and tag default to "no", so running them from a script is safe: nothing is created unless you answer `y`.

Scripts that are not wired into the CLI are run directly from the clone: `scripts/smart-commit.sh`, `scripts/commit-lint.sh`, `scripts/changelog-gen.sh`, `scripts/repo-stats.sh`, `scripts/file-tree.sh`.

## Verify your checkout

```bash
npm test
```

runs `node --test tests/*.test.js`, which drives the real CLI and scripts against temporary git repositories.

## Next steps

- [Examples](./examples.md) has copy-paste recipes.
- [Emoji guide](./EMOJI_GUIDE.md) lists every emoji and what it means.
- The [README](https://github.com/nirholas/gitpretty#readme) is the complete reference.
- Found a problem? [Open an issue](https://github.com/nirholas/gitpretty/issues).
