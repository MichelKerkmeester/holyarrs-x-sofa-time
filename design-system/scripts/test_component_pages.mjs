// Tests for design-system/scripts/component-pages.mjs. Run from the root of
// the repository:
//
//   node --test design-system/scripts/test_component_pages.mjs
//
// Temp copies of the tree live under os.tmpdir(). Nothing here writes into
// the source tree. The tests that read the real repository run --check, which
// writes nothing, and count markers against the manifest, never against a
// fixed total.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import {
  BLOCK_KINDS,
  MarkerError,
  marker,
  renderProperties,
  renderTokens,
  renderWhereUsed,
  renderFolderList,
  renderManifestList,
  spliceBlocks,
  partSkeleton,
  layerSkeleton,
  buildTargets,
  main,
} from './component-pages.mjs';
import { collectStrings } from './build-manifest.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDir, '../..');
const scriptPath = join(scriptDir, 'component-pages.mjs');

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

const SEVEN_HEADINGS = [
  '## When to use it',
  '## Anatomy',
  '## States',
  '## Keyboard and screen reader',
  '## Properties',
  '## Tokens',
  '## Where it is used',
];

function fixtureManifest() {
  return {
    description: 'fixture manifest',
    holyarrsVersion: '1.4.26',
    generatedBy: 'design-system/scripts/build-manifest.mjs',
    tiers: { '1': 'one', '2': 'two' },
    layers: { atoms: 'a', skeletons: 'b' },
    components: [
      {
        name: 'FixtureButton',
        component: 'FixtureButton',
        layer: 'atoms',
        tier: 1,
        file: 'app/frontend/src/lib/ui/FixtureButton.svelte',
        page: 'design-system/components/atoms/fixture-button/README.md',
        gallery: 'fixture-button',
        props: [
          { name: 'variant', type: `'primary' | 'plain'`, optional: true, default: `'primary'` },
          { name: 'label', type: 'string', optional: false, default: null },
          { name: 'children', type: 'Snippet', optional: false, default: null },
          { name: 'type', type: 'inherited', optional: true, default: `'button'` },
        ],
        axes: [{ property: 'variant', type: `'primary' | 'plain'`, values: ['primary', 'plain'], default: 'primary' }],
        slots: ['children'],
        parts: ['Icon'],
        model: [],
        tokens: ['--accent', '--local-thing'],
        lines: 7,
        hash: 'sha256:' + '0'.repeat(64),
      },
      {
        name: 'FixtureSk',
        component: 'FixtureSk',
        layer: 'skeletons',
        tier: 1,
        file: 'app/frontend/src/lib/ui/FixtureSk.svelte',
        page: 'design-system/components/skeletons/fixture-sk/README.md',
        gallery: 'fixture-sk',
        props: [{ name: 'text', type: 'boolean', optional: true, default: 'true' }],
        axes: [],
        slots: [],
        parts: [],
        model: [],
        tokens: [],
        lines: 5,
        hash: 'sha256:' + '1'.repeat(64),
      },
    ],
    internals: [],
  };
}

const BUTTON_SOURCE = `<script lang="ts">
	let { label }: { label: string } = $props();
</script>

<button style="color: var(--accent); border-color: var(--local-thing)">{label}</button>
`;

const SK_SOURCE = `<script lang="ts">
	let { text = true }: { text?: boolean } = $props();
</script>

<div class="sk">{text}</div>
`;

const ROUTE_SOURCE = `<script lang="ts">
	import FixtureButton from '#lib/ui/FixtureButton.svelte';
</script>

<FixtureButton label="hi" />
`;

const ROOT_README = `# Design system

Hand prose stays.

## All parts

<!-- component-pages:manifest-list:start -->
<!-- component-pages:manifest-list:end -->
`;

const ATOMS_README = `# Atoms

Hand prose stays.

## Parts

<!-- component-pages:folder-list:start -->
<!-- component-pages:folder-list:end -->
`;

function fixtureTokens(extra = {}) {
  return {
    tokens: {
      '--accent': {
        $type: 'color',
        base: null,
        light: '#ffffff',
        systemDark: '#000000',
        dark: '#000000',
        alias: null,
        overrides: {},
        declaredIn: ['light', 'dark'],
        references: [],
      },
      '--alias-only': {
        $type: 'color',
        base: null,
        light: null,
        systemDark: null,
        dark: null,
        alias: 'var(--accent)',
        overrides: {},
        declaredIn: ['alias'],
        references: ['--accent'],
      },
      ...extra,
    },
  };
}

function makeRoot(t, extra = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'component-pages-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const files = {
    'design-system/components.json': JSON.stringify(fixtureManifest(), null, 2),
    'design-system/planned.json': JSON.stringify({ parts: [] }),
    'design-system/tokens/tokens.json': JSON.stringify(fixtureTokens(), null, 2),
    'design-system/README.md': ROOT_README,
    'design-system/components/atoms/README.md': ATOMS_README,
    'app/frontend/src/lib/ui/FixtureButton.svelte': BUTTON_SOURCE,
    'app/frontend/src/lib/ui/FixtureSk.svelte': SK_SOURCE,
    'app/frontend/src/routes/demo/+page.svelte': ROUTE_SOURCE,
    ...extra,
  };
  for (const [rel, text] of Object.entries(files)) {
    const abs = join(dir, rel);
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, text);
  }
  return dir;
}

test('marker builds the exact marker lines and BLOCK_KINDS lists the five kinds', () => {
  assert.equal(marker('properties', 'start'), '<!-- component-pages:properties:start -->');
  assert.equal(marker('folder-list', 'end'), '<!-- component-pages:folder-list:end -->');
  assert.deepEqual(BLOCK_KINDS, ['properties', 'tokens', 'where-used', 'folder-list', 'manifest-list']);
});

test('spliceBlocks replaces only the body and keeps hand prose byte for byte', () => {
  const text = `before\n${marker('properties', 'start')}\nold body\n${marker('properties', 'end')}\nafter\n`;
  const out = spliceBlocks(text, 'properties', ['new body', 'second line']);
  assert.equal(out, `before\n${marker('properties', 'start')}\nnew body\nsecond line\n${marker('properties', 'end')}\nafter\n`);
});

test('spliceBlocks appends a missing pair at the end', () => {
  const out = spliceBlocks('hand prose\n', 'tokens', ['body']);
  assert.equal(out, `hand prose\n\n${marker('tokens', 'start')}\nbody\n${marker('tokens', 'end')}\n`);
  const noNewline = spliceBlocks('hand prose', 'tokens', ['body']);
  assert.equal(noNewline, `hand prose\n\n${marker('tokens', 'start')}\nbody\n${marker('tokens', 'end')}\n`);
});

test('spliceBlocks throws on an unclosed, stray or duplicate marker', () => {
  assert.throws(() => spliceBlocks(`${marker('tokens', 'start')}\nbody\n`, 'tokens', []), MarkerError);
  assert.throws(() => spliceBlocks(`${marker('tokens', 'end')}\n`, 'tokens', []), MarkerError);
  assert.throws(
    () =>
      spliceBlocks(
        `${marker('tokens', 'start')}\n${marker('tokens', 'end')}\n${marker('tokens', 'start')}\n${marker('tokens', 'end')}\n`,
        'tokens',
        [],
      ),
    /duplicate marker tokens/,
  );
  assert.throws(
    () => spliceBlocks(`${marker('tokens', 'start')}\n${marker('tokens', 'start')}\n`, 'tokens', []),
    /unclosed marker tokens/,
  );
});

test('renderProperties prints the table with escaped pipes and inherited rows', () => {
  const lines = renderProperties(fixtureManifest().components[0]);
  assert.deepEqual(lines, [
    '| Prop | Type | Required | Default |',
    '| --- | --- | --- | --- |',
    '| `variant` | `\'primary\' \\| \'plain\'` | No | `\'primary\'` |',
    '| `label` | `string` | Yes | none |',
    '| `children` | `Snippet` | Yes | none |',
    '| `type` | inherited | No | `\'button\'` |',
  ]);
  assert.deepEqual(renderProperties({ props: [] }), ['This part takes no props.']);
});

test('renderTokens prints known rows, the alias text and the local line', () => {
  const index = fixtureTokens().tokens;
  assert.deepEqual(renderTokens(['--accent', '--local-thing'], index), [
    '| Token | Light | Dark |',
    '| --- | --- | --- |',
    '| `--accent` | `#ffffff` | `#000000` |',
    '',
    'Set in the part or at run time: `--local-thing`',
  ]);
  // A token that only holds an alias shows the alias text in both modes.
  assert.deepEqual(renderTokens(['--alias-only'], index), [
    '| Token | Light | Dark |',
    '| --- | --- | --- |',
    '| `--alias-only` | `var(--accent)` | `var(--accent)` |',
  ]);
  assert.deepEqual(renderTokens([], index), ['This part uses no tokens.']);
  assert.deepEqual(renderTokens(['--local-thing'], index), ['Set in the part or at run time: `--local-thing`']);
});

test('renderWhereUsed sorts callers and answers when there are none', () => {
  assert.deepEqual(renderWhereUsed(['b/svelte', 'a/svelte']), ['- `a/svelte`', '- `b/svelte`']);
  assert.deepEqual(renderWhereUsed([]), ['No other file imports this part.']);
});

test('renderFolderList and renderManifestList print the planned bullets', () => {
  const manifest = fixtureManifest();
  assert.deepEqual(renderFolderList([manifest.components[0]]), [
    '- [FixtureButton](fixture-button/README.md): `FixtureButton` in `app/frontend/src/lib/ui/FixtureButton.svelte`.',
  ]);
  assert.deepEqual(renderManifestList(manifest), [
    '### atoms',
    '',
    '- [FixtureButton](components/atoms/fixture-button/README.md) (`FixtureButton`)',
    '',
    '### skeletons',
    '',
    '- [FixtureSk](components/skeletons/fixture-sk/README.md) (`FixtureSk`)',
  ]);
});

test('partSkeleton carries the frontmatter, seven headings and three marker pairs', () => {
  const single = partSkeleton(fixtureManifest().components[0]);
  assert.ok(single.startsWith('---\ntitle: "FixtureButton"\n'));
  assert.ok(single.includes('description: "Shared atoms part."'));
  assert.ok(single.includes('| Layer | Atom |'));
  assert.ok(single.includes('| Kind | Single part |'));
  assert.ok(single.includes('| Code | `../../../../app/frontend/src/lib/ui/FixtureButton.svelte` |'));
  assert.ok(single.includes('![FixtureButton gallery](fixture-button.png)'));
  for (const h of SEVEN_HEADINGS) assert.ok(single.includes(h), `missing ${h}`);
  for (const kind of ['properties', 'tokens', 'where-used']) {
    assert.ok(single.includes(marker(kind, 'start')));
    assert.ok(single.includes(marker(kind, 'end')));
  }
  const compound = partSkeleton({ ...fixtureManifest().components[0], parts: ['Icon', 'Menu'] });
  assert.ok(compound.includes('| Kind | Compound part |'));
});

test('layerSkeleton matches the shape of the existing layer pages', () => {
  assert.equal(
    layerSkeleton('skeletons'),
    `# Skeletons\n\nThis layer holds the loading stand-ins shown while real content loads.\n\n## Parts\n\n${marker('folder-list', 'start')}\n${marker('folder-list', 'end')}\n`,
  );
});

test('buildTargets lists part pages, layer pages and the root page', () => {
  const targets = buildTargets(fixtureManifest());
  assert.deepEqual(
    targets.map((t) => `${t.kind}:${t.path}`),
    [
      'part:design-system/components/atoms/fixture-button/README.md',
      'part:design-system/components/skeletons/fixture-sk/README.md',
      'layer:design-system/components/atoms/README.md',
      'layer:design-system/components/skeletons/README.md',
      'root:design-system/README.md',
    ],
  );
});

test('--apply creates missing pages, fills blocks and keeps hand prose', (t) => {
  const dir = makeRoot(t);
  const r = runCli(dir, ['--apply']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(r.stdout, 'component pages: wrote 2 part pages, 2 layer pages, 1 root page\n');

  const buttonPath = join(dir, 'design-system/components/atoms/fixture-button/README.md');
  const button = readFileSync(buttonPath, 'utf8');
  for (const h of SEVEN_HEADINGS) assert.ok(button.includes(h), `missing ${h}`);
  assert.ok(button.includes('| `variant` |'));
  assert.ok(button.includes('| `--accent` | `#ffffff` | `#000000` |'));
  assert.ok(button.includes('Set in the part or at run time: `--local-thing`'));
  assert.ok(button.includes('- `app/frontend/src/routes/demo/+page.svelte`'));

  const sk = readFileSync(join(dir, 'design-system/components/skeletons/fixture-sk/README.md'), 'utf8');
  assert.ok(sk.includes('This part uses no tokens.'));
  assert.ok(sk.includes('No other file imports this part.'));

  const skeletonsLayer = readFileSync(join(dir, 'design-system/components/skeletons/README.md'), 'utf8');
  assert.ok(skeletonsLayer.includes('- [FixtureSk](fixture-sk/README.md): `FixtureSk`'));

  const atomsLayer = readFileSync(join(dir, 'design-system/components/atoms/README.md'), 'utf8');
  assert.ok(atomsLayer.includes('Hand prose stays.'));
  assert.ok(atomsLayer.includes('- [FixtureButton](fixture-button/README.md): `FixtureButton`'));

  const rootReadme = readFileSync(join(dir, 'design-system/README.md'), 'utf8');
  assert.ok(rootReadme.includes('Hand prose stays.'));
  assert.ok(rootReadme.includes('### atoms'));
  assert.ok(rootReadme.includes('- [FixtureButton](components/atoms/fixture-button/README.md) (`FixtureButton`)'));
  assert.ok(rootReadme.includes('### skeletons'));
});

test('--apply is idempotent and --check passes after it', (t) => {
  const dir = makeRoot(t);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const first = snapshot(dir);
  const second = runCli(dir, ['--apply']);
  assert.equal(second.status, 0, second.stderr);
  assert.deepEqual(snapshot(dir), first);
  const checked = runCli(dir, ['--check']);
  assert.equal(checked.status, 0, checked.stderr + checked.stdout);
  assert.equal(checked.stdout, 'component pages check: ok (5 pages)\n');
  const bare = runCli(dir, []);
  assert.equal(bare.status, 0);
  assert.equal(bare.stdout, 'component pages check: ok (5 pages)\n');
});

test('--check names a stale block, a missing block and an unclosed marker', (t) => {
  const dir = makeRoot(t);
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const buttonPath = join(dir, 'design-system/components/atoms/fixture-button/README.md');

  const original = readFileSync(buttonPath, 'utf8');
  writeFileSync(buttonPath, original.replace('| `label` | `string` | Yes | none |', '| `label` | `string` | No | none |'));
  const stale = runCli(dir, ['--check']);
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /design-system\/components\/atoms\/fixture-button\/README\.md: stale properties block/);

  writeFileSync(buttonPath, original);
  const withoutWhereUsed = original
    .split('\n')
    .filter((l) => !l.includes('component-pages:where-used'))
    .filter((l) => l !== '- `app/frontend/src/routes/demo/+page.svelte`')
    .join('\n');
  writeFileSync(buttonPath, withoutWhereUsed);
  const missing = runCli(dir, ['--check']);
  assert.equal(missing.status, 1);
  assert.match(missing.stdout, /missing where-used block/);

  writeFileSync(buttonPath, original.replace(`${marker('properties', 'end')}\n`, ''));
  const unclosed = runCli(dir, ['--check']);
  assert.equal(unclosed.status, 1);
  assert.match(unclosed.stdout, /unclosed marker properties/);
});

test('--apply appends a missing pair and writes nothing on an unclosed marker', (t) => {
  const partial = `# FixtureButton\n\nHand prose stays.\n\n## Properties\n\n${marker('properties', 'start')}\n${marker('properties', 'end')}\n\n## Tokens\n\n${marker('tokens', 'start')}\n${marker('tokens', 'end')}\n`;
  const dir = makeRoot(t, { 'design-system/components/atoms/fixture-button/README.md': partial });
  const applied = runCli(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr + applied.stdout);
  const text = readFileSync(join(dir, 'design-system/components/atoms/fixture-button/README.md'), 'utf8');
  assert.ok(text.includes('Hand prose stays.'));
  assert.ok(text.includes('| `variant` |'));
  assert.ok(text.includes(marker('where-used', 'start')));
  assert.ok(text.includes('- `app/frontend/src/routes/demo/+page.svelte`'));
  // The appended pair stands at the end of the file.
  assert.ok(text.trimEnd().endsWith(marker('where-used', 'end')));

  const broken = makeRoot(t, {
    'design-system/components/atoms/fixture-button/README.md': `# FixtureButton\n\n${marker('properties', 'start')}\nno end line\n`,
  });
  const before = snapshot(broken);
  const failed = runCli(broken, ['--apply']);
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /unclosed marker properties/);
  assert.deepEqual(snapshot(broken), before, 'a failed apply writes nothing');
  assert.ok(!existsSync(join(broken, 'design-system/components/skeletons/README.md')));
});

test('a var name outside tokens.json lands on the local line and never fails', (t) => {
  const dir = makeRoot(t);
  const applied = runCli(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr);
  const text = readFileSync(join(dir, 'design-system/components/atoms/fixture-button/README.md'), 'utf8');
  assert.ok(text.includes('Set in the part or at run time: `--local-thing`'));
  assert.ok(!text.includes('| `--local-thing` |'));
  assert.equal(runCli(dir, ['--check']).status, 0);
});

test('a token that leaves tokens.json fails --check and moves on --apply', (t) => {
  const gone = {
    $type: 'color',
    base: null,
    light: '#111111',
    systemDark: null,
    dark: '#222222',
    alias: null,
    overrides: {},
    declaredIn: ['light', 'dark'],
    references: [],
  };
  const source = BUTTON_SOURCE.replace('var(--local-thing)', 'var(--local-thing); background: var(--gone)');
  const dir = makeRoot(t, {
    'design-system/tokens/tokens.json': JSON.stringify(fixtureTokens({ '--gone': gone }), null, 2),
    'app/frontend/src/lib/ui/FixtureButton.svelte': source,
  });
  assert.equal(runCli(dir, ['--apply']).status, 0);
  const buttonPath = join(dir, 'design-system/components/atoms/fixture-button/README.md');
  assert.ok(readFileSync(buttonPath, 'utf8').includes('| `--gone` | `#111111` | `#222222` |'));

  // The token leaves the export while the part still uses it.
  writeFileSync(join(dir, 'design-system/tokens/tokens.json'), JSON.stringify(fixtureTokens(), null, 2));
  const checked = runCli(dir, ['--check']);
  assert.equal(checked.status, 1);
  assert.match(checked.stdout, /dropped token --gone in app\/frontend\/src\/lib\/ui\/FixtureButton\.svelte/);

  const applied = runCli(dir, ['--apply']);
  assert.equal(applied.status, 0, applied.stderr + applied.stdout);
  assert.match(applied.stderr, /dropped token --gone in app\/frontend\/src\/lib\/ui\/FixtureButton\.svelte/);
  const text = readFileSync(buttonPath, 'utf8');
  assert.ok(!text.includes('| `--gone` |'));
  assert.ok(text.includes('Set in the part or at run time: `--gone`, `--local-thing`'));
  assert.equal(runCli(dir, ['--check']).status, 0);
});

test('a planned id leaks through the manifest or a generated block', (t) => {
  const viaManifest = makeRoot(t);
  writeFileSync(
    join(viaManifest, 'design-system/planned.json'),
    JSON.stringify({ parts: [{ id: 'fixture-button', name: 'FixtureButton', status: 'planned' }] }),
  );
  const r1 = runCli(viaManifest, ['--apply']);
  assert.equal(r1.status, 1);
  assert.match(r1.stderr, /planned id leaked fixture-button/);
  assert.ok(!existsSync(join(viaManifest, 'design-system/components/atoms/fixture-button/README.md')));

  // 'components' appears only as a folder name inside a generated link of the
  // root manifest list. It is not a string value of the manifest.
  const viaBlock = makeRoot(t);
  const manifestStrings = collectStrings(JSON.parse(readFileSync(join(viaBlock, 'design-system/components.json'), 'utf8')));
  assert.ok(!manifestStrings.includes('components'));
  writeFileSync(join(viaBlock, 'design-system/planned.json'), JSON.stringify({ parts: [{ id: 'components', status: 'planned' }] }));
  const before = snapshot(viaBlock);
  const r2 = runCli(viaBlock, ['--apply']);
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /planned id leaked components/);
  assert.deepEqual(snapshot(viaBlock), before);
});

test('--dry-run writes skeletons under DIR only', (t) => {
  const dir = makeRoot(t);
  const outDir = join(mkdtempSync(join(tmpdir(), 'component-pages-dry-')), 'out');
  t.after(() => rmSync(dirname(outDir), { recursive: true, force: true }));
  const before = snapshot(dir);
  const r = runCli(dir, ['--dry-run', outDir]);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(r.stdout, 'component pages: dried 2 part pages, 2 layer pages, 1 root page\n');
  assert.deepEqual(snapshot(dir), before, 'nothing is written outside DIR');
  for (const rel of [
    'design-system/components/atoms/fixture-button/README.md',
    'design-system/components/skeletons/fixture-sk/README.md',
    'design-system/components/atoms/README.md',
    'design-system/components/skeletons/README.md',
  ]) {
    assert.ok(existsSync(join(outDir, rel)), `missing ${rel}`);
  }
  assert.ok(!existsSync(join(outDir, 'design-system/README.md')), 'the hand-owned root page is not written');
  const skeleton = readFileSync(join(outDir, 'design-system/components/atoms/fixture-button/README.md'), 'utf8');
  for (const h of SEVEN_HEADINGS) assert.ok(skeleton.includes(h));

  const noDir = runCli(dir, ['--dry-run']);
  assert.equal(noDir.status, 2);
  assert.match(noDir.stderr, /^usage: /);
  const fileTarget = join(dir, 'afile');
  writeFileSync(fileTarget, 'x');
  const badTarget = runCli(dir, ['--dry-run', fileTarget]);
  assert.equal(badTarget.status, 1);
  assert.match(badTarget.stderr, /bad target/);
});

test('empty scans and missing inputs fail with the planned exit codes', (t) => {
  const noParts = makeRoot(t, { 'design-system/components.json': JSON.stringify({ ...fixtureManifest(), components: [] }) });
  const r1 = runCli(noParts, ['--check']);
  assert.equal(r1.status, 1);
  assert.match(r1.stderr, /no parts in design-system\/components\.json/);

  const noMarkers = makeRoot(t, { 'design-system/README.md': '# Design system\n\nNo markers here.\n' });
  rmSync(join(noMarkers, 'design-system/components/atoms/README.md'));
  const r2 = runCli(noMarkers, ['--apply']);
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /no component-pages markers found/);

  const noManifest = makeRoot(t);
  rmSync(join(noManifest, 'design-system/components.json'));
  const r3 = runCli(noManifest, ['--check']);
  assert.equal(r3.status, 2);
  assert.match(r3.stderr, /build-manifest\.mjs --apply/);

  const noTokens = makeRoot(t);
  rmSync(join(noTokens, 'design-system/tokens/tokens.json'));
  const r4 = runCli(noTokens, ['--apply']);
  assert.equal(r4.status, 2);
  assert.match(r4.stderr, /tokens-export\.mjs --apply/);

  const dir = makeRoot(t);
  const bad = runCli(dir, ['--bogus']);
  assert.equal(bad.status, 2);
  assert.match(bad.stderr, /^usage: /);
  const two = runCli(dir, ['--apply', '--check']);
  assert.equal(two.status, 2);
  assert.match(two.stderr, /^usage: /);
});

test('the real repository passes --check with counts from the manifest', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/components.json'), 'utf8'));
  const layers = new Set(manifest.components.map((c) => c.layer));
  const expectedPages = manifest.components.length + layers.size + 1;
  const r = runCli(root, ['--check']);
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(r.stdout, `component pages check: ok (${expectedPages} pages)\n`);
});

test('every real target carries its markers and the seven headings', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'design-system/components.json'), 'utf8'));
  let propertiesStarts = 0;
  let tokensStarts = 0;
  let whereUsedStarts = 0;
  for (const c of manifest.components) {
    const text = readFileSync(join(root, c.page), 'utf8');
    if (text.includes(marker('properties', 'start'))) propertiesStarts++;
    if (text.includes(marker('tokens', 'start'))) tokensStarts++;
    if (text.includes(marker('where-used', 'start'))) whereUsedStarts++;
    for (const h of SEVEN_HEADINGS) assert.ok(text.includes(h), `${c.page} misses ${h}`);
  }
  assert.equal(propertiesStarts, manifest.components.length);
  assert.equal(tokensStarts, manifest.components.length);
  assert.equal(whereUsedStarts, manifest.components.length);
  const layers = new Set(manifest.components.map((c) => c.layer));
  let folderStarts = 0;
  for (const layer of layers) {
    const text = readFileSync(join(root, `design-system/components/${layer}/README.md`), 'utf8');
    if (text.includes(marker('folder-list', 'start'))) folderStarts++;
  }
  assert.equal(folderStarts, layers.size);
  const rootReadme = readFileSync(join(root, 'design-system/README.md'), 'utf8');
  assert.ok(rootReadme.includes(marker('manifest-list', 'start')));
});

test('main returns 2 on a bad flag without touching the tree', (t) => {
  const dir = makeRoot(t);
  const before = snapshot(dir);
  const lines = [];
  const code = main(['--nope'], { root: dir, stdout: (s) => lines.push(s), stderr: (s) => lines.push(s) });
  assert.equal(code, 2);
  assert.match(lines.join('\n'), /^usage: /);
  assert.deepEqual(snapshot(dir), before);
});
