---
name: spellbook-prettier-config
description: Configure and troubleshoot Prettier with @dcdavidev/prettier-config. Covers the formatting rules, the plugins for package.json, shell, TOML, XML and .editorconfig files, the pnpm publicHoistPattern the plugins need, overriding options, .prettierignore, and the VS Code Prettier settings. Use when the user works on prettier.config.* or formatting in a project that uses the spellbook configs.
---

# spellbook Prettier

This skill configures Prettier with **`@dcdavidev/prettier-config`**, which sets the formatting rules and adds plugins for `package.json`, shell scripts, TOML, XML and `.editorconfig` files.

To set up the whole suite, use the `spellbook-setup` skill (`sbx init prettier`).

## 1. Install

```sh
pnpm add -D @dcdavidev/prettier-config prettier
```

Peer dependency: `prettier` 3. The plugins are installed with the package.

### pnpm Needs `publicHoistPattern`

pnpm does not hoist the dependencies of a package, so Prettier cannot find the plugins that this package installs. Add these lines to the `pnpm-workspace.yaml` of the project root (create the file if the project has none), then run `pnpm install` again:

```yaml
publicHoistPattern:
  - '*prettier-plugin-*'
  - '@prettier/plugin-*'
```

npm, Yarn and Bun hoist the plugins by default and need no change. `sbx init prettier` adds these lines for you.

## 2. Configuration

Create `prettier.config.mjs` (or `prettier.config.ts`) in the project root:

```js
export { default } from '@dcdavidev/prettier-config';
```

Or reference the package from `package.json`:

```json
{
  "prettier": "@dcdavidev/prettier-config"
}
```

To change some options, spread the configuration:

```js
import recommended from '@dcdavidev/prettier-config/configs/recommended';

export default {
  ...recommended,
  printWidth: 100,
};
```

To add a plugin, keep the plugins of the preset:

```js
import recommended from '@dcdavidev/prettier-config/configs/recommended';

export default {
  ...recommended,
  plugins: [...recommended.plugins, 'prettier-plugin-tailwindcss'],
};
```

Keep `printWidth`, `tabWidth` and `endOfLine` unless the user asks: `@dcdavidev/editorconfig` and `@dcdavidev/vscode-config` use the same values.

## 3. Formatting Rules

| Option            | Value         |
| ----------------- | ------------- |
| `semi`            | `true`        |
| `singleQuote`     | `true`        |
| `trailingComma`   | `'all'`       |
| `printWidth`      | `80`          |
| `tabWidth`        | `2`           |
| `useTabs`         | `false`       |
| `arrowParens`     | `'always'`    |
| `endOfLine`       | `'lf'`        |
| `bracketSpacing`  | `true`        |
| `bracketSameLine` | `false`       |
| `quoteProps`      | `'as-needed'` |
| `proseWrap`       | `'preserve'`  |

## 4. Plugins and Overrides

Plugins: `prettier-plugin-ini` (for `.editorconfig`), `prettier-plugin-packagejson` (sorts the keys of `package.json`), `prettier-plugin-sh`, `prettier-plugin-toml` and `@prettier/plugin-xml`.

| Files                                        | Options                     |
| -------------------------------------------- | --------------------------- |
| `.czrc`                                      | Parsed as JSON.             |
| `*.jsonc`                                    | No trailing commas.         |
| `*.toml`                                     | `printWidth: 100`.          |
| SVG, XML, plist, project files and manifests | Parsed with the XML parser. |
| `.editorconfig`                              | Parsed with the INI parser. |

## 5. `.prettierignore`

`sbx init prettier` writes a `.prettierignore` with the shared ignore patterns of `@dcdavidev/shared-spells` (build outputs, caches, lock files, tool folders). The same patterns are exported by `@dcdavidev/prettier-config/prettierignore`. Add project paths at the end of the file.

## 6. Commands

- Check: `pnpm exec prettier --ignore-unknown --check .`
- Write: `pnpm exec prettier --ignore-unknown --write .`

`--ignore-unknown` skips files that no parser or plugin supports.

## 7. VS Code

Recommend `esbenp.prettier-vscode` in `.vscode/extensions.json`, and add to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // Prettier
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

The extension uses the `prettier` and the plugins installed in the project, so files are formatted on save as `prettier --write` formats them.

## Troubleshooting

| Problem                                             | Fix                                                                                           |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `Cannot find package 'prettier-plugin-…'` with pnpm | Add the `publicHoistPattern` of section 1, then run `pnpm install`.                           |
| `package.json` keys are not sorted                  | The plugins did not load. Check the `publicHoistPattern`.                                     |
| ESLint reports Prettier problems                    | `@dcdavidev/eslint-plugin` runs Prettier as a rule. Run `prettier --write` or `eslint --fix`. |
| VS Code formats differently from the command line   | Set `esbenp.prettier-vscode` as the default formatter, and install the project dependencies.  |

<!-- cspell:ignore esbenp -->
