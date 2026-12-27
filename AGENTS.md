# Project guidelines

- **Everything in this repository is English:** code, comments, documentation and commit messages. Use Conventional Commits. Run `tools/install-hooks.sh` once per clone; its hooks reject CJK text. Never bypass them with `--no-verify`.
- **Two small jobs:** name pi's session for a gateway, and keep pi's refresh of the cache small beside billion-context (owner's decision of 2026-12-27; it goes when billion-context leaves a refresh alone). How long a cache is kept, statistics and other providers do not belong here.
- Every type and function gets a comment; public API documents each parameter and the result. Point to the tests with a `// TEST:<file>[<test>]` line.
- `src/name.ts` decides and builds the name, `src/refresh.ts` the limit of a refresh, `src/index.ts` is what pi loads. `src/cache.ts` of `mithyer/dogr-pi-commander` does the same for its agents, which run without the user's extensions: change the form of the name and the limit in both.
- Never write secrets, a private address of a gateway or a person's paths into code, tests, documents or commits.
- Run `npm run check`, `npm test` and `git diff --check` before committing.
- A release is a tag `vX.Y.Z` that matches `version` in `package.json`, a heading in `CHANGELOG.md` and the install line in `README.md`.
