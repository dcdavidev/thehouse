# Releases

This guide explains how the game is versioned, and how a release is published to npm, GitHub Packages, PyPI, Docker Hub and GHCR.

## Versioning

The game has one version, written in two files:

- `version` in [`pyproject.toml`](../../pyproject.toml), for the Python package, the binaries and the Docker image,
- `version` in [`package.json`](../../package.json), for the npm packages.

Both must always be the same. The publish workflows check it, and publish nothing when they differ.

The versions follow [Semantic Versioning](https://semver.org), and the bump comes from the [commit messages](./commit-style.md) since the last release:

| Bump    | Commits                                                              | Example                                     |
| ------- | -------------------------------------------------------------------- | ------------------------------------------- |
| `major` | A `!` after the type, or a `BREAKING CHANGE:` footer.                | `feat!: remove the Python 3.13 support`     |
| `minor` | `feat`                                                               | `feat: add a secret passage to the hallway` |
| `patch` | `fix`, `perf`, `refactor`, and `build` (such as dependency updates). | `fix: unlock the studio door`               |
| none    | `docs`, `test`, `ci`, `chore`, `style`, and the release commits.     | `docs: fix typos`                           |

`build` makes a release because the dependency updates reach the players through the binaries and the Docker image.

## Make a Release

Releases are automatic. Every push to `main`, including a merged pull request, starts the [Release Version](../../.github/workflows/release-version.yml) workflow. It runs [`scripts/release-version.mjs`](../../scripts/release-version.mjs), which:

1. finds the last `v*` tag and reads the commits since then,
2. picks the bump from the table above, and stops if no commit makes a release,
3. writes the new version to `pyproject.toml`, `uv.lock` and `package.json`,
4. adds a section for the version at the top of [`CHANGELOG.md`](../../CHANGELOG.md), with the commit subjects grouped by type.

The workflow then commits the files as `chore(release): version 2.8.1 → 2.9.0`, tags the commit `v2.9.0`, and pushes both to `main`. The release commit does not start the workflow again.

To see what the next release would be, without changing anything:

```sh
pnpm release:version --dry-run
```

To release by hand, for example when the workflow is turned off, run `pnpm release:version` without `--dry-run`, then commit, tag and push in the same way:

```sh
git commit -am "chore(release): version 2.8.1 → 2.9.0"
git tag -a v2.9.0 -m v2.9.0
git push origin HEAD:main --follow-tags
```

The tag starts four workflows, which run in parallel:

| Workflow                                                                          | Publishes to                                                                  |
| :-------------------------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| [Publish to npm](../../.github/workflows/publish-npm.yml)                         | `@dcdavidev/thehouse` and its platform packages on npmjs.com, with provenance |
| [Publish to GitHub Packages](../../.github/workflows/publish-github-packages.yml) | The same packages on npm.pkg.github.com                                       |
| [Publish to PyPI](../../.github/workflows/publish-pypi.yml)                       | `thehouse` on pypi.org                                                        |
| [Publish to Docker Hub and GHCR](../../.github/workflows/publish-docker.yml)      | `dcdavidev/thehouse` and `ghcr.io/dcdavidev/thehouse`                         |

Each workflow first checks that the tag matches both versions. Versions that are already published are skipped, so you can run a workflow again from the **Actions** tab after a failure, for example when one platform failed to build.

### Secrets

The workflows need these secrets in the repository settings:

| Secret                               | Used by               | What it is                                                                                                                                                                                                                                               |
| :----------------------------------- | :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GH_PAT`                             | `release-version.yml` | A fine-grained personal access token with **Contents: Read and write** on this repository. Tags pushed with `GITHUB_TOKEN` do not start other workflows, so the release is pushed with this token. If `main` is protected, allow it to bypass the rules. |
| `NPM_TOKEN`                          | `publish-npm.yml`     | An npm access token that can publish to the `@dcdavidev` scope.                                                                                                                                                                                          |
| `PYPI_API_TOKEN`                     | `publish-pypi.yml`    | A PyPI API token for the `thehouse` project.                                                                                                                                                                                                             |
| `DOCKER_USERNAME`, `DOCKER_PASSWORD` | `publish-docker.yml`  | A Docker Hub user and access token.                                                                                                                                                                                                                      |

GitHub Packages and GHCR use the `GITHUB_TOKEN` of the workflow, so they need no secret.

### Check the Release

```sh
npm view @dcdavidev/thehouse version
npx @dcdavidev/thehouse@2.9.0
uvx thehouse@2.9.0
docker run -it dcdavidev/thehouse:2.9.0
```

## Install from GitHub Packages

The npm packages are also on GitHub Packages. To install them from there instead of npmjs.com, add this to your `.npmrc`, with a GitHub token that has the `read:packages` scope:

```ini
@dcdavidev:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```
