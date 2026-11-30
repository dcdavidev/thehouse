#!/usr/bin/env node
/**
 * Prepares the npm packages of the game for `npm publish`.
 *
 * The root package.json is the `@dcdavidev/thehouse` package: its launcher
 * (npm/bin/thehouse.js) runs the binary of a platform package. Its metadata
 * (version, license, repository, ...) is copied to the platform packages.
 *
 *   node npm/pack.mjs platform &lt;binary> &lt;out-dir>
 *     Writes the package of the current platform, with the PyInstaller binary.
 *
 *   node npm/pack.mjs release
 *     Rewrites the root package.json for publishing, in CI only: adds the
 *     platform packages as optional dependencies of the same version, and
 *     removes the fields of the development setup (dev dependencies with
 *     `catalog:` versions, the `prepare` script that installs Lefthook, ...).
 */
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { binaryName, platformPackage, PLATFORMS } from './platforms.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const rootManifest = path.join(root, 'package.json');

const fail = (message) => {
  console.error(`pack: ${message}`);
  process.exit(1);
};

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const writeJson = (file, data) =>
  writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

const main = readJson(rootManifest);
if (!/^\d+\.\d+\.\d+(?:-[\w.]+)?$/.test(main.version ?? '')) {
  fail(`invalid version in package.json: ${main.version ?? '(missing)'}`);
}

const [mode, ...rest] = process.argv.slice(2);

if (mode === 'platform') {
  const [binary, outDir] = rest;
  if (!binary || !outDir) fail('usage: pack.mjs platform <binary> <out-dir>');

  const key = `${process.platform}-${process.arch}`;
  const platform = PLATFORMS[key];
  if (!platform) fail(`unsupported platform: ${key}`);

  const dir = path.resolve(outDir, `${path.basename(main.name)}-${key}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(path.join(dir, 'bin'), { recursive: true });

  const target = path.join(dir, 'bin', binaryName(key));
  copyFileSync(path.resolve(binary), target);
  if (platform.os !== 'win32') chmodSync(target, 0o755);

  writeJson(path.join(dir, 'package.json'), {
    name: platformPackage(key),
    version: main.version,
    description: `The ${key} binary of ${main.name}. Install ${main.name} instead.`,
    homepage: main.homepage,
    bugs: main.bugs,
    repository: main.repository,
    license: main.license,
    author: main.author,
    os: [platform.os],
    cpu: [platform.cpu],
    ...(platform.libc && { libc: [platform.libc] }),
    files: ['bin'],
    publishConfig: main.publishConfig,
  });
  copyFileSync(path.join(root, 'README.md'), path.join(dir, 'README.md'));
  copyFileSync(path.join(root, 'LICENSE'), path.join(dir, 'LICENSE'));

  console.log(dir);
} else if (mode === 'release') {
  if (!process.env.CI) {
    fail('release rewrites package.json for publishing: run it in CI only');
  }

  const published = { ...main };
  delete published.devDependencies;
  delete published.scripts;
  delete published.packageManager;
  published.optionalDependencies = Object.fromEntries(
    Object.keys(PLATFORMS).map((key) => [platformPackage(key), main.version]),
  );
  writeJson(rootManifest, published);

  console.log(rootManifest);
} else {
  fail('usage: pack.mjs <platform|release> ...');
}
