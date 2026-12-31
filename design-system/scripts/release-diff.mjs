// Reports what changed between two HolyArrs releases. Run it from the root of
// the repository:
//
//   node design-system/scripts/release-diff.mjs <old-ref>..<new-ref>
//
// The script reads both refs with git ls-tree and git cat-file. It never
// checks a ref out and writes nothing. It prints four sections in order,
// tokens, parts, icons and routes. Every line starts with the section name.
// Each section lists its added, removed, renamed and changed items, one item
// per line, and prints "none" when a list is empty. Items are sorted by name.
// A part prop change prints as an extra line in the parts section, for
// example "parts: prop renamed Button.oldLabel -> Button.label".
//
// A removed and an added item of one kind are a rename only when exactly one
// candidate stands on each side and the pair matches the rename rule of that
// kind. Otherwise both lines print as removed and added. The rename rules:
// - token: the same value in every context,
// - part: the same file content, or the same prop names and types,
// - prop: the same part, type text and default,
// - icon: the same path data,
// - route: the same +page.svelte content.
//
// Exit codes: 0 a valid report, 2 bad usage, an unknown ref or a git failure.

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadParsers, parseSveltePart, UsageError } from './build-manifest.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, '../..');

export const TOKENS_REL = 'app/frontend/src/lib/core/tokens.css';
export const UI_REL = 'app/frontend/src/lib/ui';
export const ICON_REL = 'app/frontend/src/lib/ui/Icon.svelte';
export const ROUTES_REL = 'app/frontend/src/routes';
const USAGE = 'usage: node design-system/scripts/release-diff.mjs <old-ref>..<new-ref>';

// The paths a snapshot reads, as pathspecs for git ls-tree.
const SNAPSHOT_PATHSPEC = [TOKENS_REL, UI_REL, ROUTES_REL];

function hashText(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function normalizeWs(text) {
  return text.replace(/\s+/g, ' ').trim();
}

// Replaces comment characters with spaces but keeps newlines.
function stripComments(css) {
  let out = '';
  let i = 0;
  while (i < css.length) {
    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      const stop = end === -1 ? css.length : end + 2;
      for (let j = i; j < stop; j++) out += css[j] === '\n' ? '\n' : ' ';
      i = stop;
    } else {
      out += css[i];
      i++;
    }
  }
  return out;
}

// Parses the custom property declarations of a tokens.css text. Returns a Map
// of token name to a Map of context to value. The context is the normalized
// selector, with an enclosing at-rule joined by " >> ", the same shape
// tokens-export.mjs uses.
export function parseTokens(css) {
  const out = new Map();
  const text = stripComments(css);
  const put = (context, name, value) => {
    if (!out.has(name)) out.set(name, new Map());
    out.get(name).set(context, value);
  };
  const putDeclaration = (segment, context) => {
    const m = segment.trim().match(/^(--[A-Za-z0-9-]+)\s*:\s*([\s\S]*)$/);
    if (m) put(context, m[1], normalizeWs(m[2]));
  };
  // Walks the blocks of one CSS segment. prefix holds the enclosing at-rules,
  // each already joined with " >> ".
  const walk = (segment, prefix) => {
    let i = 0;
    while (i < segment.length) {
      while (i < segment.length && /[\s;]/.test(segment[i])) i++;
      if (i >= segment.length) break;
      const start = i;
      let depth = 0;
      while (i < segment.length) {
        const ch = segment[i];
        if (ch === '(') depth++;
        else if (ch === ')') depth--;
        else if (depth === 0 && (ch === '{' || ch === ';')) break;
        i++;
      }
      const prelude = segment.slice(start, i).trim();
      if (i >= segment.length) {
        putDeclaration(prelude, prefix);
        break;
      }
      if (segment[i] === ';') {
        putDeclaration(prelude, prefix);
        i++;
        continue;
      }
      // segment[i] is '{': find the matching close brace.
      const bodyStart = i + 1;
      let braces = 1;
      i = bodyStart;
      while (i < segment.length && braces > 0) {
        if (segment[i] === '{') braces++;
        else if (segment[i] === '}') braces--;
        i++;
      }
      const body = segment.slice(bodyStart, i - 1);
      if (prelude.startsWith('@')) {
        walk(body, prefix + normalizeWs(prelude) + ' >> ');
      } else {
        walkBody(body, prefix + normalizeWs(prelude));
      }
    }
  };
  // Reads the declarations of one selector body. A nested block recurses with
  // the same context, so a nested rule never loses its declarations.
  const walkBody = (body, context) => {
    let depth = 0;
    let braces = 0;
    let start = 0;
    const flush = (end) => {
      const segment = body.slice(start, end);
      if (segment.includes('{')) walk(segment, context + ' ');
      else putDeclaration(segment, context);
    };
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === '{') braces++;
      else if (ch === '}') braces--;
      else if (ch === ';' && depth === 0 && braces === 0) {
        flush(i);
        start = i + 1;
      }
    }
    flush(body.length);
  };
  walk(text, '');
  return out;
}

// The icon names and path data of an Icon.svelte source, read from the block
// between `const paths = {` and `} as const;`.
export function parseIcons(source) {
  const out = new Map();
  const block = source.match(/const paths = \{([\s\S]*?)\} as const/);
  if (!block) return out;
  // A line comment never holds an icon entry.
  const clean = block[1].replace(/\/\/[^\n]*/g, ' ');
  const re = /([A-Za-z_$][A-Za-z0-9_$]*)\s*:\s*'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = re.exec(clean)) !== null) out.set(m[1], m[2]);
  return out;
}

// The route of a +page.svelte path. Group folders in parentheses stay out of
// the URL, the same rule check-pages.mjs uses.
export function routeOf(path) {
  const dir = path.slice(ROUTES_REL.length + 1, -'/+page.svelte'.length);
  const segs = dir === '' ? [] : dir.split('/');
  const kept = segs.filter((s) => !(s.startsWith('(') && s.endsWith(')')));
  return '/' + kept.join('/');
}

// The props of one part source, or null when the source does not parse. An
// unparseable part still diffs by its content hash.
function parseProps(content, path, parsers) {
  const env = { ts: parsers.ts, svelte: parsers.svelte, helperStems: new Set(), resolveSpec: () => null };
  try {
    const parsed = parseSveltePart(content, path, env);
    return parsed.props.map((p) => ({ name: p.name, type: p.type, optional: p.optional, default: p.default }));
  } catch {
    return null;
  }
}

// Builds the snapshot of one ref from its files. files maps a repo-relative
// posix path to its text content. parsers defaults to the parsers of this
// repository, loaded from app/frontend/node_modules.
export function collectSnapshot(files, parsers = null) {
  const env = parsers ?? loadParsers();
  const snap = { tokens: new Map(), parts: new Map(), icons: new Map(), routes: new Map() };
  for (const [path, content] of Object.entries(files)) {
    if (path === TOKENS_REL) {
      snap.tokens = parseTokens(content);
      continue;
    }
    if (path.startsWith(UI_REL + '/') && path.endsWith('.svelte')) {
      const stem = path.slice(UI_REL.length + 1).split('/').pop().replace(/\.svelte$/, '');
      if (snap.parts.has(stem)) throw new Error(`release-diff: two part files share the name ${stem}`);
      snap.parts.set(stem, { file: path, hash: hashText(content), props: parseProps(content, path, env) });
      if (path === ICON_REL) snap.icons = parseIcons(content);
      continue;
    }
    if (path.startsWith(ROUTES_REL + '/') && path.endsWith('/+page.svelte')) {
      snap.routes.set(routeOf(path), hashText(content));
    }
  }
  return snap;
}

function mapsEqual(a, b) {
  if (a.size !== b.size) return false;
  for (const [k, v] of a) if (b.get(k) !== v) return false;
  return true;
}

function propEqual(a, b) {
  return a.type === b.type && a.optional === b.optional && a.default === b.default;
}

// Appends the four kind lines of one section. match(removedValue, addedValue)
// is the rename rule of the kind. equal(a, b) decides whether a shared name
// counts as changed.
function diffSection(lines, section, oldMap, newMap, match, equal) {
  const removed = [...oldMap.keys()].filter((k) => !newMap.has(k)).sort();
  const added = [...newMap.keys()].filter((k) => !oldMap.has(k)).sort();
  const changed = [...oldMap.keys()].filter((k) => newMap.has(k) && !equal(oldMap.get(k), newMap.get(k))).sort();
  // A rename needs exactly one candidate on each side, so a guess never wins.
  const removedCands = removed.filter((r) => added.some((a) => match(oldMap.get(r), newMap.get(a))));
  const addedCands = added.filter((a) => removed.some((r) => match(oldMap.get(r), newMap.get(a))));
  let pair = null;
  if (removedCands.length === 1 && addedCands.length === 1) {
    const r = removedCands[0];
    const a = addedCands[0];
    if (match(oldMap.get(r), newMap.get(a))) pair = [r, a];
  }
  const paired = new Set(pair ?? []);
  const push = (kind, names) => {
    if (names.length === 0) lines.push(`${section}: ${kind}: none`);
    else for (const n of names) lines.push(`${section}: ${kind}: ${n}`);
  };
  push('added', added.filter((a) => !paired.has(a)));
  push('removed', removed.filter((r) => !paired.has(r)));
  if (pair) lines.push(`${section}: renamed: ${pair[0]} -> ${pair[1]}`);
  else lines.push(`${section}: renamed: none`);
  push('changed', changed);
}

// Appends the prop lines of one part that exists in both snapshots.
function diffProps(lines, partName, oldProps, newProps) {
  const oldMap = new Map(oldProps.map((p) => [p.name, p]));
  const newMap = new Map(newProps.map((p) => [p.name, p]));
  const removed = [...oldMap.keys()].filter((k) => !newMap.has(k)).sort();
  const added = [...newMap.keys()].filter((k) => !oldMap.has(k)).sort();
  const changed = [...oldMap.keys()].filter((k) => newMap.has(k) && !propEqual(oldMap.get(k), newMap.get(k))).sort();
  const match = (a, b) => a.type === b.type && a.default === b.default;
  const removedCands = removed.filter((r) => added.some((a) => match(oldMap.get(r), newMap.get(a))));
  const addedCands = added.filter((a) => removed.some((r) => match(oldMap.get(r), newMap.get(a))));
  let pair = null;
  if (removedCands.length === 1 && addedCands.length === 1) {
    const r = removedCands[0];
    const a = addedCands[0];
    if (match(oldMap.get(r), newMap.get(a))) pair = [r, a];
  }
  const paired = new Set(pair ?? []);
  for (const a of added) if (!paired.has(a)) lines.push(`parts: prop added ${partName}.${a}`);
  for (const r of removed) if (!paired.has(r)) lines.push(`parts: prop removed ${partName}.${r}`);
  if (pair) lines.push(`parts: prop renamed ${partName}.${pair[0]} -> ${partName}.${pair[1]}`);
  for (const c of changed) lines.push(`parts: prop changed ${partName}.${c}`);
}

// The report lines between two snapshots, in the fixed section order.
export function diffSnapshots(oldSnap, newSnap) {
  const lines = [];
  diffSection(lines, 'tokens', oldSnap.tokens, newSnap.tokens, mapsEqual, mapsEqual);
  diffSection(
    lines,
    'parts',
    oldSnap.parts,
    newSnap.parts,
    (a, b) => {
      if (a.hash === b.hash) return true;
      if (!a.props || !b.props) return false;
      const sig = (p) => p.props.map((x) => `${x.name}:${x.type}`).sort().join('|');
      return sig(a) === sig(b);
    },
    (a, b) => a.hash === b.hash,
  );
  for (const name of [...oldSnap.parts.keys()].filter((k) => newSnap.parts.has(k)).sort()) {
    const a = oldSnap.parts.get(name);
    const b = newSnap.parts.get(name);
    if (a.props && b.props) diffProps(lines, name, a.props, b.props);
  }
  diffSection(lines, 'icons', oldSnap.icons, newSnap.icons, (a, b) => a === b, (a, b) => a === b);
  diffSection(lines, 'routes', oldSnap.routes, newSnap.routes, (a, b) => a === b, (a, b) => a === b);
  return lines;
}

// True when git can resolve ref to a commit in root.
function refExists(root, ref) {
  const run = spawnSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { cwd: root });
  return run.status === 0;
}

// Every path of ref that a snapshot reads.
function listRefPaths(root, ref) {
  const run = spawnSync('git', ['ls-tree', '-r', '--name-only', '-z', ref, '--', ...SNAPSHOT_PATHSPEC], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (run.status !== 0) throw new Error(`cannot list the files of ${ref}`);
  return run.stdout.split('\0').filter((p) => wanted(p));
}

function wanted(path) {
  if (path === TOKENS_REL) return true;
  if (path.startsWith(UI_REL + '/') && path.endsWith('.svelte')) return true;
  if (path.startsWith(ROUTES_REL + '/') && path.endsWith('/+page.svelte')) return true;
  return false;
}

// The contents of every path at ref, read in one git cat-file run. A path
// that does not exist at the ref is left out.
function gitContents(root, ref, paths) {
  const out = new Map();
  if (paths.length === 0) return out;
  const input = paths.map((p) => `${ref}:${p}`).join('\n') + '\n';
  const run = spawnSync('git', ['cat-file', '--batch'], { cwd: root, input, maxBuffer: 128 * 1024 * 1024 });
  if (run.error) throw new Error(`cannot run git: ${run.error.message}`);
  if (run.status !== 0) throw new Error(`cannot read the files of ${ref}`);
  const buf = run.stdout;
  let pos = 0;
  for (const p of paths) {
    const nl = buf.indexOf(0x0a, pos);
    if (nl === -1) throw new Error('cannot parse the git cat-file answer');
    const header = buf.toString('utf8', pos, nl);
    pos = nl + 1;
    const m = header.match(/^[0-9a-f]+ \S+ (\d+)$/);
    if (!m) continue;
    const size = Number(m[1]);
    out.set(p, buf.toString('utf8', pos, pos + size));
    pos += size + 1;
  }
  return out;
}

// The files object of one ref, ready for collectSnapshot.
function snapshotFiles(root, ref) {
  const paths = listRefPaths(root, ref);
  const contents = gitContents(root, ref, paths);
  const files = {};
  for (const [p, c] of contents) files[p] = c;
  return files;
}

// Runs the command. argv holds one <old-ref>..<new-ref> argument. opts.root
// overrides the repository root, opts.parsers injects the parsers, opts.stdout
// and opts.stderr capture output. Returns the exit code.
export function main(argv, opts = {}) {
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const root = opts.root ?? ROOT;
  const args = argv ?? process.argv.slice(2);
  if (args.length !== 1) {
    complain(USAGE);
    return 2;
  }
  const spec = args[0];
  const dot = spec.indexOf('..');
  if (dot <= 0 || dot + 2 >= spec.length) {
    complain(USAGE);
    return 2;
  }
  const oldRef = spec.slice(0, dot);
  const newRef = spec.slice(dot + 2);
  for (const ref of [oldRef, newRef]) {
    if (!refExists(root, ref)) {
      complain(`release-diff: unknown ref ${ref}`);
      return 2;
    }
  }
  let parsers;
  try {
    parsers = opts.parsers ?? loadParsers();
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    throw error;
  }
  let lines;
  try {
    const oldSnap = collectSnapshot(snapshotFiles(root, oldRef), parsers);
    const newSnap = collectSnapshot(snapshotFiles(root, newRef), parsers);
    lines = diffSnapshots(oldSnap, newSnap);
  } catch (error) {
    complain(`release-diff: ${error.message}`);
    return 2;
  }
  for (const line of lines) say(line);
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
