# Development Environment

This guide explains which tools you need to work on The House, how to set up the repository and how to configure your editor.

The game is written in Python. Node.js runs the development tools (ESLint, Prettier, CSpell, Commitlint, Lefthook) and the npm launcher of the game.

## Requirements

| Tool    | Version            | Where it is set                                               |
| :------ | :----------------- | :------------------------------------------------------------ |
| Python  | 3.14               | `requires-python` in [`pyproject.toml`](../../pyproject.toml) |
| uv      | Any recent version |                                                               |
| Node.js | 26                 | [`.nvmrc`](../../.nvmrc)                                      |
| pnpm    | 12.23.0            | `packageManager` in [`package.json`](../../package.json)      |
| Git     | Any recent version |                                                               |

Install uv as described in the [uv installation guide](https://docs.astral.sh/uv/getting-started/installation/). uv installs Python 3.14 for you when it is missing.

If you use [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm), run `nvm use` or `fnm use` in the repository to switch to the right Node.js version.

Install pnpm as described in the [pnpm installation guide](https://pnpm.io/installation). pnpm reads the `packageManager` field and switches to version 12.23.0 for this repository.

## Set Up the Repository

```bash
git clone https://github.com/ < your-username > /thehouse.git
cd thehouse
uv sync
pnpm install
```

`uv sync` creates `.venv/` with the game and its development dependencies (Ruff, pytest, poethepoet). `pnpm install` installs the JavaScript tools and the Git hooks with [Lefthook](https://lefthook.dev). The hooks are defined in [`lefthook.yml`](../../lefthook.yml):

| Hook            | What it does                                                                                                                     |
| :-------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `pre-commit`    | Runs Ruff, ESLint and Prettier on the staged files and stages the fixes, checks their spelling with CSpell, then runs the tests. |
| `commit-msg`    | Checks the commit message with Commitlint.                                                                                       |
| `pre-push`      | Runs all the tests and Ruff on the whole repository.                                                                             |
| `post-merge`    | Runs `pnpm install` when a pull or merge changes `pnpm-lock.yaml`.                                                               |
| `post-checkout` | Runs `pnpm install` when you switch to a branch with a different `pnpm-lock.yaml`.                                               |

If the hooks are not installed, run `pnpm exec lefthook install`. To skip the hooks for one command, set `LEFTHOOK=0`, for example `LEFTHOOK=0 git commit`. Use this only when you have a good reason: CI runs the same checks on every pull request.

## Everyday Commands

```bash
pnpm start        # play the game from the source code
pnpm lint         # Ruff, ESLint, spelling and formatting
pnpm lint:fix     # apply the automatic fixes and check the rest
pnpm test         # run the tests
pnpm build        # build the Python package in dist/
pnpm build:binary # build the standalone binary dist/thehouse with PyInstaller
pnpm commit       # write a commit message with the interactive prompt
```

The Python tasks are also available with poethepoet, for example `uv run poe play` or `uv run poe test`. See [Package.json Scripts Naming Conventions](./package-json-scripts-naming-conventions.md) for every script.

## Editor Setup

The repository includes settings for [Visual Studio Code](https://code.visualstudio.com/) in [`.vscode/`](../../.vscode). When you open the repository, VS Code offers to install the recommended extensions:

- Python, Pylance and Ruff
- ESLint, Prettier and EditorConfig
- Code Spell Checker (CSpell)
- Commitlint
- YAML and Even Better TOML
- GitHub Actions
- Docker

With these extensions, VS Code formats Python files with Ruff and the other files with Prettier when you save, and checks spelling with the repository CSpell configuration. Select the interpreter of `.venv/` when VS Code asks.

If you use another editor, install its EditorConfig, Ruff, ESLint, Prettier and CSpell plugins. The shared settings (UTF-8, LF line endings, 4-space indentation for Python and 2 spaces for the other files, final newline) are in [`.editorconfig`](../../.editorconfig).
