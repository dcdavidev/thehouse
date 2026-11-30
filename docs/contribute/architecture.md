# Architecture

This guide explains how the repository is organized, how the game works, and how it is built and shipped to each registry.

## Repository Layout

```text
thehouse/
├── thehouse/              # the game (Python package)
│   ├── __main__.py        # `python -m thehouse`, and the PyInstaller entry point
│   ├── play.py            # main(): starts a game and asks to play again
│   ├── thehouse.py        # TheHouse: the rooms and the game loop
│   ├── characters/        # Character, Player and Monster
│   ├── rooms/             # Room and one module per room
│   └── helpers/           # terminal UI, prompts, game state and constants
├── tests/                 # pytest tests
├── scripts/               # release-version.mjs: bumps the version from the commits
├── npm/                   # npm packaging of the binaries
│   ├── bin/thehouse.js    # launcher of the `thehouse` npm command
│   ├── pack.mjs           # writes the platform packages, prepares the main one
│   └── platforms.mjs      # the supported platforms
├── docs/                  # contributor documentation
├── .github/               # workflows, issue and pull request templates, Renovate
├── .vscode/               # shared editor settings
├── Dockerfile             # the Docker image
├── pyproject.toml         # the Python package, its dependencies and the poe tasks
├── package.json           # the @dcdavidev/thehouse npm package and the development scripts
├── pnpm-workspace.yaml    # the dependency catalog of the JavaScript tools
├── lefthook.yml           # Git hooks
├── commitlint.config.mjs
├── cspell.config.mjs
├── cz.config.mjs
├── eslint.config.mjs
└── prettier.config.mjs
```

## The Game

`thehouse.play.main()` creates a `Player` and a `TheHouse`, and runs the game until the player escapes or dies. It then asks whether to play again.

`TheHouse` holds one instance of each room, keyed by name (`bedroom`, `kitchen`, `studio`, ...), and the name of the current room. The game loop calls the `center()` method of the current room. A room method returns the name of the next room, so the rooms decide where the player goes:

```text
TheHouse.play()
  └── while the player is alive and has not escaped:
        next_room = rooms[current_room].center()
        current_room = next_room
```

Every room extends `Room` (`thehouse/rooms/room.py`), which defines the moves (`forward`, `backward`, `left`, `right`) and the `move()` prompt. A room overrides the moves that lead somewhere and adds its own actions, such as searching a drawer or picking up an item.

| Module                    | Role                                                                                    |
| :------------------------ | :-------------------------------------------------------------------------------------- |
| `characters/character.py` | `Character`: health, damage and the health bar.                                         |
| `characters/player.py`    | `Player`: the items the player carries and whether the player escaped.                  |
| `characters/monster.py`   | `Monster`: the enemy that attacks the player.                                           |
| `helpers/constants.py`    | The names of the items (keys, knife, ...), shared by the rooms.                         |
| `helpers/state.py`        | `GameState`: the player and the current room, read by the status bar.                   |
| `helpers/ui.py`           | The Rich layout and the status bar (health, items, room).                               |
| `helpers/print_pause.py`  | Prints text in a panel, one line at a time, with a pause.                               |
| `helpers/validate_*.py`   | The questionary prompts. They exit with a message when the terminal is not interactive. |
| `helpers/random_death.py` | The game over messages.                                                                 |

The game has three runtime dependencies: [Rich](https://github.com/Textualize/rich) for the layout, [questionary](https://github.com/tmbo/questionary) for the prompts and [pyfiglet](https://github.com/pwaller/pyfiglet) for the title.

## Distribution

The same source code is shipped in four ways:

| Channel         | What is published                                                      | Built by                         | Workflow                      |
| :-------------- | :--------------------------------------------------------------------- | :------------------------------- | :---------------------------- |
| PyPI            | The `thehouse` wheel and source distribution.                          | `uv build` (hatchling)           | `publish-pypi.yml`            |
| npm             | `@dcdavidev/thehouse` and one package with a binary for each platform. | PyInstaller and `npm/pack.mjs`   | `publish-npm.yml`             |
| GitHub Packages | The same npm packages, on `npm.pkg.github.com`.                        | PyInstaller and `npm/pack.mjs`   | `publish-github-packages.yml` |
| Docker          | A multi-platform image on Docker Hub and GHCR.                         | [`Dockerfile`](../../Dockerfile) | `publish-docker.yml`          |

A push to `main` starts `release-version.yml`, which bumps the version from the commit messages, then commits and tags the release (see [Releases](./releases.md#make-a-release)). The tag starts the publish workflows. Every publish workflow first calls `check-version.yml`, which checks that the tag, `pyproject.toml` and `package.json` have the same version.

### npm Packages

Players can run the game with `npx @dcdavidev/thehouse` without installing Python. This works like the npm packages of esbuild or Biome:

```text
@dcdavidev/thehouse                  the launcher, npm/bin/thehouse.js
  optionalDependencies:
    @dcdavidev/thehouse-linux-x64    bin/thehouse     (os: linux, cpu: x64, libc: glibc)
    @dcdavidev/thehouse-linux-arm64  bin/thehouse     (os: linux, cpu: arm64, libc: glibc)
    @dcdavidev/thehouse-darwin-x64   bin/thehouse     (os: darwin, cpu: x64)
    @dcdavidev/thehouse-darwin-arm64 bin/thehouse     (os: darwin, cpu: arm64)
    @dcdavidev/thehouse-win32-x64    bin/thehouse.exe (os: win32, cpu: x64)
```

npm installs only the platform package whose `os`, `cpu` and `libc` match the machine. The launcher resolves `@dcdavidev/thehouse-<platform>-<arch>/bin/thehouse`, starts it with the terminal attached, forwards the signals to it and exits with its exit code.

The binaries are built by `build-binaries.yml`, a reusable workflow called by both npm publish workflows. On one runner per platform, it:

1. builds `dist/thehouse` with `pnpm build:binary` (PyInstaller in one-file mode, with the pyfiglet fonts),
2. starts the binary to check that it does not crash,
3. writes the platform package with `node npm/pack.mjs platform`, which copies the version and the metadata of the root `package.json`.

The root `package.json` is both the `@dcdavidev/thehouse` package and the development setup. Before it is published, `node npm/pack.mjs release` adds the platform packages as optional dependencies and removes the development fields (`devDependencies`, `scripts`, `packageManager`). The `files` field publishes only `npm/bin/`, the README and the LICENSE.

## Dependency Versions

- The Python dependencies are in [`pyproject.toml`](../../pyproject.toml): the game dependencies in `dependencies`, the tools in the `dev` group, and PyInstaller in the `build` group. [`uv.lock`](../../uv.lock) locks them.
- The JavaScript tools are development dependencies of the root `package.json`. Their versions are set once in the `catalog` of [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml), and `package.json` refers to them with `catalog:`.
- [Renovate](../../.github/renovate.json5) proposes the updates of both, and of the GitHub Actions, once a week.
