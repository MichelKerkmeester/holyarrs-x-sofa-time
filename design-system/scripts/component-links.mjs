// Checks and repairs the folder links of the design system. Run it from the
// root of the repository:
//
//   node design-system/scripts/component-links.mjs [--check | --apply | --older] [--root <dir>]
//
// With no flag the script behaves like --check. It reads
// design-system/components.json and design-system/pages/pages.json and
// compares the tree with what they name. READMEs and pictures must be real
// files. Code stands as a relative symlink to its source file. The generated
// lists sit between component-pages:folder-list markers, and hand prose
// outside the markers is never rewritten. One line prints per fault and the
// exit code is 1. On success --check prints "links ok".
//
// --apply creates what is missing and repairs links and generated lists. It
// never deletes a real file, never overwrites a hand-written README and never
// writes a picture. A real file where a link belongs is replaced only when
// its text equals the link target, which is how git writes a link on a system
// without symlink support. It prints "applied <N> changes" and exits 0, or
// exits 1 when a fault needs a person.
//
// --older reads git history. It lists every committed picture whose source
// files changed after the commit that first held the present picture bytes,
// as "picture <path> drawn <date>, code changed <date>". A pure rename keeps
// the older date. Untracked pictures are reported as not yet committed. It
// prints "no older pictures" when none is older and exits 0. It exits 2 when
// git is missing or the root is not a work tree.
//
// Exit codes: 0 ok, 1 any fault, 2 bad argument, unreadable manifest or
// missing git. No count of parts, pages or pictures is fixed in this file.

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { MarkerError, marker, spliceBlocks } from './component-pages.mjs';
import { sourcesOf } from './capture-screenshots.mjs';
import {
  PAGES_REL,
  ROUTES_REL,
  UsageError,
  listFiles,
  loadPages,
  matchFiles,
  structIssues,
} from './check-pages.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const COMPONENTS_REL = 'design-system/components.json';
const PICTURES_REL = 'design-system/pictures.json';
const PAGES_GUIDE_REL = 'design-system/pages/README.md';
const USAGE = 'usage: node design-system/scripts/component-links.mjs [--check | --apply | --older] [--root <dir>]';

function posix(p) {
  return p.split(sep).join('/');
}

function isSymlink(abs) {
  try {
    return lstatSync(abs).isSymbolicLink();
  } catch {
    return false;
  }
}

function isRealFile(abs) {
  try {
    return lstatSync(abs).isFile();
  } catch {
    return false;
  }
}

// Every entry under dir, recursive, symlinks included and marked. The shape
// of a folder matters here, so a plain file list is not enough.
function listEntries(dir) {
  const out = [];
  const walk = (d, prefix) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const name = prefix ? prefix + '/' + e.name : e.name;
      const full = join(d, e.name);
      if (e.isDirectory()) walk(full, name);
      else out.push({ name, full, symlink: e.isSymbolicLink(), file: e.isFile() });
    }
  };
  walk(dir, '');
  return out;
}

function loadComponents(root) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(root, COMPONENTS_REL), 'utf8'));
  } catch {
    throw new UsageError(`component-links: cannot read ${COMPONENTS_REL}`);
  }
  if (!data || !Array.isArray(data.components)) {
    throw new UsageError(`component-links: no components array in ${COMPONENTS_REL}`);
  }
  for (const c of data.components) {
    for (const field of ['name', 'file', 'page', 'layer', 'gallery']) {
      if (typeof c[field] !== 'string' || c[field] === '') {
        throw new UsageError(`component-links: bad ${field} in the manifest entry of ${c.name ?? 'unknown part'}`);
      }
    }
  }
  return data.components;
}

// The wanted state of the tree, computed from the two manifests and the
// source files. Nothing here touches the disk for writing.
export function buildModel(root, components, pages) {
  const routeFiles = listFiles(join(root, ROUTES_REL));
  const parts = components.map((c) => {
    const folder = posix(dirname(c.page));
    const link = `${folder}/${basename(c.file)}`;
    return {
      name: c.name,
      folder,
      readme: `${folder}/README.md`,
      picture: `${folder}/${c.gallery}.png`,
      link,
      source: c.file,
      relTarget: posix(relative(join(root, folder), join(root, c.file))),
    };
  });
  const layers = [...new Set(components.map((c) => c.layer))].sort().map((layer) => ({
    layer,
    readme: `design-system/components/${layer}/README.md`,
  }));
  const pageModels = pages.map((p) => {
    const folder = `design-system/pages/${p.folder}`;
    const codeDir = `${folder}/code`;
    const shotsDir = `${folder}/screenshots`;
    const sources = new Map();
    for (const pattern of p.code ?? []) {
      for (const f of matchFiles(pattern, routeFiles, { skipTest: true })) {
        const name = basename(f);
        if (sources.has(name) && sources.get(name) !== f) sources.set(name, null);
        else if (!sources.has(name)) sources.set(name, f);
      }
    }
    const links = [];
    const collisions = [];
    for (const [name, f] of [...sources.entries()].sort()) {
      if (f === null) {
        collisions.push(name);
        continue;
      }
      links.push({
        name,
        link: `${codeDir}/${name}`,
        source: posix(join(ROUTES_REL, f)),
        relTarget: posix(relative(join(root, codeDir), join(root, ROUTES_REL, f))),
      });
    }
    const shotEntries = listEntries(join(root, shotsDir));
    const patterns = p.screenshots ?? [];
    const matched = shotEntries.filter((e) => patterns.some((pat) => matchFiles(pat, [e.name]).length > 0));
    const pictures = matched.filter((e) => e.file).map((e) => e.name).sort();
    return {
      folder: p.folder,
      name: p.name,
      route: p.route,
      dir: folder,
      readme: `${folder}/README.md`,
      codeDir,
      shotsDir,
      codeReadme: `${codeDir}/README.md`,
      shotsReadme: `${shotsDir}/README.md`,
      links,
      collisions,
      shotEntries,
      shotPatterns: patterns,
      pictures,
      codePatterns: p.code ?? [],
    };
  });
  return { parts, layers, pages: pageModels, routeFiles };
}

// The generated list of one code folder: one link per wanted source file.
export function codeBlockLines(page) {
  return page.links.map((l) => `- [${l.name}](${l.name})`);
}

// The generated list of one screenshots folder: one link per real picture.
export function shotsBlockLines(page) {
  return page.pictures.map((name) => `- [${name}](${name})`);
}

// The generated page list of the pages guide, sorted by route.
export function pageListBlockLines(pages) {
  return [...pages]
    .sort((a, b) => (a.route < b.route ? -1 : a.route > b.route ? 1 : 0))
    .map((p) => `- [${p.name}](${p.folder}/README.md): \`${p.route}\``);
}

// The skeleton of a missing page README. It is written once and never
// overwritten, so the later docs phases replace its prose by hand. The shape
// checker owns the rules this text follows: front matter keys, one picture
// before the first section and the eight page sections in order.
export function pageSkeleton(page) {
  return `---
title: "${page.name}"
description: "${page.name} page of the HolyArrs design system."
route: "${page.route}"
---

# ${page.name}

This page holds the design notes of the ${page.name} screen, which are not written yet.

![${page.name} screen](screenshots/desktop-light.png)

| Fact | Value |
| --- | --- |
| Route | \`${page.route}\` |
| Page folder | \`pages/${page.folder}\` |
| Code links | [code/README.md](code/README.md) |
| Pictures | [screenshots/README.md](screenshots/README.md) |

## What you can do

Not written yet.

## Layout

Not written yet.

## Window width

Not written yet.

## States

Not written yet.

## Rules

Not written yet.

## Keyboard and screen reader

Not written yet.

## Change this page

Not written yet.

## More about this page

Not written yet.
`;
}

// Compares the generated block of one README with the wanted lines. Hand
// prose outside the markers keeps its text, so only the block can go stale.
function generatedFault(rel, abs, block) {
  if (!isRealFile(abs)) return isSymlink(abs) ? `${rel}: README is a link` : `${rel}: missing README`;
  const text = readFileSync(abs, 'utf8');
  const hasMarker = text.split('\n').includes(marker('folder-list', 'start'));
  let next;
  try {
    next = spliceBlocks(text, 'folder-list', block);
  } catch (error) {
    if (error instanceof MarkerError) return `${rel}: ${error.message}`;
    throw error;
  }
  if (next === text) return null;
  return hasMarker ? `${rel}: stale generated list` : `${rel}: missing generated list`;
}

// The faults of one wanted symlink. kind names what the link is for, so the
// line reads well for a part and for a page file.
function linkFaults(root, rel, relTarget, source) {
  const abs = join(root, rel);
  const faults = [];
  if (!existsSync(join(root, source))) {
    faults.push(`${rel}: source ${source} does not exist`);
    return faults;
  }
  if (isSymlink(abs)) {
    const actual = readlinkSync(abs);
    if (actual !== relTarget) faults.push(`${rel}: link points to ${actual}, expected ${relTarget}`);
    else if (!existsSync(join(root, dirname(rel), actual))) faults.push(`${rel}: broken link`);
    return faults;
  }
  if (isRealFile(abs)) faults.push(`${rel}: real file where a link belongs`);
  else faults.push(`${rel}: missing link`);
  return faults;
}

// Every fault of the tree against the model. Writes nothing.
export function checkModel(root, model, pages) {
  const faults = [...structIssues(pages)];
  for (const part of model.parts) {
    if (!isRealFile(join(root, part.readme))) {
      faults.push(isSymlink(join(root, part.readme)) ? `${part.readme}: README is a link` : `${part.readme}: missing README`);
    }
    if (!isRealFile(join(root, part.picture))) {
      faults.push(isSymlink(join(root, part.picture)) ? `${part.picture}: picture is a link` : `${part.picture}: missing picture`);
    }
    faults.push(...linkFaults(root, part.link, part.relTarget, part.source));
  }
  for (const layer of model.layers) {
    if (!isRealFile(join(root, layer.readme))) {
      faults.push(isSymlink(join(root, layer.readme)) ? `${layer.readme}: README is a link` : `${layer.readme}: missing README`);
    }
  }
  for (const page of model.pages) {
    if (!isRealFile(join(root, page.readme))) {
      faults.push(isSymlink(join(root, page.readme)) ? `${page.readme}: README is a link` : `${page.readme}: missing README`);
    }
    for (const name of page.collisions) faults.push(`${page.codeDir}: two sources share the name ${name}`);
    for (const link of page.links) faults.push(...linkFaults(root, link.link, link.relTarget, link.source));
    // A file in the code folder that no pattern wants is a fault, whether it
    // is a real file or a link. Only a person removes a real file.
    let codeEntries = [];
    try {
      codeEntries = readdirSync(join(root, page.codeDir), { withFileTypes: true });
    } catch {
      codeEntries = [];
    }
    const wanted = new Set(page.links.map((l) => l.name));
    for (const e of codeEntries) {
      // The generated README of the folder is wanted on its own rule, so it
      // never counts as a file that no pattern matches.
      if (e.isDirectory() || wanted.has(e.name) || e.name === 'README.md') continue;
      const rel = `${page.codeDir}/${e.name}`;
      if (e.isSymbolicLink()) faults.push(`${rel}: link matches no code pattern`);
      else if (e.isFile()) faults.push(`${rel}: real file matches no code pattern`);
    }
    // Pictures must be real files that a pattern names. A real PNG that no
    // pattern names is an orphan from an older capture.
    let realPictures = 0;
    for (const e of page.shotEntries) {
      const matched = page.shotPatterns.some((pat) => matchFiles(pat, [e.name]).length > 0);
      const rel = `${page.shotsDir}/${e.name}`;
      if (matched && e.symlink) faults.push(`${rel}: picture is a link`);
      else if (matched && e.file) realPictures++;
      else if (!matched && e.file && e.name.endsWith('.png')) faults.push(`${rel}: picture matches no screenshots pattern`);
    }
    if (realPictures === 0) faults.push(`${page.shotsDir}: no real picture matches the screenshots patterns`);
    const codeFault = generatedFault(page.codeReadme, join(root, page.codeReadme), codeBlockLines(page));
    if (codeFault) faults.push(codeFault);
    const shotsFault = generatedFault(page.shotsReadme, join(root, page.shotsReadme), shotsBlockLines(page));
    if (shotsFault) faults.push(shotsFault);
  }
  const guideFault = generatedFault(PAGES_GUIDE_REL, join(root, PAGES_GUIDE_REL), pageListBlockLines(model.pages));
  if (guideFault) faults.push(guideFault);
  // A folder that only holds subfolders needs no README and must not get
  // one, so a stray README there fails the check.
  const required = new Set(['']);
  for (const page of model.pages) {
    required.add(page.folder);
    required.add(`${page.folder}/code`);
    required.add(`${page.folder}/screenshots`);
  }
  for (const e of listEntries(join(root, 'design-system/pages'))) {
    if (e.name.endsWith('/README.md') && !required.has(e.name.slice(0, -'/README.md'.length))) {
      faults.push(`design-system/pages/${e.name}: README in a folder that holds only subfolders`);
    }
  }
  return faults;
}

// Repairs one wanted symlink. Returns 'changed', 'kept' or an issue line.
// A real file is replaced only when its text is the link target itself.
function repairLink(root, rel, relTarget, source) {
  const abs = join(root, rel);
  if (!existsSync(join(root, source))) return `${rel}: source ${source} does not exist`;
  if (isSymlink(abs)) {
    const actual = readlinkSync(abs);
    if (actual === relTarget) return existsSync(join(root, dirname(rel), actual)) ? 'kept' : `${rel}: broken link`;
    rmSync(abs);
    symlinkSync(relTarget, abs);
    return 'changed';
  }
  if (isRealFile(abs)) {
    const text = readFileSync(abs, 'utf8');
    if (text === relTarget || text === relTarget + '\n') {
      rmSync(abs);
      symlinkSync(relTarget, abs);
      return 'changed';
    }
    return `${rel}: real file where a link belongs`;
  }
  if (existsSync(abs)) return `${rel}: real file where a link belongs`;
  mkdirSync(dirname(abs), { recursive: true });
  symlinkSync(relTarget, abs);
  return 'changed';
}

// Writes one generated README. A missing file gets a heading and the marker
// pair. An existing file keeps its hand prose and takes the fresh block. A
// symlink is never written through.
function repairGenerated(root, rel, heading, block) {
  const abs = join(root, rel);
  if (isSymlink(abs)) return `${rel}: README is a link`;
  if (!isRealFile(abs)) {
    if (existsSync(abs)) return `${rel}: README is not a real file`;
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, spliceBlocks(heading + '\n', 'folder-list', block));
    return 'changed';
  }
  const text = readFileSync(abs, 'utf8');
  let next;
  try {
    next = spliceBlocks(text, 'folder-list', block);
  } catch (error) {
    if (error instanceof MarkerError) return `${rel}: ${error.message}`;
    throw error;
  }
  if (next === text) return 'kept';
  writeFileSync(abs, next);
  return 'changed';
}

// Applies every safe repair and returns the issue lines that need a person.
export function applyModel(root, model, pages) {
  const issues = [];
  let changes = 0;
  const tally = (result) => {
    if (result === 'changed') changes++;
    else if (result !== 'kept') issues.push(result);
  };
  for (const part of model.parts) {
    mkdirSync(join(root, part.folder), { recursive: true });
    tally(repairLink(root, part.link, part.relTarget, part.source));
  }
  for (const page of model.pages) {
    mkdirSync(join(root, page.codeDir), { recursive: true });
    mkdirSync(join(root, page.shotsDir), { recursive: true });
    const readmeAbs = join(root, page.readme);
    if (isSymlink(readmeAbs)) {
      issues.push(`${page.readme}: README is a link`);
    } else if (!existsSync(readmeAbs)) {
      writeFileSync(readmeAbs, pageSkeleton(page));
      changes++;
    } else if (!isRealFile(readmeAbs)) {
      issues.push(`${page.readme}: README is not a real file`);
    }
    for (const name of page.collisions) issues.push(`${page.codeDir}: two sources share the name ${name}`);
    for (const link of page.links) tally(repairLink(root, link.link, link.relTarget, link.source));
    // Stale links go, real files stay. A real file is never deleted here.
    const wanted = new Set(page.links.map((l) => l.name));
    let codeEntries = [];
    try {
      codeEntries = readdirSync(join(root, page.codeDir), { withFileTypes: true });
    } catch {
      codeEntries = [];
    }
    for (const e of codeEntries) {
      if (e.isDirectory() || wanted.has(e.name) || !e.isSymbolicLink()) continue;
      rmSync(join(root, page.codeDir, e.name));
      changes++;
    }
    tally(repairGenerated(root, page.codeReadme, '# Code links', codeBlockLines(page)));
    tally(repairGenerated(root, page.shotsReadme, '# Pictures', shotsBlockLines(page)));
  }
  tally(repairGenerated(root, PAGES_GUIDE_REL, '# Pages', pageListBlockLines(model.pages)));
  return { issues, changes };
}

function git(root, args) {
  const run = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  if (run.error) return { error: run.error.message };
  return { status: run.status, stdout: run.stdout ?? '' };
}

function dateOf(ts) {
  return new Date(ts * 1000).toISOString().slice(0, 10);
}

// The commit time that first held the present bytes of one picture. Blocks
// that only rename the file are skipped, so a moved picture keeps its older
// date. ts is null when git never saw the file.
export function pictureCommitTs(root, rel) {
  const run = git(root, ['log', '--follow', '--name-status', '--format=%ct', '--', rel]);
  if (run.error || run.status !== 0) return { error: true };
  const blocks = [];
  let current = null;
  for (const line of run.stdout.split('\n')) {
    const trimmed = line.trim();
    if (/^\d+$/.test(trimmed)) {
      current = { ts: Number(trimmed), statuses: [] };
      blocks.push(current);
    } else if (current && trimmed) {
      current.statuses.push(trimmed);
    }
  }
  if (blocks.length === 0) return { ts: null };
  for (const b of blocks) {
    if (!b.statuses.some((s) => s.startsWith('R100\t'))) return { ts: b.ts };
  }
  return { ts: blocks[blocks.length - 1].ts };
}

// The latest commit time of each file, in chunks so a long source list never
// overflows the command line.
export function sourceCommitTs(root, files) {
  const latest = new Map();
  for (let i = 0; i < files.length; i += 200) {
    const chunk = files.slice(i, i + 200);
    const run = git(root, ['log', '--format=%ct', '--name-only', '--', ...chunk]);
    if (run.error || run.status !== 0) return { error: true };
    let ts = 0;
    for (const line of run.stdout.split('\n')) {
      const trimmed = line.trim();
      if (/^\d+$/.test(trimmed)) ts = Number(trimmed);
      else if (trimmed && ts > 0) latest.set(trimmed, Math.max(latest.get(trimmed) ?? 0, ts));
    }
  }
  return { latest };
}

// The --older run. Returns the exit code and prints through say.
export function runOlder(root, say, complain) {
  const available = git(root, ['--version']);
  if (available.error || available.status !== 0) {
    complain('component-links: git is not available, so --older cannot read history');
    return 2;
  }
  const inside = git(root, ['rev-parse', '--is-inside-work-tree']);
  if (inside.error || inside.status !== 0 || inside.stdout.trim() !== 'true') {
    complain('component-links: the root is not a git work tree, so --older cannot read history');
    return 2;
  }
  let ledger;
  try {
    ledger = JSON.parse(readFileSync(join(root, PICTURES_REL), 'utf8'));
  } catch {
    complain(`component-links: cannot read ${PICTURES_REL}`);
    return 2;
  }
  const entries = Array.isArray(ledger.pictures) ? ledger.pictures : [];
  const sets = ledger.sourceSets ?? {};
  const perEntry = new Map();
  const allSources = new Set();
  for (const e of entries) {
    const sources = sourcesOf(sets, e.sources);
    perEntry.set(e, sources);
    for (const f of sources) allSources.add(f);
  }
  const sourced = sourceCommitTs(root, [...allSources].sort());
  if (sourced.error) {
    complain('component-links: git log failed on the source files');
    return 2;
  }
  let older = 0;
  for (const e of entries) {
    if (typeof e.file !== 'string' || !e.file) continue;
    const rel = posix(join('design-system', e.file));
    const pic = pictureCommitTs(root, rel);
    if (pic.error) {
      complain(`component-links: git log failed on ${rel}`);
      return 2;
    }
    if (pic.ts === null) {
      say(`picture ${rel} not yet committed`);
      continue;
    }
    const codeTs = Math.max(0, ...(perEntry.get(e) ?? []).map((f) => sourced.latest.get(f) ?? 0));
    if (codeTs > pic.ts) {
      say(`picture ${rel} drawn ${dateOf(pic.ts)}, code changed ${dateOf(codeTs)}`);
      older++;
    }
  }
  if (older === 0) say('no older pictures');
  return 0;
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.stdout and opts.stderr capture output.
// Returns the exit code.
export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);
  let root = opts.root ?? resolve(SCRIPT_DIR, '../..');
  let mode = null;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--check' || a === '--apply' || a === '--older') {
      if (mode) {
        complain(USAGE);
        return 2;
      }
      mode = a;
    } else if (a === '--root') {
      const value = args[i + 1];
      if (value === undefined || value.startsWith('--')) {
        complain(USAGE);
        return 2;
      }
      root = resolve(value);
      i++;
    } else if (a.startsWith('--root=')) {
      root = resolve(a.slice('--root='.length));
    } else {
      complain(USAGE);
      return 2;
    }
  }
  if (!mode) mode = '--check';

  if (mode === '--older') return runOlder(root, say, complain);

  let components;
  let data;
  try {
    components = loadComponents(root);
    data = loadPages(root);
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    throw error;
  }
  const model = buildModel(root, components, data.pages);

  if (mode === '--apply') {
    const structural = structIssues(data.pages);
    if (structural.length > 0) {
      for (const line of structural) say(line);
      return 1;
    }
    const { issues, changes } = applyModel(root, model, data.pages);
    for (const line of issues) say(line);
    say(`applied ${changes} changes`);
    return issues.length > 0 ? 1 : 0;
  }

  const faults = checkModel(root, model, data.pages);
  for (const line of faults) say(line);
  if (faults.length > 0) return 1;
  say('links ok');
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
