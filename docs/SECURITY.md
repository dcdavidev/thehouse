# Security Policy

## Supported Versions

Security fixes are released for the latest published version of the game, on every channel: the npm packages (`@dcdavidev/thehouse` and its platform packages), the `thehouse` package on PyPI, and the Docker images on Docker Hub and GHCR. Update to the latest version before you report a problem, to check that it is not already fixed.

## Report a Vulnerability

**Do not report security vulnerabilities in public issues, pull requests or discussions.**

Report them privately in one of these ways:

- **GitHub (preferred):** [open a private security advisory](https://github.com/dcdavidev/thehouse/security/advisories/new) for this repository.
- **Email:** write to [info@dcdavidev.me](mailto:info@dcdavidev.me) with `[thehouse security]` in the subject.

Include as much of this information as you can:

- How you installed the game (npm, PyPI, Docker or the source code) and its version.
- The type of problem, for example arbitrary command execution or a dependency with a known vulnerability.
- The steps that reproduce the problem.
- The impact: what an attacker can do, and in which conditions.
- A suggested fix, if you have one.

## What Happens Next

1. We confirm that we received your report.
2. We investigate the problem and keep you informed of the progress.
3. If the report is confirmed, we prepare a fix and publish a new version on every channel.
4. We publish a security advisory that describes the problem and the fixed versions. If you want, we credit you in the advisory.

Please keep the problem private until the advisory is published.

## Scope

The game is a terminal program that runs on the player's machine. It reads the keyboard and writes to the terminal: it does not open network connections and does not read or write files. Some parts of the distribution run code on the player's machine:

- The npm launcher (`npm/bin/thehouse.js`) finds the binary of the installed platform package and starts it.
- The platform packages contain a binary built with PyInstaller, which unpacks the Python runtime and the game to a temporary folder when it starts.
- The Docker image runs the game with uv in a Python container.

Problems in scope include:

- Code in this repository that runs unexpected commands or reads or writes unexpected files.
- A published package or image that contains something other than what this repository builds.
- A dependency of the game (Rich, questionary, pyfiglet) or of the binaries with a known vulnerability that affects the game.

Problems in the tools themselves (Python, PyInstaller, Node.js, npm, Docker) should be reported to those projects.
