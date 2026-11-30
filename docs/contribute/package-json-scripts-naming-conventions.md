# Package.json Scripts Naming Conventions

Every script in the `scripts` field of [`package.json`](../../package.json) follows one grammar:

```text
action[:target][:modifier]
```

- **action**: what the script does. One verb or a short, well-known name: `build`, `fmt`, `lint`.
- **target** (optional): what the action runs on, for example `python`, `spelling` or `workspace`.
- **modifier** (optional): how the action runs. The modifier always comes last.

Segments are separated by `:`. Words inside a segment are separated by `-`.

The full convention lives in the [npm script naming conventions gist](https://gist.github.com/dcdavidev/d3e7722932b87e2cd37843417603bc9b). This page applies it to The House.

The scripts are the entry point for every task, including the Python ones: they call `uv run` for Ruff, pytest and the build. The same Python tasks are also defined as [poethepoet](https://poethepoet.natn.io/) tasks in `pyproject.toml`, for contributors who only use uv.

## Modifiers

| Modifier | Meaning                                                       |
| -------- | ------------------------------------------------------------- |
| `check`  | Report problems and change nothing. Exits non-zero on errors. |
| `fix`    | Apply automatic fixes.                                        |

The bare action has the behaviour that people expect from it:

- `lint` only checks. Fixes are always opt-in with `:fix` (for example `lint:workspace:fix`).
- `fmt` writes the formatted files. `fmt:check` only checks, for CI.

## Rules

1. **Full words in targets.** Write `spelling`, not `spell`; `python`, not `py`.
2. **Group related scripts under one action.** All checks that read the code without changing it are `lint:*`: `lint:python`, `lint:workspace`, `lint:spelling`. Do not add separate top-level names such as `spellcheck` or `typecheck`.
3. **An aggregate script runs every script in its group.** `lint` runs every `lint:*` check and `fmt:check`; `lint:fix` runs the fixing variants. Add a new check to both aggregates.
4. **Do not shadow pnpm built-ins.** `pnpm publish`, `pnpm version` and `pnpm install` are built-in commands. A script name must work with the short form `pnpm <name>`.
5. **Keep the `scripts` field sorted alphabetically.** Prettier sorts it for you.

## Named Exceptions

These scripts do not follow the grammar, because the names are conventions of their own:

- `build`, `start`, `test`: the standard names that tools expect.
- `commit`: runs the czg prompt.
- `prepare`: the npm lifecycle script that installs the Git hooks after `pnpm install`.

## Scripts

| Script               | What it does                                                                        |
| -------------------- | ----------------------------------------------------------------------------------- |
| `build`              | Builds the Python wheel and source distribution in `dist/` (`uv build`).            |
| `build:binary`       | Builds the standalone binary `dist/thehouse` with PyInstaller (`poe build-binary`). |
| `commit`             | Writes a commit message with the czg prompt.                                        |
| `fmt`                | Formats the Python files with Ruff and the other files with Prettier.               |
| `fmt:check`          | Checks formatting and changes nothing.                                              |
| `lint`               | Runs `lint:python`, `lint:workspace`, `lint:spelling` and `fmt:check`.              |
| `lint:fix`           | Runs `lint:python:fix`, `lint:workspace:fix` and `fmt`, then `lint:spelling`.       |
| `lint:python`        | Checks the Python code with Ruff.                                                   |
| `lint:python:fix`    | Checks the Python code with Ruff and applies the automatic fixes.                   |
| `lint:spelling`      | Checks spelling with CSpell.                                                        |
| `lint:workspace`     | Checks every file with ESLint.                                                      |
| `lint:workspace:fix` | Checks every file with ESLint and applies the automatic fixes.                      |
| `release:version`    | Bumps the version and writes the changelog from the commits since the last release. |
| `prepare`            | Installs the Git hooks with Lefthook.                                               |
| `start`              | Plays the game from the source code (`uv run thehouse`).                            |
| `test`               | Runs the tests with pytest (`poe test`).                                            |

Pass extra flags after the script name, for example `pnpm test -- -k player`.

The scripts are not published: `node npm/pack.mjs release` removes them from `package.json` before the npm package is published (see [Architecture](./architecture.md#npm-packages)).

## Adding a Script

1. Pick the action. Reuse an existing one if it fits.
2. Add a target in full words if the action can run on more than one thing.
3. Add `check` or `fix` only if the script has a variant with that behaviour.
4. If the script belongs to a group with an aggregate (`lint`, `lint:fix`), add it to the aggregate.
5. If CI should run it, add a step to [`code-quality-and-tests.yml`](../../.github/workflows/code-quality-and-tests.yml).
