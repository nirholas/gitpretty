# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- `gitpretty commit` and the other CLI commands no longer pass arguments through a shell string, so quotes, `$` and backticks in a commit message or path are kept verbatim instead of being expanded or executed.
- `log graph` no longer rewrites `/`, `|`, `\` and `*` inside commit subjects and now ends its last line with a newline.
- `branch`, `merge` and `tag` take their default answer (no) instead of exiting 1 when no terminal is attached, and `tag` release notes list the commits since the previous tag (or the latest commits when there is none) instead of coming out empty.
- `commit-lint.sh` counts only the commits that exist (a short history no longer reports phantom failures and `--strict` no longer fails on a clean history) and matches emoji by prefix in any locale.
- `changelog-gen.sh` groups emoji commits by category in the C locale and emits valid JSON for subjects with backslashes, tabs or quotes.
- `repo-stats.sh` progress bars no longer print garbled bytes.
- `smart-commit.sh` no longer uses a bare file name as the scope for files at the repository root.

### Added

- `examples/demo.sh`, a runnable tour in a throwaway repository, and a `node --test` suite under `tests/` (replacing the placeholder test script).
- `llms.txt` rewritten with real doc links; getting-started and examples docs rewritten.

## [1.0.0] - 2026-02-11

### Added

- Initial release
