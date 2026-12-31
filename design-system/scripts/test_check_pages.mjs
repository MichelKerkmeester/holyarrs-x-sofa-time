// Tests for design-system/scripts/check-pages.mjs. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_check_pages.mjs
//
// Every test builds a small fixture tree under os.tmpdir() with its own
// routes and page manifest, then runs the script with --root <dir>. Nothing
// here writes into the source tree. The read-only test hashes the whole
// fixture before and after the run.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { deriveName, globToRegExp, matchFiles, walkRoutes } from './check-pages.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(scriptDir, 'check-pages.mjs');

const SHOTS = ['desktop-light.png', 'desktop-dark.png', 'phone-light.png', 'phone-dark.png'];

function runCli(root, args = []) {
  return spawnSync(process.execPath, [scriptPath, '--root', root, ...args], { encoding: 'utf8' });
}

function put(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

// A route directory with its +page.svelte and any extra files.
function putRoute(root, dir, files = []) {
  put(root, `app/frontend/src/routes/${dir}/+page.svelte`, '<!-- page -->\n');
  for (const f of files) put(root, `app/frontend/src/routes/${dir}/${f}`, '// code\n');
}

// A page folder with its four real pictures.
function putPage(root, folder) {
  for (const name of SHOTS) put(root, `design-system/pages/${folder}/screenshots/${name}`, 'png\n');
}

function entry(folder, route, code, name = null) {
  return {
    folder,
    name: name ?? folder.split('/').pop(),
    route,
    code: code ?? [`${folder}/*.svelte`],
    screenshots: [...SHOTS],
  };
}

function putManifest(root, pages) {
  put(root, 'design-system/pages/pages.json', JSON.stringify({ description: 'fit', holyarrsVersion: '1.4.26', pages }, null, 2) + '\n');
}

function makeRoot(pages, routes) {
  const root = mkdtempSync(join(tmpdir(), 'check-pages-'));
  for (const [dir, files] of Object.entries(routes)) putRoute(root, dir, files);
  for (const p of pages) putPage(root, p.folder);
  putManifest(root, pages);
  return root;
}

function snapshot(dir) {
  const hash = createHash('sha256');
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(d, entry.name);
      hash.update(entry.name);
      if (entry.isDirectory()) walk(path);
      else hash.update(readFileSync(path));
    }
  };
  walk(dir);
  return hash.digest('hex');
}

// A tree with four routes: the root group folder, a plain page, a nested
// page and a dynamic page with literal brackets.
function standardRoot() {
  return makeRoot(
    [
      entry('home', '/', ['(home)/*.svelte']),
      entry('settings', '/settings', ['settings/*.svelte']),
      entry('settings/account', '/settings/account', ['settings/account/*.svelte']),
      entry('title/[kind]/[tmdb]', '/title/[kind]/[tmdb]', ['title/[kind]/[tmdb]/*.svelte']),
    ],
    {
      '(home)': [],
      settings: [],
      'settings/account': [],
      'title/[kind]/[tmdb]': [],
    },
  );
}

test('matching tree prints routes R pages P ok and exits 0', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = runCli(root);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, 'routes 4 pages 4 ok\n');
});

test('check mode writes nothing', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const before = snapshot(root);
  const run = runCli(root);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(snapshot(root), before);
});

test('a missing route fails and names the route', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  manifest.pages = manifest.pages.filter((p) => p.route !== '/settings/account');
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /missing route \/settings\/account/);
  assert.match(run.stdout, /routes 4 pages 3 issues 1/);
});

test('a stale entry fails and names the route', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  putPage(root, 'old');
  manifest.pages.push(entry('old', '/old', ['settings/*.svelte']));
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /stale route \/old/);
});

test('a folder that contradicts its route fails', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  const account = manifest.pages.find((p) => p.route === '/settings/account');
  account.folder = 'settings/other';
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /folder settings\/other does not match route \/settings\/account, expected settings\/account/);
});

test('duplicate folders and routes fail', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  const copy = { ...manifest.pages[1], name: 'Copy' };
  manifest.pages.push(copy);
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /duplicate folder settings/);
  assert.match(run.stdout, /duplicate route \/settings/);
});

test('an empty pattern list fails', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  manifest.pages[1].code = [];
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /page settings has empty code patterns/);
});

test('two pages with one name fail and name both folders', (t) => {
  const root = makeRoot([entry('one', '/one', null, 'Same'), entry('two', '/two', null, 'Same')], { one: [], two: [] });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r = runCli(root);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /duplicate name Same \(one, two\)/);
});

test('a code file that no pattern names fails, a test file does not', (t) => {
  const root = makeRoot([entry('one', '/one')], { one: ['+page.ts', 'part.test.ts'] });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r = runCli(root);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /no code pattern names one\/\+page\.ts \(one\)/);
  assert.doesNotMatch(r.stdout, /part\.test\.ts/);
});

test('a pattern with no matching file fails', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  manifest.pages[1].code = ['nope/*.svelte'];
  manifest.pages[2].screenshots = ['missing.png'];
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /no file matches code pattern nope\/\*\.svelte \(settings\)/);
  assert.match(run.stdout, /no file matches screenshots pattern missing\.png \(settings\/account\)/);
});

test('a test file never satisfies a code pattern', (t) => {
  const root = makeRoot(
    [entry('alpha', '/alpha', ['alpha/*.ts'])],
    { alpha: ['only.test.ts'] },
  );
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /no file matches code pattern alpha\/\*\.ts \(alpha\)/);
});

test('a banned word in a name is reported', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  manifest.pages[1].name = 'Collections';
  putManifest(root, manifest.pages);
  const run = runCli(root);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /banned word "Collections" in the name of settings/);
});

test('a bad flag exits 2', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = runCli(root, ['--nope']);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /usage:/);
});

test('a missing manifest exits 2', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'check-pages-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  putRoute(root, 'alpha');
  const run = runCli(root);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /cannot read design-system\/pages\/pages\.json/);
});

test('--write keeps the hand-set name and patterns and adds a new route', (t) => {
  const root = makeRoot(
    [entry('alpha', '/alpha', ['alpha/*.ts', 'alpha/+*.svelte'], 'Renamed page')],
    { alpha: ['helper.ts'], beta: [] },
  );
  t.after(() => rmSync(root, { recursive: true, force: true }));
  putPage(root, 'beta');
  const run = runCli(root, ['--write']);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.equal(run.stdout, 'routes 2 pages 2 written\n');
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  assert.deepEqual(
    manifest.pages.map((p) => p.route),
    ['/alpha', '/beta'],
  );
  const alpha = manifest.pages[0];
  assert.equal(alpha.name, 'Renamed page');
  assert.deepEqual(alpha.code, ['alpha/*.ts', 'alpha/+*.svelte']);
  const beta = manifest.pages[1];
  assert.equal(beta.name, 'Beta');
  assert.deepEqual(beta.code, ['beta/*.svelte']);
  assert.deepEqual(beta.screenshots, SHOTS);
});

test('--write reports a derived name with a banned word and still writes', (t) => {
  const root = makeRoot([], { 'library/collections/[id]': [] });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  putPage(root, 'library/collections/[id]');
  const run = runCli(root, ['--write']);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /banned word "Collections" in the name of library\/collections\/\[id\]/);
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  assert.equal(manifest.pages.length, 1);
  assert.equal(manifest.pages[0].route, '/library/collections/[id]');
});

test('--write is idempotent on a hand-fixed tree', (t) => {
  const root = makeRoot([], { 'library/collections/[id]': [] });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  putPage(root, 'library/collections/[id]');
  assert.equal(runCli(root, ['--write']).status, 1);
  const file = join(root, 'design-system/pages/pages.json');
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  manifest.pages[0].name = 'Collection';
  writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
  const run = runCli(root, ['--write']);
  assert.equal(run.status, 0, run.stdout);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).pages[0].name, 'Collection');
});

test('the walk maps groups, the root and brackets', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const walked = walkRoutes(root);
  assert.deepEqual(
    walked.map((w) => [w.route, w.folder, w.dir]),
    [
      ['/', 'home', '(home)'],
      ['/settings', 'settings', 'settings'],
      ['/settings/account', 'settings/account', 'settings/account'],
      ['/title/[kind]/[tmdb]', 'title/[kind]/[tmdb]', 'title/[kind]/[tmdb]'],
    ],
  );
});

test('the glob matcher keeps brackets literal and * inside one segment', () => {
  assert.equal(globToRegExp('settings/*.svelte').test('settings/+page.svelte'), true);
  assert.equal(globToRegExp('settings/*.svelte').test('settings/account/+page.svelte'), false);
  assert.equal(globToRegExp('settings/*.svelte').test('settings/(home)/Embed.svelte'), false);
  assert.equal(globToRegExp('title/[kind]/[tmdb]/*.svelte').test('title/[kind]/[tmdb]/+page.svelte'), true);
  assert.equal(globToRegExp('title/[kind]/[tmdb]/*.svelte').test('title/x/y/+page.svelte'), false);
  assert.equal(globToRegExp('(home)/*.ts').test('(home)/home-disk.svelte.ts'), true);
  assert.equal(globToRegExp('a/**/b').test('a/b'), true);
  assert.equal(globToRegExp('a/**/b').test('a/x/y/b'), true);
  assert.equal(globToRegExp('**/a').test('x/y/a'), true);
});

test('matchFiles skips test files for code patterns', () => {
  const files = ['a/+page.svelte', 'a/x.test.ts', 'a/y.ts'];
  assert.deepEqual(matchFiles('a/*.ts', files, { skipTest: true }), ['a/y.ts']);
  assert.deepEqual(matchFiles('a/*.ts', files), ['a/x.test.ts', 'a/y.ts']);
});

test('deriveName takes the last fixed segment in sentence case', () => {
  assert.equal(deriveName('/downloads/turned-down'), 'Turned down');
  assert.equal(deriveName('/'), 'Home');
  assert.equal(deriveName('/title/[kind]/[tmdb]'), 'Title');
  assert.equal(deriveName('/library/collections/[id]'), 'Collections');
  assert.equal(deriveName('/add-ons'), 'Add ons');
});
