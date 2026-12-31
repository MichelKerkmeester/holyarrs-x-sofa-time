// Checks that the page manifest lists every route of the app and nothing
// else. Run it from the root of the repository:
//
//   node design-system/scripts/check-pages.mjs [--root <dir>] [--write]
//
// The route walk reads every +page.svelte under app/frontend/src/routes.
// Group folders in parentheses stay out of the URL. The root route maps to
// the folder home. Dynamic segments keep their literal brackets.
// Redirect-only +page.ts routes have no +page.svelte and stay out.
//
// With no flag the script compares the walk with
// design-system/pages/pages.json and writes nothing. It prints
// "routes <R> pages <P> ok" and exits 0 on a match, or one line per issue
// and "routes <R> pages <P> issues <I>" with exit 1. --write fills the
// manifest from the walk. It keeps the hand-set name and patterns of an
// existing entry and derives the rest. Exit codes: 0 ok, 1 any issue,
// 2 bad argument or an unreadable manifest.
//
// Only * and ** are wildcards in a pattern. Brackets and parentheses are
// literal characters. A code pattern never matches a *.test.ts file. No
// count of routes or pages is fixed anywhere in this file.
//
// The planned gate of build-manifest.mjs also guards this manifest: a planned
// id from design-system/planned.json may not equal any whole string value of
// pages/pages.json. The gate reuses the helpers of build-manifest.mjs, so the
// check exists once and the failure line is worded in one place.

import { readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bannedWordRegex } from './check-readme-shape.mjs';
import { loadPlannedIds, collectStrings, findPlannedLeak, plannedLeakMessage, ManifestError } from './build-manifest.mjs';

export class UsageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UsageError';
  }
}

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const ROUTES_REL = 'app/frontend/src/routes';
export const PAGES_REL = 'design-system/pages/pages.json';
export const SCREENSHOTS_REL = 'design-system/pages';
const USAGE = 'usage: node design-system/scripts/check-pages.mjs [--root <dir>] [--write]';

function escapeRegExp(ch) {
  return ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Converts one glob pattern to a regex. A * matches a run of characters
// inside one segment. A ** matches across segments, also zero of them, so
// a/**/b matches a/b. Every other character stands for itself, which keeps
// the brackets of a dynamic folder literal.
export function globToRegExp(pattern) {
  let re = '';
  let i = 0;
  while (i < pattern.length) {
    if (pattern.startsWith('**/', i)) {
      re += '(?:[^/]+/)*';
      i += 3;
    } else if (pattern.startsWith('/**', i) && i + 3 === pattern.length) {
      re += '(?:/[^/]+)*';
      i += 3;
    } else if (pattern.startsWith('**', i)) {
      re += '.*';
      i += 2;
    } else if (pattern[i] === '*') {
      re += '[^/]*';
      i += 1;
    } else {
      re += escapeRegExp(pattern[i]);
      i += 1;
    }
  }
  return new RegExp('^' + re + '$');
}

// Every file under dir, as sorted posix paths relative to dir. Symlinks are
// not followed, so a linked picture never counts as a real file.
export function listFiles(dir) {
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
      if (e.isDirectory()) walk(join(d, e.name), name);
      else if (e.isFile()) out.push(name);
    }
  };
  walk(dir, '');
  return out.sort();
}

// The files of the list that one pattern matches. skipTest keeps the test
// files out of code matches, because a page links its sources, not its tests.
export function matchFiles(pattern, files, options = {}) {
  const re = globToRegExp(pattern);
  const skipTest = options.skipTest === true;
  return files.filter((f) => re.test(f) && !(skipTest && f.endsWith('.test.ts')));
}

// Every route with a +page.svelte, sorted by route. dir is the real folder
// of the file relative to the routes root, group segments included, because
// the code patterns point at the real files.
export function walkRoutes(root) {
  const routesRoot = join(root, ROUTES_REL);
  const out = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = join(dir, e.name);
      if (e.isDirectory()) {
        walk(full);
      } else if (e.isFile() && e.name === '+page.svelte') {
        const rel = relative(routesRoot, dir).split(sep).join('/');
        const segs = rel === '' ? [] : rel.split('/');
        const kept = segs.filter((s) => !(s.startsWith('(') && s.endsWith(')')));
        out.push({
          route: '/' + kept.join('/'),
          folder: kept.length ? kept.join('/') : 'home',
          dir: rel,
        });
      }
    }
  };
  walk(routesRoot);
  out.sort((a, b) => (a.route < b.route ? -1 : a.route > b.route ? 1 : 0));
  return out;
}

// The default code patterns of a route directory: the files directly in it.
// ** stays out on purpose, so a parent page never links the files of a page
// below it. A pattern joins the list only when it matches a real file,
// because the check fails on a pattern that matches nothing and most route
// folders hold no .ts file.
export function defaultCodePatterns(dir, files = []) {
  return [`${dir}/*.svelte`, `${dir}/*.ts`].filter((p) => matchFiles(p, files, { skipTest: true }).length > 0);
}

export function defaultScreenshots() {
  return ['desktop-light.png', 'desktop-dark.png', 'phone-light.png', 'phone-dark.png'];
}

export function sentenceCase(segment) {
  const words = segment.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// The name of a new entry: the last fixed segment of the route in sentence
// case. Dynamic segments never name a page.
export function deriveName(route) {
  const segs = route.split('/').filter((s) => s.length > 0);
  const fixed = segs.filter((s) => !s.startsWith('['));
  const last = fixed.length ? fixed[fixed.length - 1] : 'home';
  return sentenceCase(last);
}

export function loadPages(root) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(root, PAGES_REL), 'utf8'));
  } catch {
    throw new UsageError(`check-pages: cannot read ${PAGES_REL}`);
  }
  if (!data || !Array.isArray(data.pages)) {
    throw new UsageError(`check-pages: no pages array in ${PAGES_REL}`);
  }
  return data;
}

// The problems of the manifest alone, without the tree: bad fields, empty
// pattern lists and duplicate folders or routes. component-links.mjs runs
// the same list, so both checks agree on what a broken entry is.
export function structIssues(pages) {
  const issues = [];
  const seenFolder = new Set();
  const seenRoute = new Set();
  pages.forEach((p, i) => {
    const label = typeof p?.folder === 'string' && p.folder ? p.folder : `#${i}`;
    for (const field of ['folder', 'name', 'route']) {
      if (typeof p?.[field] !== 'string' || p[field] === '') issues.push(`page ${label} has no ${field}`);
    }
    for (const field of ['code', 'screenshots']) {
      const list = p?.[field];
      if (!Array.isArray(list) || list.length === 0 || list.some((x) => typeof x !== 'string' || x === '')) {
        issues.push(`page ${label} has empty ${field} patterns`);
      }
    }
    if (typeof p?.folder === 'string' && p.folder) {
      if (seenFolder.has(p.folder)) issues.push(`duplicate folder ${p.folder}`);
      seenFolder.add(p.folder);
    }
    if (typeof p?.route === 'string' && p.route) {
      if (seenRoute.has(p.route)) issues.push(`duplicate route ${p.route}`);
      seenRoute.add(p.route);
    }
  });
  return issues;
}

// A page name holds no banned word. The words come from the shape checker,
// which pins them to the Go source. A hit is reported for a person to
// replace, so it fails the check like any other issue.
export function nameIssues(pages) {
  const issues = [];
  for (const p of pages) {
    if (typeof p?.name !== 'string' || !p.name) continue;
    for (const m of p.name.matchAll(bannedWordRegex())) {
      issues.push(`banned word "${m[1]}" in the name of ${p.folder}`);
    }
  }
  return issues;
}

// Compares the route walk with the manifest and checks every pattern
// against the real files. data is the parsed manifest, loaded by the caller
// when it already holds it. Writes nothing.
export function checkRoot(root, data = null) {
  const manifest = data ?? loadPages(root);
  const pages = manifest.pages;
  const walked = walkRoutes(root);
  const issues = [...structIssues(pages), ...nameIssues(pages)];

  const byRoute = new Map();
  for (const p of pages) {
    if (typeof p?.route !== 'string' || !p.route) continue;
    if (!byRoute.has(p.route)) byRoute.set(p.route, []);
    byRoute.get(p.route).push(p);
  }
  const walkedRoutes = new Set(walked.map((w) => w.route));
  for (const w of walked) {
    const entries = byRoute.get(w.route) ?? [];
    if (entries.length === 0) {
      issues.push(`missing route ${w.route}`);
      continue;
    }
    for (const p of entries) {
      if (p.folder !== w.folder) issues.push(`folder ${p.folder} does not match route ${w.route}, expected ${w.folder}`);
    }
  }
  for (const p of pages) {
    if (typeof p?.route === 'string' && p.route && !walkedRoutes.has(p.route)) issues.push(`stale route ${p.route}`);
  }

  // Two pages with one name cannot be told apart in the page list.
  const byName = new Map();
  for (const p of pages) {
    if (typeof p?.name === 'string' && p.name) byName.set(p.name, [...(byName.get(p.name) ?? []), p.folder]);
  }
  for (const [name, folders] of byName) {
    if (folders.length > 1) issues.push(`duplicate name ${name} (${folders.join(', ')})`);
  }

  const routeFiles = listFiles(join(root, ROUTES_REL));
  // A release can add a code file to a folder whose patterns were fixed
  // before. Without this check that file would stay unlinked in silence.
  for (const w of walked) {
    const patterns = (byRoute.get(w.route) ?? []).flatMap((p) => (Array.isArray(p.code) ? p.code : []));
    if (patterns.length === 0) continue;
    const named = new Set(patterns.flatMap((pat) => (typeof pat === 'string' && pat ? matchFiles(pat, routeFiles) : [])));
    for (const f of matchFiles(`${w.dir ? w.dir + '/' : ''}*`, routeFiles, { skipTest: true })) {
      if (/\.(svelte|ts)$/.test(f) && !named.has(f)) issues.push(`no code pattern names ${f} (${w.folder})`);
    }
  }
  for (const p of pages) {
    if (typeof p?.folder !== 'string' || !p.folder) continue;
    if (Array.isArray(p.code)) {
      for (const pattern of p.code) {
        if (typeof pattern !== 'string' || !pattern) continue;
        if (matchFiles(pattern, routeFiles, { skipTest: true }).length === 0) {
          issues.push(`no file matches code pattern ${pattern} (${p.folder})`);
        }
      }
    }
    if (Array.isArray(p.screenshots)) {
      const shotFiles = listFiles(join(root, SCREENSHOTS_REL, p.folder, 'screenshots'));
      for (const pattern of p.screenshots) {
        if (typeof pattern !== 'string' || !pattern) continue;
        if (matchFiles(pattern, shotFiles).length === 0) {
          issues.push(`no file matches screenshots pattern ${pattern} (${p.folder})`);
        }
      }
    }
  }
  return { routes: walked.length, pages: pages.length, issues };
}

// The manifest that --write produces. An existing entry keeps its hand-set
// name and patterns when they are still usable. A new entry takes the
// derived name and the default patterns. Entries sort by route. routeFiles
// holds every file under the routes root, so a default pattern joins only
// when it matches a real file.
export function buildManifest(data, walked, routeFiles = []) {
  const existing = new Map();
  for (const p of data.pages) {
    if (typeof p?.route === 'string' && p.route && !existing.has(p.route)) existing.set(p.route, p);
  }
  const keepList = (value) => Array.isArray(value) && value.length > 0 && value.every((x) => typeof x === 'string' && x !== '');
  const pages = walked.map((w) => {
    const old = existing.get(w.route);
    return {
      folder: w.folder,
      name: typeof old?.name === 'string' && old.name ? old.name : deriveName(w.route),
      route: w.route,
      code: keepList(old?.code) ? old.code : defaultCodePatterns(w.dir, routeFiles),
      screenshots: keepList(old?.screenshots) ? old.screenshots : defaultScreenshots(),
    };
  });
  return { ...data, pages };
}

// The planned gate against one parsed page manifest. Returns the line to
// print when a planned id equals a whole string value of the manifest, or
// null when the manifest is clean. The helpers come from build-manifest.mjs,
// so the gate and its wording exist once.
export function plannedGate(root, data) {
  let ids;
  try {
    ids = loadPlannedIds(root);
  } catch (error) {
    if (error instanceof ManifestError) return error.message;
    throw error;
  }
  const leak = findPlannedLeak(ids, collectStrings(data));
  return leak ? plannedLeakMessage(leak, PAGES_REL) : null;
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.stdout and opts.stderr capture output.
// Returns the exit code.
export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);
  let root = opts.root ?? resolve(SCRIPT_DIR, '../..');
  let write = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--write') {
      if (write) {
        complain(USAGE);
        return 2;
      }
      write = true;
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

  let data;
  try {
    data = loadPages(root);
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    throw error;
  }

  if (!write) {
    const gate = plannedGate(root, data);
    if (gate) {
      say(gate);
      return 1;
    }
    const { routes, pages, issues } = checkRoot(root, data);
    for (const line of issues) say(line);
    if (issues.length > 0) {
      say(`routes ${routes} pages ${pages} issues ${issues.length}`);
      return 1;
    }
    say(`routes ${routes} pages ${pages} ok`);
    return 0;
  }

  const walked = walkRoutes(root);
  const next = buildManifest(data, walked, listFiles(join(root, ROUTES_REL)));
  const gate = plannedGate(root, next);
  if (gate) {
    say(gate);
    return 1;
  }
  writeFileSync(join(root, PAGES_REL), JSON.stringify(next, null, 2) + '\n');
  const { routes, pages, issues } = checkRoot(root, next);
  for (const line of issues) say(line);
  if (issues.length > 0) {
    say(`routes ${routes} pages ${pages} issues ${issues.length}`);
    return 1;
  }
  say(`routes ${routes} pages ${pages} written`);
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
