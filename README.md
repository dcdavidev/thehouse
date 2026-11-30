# the house

A text-based game written in python

## Install or Download

- **npm**: You can play without installing Python by typing `npx @dcdavidev/thehouse`, or install it with `npm install --global @dcdavidev/thehouse`. Prebuilt binaries are available for Linux (x64, arm64, glibc), macOS (x64, arm64) and Windows (x64).
- **Pip**: You can install the game with pip by typing `pip install thehouse`
- **Docker**: You can run the game directly using Docker:
  ```bash
  docker run -it dcdavidev/thehouse
  ```
- **Source**: You can download this repository and run it locally.

## Play

### Using Pip

If you have installed **thehouse** via pip, you can start the game by typing:

```bash
thehouse
```

### Using Docker

When running with Docker, ensure you use the `-it` flags to enable the interactive terminal required for the game:

```bash
docker run -it dcdavidev/thehouse
```

### From Source

If you downloaded the repository, ensure you have [uv](https://github.com/astral-sh/uv) installed, then run from the root of the repo:

```bash
uv run thehouse
```

## Contributing

Bug reports, ideas and pull requests are welcome. Read the [contributing guide](./docs/CONTRIBUTING.md) to set up the repository and propose a change, and the [security policy](./docs/SECURITY.md) to report a vulnerability.

## License

The House is licensed under the [GNU Affero General Public License v3.0](./LICENSE).
