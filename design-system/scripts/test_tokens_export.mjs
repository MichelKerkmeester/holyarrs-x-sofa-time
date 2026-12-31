// Tests for design-system/scripts/tokens-export.mjs. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_tokens_export.mjs
//
// Temp copies of the source live under os.tmpdir(). Nothing here writes into
// the source tree. The one test that reads the real repository runs --check,
// which writes nothing.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTokens, classifySelector, inferType, exportTokens, diffExports, main, ParseError } from './tokens-export.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '../..');
const scriptPath = join(scriptDir, 'tokens-export.mjs');
const cssRel = 'app/frontend/src/lib/core/tokens.css';
const realCss = readFileSync(join(root, cssRel), 'utf8');
const realVersion = readFileSync(join(root, 'VERSION'), 'utf8').trim();

const ENTRY_KEYS = ['$type', 'base', 'light', 'systemDark', 'dark', 'alias', 'overrides', 'declaredIn', 'references'];
const TYPES = new Set(['color', 'dimension', 'duration', 'cubicBezier', 'fontFamily', 'font', 'shadow', 'number', 'string']);

function makeRoot(t, cssText) {
  const dir = mkdtempSync(join(tmpdir(), 'tokens-export-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'app/frontend/src/lib/core'), { recursive: true });
  mkdirSync(join(dir, 'design-system/tokens'), { recursive: true });
  writeFileSync(join(dir, 'VERSION'), '1.4.26\n');
  writeFileSync(join(dir, cssRel), cssText);
  return dir;
}

function runCli(cwd, args) {
  return spawnSync(process.execPath, [scriptPath, ...args], { cwd, encoding: 'utf8' });
}

function writeCss(dir, cssText) {
  writeFileSync(join(dir, cssRel), cssText);
}

function readExport(dir) {
  return JSON.parse(readFileSync(join(dir, 'design-system/tokens/tokens.json'), 'utf8'));
}

function assertEntrySchema(entry) {
  assert.deepEqual(Object.keys(entry), ENTRY_KEYS);
  assert.ok(TYPES.has(entry.$type), `bad $type ${entry.$type}`);
  for (const field of ['base', 'light', 'systemDark', 'dark', 'alias']) {
    assert.ok(entry[field] === null || typeof entry[field] === 'string', `bad ${field}`);
  }
  assert.equal(typeof entry.overrides, 'object');
  for (const value of Object.values(entry.overrides)) assert.equal(typeof value, 'string');
  assert.ok(Array.isArray(entry.declaredIn));
  assert.ok(Array.isArray(entry.references));
  assert.deepEqual(entry.references, [...entry.references].sort());
}

const FIXTURE = `/* a comment that names a fake token: --fake: 1px; */
:root {
  --bg: #fff;
  --dur: 240ms;
  --glow: 0;
}
:root, [data-theme='light'] {
  --bg: #ffffff;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    --bg: #0b0b0c;
  }
}
:root[data-theme='dark'], [data-theme='dark'] {
  --bg: #000000;
}
:root, [data-theme] {
  --ha-red: var(--accent);
  --focus-ring: 0 0 0 2px var(--bg);
}
:root[data-glow] {
  --glow: 1;
}
:root[data-controls='classic'] {
  --focus-ring: 0 0 #0000;
}
`;

test('classifySelector maps known selectors and rejects unknown ones', () => {
  assert.equal(classifySelector(':root'), 'base');
  assert.equal(classifySelector("  :root,   [data-theme='light'] "), 'light');
  assert.equal(classifySelector("[data-theme='light']"), 'light');
  assert.equal(classifySelector("@media (prefers-color-scheme: dark) >> :root:not([data-theme='light'])"), 'systemDark');
  assert.equal(classifySelector(":root[data-theme='dark'], [data-theme='dark']"), 'dark');
  assert.equal(classifySelector(':root, [data-theme]'), 'alias');
  assert.equal(classifySelector('@media (max-width: 767px) >> :root'), 'narrow');
  assert.equal(classifySelector('@media (prefers-reduced-motion: reduce) >> :root'), 'reducedMotion');
  assert.equal(classifySelector("html[data-motion='reduce']"), 'reducedMotion');
  assert.equal(classifySelector(':root[data-glow]'), 'glow');
  assert.equal(classifySelector('[data-unknown]'), null);
  assert.equal(classifySelector('.sk'), null);
});

test('parseTokens splits modes, aliases and look overrides', () => {
  const parsed = parseTokens(FIXTURE);
  // The comment names --fake but comments are stripped before counting.
  assert.equal(parsed.counts.declarations, 10);
  assert.equal(parsed.counts.tokens, 5);
  assert.equal(parsed.contexts.base.kind, 'mode');
  assert.equal(parsed.contexts.alias.kind, 'alias');
  assert.equal(parsed.contexts.glow.kind, 'look');
  assert.equal(parsed.contexts.controlsClassic.kind, 'look');
  assert.deepEqual(parsed.contexts.light.selectors, [":root, [data-theme='light']"]);
  assert.deepEqual(parsed.contexts.systemDark.selectors, ["@media (prefers-color-scheme: dark) >> :root:not([data-theme='light'])"]);

  const exported = exportTokens(parsed, { source: cssRel, holyarrsVersion: '1.4.26' });
  const tokens = exported.tokens;
  assert.deepEqual(Object.keys(tokens), ['--bg', '--dur', '--focus-ring', '--glow', '--ha-red']);

  assert.equal(tokens['--bg'].base, '#fff');
  assert.equal(tokens['--bg'].light, '#ffffff');
  assert.equal(tokens['--bg'].systemDark, '#0b0b0c');
  assert.equal(tokens['--bg'].dark, '#000000');
  assert.deepEqual(tokens['--bg'].declaredIn, ['base', 'light', 'systemDark', 'dark']);

  // A token declared only as an alias falls back to the alias in every mode.
  assert.equal(tokens['--ha-red'].base, null);
  assert.equal(tokens['--ha-red'].alias, 'var(--accent)');
  assert.equal(tokens['--ha-red'].light, 'var(--accent)');
  assert.equal(tokens['--ha-red'].dark, 'var(--accent)');
  assert.deepEqual(tokens['--ha-red'].references, ['--accent']);

  assert.equal(tokens['--glow'].base, '0');
  assert.deepEqual(tokens['--glow'].overrides, { glow: '1' });
  assert.deepEqual(tokens['--glow'].declaredIn, ['base', 'glow']);

  assert.equal(tokens['--focus-ring'].alias, '0 0 0 2px var(--bg)');
  assert.deepEqual(tokens['--focus-ring'].overrides, { controlsClassic: '0 0 #0000' });
  assert.deepEqual(tokens['--focus-ring'].references, ['--bg']);

  assert.equal(tokens['--dur'].$type, 'duration');
  for (const entry of Object.values(tokens)) assertEntrySchema(entry);
});

test('parseTokens merges repeated blocks of one context in source order', () => {
  const css = `:root {
  --a: 1px;
}
:root {
  --a: 2px;
  --b: 3px;
}
`;
  const parsed = parseTokens(css);
  const exported = exportTokens(parsed, { source: cssRel, holyarrsVersion: '1.4.26' });
  assert.equal(exported.tokens['--a'].base, '2px');
  assert.equal(exported.tokens['--b'].base, '3px');
  assert.equal(parsed.counts.declarations, 3);
});

test('parseTokens rejects an unknown selector block and names it', () => {
  assert.throws(() => parseTokens('[data-unknown] { --x: 1px; }'), (error) => {
    assert.ok(error instanceof ParseError);
    assert.match(error.message, /unknown selector: \[data-unknown\]/);
    return true;
  });
});

test('parseTokens rejects an unclosed brace and names the line', () => {
  assert.throws(() => parseTokens(':root {\n  --x: 1px;\n'), /unclosed brace at line 1/);
  assert.throws(() => parseTokens(':root { --x: 1px; }}'), /unexpected } at line 1/);
});

test('parseTokens rejects an unclosed comment and names the line', () => {
  assert.throws(() => parseTokens(':root { --x: 1px; }\n/* open'), /unclosed comment at line 2/);
});

test('inferType follows the type rules in order', () => {
  const none = () => null;
  assert.equal(inferType('--dur-fast', '150ms', none), 'duration');
  assert.equal(inferType('--dur', '240ms', none), 'duration');
  assert.equal(inferType('--stagger', '30ms', none), 'duration');
  assert.equal(inferType('--ease-out', 'cubic-bezier(.22, 1, .36, 1)', none), 'cubicBezier');
  assert.equal(inferType('--ease-spring', 'linear(0, 1)', none), 'cubicBezier');
  assert.equal(inferType('--bg', '#ffffff', none), 'color');
  assert.equal(inferType('--line', 'rgb(0 0 0 / 8%)', none), 'color');
  assert.equal(inferType('--accent-soft', 'color-mix(in srgb, #000 10%, transparent)', none), 'color');
  assert.equal(inferType('--x', 'transparent', none), 'color');
  // A whole-value var() takes the type of the token it points at.
  assert.equal(inferType('--ease-spring', 'var(--ease-out)', (n) => (n === '--ease-out' ? 'cubicBezier' : null)), 'cubicBezier');
  assert.equal(inferType('--ha-red', 'var(--accent)', (n) => (n === '--accent' ? 'color' : null)), 'color');
  assert.equal(inferType('--ha-red', 'var(--accent)', none), 'string');
  // A value that only starts with var() is not a whole-value reference.
  assert.equal(inferType('--t-large-title', 'var(--title-weight, 700) 34px / 1.12 var(--font-title)', none), 'font');
  assert.equal(inferType('--shadow-card', '0 1px 2px #000', none), 'shadow');
  assert.equal(inferType('--focus-ring', '0 0 #0000', none), 'shadow');
  assert.equal(inferType('--theme-card', 'var(--a), var(--b)', none), 'shadow');
  assert.equal(inferType('--ring-dark', '0 0 0 0 transparent', none), 'shadow');
  assert.equal(inferType('--font-ui', "'Geist', sans-serif", none), 'fontFamily');
  assert.equal(inferType('--font-features', "'ss01' 0", none), 'string');
  assert.equal(inferType('--t-body', '400 15px / 1.5 var(--font-ui)', none), 'font');
  assert.equal(inferType('--s-1', '4px', none), 'dimension');
  assert.equal(inferType('--lift', '-3px', none), 'dimension');
  assert.equal(inferType('--pixel-tracking', '.16em', none), 'dimension');
  assert.equal(inferType('--sk-hi-mix', '10%', none), 'dimension');
  assert.equal(inferType('--gutter', 'clamp(16px, 3vw, 40px)', none), 'dimension');
  assert.equal(inferType('--r-sm', 'calc(6px * var(--radius-scale))', none), 'dimension');
  assert.equal(inferType('--leading', '1.5', none), 'number');
  assert.equal(inferType('--press', '.97', none), 'number');
  assert.equal(inferType('--shadow-style', 'soft', none), 'shadow');
  assert.equal(inferType('--poster-ratio', '2 / 3', none), 'string');
  assert.equal(inferType('--pill-pad', '0 10px', none), 'string');
});

test('diffExports reports changed, added, removed and renamed tokens', () => {
  const entry = (over) => ({
    $type: 'color',
    base: null,
    light: '#ffffff',
    systemDark: '#0b0b0c',
    dark: '#0b0b0c',
    alias: null,
    overrides: {},
    declaredIn: ['light', 'systemDark', 'dark'],
    references: [],
    ...over,
  });
  const before = { tokens: { '--bg': entry({}) } };
  const changed = { tokens: { '--bg': entry({ light: '#fefefe' }) } };
  assert.deepEqual(diffExports(before, changed), ['changed --bg light: #ffffff -> #fefefe']);
  assert.deepEqual(diffExports({ tokens: {} }, before), ['added --bg']);
  assert.deepEqual(diffExports(before, { tokens: {} }), ['removed --bg']);
  // A rename shows as one removed and one added line, sorted by token name.
  assert.deepEqual(diffExports(before, { tokens: { '--bg-x': entry({}) } }), ['removed --bg', 'added --bg-x']);
  const glowBefore = { tokens: { '--glow': entry({ $type: 'number', overrides: { glow: '0' } }) } };
  const glowAfter = { tokens: { '--glow': entry({ $type: 'number', overrides: { glow: '1' } }) } };
  assert.deepEqual(diffExports(glowBefore, glowAfter), ['changed --glow overrides.glow: 0 -> 1']);
  assert.deepEqual(diffExports(before, before), []);
});

test('--apply writes tokens.json and --check and --diff agree', (t) => {
  const dir = makeRoot(t, realCss);
  let r = runCli(dir, ['--apply']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'tokens export: wrote design-system/tokens/tokens.json (186 tokens, 362 declarations)\n');
  assert.ok(existsSync(join(dir, 'design-system/tokens/tokens.json')));
  const written = readExport(dir);
  assert.equal(written.counts.tokens, 186);
  assert.equal(written.counts.declarations, 362);
  assert.equal(written.holyarrsVersion, '1.4.26');

  r = runCli(dir, ['--check']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'tokens check: ok (186 tokens, 362 declarations)\n');

  r = runCli(dir, ['--diff']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'tokens diff: no changes\n');
});

test('no flag behaves like --check and main takes a root option', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const r = runCli(dir, []);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, 'tokens check: ok (186 tokens, 362 declarations)\n');

  const said = [];
  const code = main(['--diff'], { root: dir, stdout: (s) => said.push(s), stderr: (s) => said.push(`err: ${s}`) });
  assert.equal(code, 0);
  assert.deepEqual(said, ['tokens diff: no changes']);
});

test('--check writes nothing and exits 1 on a changed value', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const before = readFileSync(join(dir, 'design-system/tokens/tokens.json'), 'utf8');
  writeCss(dir, realCss.replace('--bg: #ffffff;', '--bg: #fefefe;'));
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /^tokens check: stale design-system\/tokens\/tokens\.json\n/);
  assert.equal(readFileSync(join(dir, 'design-system/tokens/tokens.json'), 'utf8'), before);

  const d = runCli(dir, ['--diff']);
  assert.equal(d.status, 1);
  assert.ok(d.stdout.includes('changed --bg light: #ffffff -> #fefefe'), d.stdout);
});

test('--check exits 1 on an added token', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  writeCss(dir, realCss + '\n:root { --zz-new: 7px; }\n');
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  const d = runCli(dir, ['--diff']);
  assert.equal(d.status, 1);
  assert.ok(d.stdout.includes('added --zz-new'), d.stdout);
});

test('--check exits 1 on a removed token', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  writeCss(dir, realCss.replace('--topbar: 4.0625rem;', ''));
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  const d = runCli(dir, ['--diff']);
  assert.equal(d.status, 1);
  assert.ok(d.stdout.includes('removed --topbar'), d.stdout);
});

test('--check exits 1 on a renamed token', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  writeCss(dir, realCss.replace('--topbar: 4.0625rem;', '--topbar-x: 4.0625rem;'));
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  const d = runCli(dir, ['--diff']);
  assert.equal(d.status, 1);
  assert.ok(d.stdout.includes('removed --topbar'), d.stdout);
  assert.ok(d.stdout.includes('added --topbar-x'), d.stdout);
});

test('--check exits 1 when a token moves between mode blocks', (t) => {
  const dir = makeRoot(t, realCss);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const moved = realCss
    .replace('  --gutter: clamp(16px, 3vw, 40px);\n', '')
    .replace('--bg: #ffffff;', '--bg: #ffffff;\n  --gutter: clamp(16px, 3vw, 40px);');
  assert.notEqual(moved, realCss);
  writeCss(dir, moved);
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  const d = runCli(dir, ['--diff']);
  assert.equal(d.status, 1);
  assert.ok(d.stdout.includes('changed --gutter declaredIn'), d.stdout);
});

test('--apply exits 1 on an unknown selector and names it', (t) => {
  const dir = makeRoot(t, realCss + '\n[data-unknown] { --zz: 1px; }\n');
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown selector: \[data-unknown\]/);
  assert.ok(!existsSync(join(dir, 'design-system/tokens/tokens.json')));
});

test('--apply exits 1 on an unclosed brace and on an unclosed comment', (t) => {
  const braceDir = makeRoot(t, realCss + '\n:root { --zz: 1px;\n');
  const brace = runCli(braceDir, ['--apply']);
  assert.equal(brace.status, 1);
  assert.match(brace.stderr, /unclosed brace at line \d+/);

  const commentDir = makeRoot(t, realCss + '\n/* open\n');
  const comment = runCli(commentDir, ['--apply']);
  assert.equal(comment.status, 1);
  assert.match(comment.stderr, /unclosed comment at line \d+/);
});

test('a bad flag or two mode flags exit 2 with a usage line', (t) => {
  const dir = makeRoot(t, realCss);
  const bad = runCli(dir, ['--bogus']);
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /^usage: /);
  const two = runCli(dir, ['--apply', '--check']);
  assert.equal(two.status, 2);
  assert.match(two.stderr, /^usage: /);
});

test('a missing VERSION exits 2', (t) => {
  const dir = makeRoot(t, realCss);
  rmSync(join(dir, 'VERSION'));
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /VERSION/);
});

test('--apply exits 1 when the tokens folder is missing', (t) => {
  const dir = makeRoot(t, realCss);
  rmSync(join(dir, 'design-system/tokens'), { recursive: true });
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /missing folder/);
});

test('the real source exports 186 tokens and 362 declarations', () => {
  const parsed = parseTokens(realCss);
  assert.deepEqual(parsed.counts, { lines: 696, declarations: 362, tokens: 186 });
  const exported = exportTokens(parsed, { source: cssRel, holyarrsVersion: realVersion });
  assert.equal(exported.source, cssRel);
  assert.equal(exported.holyarrsVersion, realVersion);
  assert.equal(Object.keys(exported.contexts).length, 26);
  assert.equal(Object.keys(exported.tokens).length, 186);
  for (const entry of Object.values(exported.tokens)) assertEntrySchema(entry);

  const tokens = exported.tokens;
  assert.equal(tokens['--bg'].$type, 'color');
  assert.equal(tokens['--bg'].base, null);
  assert.equal(tokens['--bg'].light, '#ffffff');
  assert.equal(tokens['--bg'].systemDark, '#0b0b0c');
  assert.equal(tokens['--bg'].dark, '#0b0b0c');

  assert.equal(tokens['--on-accent'].$type, 'color');
  assert.equal(tokens['--on-accent'].light, '#ffffff');
  assert.equal(tokens['--on-accent'].dark, '#000000');
  // System dark has no own declaration, so it falls back to the base value.
  assert.equal(tokens['--on-accent'].systemDark, '#fff');
  assert.equal(tokens['--on-accent'].base, '#fff');
  assert.deepEqual(tokens['--on-accent'].declaredIn, ['light', 'dark', 'base']);
  // The base value is the last one in :root, on line 691 of the source.
  const baseDecl = parsed.declarations.find((d) => d.name === '--on-accent' && d.context === 'base');
  assert.equal(baseDecl.line, 691);

  assert.equal(tokens['--glow'].$type, 'number');
  assert.equal(tokens['--glow'].base, '0');
  assert.equal(tokens['--glow'].overrides.glow, '1');

  assert.equal(tokens['--focus-ring'].$type, 'shadow');
  assert.equal(tokens['--focus-ring'].overrides.controlsClassic, '0 0 #0000');

  assert.equal(tokens['--ease-spring'].$type, 'cubicBezier');
  assert.ok(tokens['--ease-spring'].overrides.supportsLinear.startsWith('linear('));
});

test('the real repository passes --check', () => {
  const r = runCli(root, ['--check']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(r.stdout, 'tokens check: ok (186 tokens, 362 declarations)\n');
  const d = runCli(root, ['--diff']);
  assert.equal(d.status, 0, d.stderr + d.stdout);
  assert.equal(d.stdout, 'tokens diff: no changes\n');
});
