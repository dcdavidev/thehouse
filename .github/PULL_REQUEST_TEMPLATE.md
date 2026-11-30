## 🏚️ Summary of Changes

<!-- Provide a brief description of what this PR introduces or fixes. -->

### 🎯 Motivation & Context

<!-- Why is this change required? What problem does it solve? -->

### 🔗 Related Issues

<!-- Link the issue(s) resolved by this PR. Examples: Closes #123, Fixes #456 -->

Closes #

---

## 🛠️ Type of Change

<!-- Please check the options that apply. -->

- [ ] 🐛 **Bug fix** (non-breaking change which fixes an issue)
- [ ] ✨ **New feature** (non-breaking change which adds functionality)
- [ ] 💥 **Breaking change** (fix or feature that would cause existing functionality to not work as expected)
- [ ] 📝 **Documentation** (updates to the README or guides)
- [ ] ♻️ **Refactor** (code improvements without functional changes)
- [ ] ⚡ **Performance** (optimizations improving execution speed or resource usage)
- [ ] 🧪 **Tests** (adding missing tests or fixing existing tests)
- [ ] 🔧 **Chore / Tooling** (dependencies, CI/CD, build config)

---

## 📦 Affected Area(s)

<!-- Check all areas affected by this change. -->

- [ ] 🎮 Gameplay and story (`thehouse/rooms/`, `thehouse/characters/`)
- [ ] 🖥️ Terminal UI and prompts (`thehouse/helpers/`)
- [ ] 📦 npm packages and binaries (`npm/`, `package.json`)
- [ ] 🐍 Python package (`pyproject.toml`)
- [ ] 🐳 Docker image (`Dockerfile`)
- [ ] ⚙️ CI/CD and tooling (`.github/`, configuration files)

---

## ✅ Checklist

Before submitting this PR, please verify the following:

- [ ] My code follows the [code conventions](https://github.com/dcdavidev/thehouse/blob/main/docs/contribute/code-conventions.md).
- [ ] `pnpm lint` and `pnpm test` pass (new project words go in `cspell.config.mjs`).
- [ ] I have added or updated tests in the `tests/` directory.
- [ ] I have played the changed part of the game (`pnpm start`).
- [ ] I have updated the README and the docs where the installation or the gameplay changed.
- [ ] New npm dependencies use a version from the pnpm catalog (`catalog:`).
- [ ] My commits follow the [commit style](https://github.com/dcdavidev/thehouse/blob/main/docs/contribute/commit-style.md) (`pnpm commit`).
