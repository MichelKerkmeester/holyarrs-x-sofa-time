// Tests for design-system/scripts/release-diff.mjs. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_release_diff.mjs
//
// Most tests build snapshots in memory with collectSnapshot and compare them
// with diffSnapshots, so no git repository is needed. The end-to-end test
// builds a temp git repository with two tagged commits and runs main against
// it. The usage tests run the script in this repository and read only. Nothing
// here writes into the source tree.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectSnapshot, diffSnapshots, routeOf, main } from './release-diff.mjs';
import { loadParsers } from './build-manifest.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '../..');
const scriptPath = join(scriptDir, 'release-diff.mjs');
const parsers = loadParsers();

const TOKENS_REL = 'app/frontend/src/lib/core/tokens.css';
const UI_REL = 'app/frontend/src/lib/ui';
const ROUTES_REL = 'app/frontend/src/routes';

function snap(files) {
  return collectSnapshot(files, parsers);
}

function tokensOf(css) {
  return snap({ [TOKENS_REL]: css }).tokens;
}

function partSource(props) {
  const binding = Object.entries(props)
    .map(([name, type]) => `\t\t${name}: ${type};`)
    .join('\n');
  const names = Object.keys(props).join(', ');
  return `<script lang="ts">\n\tlet { ${names} }: {\n${binding}\n\t} = $props();\n</script>\n\n<button>{${names}}</button>\n`;
}

function iconSource(entries) {
  const rows = Object.entries(entries)
    .map(([name, path]) => `\t\t${name}: '${path}',`)
    .join('\n');
  return `<script lang="ts" module>\n\tconst paths = {\n${rows}\n\t} as const;\n</script>\n`;
}

test('routeOf drops group folders and keeps dynamic segments', () => {
  assert.equal(routeOf(`${ROUTES_REL}/+page.svelte`), '/');
  assert.equal(routeOf(`${ROUTES_REL}/(frame)/settings/+page.svelte`), '/settings');
  assert.equal(routeOf(`${ROUTES_REL}/library/[id]/+page.svelte`), '/library/[id]');
});

test('an identical pair of snapshots reports none in all four sections', () => {
  const files = {
    [TOKENS_REL]: ':root {\n  --color: #fff;\n}\n',
    [`${UI_REL}/Button.svelte`]: partSource({ label: 'string' }),
    [`${UI_REL}/Icon.svelte`]: iconSource({ one: 'M1 1' }),
    [`${ROUTES_REL}/x/+page.svelte`]: '<!-- x -->\n',
  };
  const lines = diffSnapshots(snap(files), snap(files));
  assert.deepEqual(lines, [
    'tokens: added: none',
    'tokens: removed: none',
    'tokens: renamed: none',
    'tokens: changed: none',
    'parts: added: none',
    'parts: removed: none',
    'parts: renamed: none',
    'parts: changed: none',
    'icons: added: none',
    'icons: removed: none',
    'icons: renamed: none',
    'icons: changed: none',
    'routes: added: none',
    'routes: removed: none',
    'routes: renamed: none',
    'routes: changed: none',
  ]);
});

test('a token with the same value in every context under a new name is a rename', () => {
  const oldSnap = snap({
    [TOKENS_REL]: ':root {\n  --old-name: #fff;\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n    --old-name: #000;\n  }\n}\n',
  });
  const newSnap = snap({
    [TOKENS_REL]: ':root {\n  --new-name: #fff;\n}\n@media (prefers-color-scheme: dark) {\n  :root {\n    --new-name: #000;\n  }\n}\n',
  });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('tokens: renamed: --old-name -> --new-name'));
  assert.ok(lines.includes('tokens: added: none'));
  assert.ok(lines.includes('tokens: removed: none'));
});

test('one removed token with two matching added tokens stays removed and added', () => {
  const oldSnap = snap({ [TOKENS_REL]: ':root {\n  --gone: #fff;\n}\n' });
  const newSnap = snap({ [TOKENS_REL]: ':root {\n  --alpha: #fff;\n  --beta: #fff;\n}\n' });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('tokens: removed: --gone'));
  assert.ok(lines.includes('tokens: added: --alpha'));
  assert.ok(lines.includes('tokens: added: --beta'));
  assert.ok(lines.includes('tokens: renamed: none'));
});

test('a token whose value moved is changed, and a new token is added', () => {
  const oldSnap = snap({ [TOKENS_REL]: ':root {\n  --color: #fff;\n}\n' });
  const newSnap = snap({ [TOKENS_REL]: ':root {\n  --color: #000;\n  --extra: 1px;\n}\n' });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('tokens: changed: --color'));
  assert.ok(lines.includes('tokens: added: --extra'));
});

test('a prop with the same type and default under a new name is a prop rename', () => {
  const oldSnap = snap({ [`${UI_REL}/Button.svelte`]: partSource({ oldLabel: 'string' }) });
  const newSnap = snap({ [`${UI_REL}/Button.svelte`]: partSource({ label: 'string' }) });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('parts: changed: Button'));
  assert.ok(lines.includes('parts: prop renamed Button.oldLabel -> Button.label'));
  assert.ok(!lines.some((l) => l.includes('prop added')));
  assert.ok(!lines.some((l) => l.includes('prop removed')));
});

test('a prop that only appears on one side prints as prop added or prop removed', () => {
  const oldSnap = snap({ [`${UI_REL}/Shelf.svelte`]: partSource({ title: 'string' }) });
  const newSnap = snap({ [`${UI_REL}/Shelf.svelte`]: partSource({ title: 'string', listKey: 'string' }) });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('parts: prop added Shelf.listKey'));
  const back = diffSnapshots(newSnap, oldSnap);
  assert.ok(back.includes('parts: prop removed Shelf.listKey'));
});

test('a part with the same content under a new name is a rename', () => {
  const content = partSource({ label: 'string' });
  const oldSnap = snap({ [`${UI_REL}/Button.svelte`]: content });
  const newSnap = snap({ [`${UI_REL}/Badge.svelte`]: content });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('parts: renamed: Button -> Badge'));
  assert.ok(lines.includes('parts: added: none'));
  assert.ok(lines.includes('parts: removed: none'));
});

test('an icon with the same path data under a new name is a rename', () => {
  const oldSnap = snap({ [`${UI_REL}/Icon.svelte`]: iconSource({ one: 'M1 1' }) });
  const newSnap = snap({ [`${UI_REL}/Icon.svelte`]: iconSource({ two: 'M1 1' }) });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('icons: renamed: one -> two'));
});

test('an icon whose path data moved is changed', () => {
  const oldSnap = snap({ [`${UI_REL}/Icon.svelte`]: iconSource({ one: 'M1 1' }) });
  const newSnap = snap({ [`${UI_REL}/Icon.svelte`]: iconSource({ one: 'M2 2' }) });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('icons: changed: one'));
});

test('a route with the same page content under a new address is a rename', () => {
  const oldSnap = snap({ [`${ROUTES_REL}/old-path/+page.svelte`]: '<!-- same -->\n' });
  const newSnap = snap({ [`${ROUTES_REL}/new-path/+page.svelte`]: '<!-- same -->\n' });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('routes: renamed: /old-path -> /new-path'));
});

test('a route whose page content moved is changed', () => {
  const oldSnap = snap({ [`${ROUTES_REL}/x/+page.svelte`]: '<!-- a -->\n' });
  const newSnap = snap({ [`${ROUTES_REL}/x/+page.svelte`]: '<!-- b -->\n' });
  const lines = diffSnapshots(oldSnap, newSnap);
  assert.ok(lines.includes('routes: changed: /x'));
});

test('bad usage and an unknown ref exit 2', () => {
  const run = (args) => spawnSync(process.execPath, [scriptPath, ...args], { cwd: root, encoding: 'utf8' });
  assert.equal(run([]).status, 2);
  assert.equal(run(['1.4.23']).status, 2);
  assert.equal(run(['1.4.23..1.4.26', 'extra']).status, 2);
  const unknown = run(['nope..1.4.26']);
  assert.equal(unknown.status, 2);
  assert.match(unknown.stderr, /unknown ref nope/);
  assert.equal(run(['1.4.23..nope']).status, 2);
});

// The end-to-end test builds a temp git repository with two tagged commits.
function git(cwd, args) {
  return spawnSync('git', args, { cwd, encoding: 'utf8' });
}

function commitAll(cwd, message) {
  assert.equal(git(cwd, ['add', '-A']).status, 0);
  const run = git(cwd, ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-q', '-m', message]);
  assert.equal(run.status, 0, run.stderr);
}

function put(cwd, rel, content) {
  const abs = join(cwd, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

test('main reads two tagged refs and prints the report', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'release-diff-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(git(dir, ['init', '-q']).status, 0);
  put(dir, TOKENS_REL, ':root {\n  --color: #fff;\n}\n');
  put(dir, `${UI_REL}/Button.svelte`, partSource({ oldLabel: 'string' }));
  put(dir, `${UI_REL}/Icon.svelte`, iconSource({ one: 'M1 1' }));
  put(dir, `${ROUTES_REL}/x/+page.svelte`, '<!-- x -->\n');
  commitAll(dir, 'one');
  assert.equal(git(dir, ['tag', 'r1']).status, 0);
  put(dir, TOKENS_REL, ':root {\n  --color: #000;\n}\n');
  put(dir, `${UI_REL}/Button.svelte`, partSource({ label: 'string' }));
  put(dir, `${UI_REL}/Icon.svelte`, iconSource({ two: 'M1 1' }));
  put(dir, `${ROUTES_REL}/y/+page.svelte`, '<!-- y -->\n');
  commitAll(dir, 'two');
  assert.equal(git(dir, ['tag', 'r2']).status, 0);

  const out = [];
  const err = [];
  const code = main(['r1..r2'], { root: dir, stdout: (s) => out.push(s), stderr: (s) => err.push(s) });
  assert.equal(code, 0, err.join('\n'));
  assert.deepEqual(out, [
    'tokens: added: none',
    'tokens: removed: none',
    'tokens: renamed: none',
    'tokens: changed: --color',
    'parts: added: none',
    'parts: removed: none',
    'parts: renamed: none',
    'parts: changed: Button',
    'parts: changed: Icon',
    'parts: prop renamed Button.oldLabel -> Button.label',
    'icons: added: none',
    'icons: removed: none',
    'icons: renamed: one -> two',
    'icons: changed: none',
    'routes: added: /y',
    'routes: removed: none',
    'routes: renamed: none',
    'routes: changed: none',
  ]);
});
