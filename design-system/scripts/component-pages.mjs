// Renders the generated blocks of the part, layer and root READMEs from
// design-system/components.json, the token export and the source tree. Run it
// from the root of the repository.
//
//   node design-system/scripts/component-pages.mjs --apply         write blocks
//   node design-system/scripts/component-pages.mjs --check         compare, write nothing
//   node design-system/scripts/component-pages.mjs --dry-run DIR   write skeletons under DIR only
//
// With no flag it behaves like --check. Exit codes: 0 ok, 1 stale or missing
// block, unclosed marker, dropped token, planned id leak or an empty scan,
// 2 bad flag, missing manifest or missing token export.
//
// Only the text between exact marker lines is generated. Hand prose outside
// the markers is never rewritten. No count of parts, layers or pages is fixed
// anywhere in this file.

import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LAYER_ORDER,
  MANIFEST_REL,
  ManifestError,
  UsageError,
  collectCallers,
  collectStrings,
  extractVarNames,
  findPlannedLeak,
  loadParsers,
  loadPlannedIds,
  plannedLeakMessage,
} from './build-manifest.mjs';

export class MarkerError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MarkerError';
  }
}

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const TOKENS_REL = 'design-system/tokens/tokens.json';
const ROOT_README_REL = 'design-system/README.md';
const USAGE = 'usage: node design-system/scripts/component-pages.mjs [--apply | --check | --dry-run DIR]';

export const BLOCK_KINDS = ['properties', 'tokens', 'where-used', 'folder-list', 'manifest-list'];

export function marker(kind, which) {
  return `<!-- component-pages:${kind}:${which} -->`;
}

function escapeCell(text) {
  return String(text).replace(/\|/g, '\\|');
}

function codeSpan(text) {
  return '`' + escapeCell(text) + '`';
}

function codeOrNone(value) {
  return value === null || value === undefined ? 'none' : codeSpan(value);
}

// The properties table of one part. Type text keeps its pipes, escaped for
// the table. A prop that comes from an inherited attribute bag shows the word
// inherited instead of a type.
export function renderProperties(component) {
  const props = component.props ?? [];
  if (props.length === 0) return ['This part takes no props.'];
  const lines = ['| Prop | Type | Required | Default |', '| --- | --- | --- | --- |'];
  for (const p of props) {
    const type = p.type === 'inherited' ? 'inherited' : codeSpan(p.type);
    const required = p.optional ? 'No' : 'Yes';
    lines.push(`| ${codeSpan(p.name)} | ${type} | ${required} | ${codeOrNone(p.default)} |`);
  }
  return lines;
}

// The tokens table of one part. Only names that tokens.json holds get a row.
// Every other var() name follows in one local line, because the part sets it
// itself or gets it at run time.
export function renderTokens(names, tokensIndex) {
  const known = names.filter((n) => tokensIndex[n]).sort();
  const local = names.filter((n) => !tokensIndex[n]).sort();
  const lines = [];
  if (known.length > 0) {
    lines.push('| Token | Light | Dark |', '| --- | --- | --- |');
    for (const name of known) {
      const entry = tokensIndex[name];
      const light = entry.light ?? entry.alias ?? entry.base;
      const dark = entry.dark ?? entry.alias ?? entry.base;
      lines.push(`| ${codeSpan(name)} | ${codeOrNone(light)} | ${codeOrNone(dark)} |`);
    }
  }
  if (local.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push('Set in the part or at run time: ' + local.map((n) => codeSpan(n)).join(', '));
  }
  if (lines.length === 0) return ['This part uses no tokens.'];
  return lines;
}

// The sorted caller list of one part, one code span per line.
export function renderWhereUsed(callers) {
  if (callers.length === 0) return ['No other file imports this part.'];
  return [...callers].sort().map((c) => `- ${codeSpan(c)}`);
}

// The folder list of one layer page.
export function renderFolderList(components) {
  return [...components]
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .map((c) => `- [${c.name}](${c.gallery}/README.md): ${codeSpan(c.component)} in ${codeSpan(c.file)}.`);
}

// The manifest list of the root README, one heading per layer in layer order.
export function renderManifestList(manifest) {
  const lines = [];
  for (const layer of LAYER_ORDER) {
    const comps = manifest.components
      .filter((c) => c.layer === layer)
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    if (comps.length === 0) continue;
    if (lines.length > 0) lines.push('');
    lines.push(`### ${layer}`, '');
    for (const c of comps) {
      lines.push(`- [${c.name}](components/${layer}/${c.gallery}/README.md) (${codeSpan(c.component)})`);
    }
  }
  return lines;
}

function splitLines(text) {
  const lines = text.split('\n');
  if (text.endsWith('\n')) lines.pop();
  return lines;
}

// Finds the marker pair of one kind in a line array. Reports an unclosed
// marker, an end without a start and a duplicate pair as errors.
function scanKind(lines, kind) {
  const startLine = marker(kind, 'start');
  const endLine = marker(kind, 'end');
  let startIdx = -1;
  let endIdx = -1;
  let inside = false;
  let pairs = 0;
  let error = null;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i] === startLine) {
      if (inside) {
        error = `unclosed marker ${kind}: a second start line before the end line`;
        break;
      }
      inside = true;
      startIdx = i;
    } else if (lines[i] === endLine) {
      if (!inside) {
        error = `marker ${kind}: end line without a start line`;
        break;
      }
      inside = false;
      endIdx = i;
      pairs++;
      if (pairs > 1) {
        error = `duplicate marker ${kind}`;
        break;
      }
    }
  }
  if (!error && inside) error = `unclosed marker ${kind}`;
  return { startIdx, endIdx, error, found: pairs === 1 && !error };
}

// Replaces the body between the marker pair of one kind, or appends the pair
// at the end when the file has none. Everything outside the markers keeps its
// exact text. Throws MarkerError on an unclosed or duplicate marker.
export function spliceBlocks(text, kind, body) {
  const hadNewline = text.endsWith('\n');
  const lines = splitLines(text);
  const scan = scanKind(lines, kind);
  if (scan.error) throw new MarkerError(scan.error);
  let out;
  if (scan.found) {
    out = [...lines.slice(0, scan.startIdx + 1), ...body, ...lines.slice(scan.endIdx)];
    return out.join('\n') + (hadNewline ? '\n' : '');
  }
  out = [...lines];
  if (out.length > 0 && out[out.length - 1] !== '') out.push('');
  out.push(marker(kind, 'start'), ...body, marker(kind, 'end'));
  return out.join('\n') + '\n';
}

const LAYER_WORD = { atoms: 'Atom', molecules: 'Molecule', organisms: 'Organism', skeletons: 'Skeleton' };

const LAYER_SKELETON = {
  atoms: { title: 'Atoms', sentence: 'This layer holds the smallest shared parts.' },
  molecules: { title: 'Molecules', sentence: 'This layer holds parts that join atoms into one control.' },
  organisms: { title: 'Organisms', sentence: 'This layer holds the larger parts that fill a screen region.' },
  skeletons: { title: 'Skeletons', sentence: 'This layer holds the loading stand-ins shown while real content loads.' },
};

// The exact skeleton of a missing part page. Phases that own the hand prose
// replace the Not written yet. lines; this phase only fills the markers.
export function partSkeleton(component) {
  const layerWord = LAYER_WORD[component.layer];
  if (!layerWord) throw new ManifestError(`component pages: unknown layer ${component.layer}`);
  const kind = (component.parts ?? []).some((p) => p !== 'Icon') ? 'Compound part' : 'Single part';
  return `---
title: "${component.name}"
description: "Shared ${component.layer} part."
layer: "${component.layer}"
component: "${component.name}"
file: "${component.file}"
---

# ${component.name}

Shared part in the ${component.layer} layer.

![${component.name} gallery](${component.gallery}.png)

| Fact | Value |
|------|-------|
| Layer | ${layerWord} |
| Kind | ${kind} |
| Svelte component | ${codeSpan(component.name)} |
| Code | ${codeSpan(`../../../../${component.file}`)} |
| Follows | Own design |

## When to use it

Not written yet.

## Anatomy

Not written yet.

## States

Not written yet.

## Keyboard and screen reader

Not written yet.

## Properties

${marker('properties', 'start')}
${marker('properties', 'end')}

## Tokens

${marker('tokens', 'start')}
${marker('tokens', 'end')}

## Where it is used

${marker('where-used', 'start')}
${marker('where-used', 'end')}
`;
}

// The skeleton of a missing layer page, same shape as the existing ones.
export function layerSkeleton(layer) {
  const entry = LAYER_SKELETON[layer];
  if (!entry) throw new ManifestError(`component pages: unknown layer ${layer}`);
  return `# ${entry.title}

${entry.sentence}

## Parts

${marker('folder-list', 'start')}
${marker('folder-list', 'end')}
`;
}

// Every generated target: one part page per component, one folder list per
// layer that holds parts, and the root README.
export function buildTargets(manifest) {
  const targets = [];
  for (const c of manifest.components) targets.push({ kind: 'part', component: c, path: c.page });
  for (const layer of LAYER_ORDER) {
    if (manifest.components.some((c) => c.layer === layer)) {
      targets.push({ kind: 'layer', layer, path: `design-system/components/${layer}/README.md` });
    }
  }
  targets.push({ kind: 'root', path: ROOT_README_REL });
  return targets;
}

function loadManifest(root) {
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(join(root, MANIFEST_REL), 'utf8'));
  } catch {
    throw new UsageError(`component pages: cannot read ${MANIFEST_REL}. Run node design-system/scripts/build-manifest.mjs --apply first.`);
  }
  if (!manifest || !Array.isArray(manifest.components) || manifest.components.length === 0) {
    throw new ManifestError(`component pages: no parts in ${MANIFEST_REL}`);
  }
  for (const c of manifest.components) {
    for (const field of ['name', 'file', 'page', 'layer', 'gallery', 'component']) {
      if (typeof c[field] !== 'string' || c[field] === '') {
        throw new ManifestError(`component pages: bad ${field} in the manifest entry of ${c.name ?? 'unknown part'}`);
      }
    }
  }
  return manifest;
}

function loadTokens(root) {
  let data;
  try {
    data = JSON.parse(readFileSync(join(root, TOKENS_REL), 'utf8'));
  } catch {
    throw new UsageError(`component pages: cannot read ${TOKENS_REL}. Run node design-system/scripts/tokens-export.mjs --apply first.`);
  }
  if (!data || typeof data.tokens !== 'object' || data.tokens === null) {
    throw new UsageError(`component pages: no tokens in ${TOKENS_REL}. Run node design-system/scripts/tokens-export.mjs --apply first.`);
  }
  return data.tokens;
}

// Renders the blocks of one target. A part page also reads its source for the
// var() names, so a edited part shows its local variables without a manifest
// rebuild first.
function renderTarget(root, target, manifest, tokensIndex, callers) {
  const blocks = new Map();
  let varNames = [];
  if (target.kind === 'part') {
    const c = target.component;
    blocks.set('properties', renderProperties(c));
    let source;
    try {
      source = readFileSync(join(root, c.file), 'utf8');
    } catch {
      throw new ManifestError(`component pages: missing source ${c.file}`);
    }
    varNames = extractVarNames(source);
    blocks.set('tokens', renderTokens(varNames, tokensIndex));
    blocks.set('where-used', renderWhereUsed([...(callers.parts.get(c.name) ?? [])]));
  } else if (target.kind === 'layer') {
    blocks.set('folder-list', renderFolderList(manifest.components.filter((c) => c.layer === target.layer)));
  } else {
    blocks.set('manifest-list', renderManifestList(manifest));
  }
  return { blocks, varNames };
}

function countMarkers(text) {
  let count = 0;
  for (const line of splitLines(text)) {
    if (/^<!-- component-pages:[a-z-]+:(start|end) -->$/.test(line)) count++;
  }
  return count;
}

// The token names standing in the Token column of the current tokens block.
function currentTokenNames(text) {
  const lines = splitLines(text);
  const scan = scanKind(lines, 'tokens');
  if (scan.error || !scan.found) return [];
  const names = [];
  for (const line of lines.slice(scan.startIdx + 1, scan.endIdx)) {
    const m = line.match(/^\| `([^`]+)` \|/);
    if (m) names.push(m[1]);
  }
  return names;
}

// Every code span and every link folder name in rendered blocks, so a planned
// id can be compared against whole values only.
function blockStrings(blocks) {
  const out = [];
  for (const lines of blocks.values()) {
    for (const line of lines) {
      for (const m of line.matchAll(/`([^`]+)`/g)) out.push(m[1]);
      for (const m of line.matchAll(/\]\(([^)\s]+)\)/g)) {
        for (const segment of m[1].split('/')) {
          out.push(segment);
          out.push(segment.replace(/\.[a-z]+$/, ''));
        }
      }
    }
  }
  return out;
}

// Reads every target, renders every block, and collects the dropped tokens.
// Throws when the scan finds no source files, no markers or a missing source.
export function loadEnv(root, parsers, manifest, targets, ids) {
  const tokensIndex = loadTokens(root);
  const callers = collectCallers(root, parsers, manifest.components, Array.isArray(manifest.internals) ? manifest.internals : []);
  if (callers.scannedFiles === 0) {
    throw new ManifestError('component pages: no source files found under app/frontend/src');
  }
  const rendered = new Map();
  for (const t of targets) rendered.set(t.path, renderTarget(root, t, manifest, tokensIndex, callers));
  const existing = new Map();
  let markerTotal = 0;
  for (const t of targets) {
    const abs = join(root, t.path);
    if (existsSync(abs)) {
      const text = readFileSync(abs, 'utf8');
      existing.set(t.path, text);
      markerTotal += countMarkers(text);
    }
  }
  if (markerTotal === 0) {
    throw new ManifestError('component pages: no component-pages markers found in the target pages');
  }
  const dropped = [];
  for (const t of targets) {
    if (t.kind !== 'part') continue;
    const text = existing.get(t.path);
    if (text === undefined) continue;
    const varNames = rendered.get(t.path).varNames;
    for (const name of currentTokenNames(text)) {
      if (varNames.includes(name) && !tokensIndex[name]) dropped.push({ file: t.component.file, name });
    }
  }
  return { root, manifest, tokensIndex, callers, targets, ids, rendered, existing, dropped };
}

// Compares every rendered block with the file on disk. Returns the problems
// and the page count. Writes nothing.
export function runCheck(env) {
  const problems = [];
  for (const t of env.targets) {
    const text = env.existing.get(t.path);
    const rendered = env.rendered.get(t.path);
    if (text === undefined) {
      problems.push(`${t.path}: missing page`);
      continue;
    }
    const lines = splitLines(text);
    for (const [kind, body] of rendered.blocks) {
      const scan = scanKind(lines, kind);
      if (scan.error) {
        problems.push(`${t.path}: ${scan.error}`);
        continue;
      }
      if (!scan.found) {
        problems.push(`${t.path}: missing ${kind} block`);
        continue;
      }
      const current = lines.slice(scan.startIdx + 1, scan.endIdx);
      if (current.join('\n') !== body.join('\n')) problems.push(`${t.path}: stale ${kind} block`);
    }
  }
  for (const d of env.dropped) problems.push(`dropped token ${d.name} in ${d.file}`);
  return { problems, pages: env.targets.length };
}

// Runs the command. argv holds the flags, opts.root overrides the repository
// root (tests use a temp copy), opts.parsers injects the parsers and
// opts.stdout and opts.stderr capture output. Returns the exit code.
export function main(argv, opts = {}) {
  const root = opts.root ?? process.cwd();
  const say = opts.stdout ?? ((s) => process.stdout.write(s + '\n'));
  const complain = opts.stderr ?? ((s) => process.stderr.write(s + '\n'));
  const args = argv ?? process.argv.slice(2);

  let mode = null;
  let dryDir = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--apply' || a === '--check') {
      if (mode) {
        complain(USAGE);
        return 2;
      }
      mode = a;
    } else if (a === '--dry-run') {
      if (mode) {
        complain(USAGE);
        return 2;
      }
      mode = '--dry-run';
      const d = args[i + 1];
      if (!d || d.startsWith('--')) {
        complain(USAGE);
        return 2;
      }
      dryDir = d;
      i++;
    } else {
      complain(USAGE);
      return 2;
    }
  }
  if (!mode) mode = '--check';

  let manifest;
  try {
    manifest = loadManifest(root);
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    if (error instanceof ManifestError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }
  let ids;
  try {
    ids = loadPlannedIds(root);
  } catch (error) {
    if (error instanceof ManifestError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }
  const manifestLeak = findPlannedLeak(ids, collectStrings(manifest));
  if (manifestLeak) {
    complain(plannedLeakMessage(manifestLeak, MANIFEST_REL));
    return 1;
  }

  const targets = buildTargets(manifest);
  const partCount = targets.filter((t) => t.kind === 'part').length;
  const layerCount = targets.filter((t) => t.kind === 'layer').length;

  if (mode === '--dry-run') {
    const dirAbs = resolve(root, dryDir);
    if (existsSync(dirAbs) && !statSync(dirAbs).isDirectory()) {
      complain(`component pages: bad target ${dryDir}`);
      return 1;
    }
    for (const t of targets) {
      if (t.kind === 'root') continue;
      const text = t.kind === 'part' ? partSkeleton(t.component) : layerSkeleton(t.layer);
      const outAbs = join(dirAbs, t.path);
      if (!outAbs.startsWith(dirAbs + sep)) {
        complain(`component pages: bad target ${dryDir}`);
        return 1;
      }
      mkdirSync(dirname(outAbs), { recursive: true });
      writeFileSync(outAbs, text);
    }
    say(`component pages: dried ${partCount} part pages, ${layerCount} layer pages, 1 root page`);
    return 0;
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
  let env;
  try {
    env = loadEnv(root, parsers, manifest, targets, ids);
  } catch (error) {
    if (error instanceof UsageError) {
      complain(error.message);
      return 2;
    }
    if (error instanceof ManifestError) {
      complain(error.message);
      return 1;
    }
    throw error;
  }

  const blockLeak = findPlannedLeak(
    ids,
    [...collectStrings(manifest), ...[...env.rendered.values()].flatMap((r) => blockStrings(r.blocks))],
  );
  if (blockLeak) {
    complain(plannedLeakMessage(blockLeak, 'a generated block'));
    return 1;
  }

  if (mode === '--apply') {
    const writes = [];
    const problems = [];
    for (const t of targets) {
      const rendered = env.rendered.get(t.path);
      let text = env.existing.get(t.path);
      if (text === undefined) {
        if (t.kind === 'root') {
          problems.push(`${t.path}: missing page`);
          continue;
        }
        text = t.kind === 'part' ? partSkeleton(t.component) : layerSkeleton(t.layer);
      }
      try {
        for (const [kind, body] of rendered.blocks) text = spliceBlocks(text, kind, body);
      } catch (error) {
        if (error instanceof MarkerError) {
          problems.push(`${t.path}: ${error.message}`);
          continue;
        }
        throw error;
      }
      if (env.existing.get(t.path) !== text) writes.push({ path: t.path, text });
    }
    if (problems.length > 0) {
      for (const p of problems) say(p);
      return 1;
    }
    for (const w of writes) {
      const abs = join(root, w.path);
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, w.text);
    }
    for (const d of env.dropped) complain(`dropped token ${d.name} in ${d.file}`);
    say(`component pages: wrote ${partCount} part pages, ${layerCount} layer pages, 1 root page`);
    return 0;
  }

  const { problems, pages } = runCheck(env);
  if (problems.length > 0) {
    for (const p of problems) say(p);
    return 1;
  }
  say(`component pages check: ok (${pages} pages)`);
  return 0;
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (invokedDirectly) {
  process.exit(main(process.argv.slice(2)));
}
