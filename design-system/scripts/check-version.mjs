// Compares the release pin of design-system/version.json with VERSION at the
// root of the repository. Run it from the root of the repository:
//
//   node design-system/scripts/check-version.mjs
//
// On a match it prints "version ok <version>" and exits 0. On a mismatch it
// prints "version mismatch: VERSION <v> does not match design-system/version.json <d>"
// and exits 1. A missing or unreadable file, bad JSON, a missing
// holyarrsVersion or a sourceCommit that is not 40 lowercase hex characters
// also exits 1. Bad arguments exit 2. The script writes nothing.

import { readFileSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, '../..');

export const VERSION_REL = 'VERSION';
export const PIN_REL = 'design-system/version.json';
const USAGE = 'usage: node design-system/scripts/check-version.mjs';
const COMMIT_RE = /^[0-9a-f]{40}$/;

// Reads VERSION and the pin under root. Returns { ok: true, version } on a
// match, or { ok: false, message } with the line to print on any failure.
export function checkVersion(root) {
  let version;
  try {
    version = readFileSync(join(root, VERSION_REL), 'utf8').trim();
  } catch {
    return { ok: false, message: `check-version: cannot read ${VERSION_REL} at the repository root` };
  }
  if (!version) {
    return { ok: false, message: `check-version: ${VERSION_REL} at the repository root is empty` };
  }
  let pin;
  try {
    pin = JSON.parse(readFileSync(join(root, PIN_REL), 'utf8'));
  } catch {
    return { ok: false, message: `check-version: cannot read or parse ${PIN_REL}` };
  }
  const pinned = pin && typeof pin.holyarrsVersion === 'string' ? pin.holyarrsVersion : null;
  if (!pinned) {
    return { ok: false, message: `check-version: ${PIN_REL} holds no holyarrsVersion string` };
  }
  if (typeof pin.sourceCommit !== 'string' || !COMMIT_RE.test(pin.sourceCommit)) {
    return { ok: false, message: `check-version: ${PIN_REL} sourceCommit is not 40 lowercase hex characters` };
  }
  if (pinned !== version) {
    return { ok: false, message: `version mismatch: VERSION ${version} does not match ${PIN_REL} ${pinned}` };
  }
  return { ok: true, version };
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.stdout and opts.stderr capture output.
// Returns the exit code.
export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const root = opts.root ?? ROOT;
  const args = argv ?? process.argv.slice(2);
  if (args.length > 0) {
    complain(USAGE);
    return 2;
  }
  const result = checkVersion(root);
  if (!result.ok) {
    complain(result.message);
    return 1;
  }
  say(`version ok ${result.version}`);
  return 0;
}

// True when this file is the entry point. realpathSync sees through a
// symlinked invocation path, so a symlinked call cannot silently do nothing.
function invokedDirectly() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  process.exit(main(process.argv.slice(2)));
}
