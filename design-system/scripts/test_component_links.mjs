// Tests for design-system/scripts/component-links.mjs. Run from the root of
// the repository:
//
//   node --test design-system/scripts/test_component_links.mjs
//
// Every test builds a small fixture tree under os.tmpdir() with its own
// manifests, routes and pictures, then runs the script with --root <dir>.
// Nothing here writes into the source tree. The read-only test hashes the
// whole fixture before and after the run. The --older tests build a temp git
// repository with two commits.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  existsSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(scriptDir, 'component-links.mjs');

const SHOTS = ['desktop-light.png', 'desktop-dark.png', 'phone-light.png', 'phone-dark.png'];

function runCli(root, args = []) {
  return spawnSync(process.execPath, [scriptPath, '--root', root, ...args], { encoding: 'utf8' });
}

function put(root, rel, content) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

function putLink(root, rel, target) {
  const abs = join(root, rel);
  mkdirSync(dirname(abs), { recursive: true });
  symlinkSync(target, abs);
}

function snapshot(dir) {
  const hash = createHash('sha256');
  const walk = (d) => {
    for (const entry of readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(d, entry.name);
      hash.update(entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isSymbolicLink()) hash.update('link:' + readlinkSync(path));
      else hash.update(readFileSync(path));
    }
  };
  walk(dir);
  return hash.digest('hex');
}

function pageEntry(folder, route, code) {
  return { folder, name: folder.split('/').pop(), route, code, screenshots: [...SHOTS] };
}

// The standard fixture: one part with its source, two pages where one route
// sits below the other, and real pictures for both pages.
function standardRoot(options = {}) {
  const { partPicture = true, partReadme = true, guide = false } = options;
  const root = mkdtempSync(join(tmpdir(), 'component-links-'));
  put(root, 'app/frontend/src/routes/settings/+page.svelte', '<!-- settings -->\n');
  put(root, 'app/frontend/src/routes/settings/account/+page.svelte', '<!-- account -->\n');
  put(root, 'app/frontend/src/lib/ui/Button.svelte', '<!-- button -->\n');
  put(
    root,
    'design-system/components.json',
    JSON.stringify({
      components: [
        {
          name: 'Button',
          file: 'app/frontend/src/lib/ui/Button.svelte',
          page: 'design-system/components/atoms/button/README.md',
          layer: 'atoms',
          gallery: 'button',
        },
      ],
    }),
  );
  put(root, 'design-system/components/atoms/README.md', '# Atoms\n');
  if (partReadme) put(root, 'design-system/components/atoms/button/README.md', '# Button\n');
  if (partPicture) put(root, 'design-system/components/atoms/button/button.png', 'png\n');
  put(
    root,
    'design-system/pages/pages.json',
    JSON.stringify({
      description: 'fit',
      holyarrsVersion: '1.4.26',
      pages: [
        pageEntry('settings', '/settings', ['settings/*.svelte']),
        pageEntry('settings/account', '/settings/account', ['settings/account/*.svelte']),
      ],
    }),
  );
  for (const folder of ['settings', 'settings/account']) {
    for (const name of SHOTS) put(root, `design-system/pages/${folder}/screenshots/${name}`, 'png\n');
  }
  if (guide) put(root, 'design-system/pages/README.md', '# Pages\n');
  return root;
}

test('--apply builds the tree and --check passes', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 0, applied.stdout + applied.stderr);
  assert.match(applied.stdout, /applied [1-9]\d* changes/);
  const checked = runCli(root, ['--check']);
  assert.equal(checked.status, 0, checked.stdout);
  assert.equal(checked.stdout, 'links ok\n');
  // Part link: relative and exact.
  const partLink = join(root, 'design-system/components/atoms/button/Button.svelte');
  assert.equal(readlinkSync(partLink), '../../../../app/frontend/src/lib/ui/Button.svelte');
  // Page link: relative and exact, and the lower route gets no link above.
  const pageLink = join(root, 'design-system/pages/settings/code/+page.svelte');
  assert.equal(readlinkSync(pageLink), '../../../../app/frontend/src/routes/settings/+page.svelte');
  assert.equal(existsSync(join(root, 'design-system/pages/settings/code/account')), false);
  // The skeleton page README and the generated lists exist.
  const readme = readFileSync(join(root, 'design-system/pages/settings/README.md'), 'utf8');
  assert.match(readme, /^---\ntitle: "settings"\ndescription: /);
  assert.match(readme, /route: "\/settings"/);
  assert.match(readme, /## What you can do/);
  const codeList = readFileSync(join(root, 'design-system/pages/settings/code/README.md'), 'utf8');
  assert.match(codeList, /<!-- component-pages:folder-list:start -->\n- \[\+page\.svelte\]\(\+page\.svelte\)\n<!-- component-pages:folder-list:end -->/);
  const shotList = readFileSync(join(root, 'design-system/pages/settings/screenshots/README.md'), 'utf8');
  assert.match(shotList, /- \[desktop-light\.png\]\(desktop-light\.png\)/);
  const guide = readFileSync(join(root, 'design-system/pages/README.md'), 'utf8');
  assert.match(guide, /- \[settings\]\(settings\/README\.md\): `\/settings`/);
});

test('--apply is idempotent', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const again = runCli(root, ['--apply']);
  assert.equal(again.status, 0, again.stdout);
  assert.equal(again.stdout, 'applied 0 changes\n');
});

test('--check writes nothing', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const before = snapshot(root);
  const run = runCli(root, ['--check']);
  assert.equal(run.status, 0, run.stdout);
  assert.equal(snapshot(root), before);
});

test('a missing part picture fails and names the file', (t) => {
  const root = standardRoot({ partPicture: false });
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const run = runCli(root, ['--check']);
  assert.equal(run.status, 1);
  assert.equal(run.stdout, 'design-system/components/atoms/button/button.png: missing picture\n');
});

test('a README or a picture reached through a link fails', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  rmSync(join(root, 'design-system/components/atoms/button/README.md'));
  put(root, 'design-system/components/atoms/button/real.md', '# Button\n');
  putLink(root, 'design-system/components/atoms/button/README.md', 'real.md');
  rmSync(join(root, 'design-system/pages/settings/screenshots/desktop-light.png'));
  put(root, 'design-system/pages/settings/screenshots/real.png', 'png\n');
  putLink(root, 'design-system/pages/settings/screenshots/desktop-light.png', 'real.png');
  const run = runCli(root, ['--check']);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /design-system\/components\/atoms\/button\/README\.md: README is a link/);
  assert.match(run.stdout, /design-system\/pages\/settings\/screenshots\/desktop-light\.png: picture is a link/);
});

test('a real file where a link belongs is replaced only when its text is the target', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // Git without symlink support writes the target path as the file text.
  put(root, 'design-system/pages/settings/code/+page.svelte', '../../../../app/frontend/src/routes/settings/+page.svelte');
  const before = runCli(root, ['--check']);
  assert.equal(before.status, 1);
  assert.match(before.stdout, /design-system\/pages\/settings\/code\/\+page\.svelte: real file where a link belongs/);
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 0, applied.stdout);
  assert.equal(readlinkSync(join(root, 'design-system/pages/settings/code/+page.svelte')), '../../../../app/frontend/src/routes/settings/+page.svelte');
  // A real file with other text is kept and reported.
  rmSync(join(root, 'design-system/pages/settings/account/code/+page.svelte'));
  put(root, 'design-system/pages/settings/account/code/+page.svelte', 'hand written\n');
  const second = runCli(root, ['--apply']);
  assert.equal(second.status, 1);
  assert.match(second.stdout, /design-system\/pages\/settings\/account\/code\/\+page\.svelte: real file where a link belongs/);
  assert.equal(readFileSync(join(root, 'design-system/pages/settings/account/code/+page.svelte'), 'utf8'), 'hand written\n');
});

test('a wrong link is repaired and a broken link fails', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const link = join(root, 'design-system/components/atoms/button/Button.svelte');
  rmSync(link);
  putLink(root, 'design-system/components/atoms/button/Button.svelte', '../../../../app/frontend/src/lib/ui/Other.svelte');
  const wrong = runCli(root, ['--check']);
  assert.equal(wrong.status, 1);
  assert.match(wrong.stdout, /link points to \.\.\/\.\.\/\.\.\/\.\.\/app\/frontend\/src\/lib\/ui\/Other\.svelte, expected/);
  assert.equal(runCli(root, ['--apply']).status, 0);
  assert.equal(readlinkSync(link), '../../../../app/frontend/src/lib/ui/Button.svelte');
  // A link whose source is gone fails as broken.
  rmSync(join(root, 'app/frontend/src/lib/ui/Button.svelte'));
  const broken = runCli(root, ['--check']);
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /Button\.svelte: source app\/frontend\/src\/lib\/ui\/Button\.svelte does not exist/);
});

test('an orphan picture and a page without pictures fail', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  put(root, 'design-system/pages/settings/screenshots/old capture.png', 'png\n');
  for (const name of SHOTS) rmSync(join(root, `design-system/pages/settings/account/screenshots/${name}`));
  const run = runCli(root, ['--check']);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /design-system\/pages\/settings\/screenshots\/old capture\.png: picture matches no screenshots pattern/);
  assert.match(run.stdout, /design-system\/pages\/settings\/account\/screenshots: no real picture matches the screenshots patterns/);
});

test('a bare page folder gets a skeleton and a pure parent gets none', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // settings is a page and a parent. account holds only the page below it in
  // this fixture variant, so a README there must fail.
  const run = runCli(root, ['--apply']);
  assert.equal(run.status, 0, run.stdout);
  assert.equal(existsSync(join(root, 'design-system/pages/settings/README.md')), true);
  // A pure parent folder: title holds only the dynamic page below it.
  put(root, 'app/frontend/src/routes/title/[kind]/[tmdb]/+page.svelte', '<!-- title -->\n');
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pages/pages.json'), 'utf8'));
  manifest.pages.push(pageEntry('title/[kind]/[tmdb]', '/title/[kind]/[tmdb]', ['title/[kind]/[tmdb]/*.svelte']));
  writeFileSync(join(root, 'design-system/pages/pages.json'), JSON.stringify(manifest, null, 2) + '\n');
  for (const name of SHOTS) put(root, `design-system/pages/title/[kind]/[tmdb]/screenshots/${name}`, 'png\n');
  assert.equal(runCli(root, ['--apply']).status, 0);
  assert.equal(existsSync(join(root, 'design-system/pages/title/README.md')), false);
  assert.equal(existsSync(join(root, 'design-system/pages/title/[kind]/README.md')), false);
  put(root, 'design-system/pages/title/README.md', '# Title\n');
  const checked = runCli(root, ['--check']);
  assert.equal(checked.status, 1);
  assert.match(checked.stdout, /design-system\/pages\/title\/README\.md: README in a folder that holds only subfolders/);
});

test('a missing page README fails before apply and is created by apply', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const before = runCli(root, ['--check']);
  assert.equal(before.status, 1);
  assert.match(before.stdout, /design-system\/pages\/settings\/README\.md: missing README/);
  assert.equal(runCli(root, ['--apply']).status, 0);
  assert.equal(existsSync(join(root, 'design-system/pages/settings/README.md')), true);
});

test('duplicate folders fail check and stop apply before any write', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'design-system/pages/pages.json');
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  manifest.pages.push({ ...manifest.pages[0], name: 'Copy' });
  writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
  const before = snapshot(root);
  const checked = runCli(root, ['--check']);
  assert.equal(checked.status, 1);
  assert.match(checked.stdout, /duplicate folder settings/);
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 1);
  assert.match(applied.stdout, /duplicate folder settings/);
  assert.equal(snapshot(root), before);
});

test('a stale generated list is repaired and hand prose outside the markers stays', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const file = join(root, 'design-system/pages/settings/code/README.md');
  const text = readFileSync(file, 'utf8');
  writeFileSync(file, text.replace('- [+page.svelte](+page.svelte)', '- [stale.svelte](stale.svelte)') + '\nHand note stays.\n');
  const stale = runCli(root, ['--check']);
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /design-system\/pages\/settings\/code\/README\.md: stale generated list/);
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 0, applied.stdout);
  const repaired = readFileSync(file, 'utf8');
  assert.match(repaired, /Hand note stays\./);
  assert.match(repaired, /- \[\+page\.svelte\]\(\+page\.svelte\)/);
  assert.equal(runCli(root, ['--check']).status, 0);
});

test('a hand-written page README is never overwritten', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  put(root, 'design-system/pages/settings/README.md', '# My own words\n\nHand written prose stays.\n');
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 0, applied.stdout);
  assert.equal(readFileSync(join(root, 'design-system/pages/settings/README.md'), 'utf8'), '# My own words\n\nHand written prose stays.\n');
});

test('apply removes a stale link and keeps a real file in the code folder', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  putLink(root, 'design-system/pages/settings/code/old.svelte', '../../../../../app/frontend/src/routes/settings/+page.svelte');
  put(root, 'design-system/pages/settings/code/note.txt', 'keep me\n');
  const applied = runCli(root, ['--apply']);
  assert.equal(applied.status, 0, applied.stdout);
  assert.equal(existsSync(join(root, 'design-system/pages/settings/code/old.svelte')), false);
  assert.equal(readFileSync(join(root, 'design-system/pages/settings/code/note.txt'), 'utf8'), 'keep me\n');
  const checked = runCli(root, ['--check']);
  assert.equal(checked.status, 1);
  assert.match(checked.stdout, /design-system\/pages\/settings\/code\/note\.txt: real file matches no code pattern/);
  assert.doesNotMatch(checked.stdout, /old\.svelte/);
});

test('a page code folder links only the files directly in its route folder', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--apply']).status, 0);
  const dir = join(root, 'design-system/pages/settings/code');
  assert.deepEqual(readdirSync(dir).sort(), ['+page.svelte', 'README.md']);
  assert.equal(readlinkSync(join(dir, '+page.svelte')), '../../../../app/frontend/src/routes/settings/+page.svelte');
  const accountDir = join(root, 'design-system/pages/settings/account/code');
  assert.deepEqual(readdirSync(accountDir).sort(), ['+page.svelte', 'README.md']);
  assert.equal(readlinkSync(join(accountDir, '+page.svelte')), '../../../../../app/frontend/src/routes/settings/account/+page.svelte');
});

test('a bad flag exits 2 and a missing manifest exits 2', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  assert.equal(runCli(root, ['--nope']).status, 2);
  assert.equal(runCli(root, ['--check', '--apply']).status, 2);
  const empty = mkdtempSync(join(tmpdir(), 'component-links-'));
  t.after(() => rmSync(empty, { recursive: true, force: true }));
  const run = runCli(empty, ['--check']);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /cannot read design-system\/components\.json/);
});

// The --older tests build a real git repository with fixed commit dates.
function git(root, args, env = {}) {
  return spawnSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
}

function commitAll(root, date) {
  git(root, ['add', '-A']);
  const run = git(root, ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-m', 'commit'], {
    GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_DATE: date,
  });
  assert.equal(run.status, 0, run.stderr);
}

function gitRoot() {
  const root = mkdtempSync(join(tmpdir(), 'component-links-git-'));
  assert.equal(git(root, ['init', '-q']).status, 0);
  put(root, 'app/frontend/src/routes/x/+page.svelte', '<!-- x -->\n');
  put(root, 'design-system/pages/x/screenshots/desktop-light.png', 'png one\n');
  put(
    root,
    'design-system/pictures.json',
    JSON.stringify({
      sourceSets: { s1: ['app/frontend/src/routes/x/+page.svelte'] },
      pictures: [{ kind: 'page', name: 'x', route: '/x', file: 'pages/x/screenshots/desktop-light.png', sources: 's1' }],
    }),
  );
  return root;
}

test('--older lists a picture whose code changed after its bytes', (t) => {
  const root = gitRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  commitAll(root, '2026-01-01T00:00:00Z');
  put(root, 'app/frontend/src/routes/x/+page.svelte', '<!-- x changed -->\n');
  commitAll(root, '2026-01-05T00:00:00Z');
  const run = runCli(root, ['--older']);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(
    run.stdout,
    'picture design-system/pages/x/screenshots/desktop-light.png drawn 2026-01-01, code changed 2026-01-05\n',
  );
});

test('--older prints no older pictures on a fresh capture', (t) => {
  const root = gitRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  commitAll(root, '2026-01-01T00:00:00Z');
  const run = runCli(root, ['--older']);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, 'no older pictures\n');
});

test('--older reports an untracked picture and exits 0', (t) => {
  const root = gitRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/pictures.json'), 'utf8'));
  manifest.pictures.push({ kind: 'page', name: 'x', route: '/x', file: 'pages/x/screenshots/phone-light.png', sources: 's1' });
  writeFileSync(join(root, 'design-system/pictures.json'), JSON.stringify(manifest, null, 2) + '\n');
  commitAll(root, '2026-01-01T00:00:00Z');
  // The second picture is written after the commit, so git never saw it.
  put(root, 'design-system/pages/x/screenshots/phone-light.png', 'png three\n');
  const run = runCli(root, ['--older']);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /picture design-system\/pages\/x\/screenshots\/phone-light\.png not yet committed/);
});

test('--older exits 2 outside a git work tree', (t) => {
  const root = standardRoot();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = runCli(root, ['--older']);
  assert.equal(run.status, 2);
  assert.match(run.stderr, /not a git work tree/);
});
