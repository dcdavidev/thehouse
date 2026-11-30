# Contributing

Thank you for helping improve The House. This guide explains how to propose a change and where to find the detailed contributor guides.

## Ways to Contribute

- **Report a bug:** [open an issue](https://github.com/dcdavidev/thehouse/issues/new/choose) with the version, how you installed the game, what you did, what you expected and what happened. Include the room you were in and the choices that you made.
- **Suggest a feature:** open an issue that describes the problem you want to solve before you write the code, so that we can agree on the approach.
- **Fix or improve something:** open a pull request. For anything larger than a small fix, open an issue first.
- **Report a security problem:** do not open a public issue. Follow the [security policy](./SECURITY.md).

## Make a Change

1. Fork the repository and clone your fork. Set up your environment as described in [Development Environment](./contribute/development-environment.md).
2. Create a branch from `main`:

   ```bash
   git switch -c fix/studio-door
   ```

3. Make your change. Follow the [code conventions](./contribute/code-conventions.md), add or update the [tests](./contribute/tests.md), and update the README when the installation or the gameplay changes.
4. Check your change, and play the part of the game that you changed:

   ```bash
   pnpm lint
   pnpm test
   pnpm start
   ```

   `pnpm lint:fix` fixes most lint and formatting problems for you.

5. Commit with a [Conventional Commit](./contribute/commit-style.md) message. The interactive prompt writes one for you:

   ```bash
   pnpm commit
   ```

6. Push your branch and open a pull request against `main`. Describe what changed and why, and link the issue that it closes.

CI runs the same checks on your pull request (see [Continuous Integration](./contribute/tests.md#continuous-integration)). The Git hooks check your work at each step: the staged files are linted, formatted and spell-checked before each commit, and the commit message is checked by Commitlint. The tests also run before each commit and before each push.

## Contributor Guides

| Guide                                                                                              | Read it to learn                                                               |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [Development Environment](./contribute/development-environment.md)                                 | The tools you need, how to set up the repository and the editor.               |
| [Architecture](./contribute/architecture.md)                                                       | How the game is organized, and how it is built and shipped to each registry.   |
| [Code Conventions](./contribute/code-conventions.md)                                               | The Python and JavaScript rules, formatting, linting and spelling.             |
| [Commit Message Style](./contribute/commit-style.md)                                               | How to write commit messages, with types and scopes.                           |
| [Package.json Scripts Naming Conventions](./contribute/package-json-scripts-naming-conventions.md) | How scripts are named, and what each script does.                              |
| [Checks and Tests](./contribute/tests.md)                                                          | How to run the tests, and how to write new ones.                               |
| [Releases](./contribute/releases.md)                                                               | How the game is versioned, and how a release reaches npm, PyPI and Docker Hub. |

## Pull Request Checklist

- [ ] `pnpm lint` and `pnpm test` pass.
- [ ] New features and bug fixes have tests.
- [ ] I have played the changed part of the game (`pnpm start`).
- [ ] Each commit message follows the [commit style](./contribute/commit-style.md).
- [ ] The README describes any change to the installation or the gameplay.
- [ ] New npm dependencies use a version from the pnpm catalog (`catalog:`).

## License

By contributing, you agree that your contributions are licensed under the [GNU Affero General Public License v3.0](../LICENSE) of this repository.
