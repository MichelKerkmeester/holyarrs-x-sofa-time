// Tests for design-system/scripts/build-manifest.mjs. Run from the root of the
// repository:
//
//   node --test design-system/scripts/test_build_manifest.mjs
//
// Temp copies of the source live under os.tmpdir(). Nothing here writes into
// the source tree. The tests that read the real repository compare it with a
// directory listing, never with a fixed total, and run --check, which writes
// nothing.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import {
  LAYER_ORDER,
  LAYER_TABLE,
  UI_REL,
  classifyLayer,
  kebabCase,
  countLines,
  extractVarNames,
  parseSveltePart,
  parseHelper,
  buildManifest,
  collectCallers,
  diffManifest,
  collectStrings,
  findPlannedLeak,
  loadPlannedIds,
  loadParsers,
  ManifestError,
} from './build-manifest.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '../..');
const scriptPath = join(scriptDir, 'build-manifest.mjs');
const parsers = loadParsers();

function runCli(cwd, args) {
  return spawnSync(process.execPath, [scriptPath, ...args], { cwd, encoding: 'utf8' });
}

function snapshot(dir) {
  const out = new Map();
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.set(p.slice(dir.length + 1), createHash('sha256').update(readFileSync(p)).digest('hex'));
    }
  };
  walk(dir);
  return out;
}

const BUTTON_FIXTURE = `<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon from './Icon.svelte';
	import { splitWords } from './words.ts';

	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		variant?: 'primary' | 'plain';
		label: string;
		children: Snippet;
	};
	let { variant = 'primary', label, children, class: cls = '', type = 'button', ...rest }: Props = $props();
</script>

<button class="fixture {cls}" {type}>{label}{@render children()}</button>

<style>
	.fixture { color: var(--accent); border-color: var(--local-thing); }
</style>
`;

const ICON_FIXTURE = `<script lang="ts">
	let { name, size = 20 }: { name: string; size?: number } = $props();
	let scale = $state(1);
</script>

<svg width={size * scale}><path d={name} /></svg>
`;

const SHEET_FIXTURE = `<script lang="ts">
	import type { Snippet } from 'svelte';
	let {
		open = $bindable(false),
		children
	}: {
		open?: boolean;
		children: Snippet;
	} = $props();
</script>

{#if open}{@render children()}{/if}
`;

const SKCARD_FIXTURE = `<script lang="ts">
	let { text = true }: { text?: boolean } = $props();
</script>

<div class="sk">{text}</div>
`;

const BADGE_FIXTURE = `<script lang="ts">
	let { label }: { label: string } = $props();
</script>

<span class="badge">{label}</span>
`;

const WORDS_FIXTURE = `export type WordPart = { tag: string | null; text: string };

export function splitWords(line: string): WordPart[] {
	return [{ tag: null, text: line }];
}

export const MARK = /x/;
`;

const ASK_FIXTURE = `export type AskOptions = { yes?: string };

export const asking = { now: null };

export function ask(message: string): boolean {
	return message.length > 0;
}
`;

const ROUTE_FIXTURE = `<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import { splitWords } from '#lib/ui/words.ts';
	import { SkCard } from '#lib/ui/sk/index.ts';
</script>

<Button label="hi">x</Button>
`;

// A small tree with four parts in four layers, two helpers, one ignored test
// file and one route that calls three of them.
function makeRoot(t, extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'build-manifest-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = {
    VERSION: '1.4.26\n',
    'design-system/planned.json': JSON.stringify({ parts: [] }),
    [`${UI_REL}/Button.svelte`]: BUTTON_FIXTURE,
    [`${UI_REL}/Icon.svelte`]: ICON_FIXTURE,
    [`${UI_REL}/Sheet.svelte`]: SHEET_FIXTURE,
    [`${UI_REL}/sk/SkCard.svelte`]: SKCARD_FIXTURE,
    [`${UI_REL}/sk/index.ts`]: `export { default as SkCard } from './SkCard.svelte';\n`,
    [`${UI_REL}/words.ts`]: WORDS_FIXTURE,
    [`${UI_REL}/ask.svelte.ts`]: ASK_FIXTURE,
    [`${UI_REL}/words.test.ts`]: `import { splitWords } from './words.ts';\n// a test file never counts as a caller\n`,
    'app/frontend/src/routes/demo/+page.svelte': ROUTE_FIXTURE,
    ...extra,
  };
  for (const [rel, text] of Object.entries(files)) {
    const abs = join(dir, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  return dir;
}

function nullEnv() {
  return { ts: parsers.ts, svelte: parsers.svelte, helperStems: new Set(), resolveSpec: () => null };
}

test('kebabCase inserts a dash before a capital that follows a lowercase letter', () => {
  assert.equal(kebabCase('ActionButton'), 'action-button');
  assert.equal(kebabCase('SkCard'), 'sk-card');
  assert.equal(kebabCase('SkRowTitle'), 'sk-row-title');
  assert.equal(kebabCase('Icon'), 'icon');
  assert.equal(kebabCase('VersionRoutingFields'), 'version-routing-fields');
});

test('classifyLayer answers the frozen table and rejects unknown names', () => {
  assert.equal(classifyLayer('Button'), 'atoms');
  assert.equal(classifyLayer('Sheet'), 'organisms');
  assert.equal(classifyLayer('SkCard'), 'skeletons');
  assert.equal(classifyLayer('Zzz'), null);
  for (const layer of Object.values(LAYER_TABLE)) assert.ok(LAYER_ORDER.includes(layer));
});

test('countLines and extractVarNames read a source text', () => {
  assert.equal(countLines('a\nb\n'), 2);
  assert.equal(countLines('a\nb'), 2);
  assert.equal(countLines(''), 0);
  assert.deepEqual(extractVarNames('a { color: var(--b); } c { x: var( --a, 1px ); } d { y: var(--b); }'), ['--a', '--b']);
});

test('parseSveltePart reads a type Props part with an inherited attribute bag', () => {
  const parsed = parseSveltePart(BUTTON_FIXTURE, 'Fixture.svelte', nullEnv());
  assert.deepEqual(
    parsed.props.map((p) => p.name),
    ['variant', 'label', 'children', 'class', 'type'],
  );
  const variant = parsed.props.find((p) => p.name === 'variant');
  assert.equal(variant.type, `'primary' | 'plain'`);
  assert.equal(variant.optional, true);
  assert.equal(variant.default, `'primary'`);
  const label = parsed.props.find((p) => p.name === 'label');
  assert.equal(label.type, 'string');
  assert.equal(label.optional, false);
  assert.equal(label.default, null);
  const cls = parsed.props.find((p) => p.name === 'class');
  assert.equal(cls.type, 'inherited');
  assert.equal(cls.optional, true);
  assert.equal(cls.default, `''`);
  const type = parsed.props.find((p) => p.name === 'type');
  assert.equal(type.type, 'inherited');
  assert.equal(type.default, `'button'`);
  assert.deepEqual(parsed.axes, [
    { property: 'variant', type: `'primary' | 'plain'`, values: ['primary', 'plain'], default: 'primary' },
  ]);
  assert.deepEqual(parsed.slots, ['children']);
  assert.deepEqual(parsed.tokens, ['--accent', '--local-thing']);
});

test('parseSveltePart reads an inline props type and a multi-line binding', () => {
  const inline = parseSveltePart(ICON_FIXTURE, 'Fixture.svelte', nullEnv());
  assert.deepEqual(inline.props, [
    { name: 'name', type: 'string', optional: false, default: null },
    { name: 'size', type: 'number', optional: true, default: '20' },
  ]);
  const multi = parseSveltePart(SHEET_FIXTURE, 'Fixture.svelte', nullEnv());
  assert.deepEqual(multi.props, [
    { name: 'open', type: 'boolean', optional: true, default: '$bindable(false)' },
    { name: 'children', type: 'Snippet', optional: false, default: null },
  ]);
  assert.deepEqual(multi.slots, ['children']);
});

test('parseHelper lists type, function and const exports, sorted', () => {
  const exportsList = parseHelper(WORDS_FIXTURE, 'words.ts', nullEnv());
  assert.deepEqual(exportsList, ['MARK', 'WordPart', 'splitWords']);
});

test('buildManifest reads a fixture tree end to end', (t) => {
  const dir = makeRoot(t);
  const manifest = buildManifest(dir, parsers);
  assert.equal(manifest.holyarrsVersion, '1.4.26');
  assert.equal(manifest.generatedBy, 'design-system/scripts/build-manifest.mjs');
  assert.deepEqual(
    manifest.components.map((c) => c.name),
    ['Button', 'Icon', 'Sheet', 'SkCard'],
  );
  const button = manifest.components.find((c) => c.name === 'Button');
  assert.equal(button.layer, 'atoms');
  assert.equal(button.tier, 1);
  assert.equal(button.page, 'design-system/components/atoms/button/README.md');
  assert.equal(button.gallery, 'button');
  assert.deepEqual(button.parts, ['Icon']);
  assert.deepEqual(button.model, ['words']);
  assert.equal(button.lines, countLines(BUTTON_FIXTURE));
  const expectedHash = 'sha256:' + createHash('sha256').update(readFileSync(join(dir, button.file))).digest('hex');
  assert.equal(button.hash, expectedHash);
  const icon = manifest.components.find((c) => c.name === 'Icon');
  assert.equal(icon.tier, 2, 'a part with $state is tier 2 even in the atoms layer');
  const sheet = manifest.components.find((c) => c.name === 'Sheet');
  assert.equal(sheet.tier, 2, 'an organisms part is tier 2 without $state');
  const skcard = manifest.components.find((c) => c.name === 'SkCard');
  assert.equal(skcard.layer, 'skeletons');
  assert.equal(skcard.file, `${UI_REL}/sk/SkCard.svelte`);
  assert.equal(skcard.page, 'design-system/components/skeletons/sk-card/README.md');
  assert.equal(skcard.tier, 1);

  const words = manifest.internals.find((h) => h.name === 'words');
  assert.equal(words.kind, 'ts');
  assert.deepEqual(words.exports, ['MARK', 'WordPart', 'splitWords']);
  // Button.svelte and the route import words. words.test.ts never counts.
  assert.equal(words.usedBy, 2);
  assert.equal(words.reason, 'Shared helper in lib/ui used by 2 files.');
  const ask = manifest.internals.find((h) => h.name === 'ask');
  assert.equal(ask.kind, 'svelte-state');
  assert.equal(ask.reason, 'Shared rune state in lib/ui used by 0 files.');
  assert.deepEqual(manifest.internals.map((h) => h.file), [...manifest.internals.map((h) => h.file)].sort());
});

test('collectCallers counts route callers and the sk barrel, and skips lib/ui tests', (t) => {
  const dir = makeRoot(t);
  const manifest = buildManifest(dir, parsers);
  const found = collectCallers(dir, parsers, manifest.components, manifest.internals);
  assert.deepEqual([...found.parts.get('Button')].sort(), ['app/frontend/src/routes/demo/+page.svelte']);
  assert.deepEqual([...found.parts.get('Icon')].sort(), [`${UI_REL}/Button.svelte`]);
  assert.deepEqual([...found.parts.get('SkCard')].sort(), ['app/frontend/src/routes/demo/+page.svelte']);
  assert.deepEqual([...found.parts.get('Sheet')], []);
  assert.deepEqual(
    [...found.helpers.get('words')].sort(),
    [`${UI_REL}/Button.svelte`, 'app/frontend/src/routes/demo/+page.svelte'],
  );
});

test('a part outside the layer table fails with unknown part', (t) => {
  const dir = makeRoot(t, { [`${UI_REL}/Zzz.svelte`]: BADGE_FIXTURE });
  assert.throws(() => buildManifest(dir, parsers), (error) => error instanceof ManifestError && /unknown part Zzz/.test(error.message));
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unknown part Zzz/);
  assert.ok(!existsSync(join(dir, 'design-system/components.json')), 'nothing is written');
});

test('a fixture tree with one more part that is in the table passes', (t) => {
  const dir = makeRoot(t, { [`${UI_REL}/Badge.svelte`]: BADGE_FIXTURE });
  const manifest = buildManifest(dir, parsers);
  assert.equal(manifest.components.length, 5);
  const badge = manifest.components.find((c) => c.name === 'Badge');
  assert.equal(badge.layer, 'atoms');
  assert.equal(badge.page, 'design-system/components/atoms/badge/README.md');
});

test('an empty scan fails: no parts, then no helpers', (t) => {
  const noParts = mkdtempSync(join(tmpdir(), 'build-manifest-'));
  t.after(() => rmSync(noParts, { recursive: true, force: true }));
  mkdirSync(join(noParts, UI_REL), { recursive: true });
  mkdirSync(join(noParts, 'design-system'), { recursive: true });
  writeFileSync(join(noParts, 'VERSION'), '1.4.26\n');
  writeFileSync(join(noParts, 'design-system/planned.json'), JSON.stringify({ parts: [] }));
  const r1 = runCli(noParts, ['--apply']);
  assert.equal(r1.status, 1);
  assert.match(r1.stderr, /no parts found/);

  const noHelpers = makeRoot(t);
  rmSync(join(noHelpers, UI_REL, 'words.ts'));
  rmSync(join(noHelpers, UI_REL, 'ask.svelte.ts'));
  const r2 = runCli(noHelpers, ['--apply']);
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /no helpers found/);
});

test('a planned id that equals a whole manifest value fails the run', (t) => {
  const dir = makeRoot(t);
  writeFileSync(
    join(dir, 'design-system/planned.json'),
    JSON.stringify({ parts: [{ id: 'button', name: 'Button', status: 'planned' }] }),
  );
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /planned id leaked button/);
  assert.ok(!existsSync(join(dir, 'design-system/components.json')));
  assert.deepEqual(loadPlannedIds(dir), ['button']);
});

test('findPlannedLeak compares whole strings only', () => {
  assert.equal(findPlannedLeak(['button'], ['a', 'button', 'c']), 'button');
  assert.equal(findPlannedLeak(['button'], ['buttons', 'Button']), null);
  assert.equal(findPlannedLeak([], ['button']), null);
  assert.deepEqual(collectStrings({ a: ['x', { b: 'y' }], c: 1 }), ['x', 'y']);
});

test('--apply writes only components.json and --check writes nothing on a stale field', (t) => {
  const dir = makeRoot(t);
  const before = snapshot(dir);
  const applied = runCli(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  assert.equal(applied.stdout, 'manifest: wrote design-system/components.json (4 components, 2 internals)\n');
  const after = snapshot(dir);
  const changed = [...after.keys()].filter((k) => !before.has(k) || before.get(k) !== after.get(k));
  assert.deepEqual(changed, ['design-system/components.json']);

  const manifestPath = join(dir, 'design-system/components.json');
  const written = readFileSync(manifestPath, 'utf8');
  const checked = runCli(dir, ['--check']);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(checked.stdout, 'manifest check: ok (4 components, 2 internals)\n');

  // A prop default moves, so the manifest is stale. --check writes nothing.
  const partPath = join(dir, UI_REL, 'Button.svelte');
  writeFileSync(partPath, readFileSync(partPath, 'utf8').replace("variant = 'primary'", "variant = 'plain'"));
  const stale = runCli(dir, ['--check']);
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /manifest check: stale design-system\/components\.json/);
  assert.match(stale.stdout, /changed component Button props/);
  assert.equal(readFileSync(manifestPath, 'utf8'), written, 'the manifest file is untouched');
  const afterStale = snapshot(dir);
  const changedAfterStale = [...afterStale.keys()].filter((k) => after.get(k) !== afterStale.get(k));
  assert.deepEqual(changedAfterStale, [`${UI_REL}/Button.svelte`]);
});

test('no flag behaves like --check, and bad flags exit 2', (t) => {
  const dir = makeRoot(t);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const bare = runCli(dir, []);
  assert.equal(bare.status, 0);
  assert.equal(bare.stdout, 'manifest check: ok (4 components, 2 internals)\n');
  const bad = runCli(dir, ['--bogus']);
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /^usage: /);
  const two = runCli(dir, ['--apply', '--check']);
  assert.equal(two.status, 2);
  assert.match(two.stderr, /^usage: /);
});

test('a missing VERSION exits 1', (t) => {
  const dir = makeRoot(t);
  rmSync(join(dir, 'VERSION'));
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /VERSION/);
});

test('a missing manifest is stale, not ok', (t) => {
  const dir = makeRoot(t);
  const r = runCli(dir, ['--check']);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /stale/);
});

test('diffManifest names added, removed and changed entries', () => {
  const before = {
    description: 'a',
    holyarrsVersion: '1',
    generatedBy: 'b',
    tiers: {},
    layers: {},
    components: [{ name: 'Button', layer: 'atoms', props: [] }],
    internals: [{ file: 'x.ts', usedBy: 1 }],
  };
  const after = {
    description: 'a',
    holyarrsVersion: '1',
    generatedBy: 'b',
    tiers: {},
    layers: {},
    components: [
      { name: 'Button', layer: 'atoms', props: [{ name: 'label' }] },
      { name: 'Badge', layer: 'atoms', props: [] },
    ],
    internals: [],
  };
  const lines = diffManifest(before, after);
  assert.ok(lines.includes('changed component Button props'));
  assert.ok(lines.includes('added component Badge'));
  assert.ok(lines.includes('removed internal x.ts'));
  assert.deepEqual(diffManifest(null, after), ['missing design-system/components.json']);
});

test('the real tree matches its directory listing, never a fixed total', () => {
  const uiDir = join(root, UI_REL);
  const rootParts = readdirSync(uiDir).filter((f) => f.endsWith('.svelte'));
  const skParts = readdirSync(join(uiDir, 'sk')).filter((f) => f.endsWith('.svelte'));
  const helpers = readdirSync(uiDir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
  const manifest = buildManifest(root, parsers);
  assert.equal(manifest.components.length, rootParts.length + skParts.length);
  assert.equal(manifest.internals.length, helpers.length);
  for (const f of rootParts) {
    assert.ok(manifest.components.some((c) => c.file === `${UI_REL}/${f}`), `missing part ${f}`);
  }
  for (const f of skParts) {
    assert.ok(manifest.components.some((c) => c.file === `${UI_REL}/sk/${f}`), `missing sk part ${f}`);
  }
  for (const f of helpers) {
    assert.ok(manifest.internals.some((h) => h.file === `${UI_REL}/${f}`), `missing helper ${f}`);
  }
  for (const c of manifest.components) {
    assert.ok(classifyLayer(c.name), `part ${c.name} is not in the layer table`);
    assert.ok(LAYER_ORDER.includes(c.layer));
  }
  // Sorted by layer order, then name.
  const keys = manifest.components.map((c) => `${LAYER_ORDER.indexOf(c.layer)}:${c.name}`);
  assert.deepEqual(keys, [...keys].sort());
});

test('every real component entry holds the planned fields with the planned types', () => {
  const manifest = buildManifest(root, parsers);
  const KEYS = ['name', 'component', 'layer', 'tier', 'file', 'page', 'gallery', 'props', 'axes', 'slots', 'parts', 'model', 'tokens', 'lines', 'hash'];
  for (const c of manifest.components) {
    assert.deepEqual(Object.keys(c), KEYS, `keys of ${c.name}`);
    assert.equal(c.component, c.name);
    assert.ok(c.tier === 1 || c.tier === 2);
    assert.ok(c.page.startsWith(`design-system/components/${c.layer}/`));
    assert.ok(c.page.endsWith('/README.md'));
    assert.equal(c.gallery, kebabCase(c.name));
    assert.ok(existsSync(join(root, c.file)), `missing source ${c.file}`);
    assert.ok(c.lines > 0);
    assert.match(c.hash, /^sha256:[0-9a-f]{64}$/);
    assert.deepEqual(c.tokens, [...c.tokens].sort());
    assert.deepEqual(c.parts, [...c.parts].sort());
    assert.deepEqual(c.model, [...c.model].sort());
    for (const p of c.props) {
      assert.deepEqual(Object.keys(p), ['name', 'type', 'optional', 'default']);
      assert.equal(typeof p.name, 'string');
      assert.equal(typeof p.type, 'string');
      assert.equal(typeof p.optional, 'boolean');
      assert.ok(p.default === null || typeof p.default === 'string');
    }
    for (const a of c.axes) {
      assert.deepEqual(Object.keys(a), ['property', 'type', 'values', 'default']);
      assert.ok(Array.isArray(a.values) && a.values.length > 0);
      assert.ok(a.default === null || a.values.includes(a.default));
    }
    // The tier rule restated from the source, not from a literal.
    const source = readFileSync(join(root, c.file), 'utf8');
    const expectedTier = source.includes('$state') || c.layer === 'organisms' ? 2 : 1;
    assert.equal(c.tier, expectedTier, `tier of ${c.name}`);
    assert.equal(c.lines, countLines(source));
    assert.equal(c.hash, 'sha256:' + createHash('sha256').update(readFileSync(join(root, c.file))).digest('hex'));
  }
});

test('the real Button, Icon, Sheet and SkCard entries read true', () => {
  const manifest = buildManifest(root, parsers);
  const button = manifest.components.find((c) => c.name === 'Button');
  assert.equal(button.layer, 'atoms');
  assert.equal(button.page, 'design-system/components/atoms/button/README.md');
  assert.deepEqual(button.parts, ['Icon']);
  assert.ok(button.slots.includes('children'));
  assert.ok(button.tokens.includes('--r-btn'));
  const variant = button.props.find((p) => p.name === 'variant');
  assert.equal(variant.type, `'primary' | 'secondary' | 'plain' | 'destructive'`);
  assert.equal(variant.default, `'secondary'`);
  const variantAxis = button.axes.find((a) => a.property === 'variant');
  assert.deepEqual(variantAxis.values, ['primary', 'secondary', 'plain', 'destructive']);
  assert.equal(variantAxis.default, 'secondary');
  const inherited = button.props.find((p) => p.name === 'type');
  assert.equal(inherited.type, 'inherited');

  const icon = manifest.components.find((c) => c.name === 'Icon');
  assert.deepEqual(icon.props[0], { name: 'name', type: 'IconName', optional: false, default: null });
  assert.equal(icon.props.find((p) => p.name === 'size').default, '20');

  const sheet = manifest.components.find((c) => c.name === 'Sheet');
  assert.equal(sheet.layer, 'organisms');
  assert.equal(sheet.tier, 2);
  assert.equal(sheet.props.find((p) => p.name === 'open').default, '$bindable(false)');
  assert.ok(sheet.slots.includes('children'));
  assert.ok(sheet.slots.includes('footer'));
  assert.ok(sheet.model.length > 0, 'Sheet imports shared helpers');

  const skcard = manifest.components.find((c) => c.name === 'SkCard');
  assert.equal(skcard.layer, 'skeletons');
  assert.equal(skcard.file, `${UI_REL}/sk/SkCard.svelte`);
  assert.equal(skcard.page, 'design-system/components/skeletons/sk-card/README.md');
  assert.equal(skcard.gallery, 'sk-card');
});

test('every real internals entry holds the planned fields', () => {
  const manifest = buildManifest(root, parsers);
  const KEYS = ['name', 'file', 'kind', 'exports', 'usedBy', 'reason', 'hash'];
  for (const h of manifest.internals) {
    assert.deepEqual(Object.keys(h), KEYS, `keys of ${h.file}`);
    assert.ok(h.kind === 'ts' || h.kind === 'svelte-state');
    assert.equal(h.kind === 'svelte-state', h.file.endsWith('.svelte.ts'));
    assert.deepEqual(h.exports, [...new Set(h.exports)].sort());
    assert.ok(Number.isInteger(h.usedBy) && h.usedBy >= 0);
    assert.match(h.hash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(h.hash, 'sha256:' + createHash('sha256').update(readFileSync(join(root, h.file))).digest('hex'));
    const word = h.kind === 'svelte-state' ? 'rune state' : 'helper';
    assert.equal(h.reason, `Shared ${word} in lib/ui used by ${h.usedBy} files.`);
  }
  const tsHelper = manifest.internals.find((h) => h.kind === 'ts' && h.name === 'words');
  assert.ok(tsHelper, 'a ts helper exists');
  assert.ok(tsHelper.exports.includes('splitWords'));
  const stateHelper = manifest.internals.find((h) => h.kind === 'svelte-state');
  assert.ok(stateHelper, 'a svelte-state helper exists');
  assert.match(stateHelper.reason, /^Shared rune state in lib\/ui used by \d+ files\.$/);
  // usedBy counts callers, so a helper with importers scores above zero.
  assert.ok(manifest.internals.some((h) => h.usedBy > 0));
});

test('the real repository passes --check with counts from the directory listing', () => {
  const uiDir = join(root, UI_REL);
  const partCount =
    readdirSync(uiDir).filter((f) => f.endsWith('.svelte')).length +
    readdirSync(join(uiDir, 'sk')).filter((f) => f.endsWith('.svelte')).length;
  const helperCount = readdirSync(uiDir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts')).length;
  const r = runCli(root, ['--check']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(r.stdout, `manifest check: ok (${partCount} components, ${helperCount} internals)\n`);
});

test('loadParsers names the install command when the dependency is missing', () => {
  assert.throws(() => loadParsers(join(tmpdir(), 'no-such-repo')), (error) => {
    assert.equal(error.name, 'UsageError');
    assert.match(error.message, /npm --prefix app\/frontend ci/);
    return true;
  });
});
