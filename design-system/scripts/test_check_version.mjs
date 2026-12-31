// Tests for design-system/scripts/check-version.mjs and for the planned gate
// that build-manifest.mjs and check-pages.mjs share. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_check_version.mjs
//
// The version tests build a temp root with VERSION and version.json and call
// the exported helpers. The gate tests build small temp trees and run the
// manifest and page scripts against them. Nothing here writes into the source
// tree.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkVersion, main as versionMain } from './check-version.mjs';
import { renderPlannedMd, plannedLeakMessage, loadPlannedIds } from './build-manifest.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '../..');
const versionScript = join(scriptDir, 'check-version.mjs');
const manifestScript = join(scriptDir, 'build-manifest.mjs');
const pagesScript = join(scriptDir, 'check-pages.mjs');

const COMMIT = 'a'.repeat(40);
const SHOTS = ['desktop-light.png', 'desktop-dark.png', 'phone-light.png', 'phone-dark.png'];

function put(dir, rel, content) {
  const abs = join(dir, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

function makeVersionRoot(t, version, pin) {
  const dir = mkdtempSync(join(tmpdir(), 'check-version-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  if (version !== null) put(dir, 'VERSION', version);
  if (pin !== null) put(dir, 'design-system/version.json', typeof pin === 'string' ? pin : JSON.stringify(pin));
  return dir;
}

function runVersion(dir, args = []) {
  const out = [];
  const err = [];
  const code = versionMain(args, { root: dir, stdout: (s) => out.push(s), stderr: (s) => err.push(s) });
  return { code, out, err };
}

test('a matching pin prints version ok and exits 0', (t) => {
  const dir = makeVersionRoot(t, '1.4.26\n', { holyarrsVersion: '1.4.26', source: 'VERSION', sourceCommit: COMMIT });
  const result = checkVersion(dir);
  assert.deepEqual(result, { ok: true, version: '1.4.26' });
  const run = runVersion(dir);
  assert.equal(run.code, 0);
  assert.deepEqual(run.out, ['version ok 1.4.26']);
  assert.deepEqual(run.err, []);
});

test('a mismatch exits 1 and names both versions', (t) => {
  const dir = makeVersionRoot(t, '1.4.27\n', { holyarrsVersion: '1.4.26', sourceCommit: COMMIT });
  const result = checkVersion(dir);
  assert.equal(result.ok, false);
  assert.equal(result.message, 'version mismatch: VERSION 1.4.27 does not match design-system/version.json 1.4.26');
  const run = runVersion(dir);
  assert.equal(run.code, 1);
  assert.deepEqual(run.err, [result.message]);
});

test('a missing or bad file exits 1', (t) => {
  const noPin = makeVersionRoot(t, '1.4.26\n', null);
  assert.equal(checkVersion(noPin).ok, false);
  assert.match(checkVersion(noPin).message, /cannot read or parse design-system\/version\.json/);
  const badJson = makeVersionRoot(t, '1.4.26\n', '{ not json');
  assert.match(checkVersion(badJson).message, /cannot read or parse/);
  const noVersion = makeVersionRoot(t, null, { holyarrsVersion: '1.4.26', sourceCommit: COMMIT });
  assert.match(checkVersion(noVersion).message, /cannot read VERSION/);
  const noField = makeVersionRoot(t, '1.4.26\n', { sourceCommit: COMMIT });
  assert.match(checkVersion(noField).message, /no holyarrsVersion/);
  const badCommit = makeVersionRoot(t, '1.4.26\n', { holyarrsVersion: '1.4.26', sourceCommit: 'xyz' });
  assert.match(checkVersion(badCommit).message, /sourceCommit is not 40 lowercase hex/);
  for (const dir of [noPin, badJson, noVersion, noField, badCommit]) {
    assert.equal(runVersion(dir).code, 1);
  }
});

test('bad arguments exit 2', () => {
  const run = spawnSync(process.execPath, [versionScript, '--bogus'], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 2);
  assert.match(run.stderr, /^usage: /);
  assert.equal(runVersion(root, ['extra']).code, 2);
});

test('the real repository prints version ok 1.4.26', () => {
  const run = spawnSync(process.execPath, [versionScript], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, 'version ok 1.4.26\n');
});

// A small manifest tree: two parts in the layer table, one helper and one
// route. The parsers come from this repository, so the tree needs no modules.
const BUTTON_FIXTURE = `<script lang="ts">\n\tlet { label }: { label: string } = $props();\n</script>\n\n<button>{label}</button>\n`;
const BADGE_FIXTURE = `<script lang="ts">\n\tlet { text }: { text: string } = $props();\n</script>\n\n<span class="badge">{text}</span>\n`;
const WORDS_FIXTURE = `export function splitWords(line: string): string[] {\n\treturn line.split(' ');\n}\n`;

function makeManifestRoot(t, planned) {
  const dir = mkdtempSync(join(tmpdir(), 'check-version-manifest-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  put(dir, 'VERSION', '1.4.26\n');
  put(dir, 'design-system/planned.json', JSON.stringify(planned));
  put(dir, 'app/frontend/src/lib/ui/Button.svelte', BUTTON_FIXTURE);
  put(dir, 'app/frontend/src/lib/ui/Badge.svelte', BADGE_FIXTURE);
  put(dir, 'app/frontend/src/lib/ui/words.ts', WORDS_FIXTURE);
  put(dir, 'app/frontend/src/routes/demo/+page.svelte', '<h1>demo</h1>\n');
  return dir;
}

function runManifest(dir, args) {
  return spawnSync(process.execPath, [manifestScript, ...args], { cwd: dir, encoding: 'utf8' });
}

const PLANNED_PART = { id: 'watch-list', name: 'Watch list', status: 'planned', conceptRef: 'specs/context/holyarrs/concept/feature-01.md', notes: 'A made-up note' };

test('a planned id inserted in components.json fails the manifest check', (t) => {
  const dir = makeManifestRoot(t, { parts: [PLANNED_PART] });
  const applied = runManifest(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  // The clean tree passes: the id stands only in planned.json and planned.md.
  const clean = runManifest(dir, ['--check']);
  assert.equal(clean.status, 0, clean.stderr + clean.stdout);
  assert.deepEqual(loadPlannedIds(dir), ['watch-list']);
  // A hand edit smuggles the id into the manifest on disk.
  const manifestPath = join(dir, 'design-system/components.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  manifest.description = 'watch-list';
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  const leaked = runManifest(dir, ['--check']);
  assert.equal(leaked.status, 1);
  assert.match(leaked.stderr, /planned id leaked watch-list in design-system\/components\.json/);
});

test('a planned id inserted in pages/pages.json fails the page check', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'check-version-pages-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  put(dir, 'app/frontend/src/routes/(home)/+page.svelte', '<!-- home -->\n');
  for (const name of SHOTS) put(dir, `design-system/pages/home/screenshots/${name}`, 'png\n');
  const pages = {
    description: 'fit',
    holyarrsVersion: '1.4.26',
    pages: [{ folder: 'home', name: 'Home', route: '/', code: ['(home)/*.svelte'], screenshots: [...SHOTS] }],
  };
  put(dir, 'design-system/pages/pages.json', JSON.stringify(pages, null, 2) + '\n');
  put(dir, 'design-system/planned.json', JSON.stringify({ parts: [PLANNED_PART] }));
  const runPages = () => spawnSync(process.execPath, [pagesScript, '--root', dir], { encoding: 'utf8' });
  const clean = runPages();
  assert.equal(clean.status, 0, clean.stderr + clean.stdout);
  const manifestPath = join(dir, 'design-system/pages/pages.json');
  const leakedPages = JSON.parse(readFileSync(manifestPath, 'utf8'));
  leakedPages.description = 'watch-list';
  writeFileSync(manifestPath, JSON.stringify(leakedPages, null, 2) + '\n');
  const leaked = runPages();
  assert.equal(leaked.status, 1);
  assert.match(leaked.stdout, /planned id leaked watch-list in design-system\/pages\/pages\.json/);
});

test('the gate wording names the id and the manifest file', () => {
  assert.equal(
    plannedLeakMessage('watch-list', 'design-system/components.json'),
    'planned id leaked watch-list in design-system/components.json',
  );
});

test('renderPlannedMd generates the table from the parts', () => {
  const md = renderPlannedMd({ parts: [PLANNED_PART] });
  assert.ok(md.startsWith('# Planned parts\n'));
  assert.ok(md.includes('| Id | Name | Status | Concept ref | Notes |\n'));
  assert.ok(
    md.includes('| watch-list | Watch list | planned | specs/context/holyarrs/concept/feature-01.md | A made-up note |\n'),
  );
  assert.ok(!md.includes('No part is planned yet.'));
  const empty = renderPlannedMd({ parts: [] });
  assert.ok(empty.endsWith('No part is planned yet.\n'));
});

test('a stale planned.md fails the check and --apply rewrites it', (t) => {
  const dir = makeManifestRoot(t, { parts: [PLANNED_PART] });
  put(dir, 'design-system/planned.md', '# Planned parts\n\nStale hand text.\n');
  const stale = runManifest(dir, ['--check']);
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /manifest check: stale design-system\/planned\.md/);
  const applied = runManifest(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  assert.match(applied.stdout, /manifest: wrote design-system\/planned\.md/);
  const md = readFileSync(join(dir, 'design-system/planned.md'), 'utf8');
  assert.equal(md, renderPlannedMd({ parts: [PLANNED_PART] }));
  const clean = runManifest(dir, ['--check']);
  assert.equal(clean.status, 0, clean.stderr + clean.stdout);
});

test('a tree without planned.md and without parts is not failed by the sync', (t) => {
  const dir = makeManifestRoot(t, { parts: [] });
  const applied = runManifest(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  assert.equal(applied.stdout, 'manifest: wrote design-system/components.json (2 components, 1 internals)\n');
  const clean = runManifest(dir, ['--check']);
  assert.equal(clean.status, 0, clean.stderr + clean.stdout);
});
