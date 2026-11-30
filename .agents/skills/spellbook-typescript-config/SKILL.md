---
name: spellbook-typescript-config
description: Set up tsconfig.json with the @dcdavidev/typescript-config presets for Node.js libraries, React libraries and Next.js applications. Covers choosing a preset, the strict options of base.json, building with node-library.json and type checking with check.json, monorepo packages, and the VS Code TypeScript version. Use when the user works on tsconfig*.json in a project that uses the spellbook configs.
---

# spellbook TypeScript

This skill sets up TypeScript with the presets of **`@dcdavidev/typescript-config`**. `sbx init` does not set them up: follow this skill.

## 1. Install

```sh
pnpm add -D @dcdavidev/typescript-config typescript
```

The presets use `${configDir}`, so they need TypeScript 5.5 or later. Paths in the presets resolve from the folder of the project `tsconfig.json`, not from the package.

## 2. Choose a Preset

| Preset               | Use it for                                                                                                |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `base.json`          | Strict ES2024 settings for Node.js ESM projects. Every other preset extends it. Does not emit files.      |
| `node-library.json`  | Building a library: compiles `src` to `dist` with declarations, declaration maps and source maps.         |
| `check.json`         | Type checking only: covers `src`, `tests`, `scripts` and `*.config.ts`, without emitting files.           |
| `react-library.json` | React libraries: adds `jsx: "react-jsx"`.                                                                 |
| `nextjs.json`        | Next.js applications: adds the `next` plugin, bundler module resolution, `allowJs` and `jsx: "preserve"`. |

```json
{
  "extends": "@dcdavidev/typescript-config/node-library.json"
}
```

Add only what the project needs after `extends`, for example `compilerOptions.paths` or more `include` entries.

## 3. Building and Checking a Library

Use `node-library.json` to build, and `check.json` to type-check everything, including tests and config files.

`tsconfig.build.json`:

```json
{
  "extends": "@dcdavidev/typescript-config/node-library.json"
}
```

`tsconfig.json`:

```json
{
  "extends": "@dcdavidev/typescript-config/check.json"
}
```

`package.json`:

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "lint:types": "tsc -p tsconfig.json"
  }
}
```

Editors read `tsconfig.json`, so they see the tests and config files too. In a monorepo, give each package its own pair of files.

## 4. What `base.json` Enables

- `target` and `lib` set to `ES2024`, with `NodeNext` modules and module resolution.
- `strict`, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride` and `noFallthroughCasesInSwitch`.
- `isolatedModules`, `isolatedDeclarations`, `verbatimModuleSyntax` and `erasableSyntaxOnly`.
- `resolveJsonModule`, `esModuleInterop` and `skipLibCheck`.

When you write code in a project that uses these presets:

- **Relative imports need the `.js` extension** with `NodeNext`, also in `.ts` files: `import { run } from './run.js'`.
- **Import types with `import type`** (`verbatimModuleSyntax`).
- **Exported values need explicit types** (`isolatedDeclarations`), for example a return type on exported functions. `check.json` turns this off, because it never emits declarations.
- **Indexed access can be `undefined`** (`noUncheckedIndexedAccess`): check `array[0]` before you use it.
- **Optional properties cannot be set to `undefined`** unless their type says so (`exactOptionalPropertyTypes`).
- **No `enum`, `namespace` or parameter properties** (`erasableSyntaxOnly`): use union types and plain objects.

## 5. VS Code

VS Code includes TypeScript support. To use the TypeScript version of the project, the one `tsc` uses, add to `.vscode/settings.json`:

<!-- prettier-ignore -->
```jsonc
{
  // TypeScript
  "js/ts.tsdk.path": "node_modules/typescript/lib",
  "js/ts.tsdk.promptToUseWorkspaceVersion": true
}
```

VS Code then asks whether to use the workspace version: choose **Allow**. The `next` plugin of `nextjs.json` works only with the workspace version.

## Troubleshooting

| Message                                                           | Fix                                                                |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ |
| `Relative import paths need explicit file extensions`             | Add `.js` to the relative import.                                  |
| `… with --isolatedDeclarations`                                   | Add the type to the exported value, or check it with `check.json`. |
| `This syntax is not allowed when 'erasableSyntaxOnly' is enabled` | Replace the `enum` or the parameter property.                      |
| `${configDir}` is not resolved                                    | Upgrade TypeScript to 5.5 or later.                                |
