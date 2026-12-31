# Anti-slop baseline

This file is the global baseline copied to an active repository as `anti-slop.md`. Repository-specific additions belong in that local file. Do not weaken security, correctness, or required project conventions to satisfy style rules.

## Required review

- Review the actual task diff against the correct merge base or pre-task state. Never assume the branch is based on `main`.
- Remove narration comments, empty docblocks, placeholders, debug artifacts, type-system escapes, speculative wrappers, premature interfaces, and redundant delegation introduced by the task.
- Keep comments that explain non-obvious intent, invariants, security constraints, compatibility, or trade-offs.
- Keep validation, timeouts, error handling, and defensive checks that protect real boundaries. Remove only checks proven impossible or inconsistent with the local code.
- Use domain-specific names. Avoid generic `data`, `result`, `helper`, `manager`, or `util` when a clearer local term exists.
- Avoid dependency creep, mock-everything tests, snapshots that replace behavior assertions, and tests that merely mirror implementation.
- Prefer direct code over unnecessary layers. Reuse existing abstractions when they genuinely match.
- Preserve behavior while cleaning. Run targeted tests after each meaningful cleanup.

## OOP

Do not force OOP. In an OOP codebase, use the simplest recognizable pattern that fits a current need and explain the choice. One implementation is not enough reason to add an interface unless a boundary, test seam, or active variation requires it.

## Oxlint integration for JavaScript and TypeScript

On activation of a JavaScript/TypeScript repository, load `install-anti-slop` and inspect existing package manager, lockfile, lint scripts, Oxlint config, generated/vendor paths, and CI before changing anything.

- Keep `oxlint` and `@oxlint/plugins` on the same exact compatible version.
- Install them as repository-local development dependencies; do not rely on a global package.
- Copy the reviewed anti-slop plugin into the repository's established tooling directory without `--force`.
- Merge configuration; never overwrite existing rules or ignores.
- Trial the plugin on changed files, classify findings, fix proven defects, and only then decide whether it is safe to gate the full repository or CI.
- Record intentional exceptions narrowly. Do not disable entire rule families to hide failures.

## Completion evidence

Run the repository's targeted tests, configured lint/Oxlint command, type-check, and build as relevant. Report failures and skipped checks truthfully. Anti-slop review cannot substitute for behavioral proof.
