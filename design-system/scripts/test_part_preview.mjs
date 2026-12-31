// Tests for design-system/scripts/part-preview.mjs. They run against
// temporary fixture trees, never against the repository. Run with:
//   node --test design-system/scripts/test_part_preview.mjs
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LAYER_FILES, listParts } from './part-preview.mjs';

const scriptDir = join(fileURLToPath(import.meta.url), '..');

// A fixture repository: a manifest with two parts and fixture files with
// matching and mismatching names.
function fixture(t, components, fixtures) {
	const root = realpathSync(mkdtempSync(join(tmpdir(), 'ds-preview-')));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const write = (rel, content) => {
		const f = join(root, rel);
		mkdirSync(join(f, '..'), { recursive: true });
		writeFileSync(f, content);
	};
	write('design-system/components.json', JSON.stringify({ components }, null, 2));
	for (const [layer, names] of Object.entries(fixtures)) {
		const entries = names.map((n) => `\t${n}: {}`).join(',\n');
		write(`design-system/preview/fixtures/${LAYER_FILES[layer]}`, `export default {\n${entries}\n};\n`);
	}
	return { root, write };
}

// listParts reads the manifest and fixture files from the repository root.
// The function resolves its paths from its own module, so the fixture tree
// needs the script copied next to the fixture files.
async function listAt(root, layer = null) {
	const scriptCopy = join(root, 'design-system/scripts/part-preview.mjs');
	mkdirSync(join(scriptCopy, '..'), { recursive: true });
	writeFileSync(scriptCopy, readFileSync(join(scriptDir, 'part-preview.mjs'), 'utf8'));
	const mod = await import(pathToFileURL(scriptCopy).href);
	return mod.listParts(layer);
}

test('listParts counts matching parts and fixtures', async (t) => {
	const { root } = fixture(
		t,
		[
			{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' },
			{ name: 'Chip', layer: 'molecules', file: 'app/frontend/src/lib/ui/Chip.svelte', gallery: 'chip' }
		],
		{ atoms: ['Button'], molecules: ['Chip'] }
	);
	const r = await listAt(root);
	assert.equal(r.parts, 2);
	assert.equal(r.fixtures, 2);
	assert.deepEqual(r.missing, []);
	assert.deepEqual(r.extra, []);
});

test('listParts names a part without a fixture as missing', async (t) => {
	const { root } = fixture(
		t,
		[{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' }],
		{ atoms: [] }
	);
	const r = await listAt(root);
	assert.deepEqual(r.missing, ['Button']);
	assert.deepEqual(r.extra, []);
});

test('listParts names a fixture without a part as extra', async (t) => {
	const { root } = fixture(
		t,
		[{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' }],
		{ atoms: ['Button', 'Ghost'] }
	);
	const r = await listAt(root);
	assert.deepEqual(r.missing, []);
	assert.deepEqual(r.extra, ['Ghost']);
});

test('listParts filters to one layer', async (t) => {
	const { root } = fixture(
		t,
		[
			{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' },
			{ name: 'Chip', layer: 'molecules', file: 'app/frontend/src/lib/ui/Chip.svelte', gallery: 'chip' }
		],
		{ atoms: ['Button'], molecules: ['Chip'] }
	);
	const r = await listAt(root, 'atoms');
	assert.equal(r.parts, 1);
	assert.equal(r.fixtures, 1);
	assert.deepEqual(r.missing, []);
	assert.deepEqual(r.extra, []);
});

test('listParts skips a layer whose fixture file is missing', async (t) => {
	const { root } = fixture(
		t,
		[{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' }],
		{ atoms: ['Button'] }
	);
	// Only the atoms file exists. The other layers have no file, which means
	// no fixtures for those layers, not an error.
	const r = await listAt(root);
	assert.equal(r.parts, 1);
	assert.equal(r.fixtures, 1);
	assert.deepEqual(r.missing, []);
});

test('the stubs export the names the parts import', async () => {
	const nav = await import(pathToFileURL(join(scriptDir, '../preview/stubs/app-navigation.ts')).href);
	for (const name of ['goto', 'beforeNavigate', 'afterNavigate', 'pushState', 'replaceState']) {
		assert.equal(typeof nav[name], 'function', `app-navigation misses ${name}`);
	}
	const state = await import(pathToFileURL(join(scriptDir, '../preview/stubs/app-state.ts')).href);
	assert.ok(state.page, 'app-state misses page');
	assert.equal(typeof state.page.params, 'object', 'page.params is not an object');
	assert.ok('url' in state.page, 'page misses url');
	assert.ok('state' in state.page, 'page misses state');
	const paths = await import(pathToFileURL(join(scriptDir, '../preview/stubs/app-paths.ts')).href);
	assert.equal(paths.base, '', 'app-paths base is not empty');
	assert.equal(typeof paths.resolve, 'function', 'app-paths misses resolve');
});

test('the real manifest and fixtures agree', async () => {
	// The one test that reads the repository: every part has a fixture.
	const r = await listParts();
	assert.deepEqual(r.missing, [], `missing: ${r.missing.join(', ')}`);
	assert.deepEqual(r.extra, [], `extra: ${r.extra.join(', ')}`);
	assert.equal(r.parts, r.fixtures);
});
