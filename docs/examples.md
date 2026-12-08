# gitpretty examples

Every snippet below runs as written inside a git repository. Replace `gitpretty` with `node /path/to/gitpretty/bin/cli.js` if you have not installed it. The full tour in one command: `bash examples/demo.sh`.

## Commit with an automatic emoji

```bash
git add -A
gitpretty commit "add user dashboard"      # ✨ Add user dashboard
gitpretty commit "fix: handle empty cart"  # 🐛 Handle empty cart (explicit type prefix)
```

Messages are passed to git verbatim: quotes, `$` and backticks are not interpreted by a shell.

## Conventional commit with a scope

```bash
git add src/auth/login.js
bash scripts/smart-commit.sh -d feat "add OAuth2 login"   # preview only
bash scripts/smart-commit.sh feat "add OAuth2 login"      # ✨ feat(auth): Add OAuth2 login
bash scripts/smart-commit.sh fix billing "round totals"   # explicit scope
```

The scope is the first staged directory (the one below `src/` when the path starts with `src/`). A file at the repository root gets no scope.

## Branch, work, merge

```bash
gitpretty branch feature login-page        # creates feature/login-page
git commit -am "✨ Add login page"
git checkout main
gitpretty merge feature/login-page --no-ff # asks before merging, then before deleting the branch
```

## Read your history

```bash
gitpretty log            # one line per commit
gitpretty log graph -n 20
gitpretty log today
gitpretty log author
```

## Release notes and tags

```bash
gitpretty tag 1.2.0 minor   # shows notes for the commits since the previous tag, asks before tagging
```

## Check that a history follows the convention

```bash
bash scripts/commit-lint.sh --last 20 --fix   # suggests an emoji for each commit that lacks one
bash scripts/commit-lint.sh --strict          # exit 1 when any commit lacks one (usable in CI)
```

## Generate a changelog

```bash
bash scripts/changelog-gen.sh --since v1.0.0 --output CHANGELOG.md
bash scripts/changelog-gen.sh --format json   # machine-readable
```

Commits are grouped by their leading emoji (Features, Bug Fixes, Documentation, ...). Commits without a listed emoji go under "Other".

## Install the auto-emoji hook

```bash
gitpretty hooks install
git commit -m "add a feature"   # becomes "✨ add a feature"
gitpretty hooks uninstall
```

## Repository stats and file tree

```bash
bash scripts/repo-stats.sh
bash scripts/file-tree.sh . --depth 2 --size
```
