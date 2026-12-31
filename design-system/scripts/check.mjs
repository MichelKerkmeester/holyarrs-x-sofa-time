// Runs every design system check in one fixed order. Run it from the root of
// the repository:
//
//   node design-system/scripts/check.mjs
//
// The root is two folders above this script. Each step runs with the node of
// this process, in the root, with its output inherited. The driver stops at
// the first failure and names that step. A step whose script is missing
// fails the same way, it is never skipped. Exit codes: 0 all steps passed,
// 1 a step failed or its script is missing, 2 bad argument, or the exit code
// of the failed step.

import { existsSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, '../..');
const USAGE = 'usage: node design-system/scripts/check.mjs';

// The one ordered step list. Later phases add their steps inside this array.
// Each row stands on one line: name, script path from the root, arguments.
// The version check runs first and the icon check last.
const STEPS = [
  { name: 'version', script: 'design-system/scripts/check-version.mjs', args: [] },
  { name: 'tokens', script: 'design-system/scripts/tokens-export.mjs', args: ['--check'] },
  { name: 'manifest', script: 'design-system/scripts/build-manifest.mjs', args: ['--check'] },
  { name: 'pages', script: 'design-system/scripts/component-pages.mjs', args: ['--check'] },
  { name: 'pictures', script: 'design-system/scripts/capture-screenshots.mjs', args: ['--check'] },
  { name: 'links', script: 'design-system/scripts/component-links.mjs', args: ['--check'] },
  { name: 'routes', script: 'design-system/scripts/check-pages.mjs', args: [] },
  { name: 'shape', script: 'design-system/scripts/check-readme-shape.mjs', args: [] },
  { name: 'icons', script: 'design-system/scripts/check-icons.mjs', args: [] },
];

export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const root = opts.root ?? ROOT;
  const args = argv ?? process.argv.slice(2);
  if (args.length > 0) {
    complain(USAGE);
    return 2;
  }

  for (const step of STEPS) {
    say(`check ${step.name}`);
    const scriptPath = join(root, step.script);
    if (!existsSync(scriptPath)) {
      complain(`check.mjs: missing script ${step.script}`);
      say(`design check: failed at ${step.name}`);
      return 1;
    }
    const run = spawnSync(process.execPath, [scriptPath, ...step.args], { cwd: root, stdio: 'inherit' });
    if (run.error) {
      complain(`check.mjs: cannot run ${step.script}: ${run.error.message}`);
      say(`design check: failed at ${step.name}`);
      return 1;
    }
    if (run.status !== 0) {
      say(`design check: failed at ${step.name}`);
      return run.status ?? 1;
    }
  }
  say('design check: ok');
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
