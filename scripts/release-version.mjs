#!/usr/bin/env node
/**
 * Bumps the version of the game from the Conventional Commits since the last
 * release tag, and writes the new section of CHANGELOG.md.
 *
 *   node scripts/release-version.mjs [--dry-run]
 *
 * The bump is the largest one that a commit asks for:
 *
 * - major: a `!` after the type, or a `BREAKING CHANGE:` footer,
 * - minor: `feat`,
 * - patch: `fix`, `perf`, `refactor` and `build` (dependency updates reach
 *   the players through the binaries and the Docker image).
 *
 * Other types (`docs`, `test`, `ci`, `chore`, `style`) and release commits do
 * not make a release. When no commit asks for one, nothing is changed.
 *
 * The version is written to pyproject.toml and uv.lock (with `uv version`)
 * and to package.json, which are then formatted with Prettier. The new version is printed on stdout, and written to
 * `$GITHUB_OUTPUT` as `version` in GitHub Actions. With `--dry-run`, the files
 * are not changed.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dryRun = process.argv.includes('--dry-run');

/**
 * Runs a command in the repository root and returns its trimmed output.
 *
 * @param {string} command - The program to run.
 * @param {string[]} args - Its arguments.
 * @returns {string} The standard output of the command.
 */
const run = (command, args) =>
  execFileSync(command, args, { cwd: root, encoding: 'utf8' }).trim();

/**
The changelog headings of the types that make a release, in order.
*/
const SECTIONS = {
  feat: 'Feat',
  fix: 'Fix',
  perf: 'Perf',
  refactor: 'Refactor',
  build: 'Build',
};

/**
 * Finds the latest release tag that is an ancestor of HEAD.
 *
 * @returns {string | undefined} The tag, such as `v2.8.1`, or nothing when the
 *   repository has no release tag.
 */
const lastTag = () => {
  try {
    return run('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*']);
  } catch {
    return;
  }
};

/**
 * Reads the commits since a tag, without the merge commits.
 *
 * @param {string | undefined} tag - The previous release tag.
 * @returns {{ subject: string, body: string }[]} The commits, newest first.
 */
const commitsSince = (tag) => {
  const range = [tag ? `${tag}..HEAD` : 'HEAD'];
  const log = run('git', [
    'log',
    ...range,
    '--no-merges',
    '--format=%s%x1f%b%x1e',
  ]);
  return log
    .split('\u{1E}')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [subject = '', body = ''] = entry.split('\u{1F}', 2);
      return { subject: subject.trim(), body: body.trim() };
    });
};

/**
 * Increments a semantic version.
 *
 * @param {string} version - The current version, such as `2.8.1`.
 * @param {string} bump - `major`, `minor` or `patch`.
 * @returns {string} The next version.
 */
const increment = (version, bump) => {
  const [major = 0, minor = 0, patch = 0] = version.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
};

const tag = lastTag();
const manifestPath = path.join(root, 'package.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const current = run('uv', ['version', '--short']);

if (manifest.version !== current) {
  console.error(
    `release-version: package.json (${manifest.version}) and pyproject.toml (${current}) have different versions`,
  );
  process.exit(1);
}

const BUMPS = ['patch', 'minor', 'major'];
const HEADER =
  /^(?<type>\w+)(?:\((?<scope>[^)]*)\))?(?<breaking>!)?: (?<subject>.+)$/;

let bump = -1;
/**
The changelog lines of each type that makes a release.
*/
const entries = new Map(Object.keys(SECTIONS).map((type) => [type, []]));

for (const { subject, body } of commitsSince(tag)) {
  const match = HEADER.exec(subject);
  if (!match?.groups) continue;
  const { type, scope, breaking, subject: text } = match.groups;
  if (scope === 'release') continue;

  const isBreaking = Boolean(breaking) || /^BREAKING[ -]CHANGE:/m.test(body);
  if (isBreaking) bump = Math.max(bump, 2);
  else if (type === 'feat') bump = Math.max(bump, 1);
  else if (entries.has(type)) bump = Math.max(bump, 0);

  entries.get(type)?.push(scope ? `**${scope}**: ${text}` : text);
}

if (bump === -1) {
  console.error(
    `release-version: no commit since ${tag ?? 'the first commit'} makes a release`,
  );
  process.exit(0);
}

const next = increment(current, BUMPS[bump]);
const date = new Date().toISOString().slice(0, 10);
const section = [
  `## ${next} (${date})`,
  ...Object.entries(SECTIONS)
    .filter(([type]) => entries.get(type)?.length)
    .map(
      ([type, heading]) =>
        `### ${heading}\n\n${entries
          .get(type)
          .map((line) => `- ${line}`)
          .join('\n')}`,
    ),
].join('\n\n');

if (dryRun) {
  console.error(`release-version: ${current} → ${next} (dry run)\n`);
  console.error(section);
} else {
  run('uv', ['version', next, '--no-sync']);
  manifest.version = next;
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const changelogPath = path.join(root, 'CHANGELOG.md');
  const changelog = readFileSync(changelogPath, 'utf8');
  writeFileSync(changelogPath, `${section}\n\n${changelog}`);

  // `uv version` writes double quotes: format the files like the pre-commit hook.
  run(path.join(root, 'node_modules', '.bin', 'prettier'), [
    '--write',
    'pyproject.toml',
    'package.json',
  ]);

  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `version=${next}\nprevious=${current}\n`,
    );
  }
}

console.log(next);
