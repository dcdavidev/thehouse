# Tests

This guide explains how to run the tests, how they are configured, and how to write new ones. The game is tested with [pytest](https://docs.pytest.org/).

## Run the Tests

Run every test once, in parallel:

```bash
pnpm test
```

`pnpm test` runs `uv run poe test`, which runs `pytest tests/ -n auto`. [pytest-xdist](https://pytest-xdist.readthedocs.io/) runs the tests on every CPU core.

Run one test file, or the tests whose name matches an expression:

```bash
uv run pytest tests/test_player.py
uv run pytest tests/ -k health
```

The pre-commit hook runs every test before each commit, and the pre-push hook runs them again before each push.

## Play the Game

The tests cannot check everything that the player sees. Play the part of the game that you changed before you open a pull request:

```bash
pnpm start
```

If you changed the packaging, build the binary and play it too:

```bash
pnpm build:binary
./dist/thehouse
```

## Continuous Integration

The [Code Quality, Tests, and Build](../../.github/workflows/code-quality-and-tests.yml) workflow runs on every pull request and on every push to `main`. After `pnpm install --frozen-lockfile` and `uv sync --locked`, it checks the commit messages of the pull request with Commitlint, then runs `pnpm lint:python`, `pnpm lint:workspace`, `pnpm fmt:check`, `pnpm lint:spelling`, `pnpm test` and `pnpm build`, each as a separate step, so the failing check is easy to find.

The publish workflows run more checks before a release: `publish-pypi.yml` runs the tests again, and `build-binaries.yml` starts each binary to check that it does not crash on any platform.

## What the Tests Cover

| File                    | Tests                                                                     |
| :---------------------- | :------------------------------------------------------------------------ |
| `tests/test_player.py`  | The initial state of the player, escaping, and picking and listing items. |
| `tests/test_monster.py` | The initial state of the monster and the damage it deals to the player.   |

The rooms and the game loop are not tested yet. Tests for them are welcome.

## Write Tests

- Every new feature or bug fix must have tests.
- Put the tests in the `tests/` folder, not next to the game code.
- Name each test file after the module that it tests, with the `test_` prefix, for example `tests/test_kitchen.py` for `thehouse/rooms/kitchen.py`. Name each test function `test_<what it checks>`.
- Import the code under test from the `thehouse` package:

  ```python
  from thehouse.characters.player import Player
  ```

- The game waits for the player and pauses between lines. Replace the prompts and the pauses with [`unittest.mock`](https://docs.python.org/3/library/unittest.mock.html), so that the tests do not wait for input or sleep:

  ```python
  from unittest.mock import patch

  from thehouse.characters.player import Player


  def test_player_lose_health():
      player = Player()
      player.health = 5
      with patch("thehouse.characters.character.print_pause"):
          player.lose_health()
      assert player.health == 4
  ```

  Patch the name where it is used, not where it is defined: `lose_health` comes from `thehouse/characters/character.py`, so the test patches `thehouse.characters.character.print_pause`.

- The game keeps the player and the current room in the class attributes of `GameState`. Set them in a test that needs them, and do not rely on the order of the tests: they run in parallel.
- Tests must not write files into the repository. Use pytest's `tmp_path` fixture if a test needs a folder.
