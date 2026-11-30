/**
 * The platforms that get a prebuilt binary.
 *
 * Each one is published as its own npm package, `@dcdavidev/thehouse-<os>-<cpu>`,
 * with matching `os` and `cpu` fields, so npm installs only the binary of the
 * player's machine. The keys are `${process.platform}-${process.arch}`.
 */
export const PLATFORMS = {
  'linux-x64': { os: 'linux', cpu: 'x64', libc: 'glibc' },
  'linux-arm64': { os: 'linux', cpu: 'arm64', libc: 'glibc' },
  'darwin-x64': { os: 'darwin', cpu: 'x64' },
  'darwin-arm64': { os: 'darwin', cpu: 'arm64' },
  'win32-x64': { os: 'win32', cpu: 'x64' },
};

export const SCOPE = '@dcdavidev';
export const NAME = 'thehouse';

/**
The npm package name of a platform, e.g. `@dcdavidev/thehouse-linux-x64`.
*/
export const platformPackage = (key) => `${SCOPE}/${NAME}-${key}`;

/**
The binary file name of a platform.
*/
export const binaryName = (key) =>
  PLATFORMS[key].os === 'win32' ? `${NAME}.exe` : NAME;
