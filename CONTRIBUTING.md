# Contributing

LastGate is proprietary software; see [`LICENSE`](LICENSE). Contributions are accepted only from people who have the owner's written permission. Pull requests from others are closed without review. Bug reports are welcome.

## Before you start

- Read [`README.md`](README.md), in particular *Tech Stack* and *Getting Started*.
- Gameplay rules and numbers are documented in the README; change them together with the code.

## Workflow

1. Branch from `main`: `feature/<short-name>`, `fix/<short-name>` or `docs/<short-name>`. `main` is protected: no direct pushes and no force pushes.
2. Make one logical change per pull request and keep it small enough to review in one sitting.
3. Commit with [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(auth): add refresh-token rotation` or `fix(api): validate page size`.
4. Run the checks below. Add or update tests for new behaviour.
5. Open a pull request against `main`. Describe what changed, why, how it was tested, the risk and how to roll it back.
6. CI must pass and the code owner must approve. Pull requests are squash-merged and the branch is deleted.

## Checks

```bash
npm ci
npx tsc --noEmit
npm run i18n:check
```

Preview builds are made by CI on `main`. Production builds and store submission run from `vX.Y.Z` tags, or when a PR that changes `version` in `app.config.js` is merged to `main`; CI then builds, tags `vX.Y.Z` and submits to the Play Console internal testing track.

Store submission needs a Google Play service account key stored in EAS (`eas credentials`, Android → Google Service Account). Without it the build still succeeds and the `.aab` can be downloaded from expo.dev and uploaded by hand.

## Reporting bugs and vulnerabilities

- Bugs: open an issue using the bug report template with steps to reproduce, expected and actual behaviour, and the version or commit.
- Security problems: never in a public issue. Follow [`SECURITY.md`](SECURITY.md).
