#!/usr/bin/env node
/**
 * Launcher of the `thehouse` command.
 *
 * The game is a Python program frozen with PyInstaller. Its binary is in the
 * platform package that npm installed as an optional dependency, for example
 * `@dcdavidev/thehouse-linux-x64`. This script finds it and runs it.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const key = `${process.platform}-${process.arch}`;
const pkg = `@dcdavidev/thehouse-${key}`;
const exe = process.platform === 'win32' ? 'thehouse.exe' : 'thehouse';

let binary;
try {
  binary = require.resolve(`${pkg}/bin/${exe}`);
} catch {
  console.error(
    `thehouse: no prebuilt binary for ${key}.\n` +
      `The package ${pkg} is not installed: either this platform is not supported,\n` +
      'or optional dependencies were skipped (--omit=optional, --no-optional).\n' +
      'You can also play the Python version: uvx thehouse',
  );
  process.exit(1);
}

const child = spawn(binary, process.argv.slice(2), { stdio: 'inherit' });

// The terminal sends Ctrl+C to the game too: keep the launcher alive until the
// game exits, and forward the signals that only the launcher receives.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => {
    if (signal !== 'SIGINT') child.kill(signal);
  });
}

child.on('error', (error) => {
  console.error(`thehouse: could not start ${binary}: ${error.message}`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.removeAllListeners(signal);
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 1);
  }
});
