// Tests for design-system/scripts/capture-screenshots.mjs. They run against
// temporary fixture trees, never against the repository, except the three
// read-only command lines at the end. Run with:
//   node --test design-system/scripts/test_capture_screenshots.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import {
	NOTICES_SELECTOR, REDIRECTS, SHOTS, STAND_IN_SELECTOR, addressOk, allowFor, buildSourceSets, checkParts, checkStates, checkTree, decodePng,
	derivePart, folderOf, hashImage, hashSources, isLoopback, ledgerProblems, partGalleryFile, partSources, partStateFile, partStateSources,
	placeholderFields, pngSize, readComponents, readyBlocks, removeNotices, routeSources, scanRoutes, scrubDocument, scrubText, settled, shotGate, sortEntries,
	sourcesOf, viewProblems
} from './capture-screenshots.mjs';

const scriptFile = fileURLToPath(import.meta.url).replace(/test_capture_screenshots\.mjs$/, 'capture-screenshots.mjs');
const repoRoot = resolve(dirname(scriptFile), '../..');

// A minimal PNG header: signature, IHDR length and type, width and height.
function png(width, height, fill = 0) {
	const b = Buffer.alloc(33, fill);
	b.writeUInt32BE(0x89504e47, 0);
	b.writeUInt32BE(13, 8);
	b.write('IHDR', 12, 'ascii');
	b.writeUInt32BE(width, 16);
	b.writeUInt32BE(height, 20);
	return b;
}

// A fixture repository: two routes, their sources and a copied script, so the
// command line can run against the fixture as its own root. The real path
// matters: the script runs only when its own path is the one it was started
// with, and a symlinked temp folder would hide that.
function fixture(t) {
	const root = realpathSync(mkdtempSync(join(tmpdir(), 'ds-capture-')));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const write = (rel, content) => {
		const f = join(root, rel);
		mkdirSync(join(f, '..'), { recursive: true });
		writeFileSync(f, content);
	};
	write('app/frontend/src/routes/(home)/+page.svelte', `<script>import Button from '#lib/ui/Button.svelte';</script>\n<button>Home</button>\n`);
	write('app/frontend/src/routes/settings/account/+page.svelte', `<script>import { x } from './local.ts'; import Button from '#lib/ui/Button.svelte';</script>\n<p>Account</p>\n`);
	write('app/frontend/src/routes/settings/account/local.ts', `import { y } from '#lib/core/other.ts';\nexport const x = y;\n`);
	write('app/frontend/src/routes/settings/account/skip.test.ts', `import { z } from '#lib/core/other.ts';\n`);
	write('app/frontend/src/lib/ui/Button.svelte', `<script>import { y } from '#lib/core/other.ts';</script>\n<button />\n`);
	write('app/frontend/src/lib/core/other.ts', `export const y = 1;\n`);
	write('app/frontend/src/lib/core/tokens.css', `:root { --bg: #fff; }\n`);
	mkdirSync(join(root, 'design-system/scripts'), { recursive: true });
	copyFileSync(scriptFile, join(root, 'design-system/scripts/capture-screenshots.mjs'));
	// The capture script imports part-preview.mjs for the part preview.
	copyFileSync(scriptFile.replace(/capture-screenshots\.mjs$/, 'part-preview.mjs'), join(root, 'design-system/scripts/part-preview.mjs'));
	return { root, write };
}

// The ledger a correct capture would write for the fixture, built with the
// script's own functions.
function writeLedger(root, write) {
	const routes = scanRoutes(join(root, 'app/frontend/src/routes'));
	const pictures = [];
	const folderSources = new Map();
	for (const r of routes) {
		const folder = folderOf(r.route);
		const sources = routeSources(r.dir, root);
		folderSources.set(folder, sources);
		for (const s of SHOTS) {
			const file = `pages/${folder}/screenshots/${s.file}`;
			const bytes = png(s.viewport === '1440x900' ? 1440 : 390, s.viewport === '1440x900' ? 900 : 844);
			write(join('design-system', file), bytes);
			const size = pngSize(bytes);
			pictures.push({
				kind: 'page', name: folder, route: r.route, file, mode: s.mode, viewport: s.viewport,
				sources: folder, sourceHash: hashSources(sources, root), imageHash: hashImage(bytes), width: size.width, height: size.height
			});
		}
	}
	const sourceSets = buildSourceSets(folderSources);
	write('design-system/pictures.json', JSON.stringify({ schema: 1, description: 'The picture ledger of the fixture.', sourceSets, pictures: sortEntries(pictures) }, null, 2) + '\n');
	return pictures;
}

test('folderOf maps the root to home and keeps dynamic brackets', () => {
	assert.equal(folderOf('/'), 'home');
	assert.equal(folderOf('/settings/account'), 'settings/account');
	assert.equal(folderOf('/music/[kind=musicpage]/[slug]'), 'music/[kind=musicpage]/[slug]');
});

test('scanRoutes skips group folders and finds every page', (t) => {
	const { root } = fixture(t);
	const routes = scanRoutes(join(root, 'app/frontend/src/routes'));
	assert.deepEqual(routes.map((r) => r.route), ['/', '/settings/account']);
	assert.equal(folderOf(routes[0].route), 'home');
});

test('routeSources follows #lib and relative imports, skips tests and adds tokens.css', (t) => {
	const { root } = fixture(t);
	const dir = join(root, 'app/frontend/src/routes/settings/account');
	const sources = routeSources(dir, root);
	assert.deepEqual(sources, [
		'app/frontend/src/lib/core/other.ts',
		'app/frontend/src/lib/core/tokens.css',
		'app/frontend/src/lib/ui/Button.svelte',
		'app/frontend/src/routes/settings/account/+page.svelte',
		'app/frontend/src/routes/settings/account/local.ts'
	]);
});

test('hashSources is a sha256 over paths and contents and changes with an imported module', (t) => {
	const { root, write } = fixture(t);
	const dir = join(root, 'app/frontend/src/routes/settings/account');
	const sources = routeSources(dir, root);
	const before = hashSources(sources, root);
	assert.match(before, /^sha256:[0-9a-f]{64}$/);
	assert.equal(hashSources(sources, root), before);
	write('app/frontend/src/lib/core/other.ts', `export const y = 2;\n`);
	assert.notEqual(hashSources(sources, root), before);
});

test('hashImage is a sha256 of the picture bytes', () => {
	assert.match(hashImage(png(4, 4)), /^sha256:[0-9a-f]{64}$/);
	assert.notEqual(hashImage(png(4, 4)), hashImage(png(4, 4, 1)));
});

test('pngSize reads the IHDR width and height and refuses other bytes', () => {
	assert.deepEqual(pngSize(png(1440, 900)), { width: 1440, height: 900 });
	assert.throws(() => pngSize(Buffer.from('not a png at all, no header here')), /not a PNG/);
});

test('addressOk accepts the sample path and the five redirects, and refuses a wrong address', () => {
	assert.equal(addressOk('http://127.0.0.1:18798/library', '/library', '/library'), true);
	assert.equal(addressOk('http://127.0.0.1:18798/other', '/library', '/library'), false);
	for (const [route, target] of Object.entries(REDIRECTS)) {
		assert.equal(addressOk('http://127.0.0.1:18798' + target, route, route), true, `${route} -> ${target}`);
	}
	// Extra parameters are allowed; a wrong named parameter is not.
	assert.equal(addressOk('http://x/health?tab=logs&q=fail', '/settings/logs', '/settings/logs'), true);
	assert.equal(addressOk('http://x/health?tab=other', '/settings/logs', '/settings/logs'), false);
	// The case REQ-003 names: /login must not end up on /.
	assert.equal(addressOk('http://x/', '/login', '/login'), false);
	assert.equal(addressOk('http://x/login', '/login', '/login'), true);
});

test('isLoopback accepts loopback only', () => {
	assert.equal(isLoopback('http://127.0.0.1:18798'), true);
	assert.equal(isLoopback('http://localhost:18798'), true);
	assert.equal(isLoopback('http://[::1]:18798'), true);
	assert.equal(isLoopback('http://10.0.0.20:18798'), false);
	assert.equal(isLoopback('http://10.0.0.5'), false);
	assert.equal(isLoopback('not a url'), false);
});

test('scrubText replaces every rule in order', () => {
	const rules = [
		['/Users/ shared/path', '/demo'],
		['/Users', '/home/demo'],
		['my-machine', 'demo-server'],
		['10.0.0.20', '192.0.2.10']
	];
	assert.equal(scrubText('config at /Users/ shared/path and /Users/0x on my-machine 10.0.0.20', rules), 'config at /demo and /home/demo/0x on demo-server 192.0.2.10');
	assert.equal(scrubText('nothing to replace', rules), 'nothing to replace');
});

test('scrubDocument rewrites text nodes and field values', () => {
	const rules = [['/Users/0x', '/demo']];
	const text = { nodeValue: 'folder /Users/0x/config' };
	const input = {
		value: '/Users/0x/media',
		attrs: { placeholder: '/Users/0x/hint' },
		getAttribute(a) {
			return this.attrs[a] ?? null;
		},
		setAttribute(a, v) {
			this.attrs[a] = v;
		}
	};
	let i = -1;
	const doc = {
		body: {},
		createTreeWalker: () => ({
			nextNode: () => ++i < 1,
			get currentNode() {
				return text;
			}
		}),
		querySelectorAll: (sel) => (sel === 'input, textarea' ? [input] : [])
	};
	scrubDocument(doc, rules);
	assert.equal(text.nodeValue, 'folder /demo/config');
	assert.equal(input.value, '/demo/media');
	assert.equal(input.attrs.placeholder, '/demo/hint');
});

test('the ready rule sees a stand-in that stays and exempts /dev/ui', () => {
	const doc = (standIns, busy = false, images = []) => ({
		querySelector: (sel) => (sel === '#main' ? { getAttribute: () => (busy ? 'true' : null) } : null),
		querySelectorAll: (sel) => (sel === STAND_IN_SELECTOR ? Array.from({ length: standIns }, () => ({})) : []),
		images,
		defaultView: { innerHeight: 900 }
	});
	const img = (complete, top = 10) => ({ complete, getBoundingClientRect: () => ({ width: 10, height: 10, top, bottom: top + 10 }) });
	// A document that keeps a .sk element never settles.
	const blocks = readyBlocks(doc(1), '/settings/account');
	assert.equal(blocks.standIns, 1);
	assert.equal(settled(blocks), false);
	// A clean document settles.
	assert.equal(settled(readyBlocks(doc(0), '/settings/account')), true);
	// A busy main blocks.
	assert.equal(settled(readyBlocks(doc(0, true), '/settings/account')), false);
	// An image in the window that has not loaded blocks; one outside does not.
	assert.equal(settled(readyBlocks(doc(0, false, [img(false)]), '/settings/account')), false);
	assert.equal(settled(readyBlocks(doc(0, false, [img(false, 5000)]), '/settings/account')), true);
	assert.equal(settled(readyBlocks(doc(0, false, [img(true)]), '/settings/account')), true);
	// /dev/ui shows a skeleton on purpose.
	assert.equal(settled(readyBlocks(doc(3), '/dev/ui')), true);
});

test('the ready rule sees every loading mark of the app', () => {
	// Each mark lives in app/frontend/src/lib/ui. The selector must name them
	// all, or a page that still loads keeps its picture.
	for (const mark of ['.sk', '.orbit', '.ow', '[data-testid="page-loader"]', '.aph.loading']) {
		assert.ok(STAND_IN_SELECTOR.includes(mark), `selector misses ${mark}`);
	}
	// A document that keeps only an .ow element (OrbitMark, the mark /home and
	// /popular showed) must not settle. The old rule saw only .sk and .orbit.
	const docWith = (selector) => ({
		querySelector: () => null,
		querySelectorAll: (sel) => (sel === STAND_IN_SELECTOR && selector ? [{}] : []),
		images: [],
		defaultView: { innerHeight: 900 }
	});
	for (const mark of ['.ow', '[data-testid="page-loader"]', '.aph.loading', '.orbit', '.sk']) {
		const blocks = readyBlocks(docWith(mark), '/home');
		assert.equal(blocks.standIns, 1, `${mark} should block`);
		assert.equal(settled(blocks), false, `${mark} should not settle`);
	}
	// /dev/ui is still exempt.
	assert.equal(settled(readyBlocks(docWith('.ow'), '/dev/ui')), true);
});

test('a coloured field in place of a picture fails the shot', () => {
	// ArtPlaceholder draws a plain coloured field when no picture exists. A
	// poster, wide or square field in a picture must fail the capture, so the
	// setup answers the picture instead of staying silent. Circle fields name
	// the made-up people of the server and stay allowed. /dev/ui shows the
	// component on purpose and is exempt. Only what the picture shows counts:
	// a field off to the side of a horizontal shelf never appears in the shot.
	const field = (testid, cls, rect = { width: 100, height: 150 }) => ({
		getAttribute: (a) => (a === 'data-testid' ? testid : a === 'class' ? cls : null),
		getBoundingClientRect: () => rect
	});
	const doc = (els, view = {}) => ({
		querySelectorAll: (sel) => (sel.includes('art-placeholder') ? els : []),
		defaultView: { innerWidth: view.width ?? 1440, innerHeight: view.height ?? 900 }
	});
	// A poster field in place of a poster counts.
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph poster')]), '/home'), 1);
	// Wide and square fields count too.
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph wide')]), '/home'), 1);
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph square')]), '/home'), 1);
	// A missing artist photo counts.
	assert.equal(placeholderFields(doc([field('artist-photo-placeholder', 'photo none')]), '/music/artist/x'), 1);
	// A circle field names a made-up person and stays allowed.
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph circle')]), '/home'), 0);
	// A field with no size on screen does not count.
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph poster', { width: 0, height: 0 })]), '/home'), 0);
	// A field off to the side of a horizontal shelf does not count: the shot
	// never shows it.
	const offSide = { width: 100, height: 150, left: 3000, right: 3100, top: 100, bottom: 250 };
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph poster', offSide)]), '/home'), 0);
	// A field below the fold does not count either.
	const below = { width: 100, height: 150, left: 100, right: 200, top: 5000, bottom: 5150 };
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph poster', below)]), '/home'), 0);
	// /dev/ui shows the component on purpose.
	assert.equal(placeholderFields(doc([field('art-placeholder', 'aph poster')]), '/dev/ui'), 0);
	// A clean document counts nothing.
	assert.equal(placeholderFields(doc([]), '/home'), 0);
	// The ready rule takes the same view: an image off to the side stays lazy
	// and never loads, so it must not hold the shot.
	const img = (rect, complete = false) => ({ complete, getBoundingClientRect: () => rect });
	const docWith = (imgs) => ({
		querySelector: () => ({ getAttribute: () => null }),
		querySelectorAll: () => [],
		images: imgs,
		defaultView: { innerWidth: 1440, innerHeight: 900 }
	});
	const inView = { width: 10, height: 10, left: 100, right: 110, top: 100, bottom: 110 };
	assert.equal(settled(readyBlocks(docWith([img(inView)]), '/home')), false);
	assert.equal(settled(readyBlocks(docWith([img(offSide)]), '/home')), true);
	assert.equal(settled(readyBlocks(docWith([img(below)]), '/home')), true);
});

test('ledgerProblems checks the schema, the sorting and the entry fields', () => {
	const entry = {
		kind: 'page', name: 'home', route: '/', file: 'pages/home/screenshots/desktop-light.png', mode: 'light',
		viewport: '1440x900', sources: 'home', sourceHash: 'sha256:' + 'a'.repeat(64), imageHash: 'sha256:' + 'b'.repeat(64), width: 1440, height: 900
	};
	const sourceSets = { shared: ['app/frontend/src/lib/core/tokens.css'], home: { includes: ['shared'], paths: ['app/frontend/src/routes/(home)/+page.svelte'] } };
	const good = { schema: 1, description: 'The ledger.', sourceSets, pictures: [entry] };
	assert.deepEqual(ledgerProblems(good), []);
	assert.ok(ledgerProblems({ ...good, schema: 2 }).length > 0);
	assert.ok(ledgerProblems({ ...good, description: '' }).length > 0);
	assert.ok(ledgerProblems({ ...good, sourceSets: undefined }).length > 0);
	assert.ok(ledgerProblems({ ...good, pictures: [{ ...entry, extra: 1 }] }).length > 0);
	assert.ok(ledgerProblems({ ...good, pictures: [{ ...entry, sources: 42 }] }).length > 0);
	assert.ok(ledgerProblems({ ...good, pictures: [{ ...entry, sources: 'nope' }] }).length > 0);
	assert.ok(ledgerProblems({ ...good, pictures: [{ ...entry, sourceHash: 'nope' }] }).length > 0);
	const two = { ...good, pictures: [{ ...entry, name: 'b', sources: 'home' }, { ...entry, name: 'a', sources: 'home' }] };
	assert.ok(ledgerProblems(two).some((p) => p.includes('not sorted')));
	assert.deepEqual(sortEntries(two.pictures).map((e) => e.name), ['a', 'b']);
});

test('buildSourceSets stores each path once and sourcesOf resolves the full list', () => {
	const folderSources = new Map([
		['home', ['a.ts', 'b.ts', 'shared.ts']],
		['about', ['a.ts', 'c.ts', 'shared.ts']],
		['settings', ['b.ts', 'c.ts', 'shared.ts']]
	]);
	const sets = buildSourceSets(folderSources);
	// shared holds the one path every folder uses.
	assert.deepEqual(sets.shared, ['shared.ts']);
	// Each path appears in exactly one set's own paths.
	const allOwn = [];
	for (const [name, set] of Object.entries(sets)) {
		if (name === 'shared') continue;
		if (Array.isArray(set)) continue;
		allOwn.push(...(set.paths ?? []));
	}
	assert.deepEqual([...allOwn].sort(), ['a.ts', 'b.ts', 'c.ts']);
	// sourcesOf resolves each folder to its full list.
	assert.deepEqual(sourcesOf(sets, 'home'), ['a.ts', 'b.ts', 'shared.ts']);
	assert.deepEqual(sourcesOf(sets, 'about'), ['a.ts', 'c.ts', 'shared.ts']);
	assert.deepEqual(sourcesOf(sets, 'settings'), ['b.ts', 'c.ts', 'shared.ts']);
	// The same input gives the same sets on every run.
	assert.deepEqual(buildSourceSets(folderSources), sets);
});

test('checkTree passes on a captured fixture and counts the entries', (t) => {
	const { root, write } = fixture(t);
	writeLedger(root, write);
	const { faults, count } = checkTree({ root });
	assert.deepEqual(faults, []);
	assert.equal(count, 8);
	const one = checkTree({ root, only: 'home' });
	assert.deepEqual(one.faults, []);
	assert.equal(one.count, 4);
});

test('checkTree names a missing picture, a stale source and a stale image', (t) => {
	const { root, write } = fixture(t);
	writeLedger(root, write);
	// A missing picture file.
	rmSync(join(root, 'design-system/pages/home/screenshots/phone-dark.png'));
	let faults = checkTree({ root }).faults;
	assert.ok(faults.includes('missing pages/home/screenshots/phone-dark.png'), faults.join('; '));
	// A changed source file.
	writeLedger(root, write);
	write('app/frontend/src/lib/core/other.ts', `export const y = 99;\n`);
	faults = checkTree({ root }).faults;
	assert.ok(faults.some((f) => f.startsWith('stale pages/')), faults.join('; '));
	// Changed picture bytes.
	writeLedger(root, write);
	write('design-system/pages/home/screenshots/desktop-light.png', png(1440, 900, 7));
	faults = checkTree({ root }).faults;
	assert.ok(faults.includes('stale pages/home/screenshots/desktop-light.png'), faults.join('; '));
});

test('checkTree reports a route without pictures as missing and a gone route as unknown', (t) => {
	const { root, write } = fixture(t);
	const pictures = writeLedger(root, write);
	// Remove one route's entries: the route is missing.
	const kept = pictures.filter((e) => e.name !== 'home');
	const ledger = JSON.parse(readFileSync(join(root, 'design-system/pictures.json'), 'utf8'));
	write('design-system/pictures.json', JSON.stringify({ ...ledger, pictures: sortEntries(kept) }, null, 2) + '\n');
	let faults = checkTree({ root }).faults;
	assert.ok(faults.includes('missing /'), faults.join('; '));
	// Remove the route folder but keep its entries: they are unknown.
	writeLedger(root, write);
	rmSync(join(root, 'app/frontend/src/routes/settings'), { recursive: true, force: true });
	faults = checkTree({ root }).faults;
	assert.ok(faults.some((f) => f.startsWith('unknown pages/settings/account/')), faults.join('; '));
});

test('checkTree refuses an unknown --only folder as bad usage', (t) => {
	const { root, write } = fixture(t);
	writeLedger(root, write);
	const r = checkTree({ root, only: 'nope' });
	assert.equal(r.usage, true);
});

// A fixture repository with parts: a manifest, part files, fixtures and a
// copied script, so the part checks run against the fixture as their root.
function partFixture(t) {
	const root = realpathSync(mkdtempSync(join(tmpdir(), 'ds-parts-')));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	const write = (rel, content) => {
		const f = join(root, rel);
		mkdirSync(join(f, '..'), { recursive: true });
		writeFileSync(f, content);
	};
	write(
		'design-system/components.json',
		JSON.stringify({
			components: [
				{ name: 'Button', layer: 'atoms', file: 'app/frontend/src/lib/ui/Button.svelte', gallery: 'button' },
				{ name: 'Chip', layer: 'molecules', file: 'app/frontend/src/lib/ui/Chip.svelte', gallery: 'chip' }
			]
		})
	);
	write('app/frontend/src/lib/ui/Button.svelte', `<script>import { y } from '#lib/core/other.ts';</script>\n<button />\n`);
	write('app/frontend/src/lib/ui/Chip.svelte', `<script>import Icon from './Icon.svelte';</script>\n<span />\n`);
	write('app/frontend/src/lib/ui/Icon.svelte', `<svg />\n`);
	write('app/frontend/src/lib/core/other.ts', `export const y = 1;\n`);
	write('app/frontend/src/lib/core/tokens.css', `:root { --bg: #fff; }\n`);
	write('app/frontend/src/app.css', `@import './lib/core/tokens.css';\n`);
	write('design-system/preview/fixtures/atoms.ts', `export default { Button: {} };\n`);
	write('design-system/preview/fixtures/molecules.ts', `export default { Chip: {} };\n`);
	mkdirSync(join(root, 'design-system/scripts'), { recursive: true });
	copyFileSync(scriptFile, join(root, 'design-system/scripts/capture-screenshots.mjs'));
	copyFileSync(scriptFile.replace(/capture-screenshots\.mjs$/, 'part-preview.mjs'), join(root, 'design-system/scripts/part-preview.mjs'));
	return { root, write };
}

// The ledger a correct part capture would write for the fixture.
function writePartLedger(root, write) {
	const components = readComponents(root);
	const pictures = [];
	const folderSources = new Map();
	for (const c of components) {
		const sources = partSources(c, root);
		folderSources.set(c.name, sources);
		const file = partGalleryFile(c);
		const bytes = png(200, 150);
		write(join('design-system', file), bytes);
		const size = pngSize(bytes);
		pictures.push({
			kind: 'part',
			name: c.name,
			route: null,
			file,
			mode: 'both',
			viewport: 'both',
			sources: c.name,
			sourceHash: hashSources(sources, root),
			imageHash: hashImage(bytes),
			width: size.width,
			height: size.height
		});
	}
	const sourceSets = buildSourceSets(folderSources);
	write(
		'design-system/pictures.json',
		JSON.stringify({ schema: 1, description: 'The picture ledger of the fixture.', sourceSets, pictures: sortEntries(pictures) }, null, 2) + '\n'
	);
	return pictures;
}

test('partSources follows local imports and adds tokens, app.css and the fixture file', (t) => {
	const { root } = partFixture(t);
	const components = readComponents(root);
	const button = components.find((c) => c.name === 'Button');
	const sources = partSources(button, root);
	assert.deepEqual(sources, [
		'app/frontend/src/app.css',
		'app/frontend/src/lib/core/other.ts',
		'app/frontend/src/lib/core/tokens.css',
		'app/frontend/src/lib/ui/Button.svelte',
		'design-system/preview/fixtures/atoms.ts'
	]);
	const chip = components.find((c) => c.name === 'Chip');
	const chipSources = partSources(chip, root);
	assert.ok(chipSources.includes('app/frontend/src/lib/ui/Icon.svelte'), 'chip misses its imported Icon');
	assert.ok(chipSources.includes('design-system/preview/fixtures/molecules.ts'), 'chip misses its fixture file');
});

test('partGalleryFile maps a part to its gallery path', (t) => {
	const { root } = partFixture(t);
	const components = readComponents(root);
	const button = components.find((c) => c.name === 'Button');
	assert.equal(partGalleryFile(button), 'components/atoms/button/button.png');
});

test('checkParts passes on a captured fixture and counts the entries', (t) => {
	const { root, write } = partFixture(t);
	writePartLedger(root, write);
	const { faults, count } = checkParts({ root });
	assert.deepEqual(faults, []);
	assert.equal(count, 2);
	const one = checkParts({ root, only: 'Button' });
	assert.deepEqual(one.faults, []);
	assert.equal(one.count, 1);
});

test('checkParts names a missing part, a stale source and a stale image', (t) => {
	const { root, write } = partFixture(t);
	writePartLedger(root, write);
	// A missing picture file.
	rmSync(join(root, 'design-system/components/atoms/button/button.png'));
	let faults = checkParts({ root }).faults;
	assert.ok(faults.includes('missing components/atoms/button/button.png'), faults.join('; '));
	// A changed source file.
	writePartLedger(root, write);
	write('app/frontend/src/lib/core/other.ts', `export const y = 99;\n`);
	faults = checkParts({ root }).faults;
	assert.ok(faults.some((f) => f.startsWith('stale components/')), faults.join('; '));
	// A changed fixture file.
	writePartLedger(root, write);
	write('design-system/preview/fixtures/atoms.ts', `export default { Button: { props: { variant: 'primary' } } };\n`);
	faults = checkParts({ root }).faults;
	assert.ok(faults.some((f) => f.startsWith('stale components/atoms/button/')), faults.join('; '));
	// Changed picture bytes.
	writePartLedger(root, write);
	write('design-system/components/atoms/button/button.png', png(200, 150, 7));
	faults = checkParts({ root }).faults;
	assert.ok(faults.includes('stale components/atoms/button/button.png'), faults.join('; '));
});

test('checkParts reports a part without an entry as missing and a gone part as unknown', (t) => {
	const { root, write } = partFixture(t);
	const pictures = writePartLedger(root, write);
	// Remove one part's entries: the part is missing.
	const kept = pictures.filter((e) => e.name !== 'Button');
	const ledger = JSON.parse(readFileSync(join(root, 'design-system/pictures.json'), 'utf8'));
	write('design-system/pictures.json', JSON.stringify({ ...ledger, pictures: sortEntries(kept) }, null, 2) + '\n');
	let faults = checkParts({ root }).faults;
	assert.ok(faults.includes('missing Button'), faults.join('; '));
	// Remove the part from the manifest but keep its entries: they are unknown.
	writePartLedger(root, write);
	const manifest = JSON.parse(readFileSync(join(root, 'design-system/components.json'), 'utf8'));
	manifest.components = manifest.components.filter((c) => c.name !== 'Chip');
	write('design-system/components.json', JSON.stringify(manifest));
	faults = checkParts({ root }).faults;
	assert.ok(faults.some((f) => f.startsWith('unknown components/molecules/chip/')), faults.join('; '));
});

test('checkParts refuses an unknown --only part as bad usage', (t) => {
	const { root, write } = partFixture(t);
	writePartLedger(root, write);
	const r = checkParts({ root, only: 'Nope' });
	assert.equal(r.usage, true);
});

// The command line, run against a fixture root through a copied script.
function runCli(root, args, env = {}) {
	return spawnSync(process.execPath, [join(root, 'design-system/scripts/capture-screenshots.mjs'), ...args], {
		encoding: 'utf8',
		env: { ...process.env, ...env }
	});
}

test('the command line: help, check, only, bad usage and the unsafe address guard', (t) => {
	const { root, write } = fixture(t);
	writeLedger(root, write);
	let r = runCli(root, ['--help']);
	assert.equal(r.status, 0);
	assert.match(r.stdout, /--check/);
	r = runCli(root, ['--check']);
	assert.equal(r.status, 0, r.stderr);
	assert.match(r.stdout, /pictures 8 ok/);
	r = runCli(root, ['--only', 'home', '--check']);
	assert.equal(r.status, 0, r.stderr);
	assert.match(r.stdout, /pictures 4 ok/);
	r = runCli(root, ['--only', 'nope', '--check']);
	assert.equal(r.status, 2);
	r = runCli(root, ['--check', '--bogus']);
	assert.equal(r.status, 2);
	// A stale picture exits 1 and names the file.
	write('design-system/pages/home/screenshots/desktop-light.png', png(1440, 900, 3));
	r = runCli(root, ['--check']);
	assert.equal(r.status, 1);
	assert.match(r.stderr, /stale pages\/home\/screenshots\/desktop-light\.png/);
	// A non-loopback HA_URL is refused with exit 2 before anything starts.
	r = runCli(root, ['--apply'], { HA_URL: 'http://10.0.0.20:9999' });
	assert.equal(r.status, 2);
	assert.match(r.stderr, /loopback/);
	// --check never needs the temp folder or a server.
	r = runCli(root, ['--check'], { HA_URL: 'http://127.0.0.1:1' });
	assert.equal(r.status, 1, 'a missing ledger still exits 1, not 2');
});

test('the real script refuses a non-loopback HA_URL and an unknown folder', () => {
	let r = spawnSync(process.execPath, [scriptFile, '--apply'], { encoding: 'utf8', env: { ...process.env, HA_URL: 'http://10.9.9.9:1' } });
	assert.equal(r.status, 2);
	r = spawnSync(process.execPath, [scriptFile, '--only', 'nope', '--check'], { encoding: 'utf8' });
	assert.equal(r.status, 2);
	r = spawnSync(process.execPath, [scriptFile, '--help'], { encoding: 'utf8' });
	assert.equal(r.status, 0);
	assert.match(r.stdout, /--check/);
});

test('the shot gate shoots only a mounted, settled page and faults when a mark stays', () => {
	const blocks = (over) => ({ busy: false, standIns: 0, incomplete: 0, mounted: true, ...over });
	// A mounted, settled page shoots, even with no re-settles left.
	assert.equal(shotGate(blocks({}), 0), 'shoot');
	// A stand-in that came back after the first settle waits while re-settles are left.
	assert.equal(shotGate(blocks({ standIns: 1 }), 2), 'wait');
	// When they run out the shot faults instead of showing the loading mark.
	assert.equal(shotGate(blocks({ standIns: 1 }), 0), 'fault');
	// A busy main and an incomplete image block the same way.
	assert.equal(shotGate(blocks({ busy: true }), 1), 'wait');
	assert.equal(shotGate(blocks({ incomplete: 1 }), 0), 'fault');
	// A page the app has not mounted yet is never shot: the empty document
	// before the SPA starts must not pass as ready.
	assert.equal(shotGate(blocks({ mounted: false }), 1), 'wait');
	assert.equal(shotGate(blocks({ mounted: false }), 0), 'fault');
});

test('the ready rule sees whether the app has mounted', () => {
	const doc = (main) => ({
		querySelector: (sel) => (sel === '#main' ? main : null),
		querySelectorAll: () => [],
		images: [],
		defaultView: { innerHeight: 900 }
	});
	// Before the SPA mounts there is no #main at all.
	assert.equal(readyBlocks(doc(null), '/home').mounted, false);
	assert.equal(readyBlocks(doc({ getAttribute: () => null }), '/home').mounted, true);
});

test('the ready rule sees the mount on the bare sign-in pages', () => {
	// /login, /invite/[token] and /plex-done render without the app frame:
	// the layout draws no #main there, only the page's own <main>. The rule
	// must see that mount, and must not pass on the empty document before it.
	const doc = (main) => ({
		querySelector: (sel) => (sel === '#main' ? null : sel === 'main' ? main : null),
		querySelectorAll: () => [],
		images: [],
		defaultView: { innerHeight: 900 }
	});
	for (const route of ['/login', '/invite/[token]', '/plex-done']) {
		assert.equal(readyBlocks(doc(null), route).mounted, false, `${route} before the mount`);
		assert.equal(readyBlocks(doc({ getAttribute: () => null }), route).mounted, true, `${route} after the mount`);
	}
	// A framed page keeps the old rule: a <main> without the id does not count.
	assert.equal(readyBlocks(doc({ getAttribute: () => null }), '/home').mounted, false);
});

test('removeNotices takes the whole notices container, the more button included', () => {
	// The container is the one ToastList.svelte renders, and the "+n more"
	// button that counts the toasts pushed out of view lives inside it.
	const list = readFileSync(join(repoRoot, 'app/frontend/src/routes/(frame)/ToastList.svelte'), 'utf8');
	assert.ok(list.includes('class="toasts"'), 'ToastList.svelte keeps the toasts container class');
	assert.ok(list.includes('data-alerts-open'), 'ToastList.svelte keeps the more button');
	assert.ok(NOTICES_SELECTOR.includes('.toasts'));
	const removed = [];
	const el = { remove: () => removed.push('container') };
	const doc = { querySelectorAll: (sel) => (sel === NOTICES_SELECTOR ? [el] : []) };
	assert.equal(removeNotices(doc), 1);
	assert.deepEqual(removed, ['container']);
	// A page without the container removes nothing.
	assert.equal(removeNotices({ querySelectorAll: () => [] }), 0);
});

test('the shot clears the notices after every wait and once more before the picture', () => {
	// A toast can drop in during any wait, so the removal must not happen only
	// once at the start. The order in the source is the guarantee here.
	const src = readFileSync(scriptFile, 'utf8');
	const shootAt = src.indexOf('const shoot = async');
	const shotAt = src.indexOf('page.screenshot', shootAt);
	assert.ok(shootAt > -1 && shotAt > shootAt, 'shoot and its screenshot are in the source');
	const body = src.slice(shootAt, shotAt);
	const clears = [...body.matchAll(/await clearNotices\(\);/g)].length;
	assert.ok(clears >= 3, `expected at least three notice clears in shoot, saw ${clears}`);
	// Once after the scrub, immediately before the picture is taken.
	const scrubAt = body.indexOf('scrubDocument(document');
	assert.ok(scrubAt > -1 && body.lastIndexOf('await clearNotices();') > scrubAt, 'the last clear comes after the scrub');
	// Once inside the shot-gate loop, after its wait.
	const loopAt = body.indexOf('for (let left = SHOT_SETTLES');
	const waitAt = body.indexOf('await waitStill(page);', loopAt);
	assert.ok(loopAt > -1 && waitAt > loopAt && body.indexOf('await clearNotices();', waitAt) > waitAt, 'the gate loop clears after its wait');
});

// A real PNG encoder for the pixel checks: 8-bit RGBA, no interlace, filter 0
// on every row. pixel(x, y) returns [r, g, b, a].
function encodePng(width, height, pixel) {
	const chunk = (type, data) => {
		const out = Buffer.alloc(12 + data.length);
		out.writeUInt32BE(data.length, 0);
		out.write(type, 4, 'ascii');
		data.copy(out, 8);
		out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
		return out;
	};
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(width, 0);
	ihdr.writeUInt32BE(height, 4);
	ihdr[8] = 8; // bit depth
	ihdr[9] = 6; // colour type RGBA
	const raw = Buffer.alloc(height * (1 + width * 4));
	for (let y = 0; y < height; y++) {
		const row = y * (1 + width * 4);
		raw[row] = 0; // filter none
		for (let x = 0; x < width; x++) {
			const [r, g, b, a] = pixel(x, y);
			raw[row + 1 + x * 4] = r;
			raw[row + 2 + x * 4] = g;
			raw[row + 3 + x * 4] = b;
			raw[row + 4 + x * 4] = a;
		}
	}
	return Buffer.concat([
		Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
		chunk('IHDR', ihdr),
		chunk('IDAT', deflateSync(raw)),
		chunk('IEND', Buffer.alloc(0))
	]);
}

// The CRC table and checksum the PNG chunk layout needs.
const CRC_TABLE = (() => {
	const table = new Int32Array(256);
	for (let n = 0; n < 256; n++) {
		let c = n;
		for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
		table[n] = c;
	}
	return table;
})();
function crc32(buf) {
	let c = -1;
	for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
	return (c ^ -1) >>> 0;
}

const BG = [255, 255, 255];
const INK = [17, 17, 17, 255];
// A view of white page with one dark square from (x0, y0) to (x1, y1).
const viewWith = (w, h, x0, y0, x1, y1) =>
	encodePng(w, h, (x, y) => (x >= x0 && x < x1 && y >= y0 && y < y1 ? INK : [...BG, 255]));

test('decodePng reads the size and every pixel of a real PNG', () => {
	const bytes = viewWith(4, 3, 1, 1, 3, 3);
	const img = decodePng(bytes);
	assert.equal(img.width, 4);
	assert.equal(img.height, 3);
	assert.deepEqual([...img.data.slice(0, 4)], [...BG, 255]);
	const at = (x, y) => [...img.data.slice((y * 4 + x) * 4, (y * 4 + x) * 4 + 4)];
	assert.deepEqual(at(1, 1), INK);
	assert.deepEqual(at(2, 2), INK);
	assert.deepEqual(at(0, 0), [...BG, 255]);
	assert.deepEqual(at(3, 2), [...BG, 255]);
	assert.throws(() => decodePng(Buffer.from('not a png')), /not a PNG/);
});

test('viewProblems passes a view whose part stands clear of the edges', () => {
	const img = decodePng(viewWith(100, 100, 30, 30, 70, 70));
	assert.deepEqual(viewProblems(img, { bg: BG }), []);
});

test('viewProblems fails a view that draws almost nothing (faint)', () => {
	const img = decodePng(encodePng(100, 100, () => [...BG, 255]));
	assert.deepEqual(viewProblems(img, { bg: BG }), ['faint']);
	// A handful of stray pixels fails both the faint and the small check.
	const speck = decodePng(viewWith(100, 100, 50, 50, 53, 53));
	assert.deepEqual(viewProblems(speck, { bg: BG }), ['faint', 'small']);
});

test('viewProblems fails a view whose part touches the edge (edge)', () => {
	const img = decodePng(viewWith(100, 100, 0, 30, 40, 70));
	assert.deepEqual(viewProblems(img, { bg: BG }), ['edge']);
	const bottom = decodePng(viewWith(100, 100, 30, 60, 70, 100));
	assert.deepEqual(viewProblems(bottom, { bg: BG }), ['edge']);
});

test('viewProblems fails a view whose part covers less than a tenth both ways (small)', () => {
	// 9x9 pixels: enough ink to not be faint, but under a tenth of 100 both ways.
	const img = decodePng(viewWith(100, 100, 45, 45, 54, 54));
	assert.deepEqual(viewProblems(img, { bg: BG }), ['small']);
	// One direction wide enough passes.
	const wide = decodePng(viewWith(100, 100, 5, 45, 95, 54));
	assert.deepEqual(viewProblems(wide, { bg: BG }), []);
});

test('viewProblems honours a fixture exception only with its reason', () => {
	const faint = decodePng(encodePng(100, 100, () => [...BG, 255]));
	assert.deepEqual(viewProblems(faint, { bg: BG, allow: { faint: 'draws nothing by design' } }), []);
	const edge = decodePng(viewWith(100, 100, 0, 30, 40, 70));
	assert.deepEqual(viewProblems(edge, { bg: BG, allow: { edge: 'the scrim covers the window' } }), []);
	// An exception for one check does not hide another.
	assert.deepEqual(viewProblems(edge, { bg: BG, allow: { faint: 'unused' } }), ['edge']);
});

test('allowFor applies a view-scoped exception only to that kind of view', () => {
	const allow = { faint: 'every view', phone: { edge: 'the card fills the phone width' }, dark: { small: 'dark only' } };
	assert.deepEqual(allowFor(allow, 'light', false), { faint: 'every view' });
	assert.deepEqual(allowFor(allow, 'light', true), { faint: 'every view', edge: 'the card fills the phone width' });
	assert.deepEqual(allowFor(allow, 'dark', false), { faint: 'every view', small: 'dark only' });
	assert.deepEqual(allowFor(allow, 'dark', true), { faint: 'every view', edge: 'the card fills the phone width', small: 'dark only' });
	assert.deepEqual(allowFor(undefined, 'light', false), {});
});

// --- The states table: the shared form that names every state of a part ---

const FULL_COLUMNS = [
	{ name: 'rest' },
	{ name: 'hover', pseudo: 'hover' },
	{ name: 'pressed', press: true },
	{ name: 'focused', focus: true },
	{ name: 'disabled', props: { disabled: true } },
	{ name: 'busy', props: { busy: true } }
];
const FULL_ROWS = [
	{ name: 'primary', props: { variant: 'primary', size: 'md' } },
	{ name: 'secondary', props: { variant: 'secondary', size: 'md' } },
	{ name: 'small', props: { variant: 'primary', size: 'sm' } }
];
const FULL_STATES = {
	views: 'modes',
	columns: FULL_COLUMNS,
	rows: FULL_ROWS,
	stateRows: [{ name: 'primary', props: { variant: 'primary', size: 'md' } }],
	excuses: { 'value:size=lg': 'the large size shows in the gallery picture' }
};

// The atoms fixture file text for a states declaration, as one line of JSON
// inside a plain module. JSON object syntax is valid JavaScript.
function atomsFixtureText(states) {
	return `export default {\n\tButton: { states: ${JSON.stringify(states)} },\n\tPlain: {}\n};\n`;
}

// A fixture tree where Button shows five states and two variant axes in its
// code and has a states fixture, Chip shows hover in its code but has no
// states fixture yet, and Plain shows nothing at all.
function statesFixture(t) {
	const { root, write } = partFixture(t);
	write(
		'design-system/components.json',
		JSON.stringify({
			components: [
				{
					name: 'Button',
					layer: 'atoms',
					file: 'app/frontend/src/lib/ui/Button.svelte',
					gallery: 'button',
					props: [
						{ name: 'variant', type: "'primary' | 'secondary'", default: "'primary'" },
						{ name: 'size', type: "'lg' | 'md' | 'sm'", default: "'md'" },
						{ name: 'busy', type: 'boolean', default: 'false' },
						{ name: 'disabled', type: 'boolean', default: 'false' }
					],
					axes: [
						{ property: 'variant', values: ['primary', 'secondary'] },
						{ property: 'size', values: ['lg', 'md', 'sm'] },
						{ property: 'target', values: ['_blank'] }
					]
				},
				{ name: 'Chip', layer: 'molecules', file: 'app/frontend/src/lib/ui/Chip.svelte', gallery: 'chip' },
				{ name: 'Plain', layer: 'atoms', file: 'app/frontend/src/lib/ui/Plain.svelte', gallery: 'plain' }
			]
		})
	);
	write(
		'app/frontend/src/lib/ui/Button.svelte',
		`<script>
	let { variant = 'primary', size = 'md', busy = false, disabled = false } = $props();
</script>
<button class:hover class:focus-visible {disabled} aria-busy={busy} use:press>{variant}</button>
`
	);
	write('app/frontend/src/lib/ui/Chip.svelte', `<span class:hover>chip</span>\n`);
	write('app/frontend/src/lib/ui/Plain.svelte', `<span>plain</span>\n`);
	write('design-system/preview/fixtures/atoms.ts', atomsFixtureText(FULL_STATES));
	write('design-system/preview/fixtures/molecules.ts', `export default { Chip: {} };\n`);
	// The harness files the states sources name, so the hashes have something
	// to read in the temp root.
	for (const f of ['states.ts', 'main.ts', 'index.html']) write(`design-system/preview/${f}`, `// harness stand-in\n`);
	return { root, write };
}

// The sidecar, table picture and ledger entry a correct states capture writes
// for the fixture's Button. columns names the state columns the picture
// lists. equal: true paints the hover cell exactly like the rest cell, which
// the check must reject.
function writeStatesCapture(root, write, { equal = false, columns = FULL_COLUMNS.map((c) => c.name) } = {}) {
	const button = readComponents(root).find((c) => c.name === 'Button');
	const file = partStateFile(button);
	const rect = (x, y) => ({ x, y, w: 40, h: 20 });
	const cells = columns.map((name, i) => ({ column: name, rect: rect(170 + i * 50, 100) }));
	const sidecar = {
		part: 'Button',
		file,
		columns,
		views: [
			{
				mode: 'light',
				phone: false,
				label: 'Desktop, light',
				rows: [
					...FULL_ROWS.map((r, i) => ({
						name: r.name,
						kind: 'variant',
						props: r.props,
						cells: [{ column: 'rest', rect: rect(170, 10 + i * 30) }]
					})),
					{ name: 'states, primary', kind: 'states', props: { variant: 'primary', size: 'md' }, cells }
				]
			}
		]
	};
	write(join('design-system', file.replace(/\.png$/, '.json')), JSON.stringify(sidecar, null, 2) + '\n');
	// Every cell paints its own colour. With equal set, hover paints the rest
	// colour, so the two regions are pixel for pixel the same.
	const all = sidecar.views[0].rows.flatMap((r) => r.cells);
	const colour = (cell) => {
		if (cell.column === 'rest') return INK;
		if (equal && cell.column === 'hover') return INK;
		const i = columns.indexOf(cell.column);
		return [250 - i * 30, 40 + i * 20, 90, 255];
	};
	const bytes = encodePng(170 + columns.length * 50 + 10, 140, (x, y) => {
		for (const cell of all) {
			const r = cell.rect;
			if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return colour(cell);
		}
		return [...BG, 255];
	});
	write(join('design-system', file), bytes);
	// The ledger: the part galleries plus the states entry, with the source
	// sets rebuilt the way the capture rebuilds them.
	writePartLedger(root, write);
	const ledger = JSON.parse(readFileSync(join(root, 'design-system/pictures.json'), 'utf8'));
	const sources = partStateSources(button, root);
	const folderSources = new Map();
	for (const e of ledger.pictures) {
		if (folderSources.has(e.sources)) continue;
		folderSources.set(e.sources, sourcesOf(ledger.sourceSets, e.sources));
	}
	folderSources.set('Button states', sources);
	const size = pngSize(bytes);
	ledger.sourceSets = buildSourceSets(folderSources);
	ledger.pictures = sortEntries([
		...ledger.pictures,
		{
			kind: 'part-states',
			name: 'Button',
			route: null,
			file,
			mode: 'both',
			viewport: 'both',
			sources: 'Button states',
			sourceHash: hashSources(sources, root),
			imageHash: hashImage(bytes),
			width: size.width,
			height: size.height
		}
	]);
	write('design-system/pictures.json', JSON.stringify(ledger, null, 2) + '\n');
}

test('derivePart reads the states and variants a part code shows', (t) => {
	const { root } = statesFixture(t);
	const components = readComponents(root);
	const button = components.find((c) => c.name === 'Button');
	assert.deepEqual(derivePart(button, root), {
		states: ['busy', 'disabled', 'focused', 'hover', 'pressed'],
		variants: [
			{ property: 'size', values: ['lg', 'md', 'sm'] },
			{ property: 'variant', values: ['primary', 'secondary'] }
		]
	});
	const chip = components.find((c) => c.name === 'Chip');
	assert.deepEqual(derivePart(chip, root), { states: ['hover'], variants: [] });
	const plain = components.find((c) => c.name === 'Plain');
	assert.deepEqual(derivePart(plain, root), { states: [], variants: [] });
});

test('derivePart resolves a literal union hidden behind a same-file type alias', (t) => {
	const { root, write } = partFixture(t);
	write(
		'design-system/components.json',
		JSON.stringify({
			components: [
				{
					name: 'Pill',
					layer: 'atoms',
					file: 'app/frontend/src/lib/ui/Pill.svelte',
					gallery: 'pill',
					props: [
						{ name: 'tone', type: 'Tone' },
						{ name: 'icon', type: 'IconName' },
						{ name: 'row', type: 'Row' }
					]
				}
			]
		})
	);
	write(
		'app/frontend/src/lib/ui/Pill.svelte',
		`<script lang="ts" module>
	export type Tone = 'plain' | 'ok' | 'fail';
	export type IconName = keyof typeof paths;
	export type Row = { id: string; label: string };
</script>
<span>{tone}</span>
`
	);
	const pill = readComponents(root).find((c) => c.name === 'Pill');
	// Only the pure literal union becomes a variant axis. The keyof lookup and
	// the object type are name spaces and stay out.
	assert.deepEqual(derivePart(pill, root), { states: [], variants: [{ property: 'tone', values: ['plain', 'ok', 'fail'] }] });
});

test('partStateFile maps a part to its states table path', (t) => {
	const { root } = statesFixture(t);
	const components = readComponents(root);
	assert.equal(partStateFile(components.find((c) => c.name === 'Button')), 'states/atoms/button-states.png');
	assert.equal(partStateFile(components.find((c) => c.name === 'Chip')), 'states/molecules/chip-states.png');
});

test('partStateSources adds the sidecar and the art files the fixture names', (t) => {
	const { root, write } = statesFixture(t);
	write('design-system/preview/art/poster.jpg', 'fake image bytes');
	write(
		'design-system/preview/fixtures/atoms.ts',
		`export default { Button: { props: { art: '/design-system/preview/art/poster.jpg' } }, Plain: {} };\n`
	);
	const button = readComponents(root).find((c) => c.name === 'Button');
	const sources = partStateSources(button, root);
	assert.ok(sources.includes('design-system/states/atoms/button-states.json'), sources.join('; '));
	assert.ok(sources.includes('design-system/preview/art/poster.jpg'), sources.join('; '));
	assert.ok(sources.includes('app/frontend/src/lib/ui/Button.svelte'), sources.join('; '));
	assert.ok(sources.includes('design-system/preview/fixtures/atoms.ts'), sources.join('; '));
});

test('checkStates passes on a captured table and lists uncovered parts as still to do', async (t) => {
	const { root, write } = statesFixture(t);
	writeStatesCapture(root, write);
	const { faults, count, todo } = await checkStates({ root });
	assert.deepEqual(faults, []);
	assert.equal(count, 1);
	assert.deepEqual(todo, ['Chip']);
});

test('checkStates fails when a derived state or value is neither listed nor excused', async (t) => {
	const { root, write } = statesFixture(t);
	// The fixture drops the busy column and every excuse, so the derived busy
	// state and the derived large size are neither listed nor excused.
	const states = { ...FULL_STATES, columns: FULL_COLUMNS.filter((c) => c.name !== 'busy'), excuses: {} };
	write('design-system/preview/fixtures/atoms.ts', atomsFixtureText(states));
	writeStatesCapture(root, write, { columns: states.columns.map((c) => c.name) });
	let faults = (await checkStates({ root })).faults;
	assert.ok(faults.includes('unlisted state busy of Button'), faults.join('; '));
	assert.ok(faults.includes('unlisted value size=lg of Button'), faults.join('; '));
	// An excuse with a reason clears each fault.
	write(
		'design-system/preview/fixtures/atoms.ts',
		atomsFixtureText({
			...states,
			excuses: {
				'value:size=lg': 'the large size shows in the gallery picture',
				'state:busy': 'the spinner shows in the gallery picture'
			}
		})
	);
	writeStatesCapture(root, write, { columns: states.columns.map((c) => c.name) });
	faults = (await checkStates({ root })).faults;
	assert.deepEqual(faults, []);
});

test('checkStates fails when a state cell equals the rest cell pixel for pixel', async (t) => {
	const { root, write } = statesFixture(t);
	writeStatesCapture(root, write, { equal: true });
	const faults = (await checkStates({ root })).faults;
	assert.ok(faults.includes('no change Button states, primary hover Desktop, light'), faults.join('; '));
	writeStatesCapture(root, write);
	assert.deepEqual((await checkStates({ root })).faults, []);
});

test('checkStates reports a part with states in its code but no table as still to do, and faults only with strict', async (t) => {
	const { root, write } = statesFixture(t);
	writePartLedger(root, write);
	let r = await checkStates({ root });
	// Button names a states fixture but has no entry: a fault either way.
	assert.ok(r.faults.includes('missing states Button'), r.faults.join('; '));
	// Chip has hover in its code and no fixture: still to do, not a fault.
	assert.deepEqual(r.todo, ['Chip']);
	// Plain has no states in its code: neither a fault nor still to do.
	r = await checkStates({ root, strict: true });
	assert.ok(r.faults.includes('still to do Chip'), r.faults.join('; '));
	assert.ok(r.faults.includes('missing states Button'), r.faults.join('; '));
});

test('checkStates honours a fixture that excuses every derived state and value without a table', async (t) => {
	const { root, write } = statesFixture(t);
	writePartLedger(root, write);
	// Button excuses its busy state and its large size, and shows the rest in
	// its gallery, so it needs no table. Chip still has an unexcused hover.
	write(
		'design-system/preview/fixtures/atoms.ts',
		`export default {
	Button: { states: { excuses: { 'state:busy': 'the spinner shows in the gallery picture', 'state:disabled': 'shows in the gallery picture', 'state:focused': 'shows in the gallery picture', 'state:hover': 'shows in the gallery picture', 'state:pressed': 'shows in the gallery picture', 'value:size=lg': 'shows in the gallery picture', 'value:size=md': 'shows in the gallery picture', 'value:size=sm': 'shows in the gallery picture', 'value:variant=primary': 'shows in the gallery picture', 'value:variant=secondary': 'shows in the gallery picture' } } },
	Plain: {}
};
`
	);
	const r = await checkStates({ root });
	assert.deepEqual(r.faults, []);
	assert.deepEqual(r.todo, ['Chip']);
	// Strict changes nothing for a fully excused part.
	const strict = await checkStates({ root, strict: true });
	assert.deepEqual(strict.faults, ['still to do Chip']);
});

test('checkStates names a stale, missing or changed states picture', async (t) => {
	const { root, write } = statesFixture(t);
	writeStatesCapture(root, write);
	// A changed part source stale-dates the table.
	write('app/frontend/src/lib/ui/Button.svelte', `<button class:hover>changed</button>\n`);
	let faults = (await checkStates({ root })).faults;
	assert.deepEqual(faults, ['stale states/atoms/button-states.png']);
	// Changed picture bytes.
	writeStatesCapture(root, write);
	write('design-system/states/atoms/button-states.png', png(480, 140, 7));
	faults = (await checkStates({ root })).faults;
	assert.deepEqual(faults, ['stale states/atoms/button-states.png']);
	// A missing picture.
	writeStatesCapture(root, write);
	rmSync(join(root, 'design-system/states/atoms/button-states.png'));
	faults = (await checkStates({ root })).faults;
	assert.deepEqual(faults, ['missing states/atoms/button-states.png']);
	// A missing sidecar.
	writeStatesCapture(root, write);
	rmSync(join(root, 'design-system/states/atoms/button-states.json'));
	faults = (await checkStates({ root })).faults;
	assert.deepEqual(faults, ['missing states/atoms/button-states.json']);
});

test('the command line reports still to do parts and fails them only with strict', (t) => {
	const { root, write } = statesFixture(t);
	writeStatesCapture(root, write);
	let r = runCli(root, ['--check', '--parts']);
	assert.equal(r.status, 0, r.stderr);
	assert.match(r.stdout, /still to do Chip/);
	assert.match(r.stdout, /states 1 ok/);
	assert.match(r.stdout, /pictures 3 ok/);
	r = runCli(root, ['--check', '--parts', '--strict']);
	assert.equal(r.status, 1);
	assert.match(r.stderr, /still to do Chip/);
});
