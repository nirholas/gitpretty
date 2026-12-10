# gitpretty

gitpretty is a command-line toolkit that adds gitmoji emoji to your git workflow: emoji commits, branches, merges, tags, stashes, pretty logs, a commit-message linter and a changelog generator. It is written in bash with a Node launcher, published on npm as `gitglow` (the command is `gitpretty`). It needs bash 4+, git and Node.js 22.20+ (or 24.5+, as set in `engines` in `package.json`).

[![npm](https://img.shields.io/badge/npm-gitglow-red.svg)](https://npmjs.com/package/gitglow)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

## What does it do?

**Before:** 😴
``` 
a1b2c3d Update stuff
e4f5g6h Fix thing
i7j8k9l Add feature
```

**After:** ✨
```
a1b2c3d ✨ feat(auth): add user authentication
e4f5g6h 🐛 fix(login): resolve validation error on mobile  
i7j8k9l 📝 docs: update API documentation
```

---

## 🚀 Installation

### From npm (published as `gitglow`)

```bash
npm install -g gitglow
```

This installs the `gitpretty` command globally.

### From source

```bash
# Clone to your home directory (recommended)
git clone https://github.com/nirholas/gitpretty.git ~/.gitpretty

# Or clone anywhere you like
git clone https://github.com/nirholas/gitpretty.git /path/to/gitpretty
```

The shell scripts under `scripts/` are executable and can be run directly from
the clone, and `node bin/cli.js <command>` works without installing anything.
No build step is required.

### Quickstart

```bash
cd your-repo
git add -A
gitpretty commit "fix login redirect"   # 🐛 Fix login redirect
gitpretty log graph                      # pretty history
gitpretty --help                         # every command
```

Want to see everything first without touching a real repo? Run the guided tour
in a throwaway repository: `bash examples/demo.sh` (see
[docs/getting-started.md](docs/getting-started.md) and
[docs/examples.md](docs/examples.md)).

Run the test suite with `npm test`; it drives the real CLI and scripts against
temporary git repositories.

---

## 📖 How to Use

### Quick Commit (Most Common)

Stage your changes and commit with a simple description:

```bash
# Stage all files and commit
git add -A && ~/.gitpretty/scripts/emoji-commit.sh "add user dashboard"
# Result: ✨ Add user dashboard
# It previews the message and asks for confirmation first (default yes).
# With no terminal attached it takes the default and commits.

# Stage specific files and commit
git add src/auth.ts && ~/.gitpretty/scripts/emoji-commit.sh "fix login bug"
# Result: 🐛 Fix login bug
```

The script automatically detects the commit type from your message:

| Your message | Becomes |
|--------------|---------|
| `"add new feature"` | ✨ Add new feature |
| `"fix login error"` | 🐛 Fix login error |
| `"update readme"` | 📝 Update readme |
| `"refactor auth module"` | ♻️ Refactor auth module |
| `"remove old code"` | 🗑️ Remove old code |

### Smart Commit (Detailed Messages)

For more descriptive, conventional commit messages:

```bash
# Basic: type + description. The scope is inferred from the staged paths:
# the first staged directory, looking inside src/ (no scope for root files).
git add -A && ~/.gitpretty/scripts/smart-commit.sh feat "add user authentication"
# Result: ✨ feat(auth): Add user authentication (staged file: src/auth/login.ts)

# With scope: type + scope + description
git add -A && ~/.gitpretty/scripts/smart-commit.sh feat auth "add OAuth2 login"
# Result: ✨ feat(auth): Add OAuth2 login

# Preview without committing (dry-run)
~/.gitpretty/scripts/smart-commit.sh -d feat "add new feature"
```

The description is capitalized automatically, and the commit body lists the
staged files and a change summary.

**Commit types:**
| Type | Emoji | Use for |
|------|-------|---------|
| `feat` | ✨ | New features |
| `fix` | 🐛 | Bug fixes |
| `docs` | 📝 | Documentation |
| `style` | 💄 | Formatting, CSS |
| `refactor` | ♻️ | Code restructuring |
| `perf` | ⚡ | Performance improvements |
| `test` | ✅ | Adding tests |
| `chore` | 🔧 | Maintenance tasks |
| `ci` | 👷 | CI/CD changes |
| `build` | 🏗️ | Build system |
| `security` | 🔐 | Security fixes |
| `deploy` | 🚀 | Deployments |

---

## 🛠️ All Scripts

### Committing

| Script | What it does | Example |
|--------|--------------|---------|
| `emoji-commit.sh` | Quick commit with auto-emoji | `git add -A && ~/.gitpretty/scripts/emoji-commit.sh "add feature"` |
| `smart-commit.sh` | Conventional commits with scope | `git add -A && ~/.gitpretty/scripts/smart-commit.sh feat auth "add login"` |
| `commit-lint.sh` | Validate commit message format | `~/.gitpretty/scripts/commit-lint.sh` |

### Branching & Merging

| Script | What it does | Example |
|--------|--------------|---------|
| `emoji-branch.sh` | Create pretty branch names | `~/.gitpretty/scripts/emoji-branch.sh feature login-page` |
| `emoji-merge.sh` | Merge with emoji message | `~/.gitpretty/scripts/emoji-merge.sh feature/auth` |
| `emoji-tag.sh` | Create tagged releases | `~/.gitpretty/scripts/emoji-tag.sh 1.0.0 major` |

### Viewing History

| Script | What it does | Example |
|--------|--------------|---------|
| `emoji-log.sh` | Pretty git log views | `~/.gitpretty/scripts/emoji-log.sh graph` |
| `emoji-log.sh` | Today's commits | `~/.gitpretty/scripts/emoji-log.sh today` |
| `emoji-log.sh` | This week's commits | `~/.gitpretty/scripts/emoji-log.sh week` |

### Stashing

| Script | What it does | Example |
|--------|--------------|---------|
| `emoji-stash.sh` | Save work in progress | `~/.gitpretty/scripts/emoji-stash.sh save wip "testing auth"` |
| `emoji-stash.sh` | List stashes | `~/.gitpretty/scripts/emoji-stash.sh list` |

### Repository Tools

| Script | What it does | Example |
|--------|--------------|---------|
| `file-tree.sh` | Show repo structure | `~/.gitpretty/scripts/file-tree.sh` |
| `repo-stats.sh` | Repository statistics | `~/.gitpretty/scripts/repo-stats.sh` |
| `changelog-gen.sh` | Generate changelog | `~/.gitpretty/scripts/changelog-gen.sh` |
| `git-beautify.sh` | Beautify existing history | `~/.gitpretty/scripts/git-beautify.sh` |

### Setup

| Script | What it does | Example |
|--------|--------------|---------|
| `emoji-hooks.sh` | Install auto-emoji git hooks | `~/.gitpretty/scripts/emoji-hooks.sh install` |

---

## 🪝 Auto-Emoji Hooks

Install once, and every commit automatically gets emojis:

```bash
# Install hooks in your repo
cd /path/to/your-repo
~/.gitpretty/scripts/emoji-hooks.sh install

# Now every commit gets auto-emoji!
git commit -m "add feature"
# 🪝 Auto-added emoji: ✨
# 🥳 Committed: ✨ add feature
```

---

## ⚙️ Git Aliases (Optional)

Add to your `~/.gitconfig` for shorter commands:

```ini
[alias]
    # Quick emoji commit
    c = "!f() { git add -A && ~/.gitpretty/scripts/emoji-commit.sh \"$1\"; }; f"
    
    # Smart commit with type
    sc = "!f() { git add -A && ~/.gitpretty/scripts/smart-commit.sh \"$@\"; }; f"
    
    # Pretty log
    lg = "!~/.gitpretty/scripts/emoji-log.sh"
    
    # Pretty stash
    st = "!~/.gitpretty/scripts/emoji-stash.sh"
```

Then use:

```bash
git c "add new feature"           # Quick commit
git sc feat auth "add OAuth"      # Smart commit with scope
git lg graph                      # Pretty log graph
git st list                       # Pretty stash list
```

---

## 📚 More Documentation

- [Setup Guide](docs/tutorials/SETUP.md)
- [GitHub Actions](docs/tutorials/GITHUB_ACTIONS.md)
- [Scenarios](docs/tutorials/SCENARIOS.md)
- [Emoji Guide](docs/EMOJI_GUIDE.md)

---

## FAQ

### What is gitpretty?

A command-line toolkit that adds gitmoji emoji to your git workflow: emoji commits, branches, merges, tags, stashes, pretty logs, a commit-message linter and a changelog generator. It is a set of bash scripts behind a Node launcher.

### How do I install gitpretty?

Run `npm install -g gitglow`. The npm package is named `gitglow` and provides the `gitpretty` command. From source, clone the repository and run `node bin/cli.js <command>`; no build step is needed. See [Installation](#-installation).

### What does it need?

bash 4 or newer, git, and Node.js 22.20 or newer (or 24.5 and newer), as set in the `engines` field of `package.json`.

### How does it choose the emoji for a commit?

`gitpretty commit` reads keywords in your message (add or feat, fix or bug, docs, style, refactor, test, config, security, deploy, remove) or an explicit prefix such as `feat:`. `smart-commit.sh` maps conventional types such as `feat`, `fix` and `docs` to their emoji, as listed under [Commit types](#smart-commit-detailed-messages). The full list is in the [Emoji guide](docs/EMOJI_GUIDE.md).

### Can I try it without touching my repository?

Yes. `bash examples/demo.sh` creates a temporary repository, makes emoji commits, branches and merges, prints the log graph, lints the history, generates a changelog and prints statistics, then deletes the repository. It never touches your git configuration.

### Does it rewrite my history?

Not by default. The commit, branch, merge, tag and stash commands only create new objects. `gitpretty beautify` is the exception: it adds a trailing newline to every tracked file and makes one emoji commit per file, so it modifies files. See [docs/SAFETY.md](docs/SAFETY.md).

### Can it lint commit messages and generate a changelog?

Yes. `scripts/commit-lint.sh` checks that commits start with an emoji (`--strict` makes a violation fail), and `scripts/changelog-gen.sh` groups emoji commits by category and can emit JSON with `--format json`.

### Is it a Claude Code plugin too?

The repository includes a Claude Code plugin definition in `plugins/gitpretty-emoji-git` with an emoji git workflow skill. For coding agents there are also [AGENTS.md](AGENTS.md) and [llms.txt](llms.txt).

---

## 📄 License

Proprietary. All rights reserved. See [LICENSE](LICENSE) for the terms; use requires written permission from the copyright owner.

---

<p align="center">
  <b>git pretty</b> ✨ make your commits beautiful
</p>

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/gitpretty&type=Date)](https://star-history.com/#nirholas/gitpretty&Date)

## Documentation

Full documentation site: **https://nirholas.github.io/gitpretty/**

- [Getting started](docs/getting-started.md) covers install and first run.
- [Examples](docs/examples.md) has copy-paste snippets.

<!-- three.ws:growth -->
## Support the project

If gitpretty saves you time, **[star it on GitHub](https://github.com/nirholas/gitpretty)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=gitpretty%3A%20%F0%9F%8E%A8%20Add%20unique%20emoji%20commits%20to%20every%20file%20in%20a%20repository&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fgitpretty) · [Share on Bluesky](https://bsky.app/intent/compose?text=gitpretty%3A%20%F0%9F%8E%A8%20Add%20unique%20emoji%20commits%20to%20every%20file%20in%20a%20repository%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fgitpretty) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fgitpretty) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fgitpretty&t=gitpretty%3A%20%F0%9F%8E%A8%20Add%20unique%20emoji%20commits%20to%20every%20file%20in%20a%20repository) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fgitpretty&title=gitpretty%3A%20%F0%9F%8E%A8%20Add%20unique%20emoji%20commits%20to%20every%20file%20in%20a%20repository)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/gitpretty` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/gitpretty/issues) or [start a discussion](https://github.com/nirholas/gitpretty/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/gitpretty)](https://github.com/nirholas/gitpretty/graphs/contributors)

<!-- /three.ws:growth -->

<!-- nirholas:watermark -->

---

<p align="center">
  Built by <a href="https://github.com/nirholas"><b>nirholas</b></a> · <a href="https://x.com/nichxbt">@nichxbt</a> · <a href="https://github.com/nirholas">github.com/nirholas</a>
</p>

<!-- /nirholas:watermark -->
