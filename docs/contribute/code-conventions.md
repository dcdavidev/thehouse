# Code Conventions

This guide describes the code rules of The House. Most rules are enforced automatically: Ruff checks and formats the Python code, and the spellbook packages (`@dcdavidev/eslint-plugin`, `@dcdavidev/prettier-config` and `@dcdavidev/cspell-config`) check the other files.

## Python

The game targets **Python 3.14** only (`requires-python = ">=3.14"`, Ruff `target-version = "py314"`). You can use the syntax of Python 3.14, such as `except A, B:` without parentheses.

- Put the game code in the `thehouse` package. Put a room in its own module in `thehouse/rooms/`, a character in `thehouse/characters/`, and code shared by several rooms in `thehouse/helpers/`.
- A room extends `Room` and returns the name of the next room from its methods (see [Architecture](./architecture.md#the-game)).
- Item names and other values that more than one module uses go in `thehouse/helpers/constants.py`. Import the names you need: do not use `from ... import *`.
- Write the text that the player reads in English. Quotations in other languages are fine, with a `cspell:disable` comment (see [Spelling](#spelling-cspell)).
- Use [Rich](https://rich.readthedocs.io/) for the output and [questionary](https://questionary.readthedocs.io/) for the prompts, through the helpers in `thehouse/helpers/` (`print_pause`, `validate_input`, `validate_text_input`), so that every screen has the same layout.
- The game must not read or write files or use the network. The binaries contain only the Python modules and the pyfiglet fonts.

### Docstrings

Every module starts with a docstring that says what it contains:

```python
"""Kitchen."""
```

Give every public class, method and function a docstring that starts with a short summary line. Describe the parameters with reST fields (`:param name: description`):

```python
def lose_health(self, damage=1) -> None:
    """Take an amount of damage and subtract it from health.

    :param damage: the amount of damage as integer the character takes.
    """
```

Add a return type to methods that return a value or `None`, as in `def move(self) -> str:`.

### Formatting and Linting (Ruff)

Ruff is configured in [`pyproject.toml`](../../pyproject.toml):

| Option           | Value                                              |
| :--------------- | :------------------------------------------------- |
| `line-length`    | `120`                                              |
| `target-version` | `py314`                                            |
| Lint rules       | `E`, `F`, `W` (pycodestyle, Pyflakes), `I` (isort) |

Ruff formats like Black, with double quotes. Imports are sorted in three groups: the standard library, third-party packages, then the `thehouse` package and relative imports. `pnpm lint:python:fix` and `pnpm fmt` fix most problems for you.

## JavaScript

The JavaScript code is the npm packaging in [`npm/`](../../npm) and the configuration files.

- Every file is an ECMAScript module (`.mjs`, or `.js` with `"type": "module"`). Do not use CommonJS. To load a package path, use `createRequire(import.meta.url)`, as the launcher does.
- Import Node.js built-in modules with the `node:` prefix, for example `node:fs`. Import `node:path` as a default import: `import path from 'node:path'`.
- The launcher (`npm/bin/thehouse.js`) runs on the players' machines: it must work with the Node.js versions in `engines` (18 and later) and have no dependencies.
- Document every file and every function with JSDoc.

## Formatting (Prettier)

The root [`prettier.config.mjs`](../../prettier.config.mjs) uses `@dcdavidev/prettier-config`:

| Option           | Value    |
| :--------------- | :------- |
| `printWidth`     | `80`     |
| `tabWidth`       | `2`      |
| `semi`           | `true`   |
| `singleQuote`    | `true`   |
| `trailingComma`  | `all`    |
| `arrowParens`    | `always` |
| `bracketSpacing` | `true`   |
| `endOfLine`      | `lf`     |

Prettier formats every file that Ruff does not: JavaScript, JSON, YAML, Markdown, TOML (`pyproject.toml`, with single quotes), shell scripts and `package.json` (sorted keys). [`.prettierignore`](../../.prettierignore) skips the lock files, including `uv.lock`. The shared editor settings are in [`.editorconfig`](../../.editorconfig).

Do not format files by hand: run `pnpm fmt`, or let the pre-commit hook format the staged files.

## Linting (ESLint)

The root [`eslint.config.mjs`](../../eslint.config.mjs) uses the `recommended` configuration of `@dcdavidev/eslint-plugin`. It checks the JavaScript files, and also the JSON, Markdown and YAML files:

- The recommended rules of `@eslint/js` and `eslint-plugin-unicorn`.
- **Unused variables** are errors. To keep an unused variable on purpose, start its name with `_`.
- **Imports are sorted** with `eslint-plugin-simple-import-sort`: Node.js built-ins first, then packages, then relative imports.
- **JSDoc:** `eslint-plugin-jsdoc` checks the JSDoc comments.
- **Prettier:** `eslint-plugin-prettier` reports formatting differences as ESLint errors.

## Spelling (CSpell)

`pnpm lint:spelling` checks every file with CSpell, in English, Spanish, Italian, French and German. The pre-commit hook checks the staged files.

If CSpell reports a word that is correct:

- For a word that the project uses in several files, such as a tool name, add it to the `words` list in [`cspell.config.mjs`](../../cspell.config.mjs).
- For a word that appears in one file only, add a `cspell:ignore` comment to that file:

  ```python
  # cspell:ignore qmark
  ```

- For a quotation in another language, turn the check off around it:

  ```python
  # cspell:disable
  ...
  # cspell:enable
  ```

Fix real misspellings. Do not add a word just to make the check pass.

## Dependencies

- Add a game dependency with `uv add <package>`, and a development tool with `uv add --group dev <package>`. Keep an upper bound on the major version, for example `rich>=15.0.0,<16.0.0`. Every new game dependency ends up in the binaries and the Docker image: keep them few.
- Add a JavaScript tool with `pnpm add -D --save-catalog <package>`, so that its version goes in the catalog of [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) and `package.json` refers to it with `catalog:`.
- Commit `uv.lock` and `pnpm-lock.yaml` with the change.

## Running the Checks

| Command                   | What it does                                                                |
| :------------------------ | :-------------------------------------------------------------------------- |
| `pnpm lint`               | Runs every check: Ruff, ESLint, spelling and formatting.                    |
| `pnpm lint:fix`           | Applies the automatic Ruff, ESLint and Prettier fixes, and checks spelling. |
| `pnpm lint:python`        | Checks the Python code with Ruff.                                           |
| `pnpm lint:python:fix`    | Checks the Python code with Ruff and applies the automatic fixes.           |
| `pnpm lint:workspace`     | Checks the other files with ESLint.                                         |
| `pnpm lint:workspace:fix` | Checks the other files with ESLint and applies the automatic fixes.         |
| `pnpm lint:spelling`      | Checks spelling with CSpell.                                                |
| `pnpm fmt`                | Formats all files with Ruff and Prettier.                                   |
| `pnpm fmt:check`          | Checks formatting and changes nothing.                                      |
