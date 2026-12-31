// Captures the design system pictures and checks them against their hashes.
//
//   node design-system/scripts/capture-screenshots.mjs --apply [--only <page folder|Part>]
//   node design-system/scripts/capture-screenshots.mjs --check [--only <page folder|Part>]
//   node design-system/scripts/capture-screenshots.mjs --apply --parts
//   node design-system/scripts/capture-screenshots.mjs --help
//
// --apply starts the throwaway app of app/tests/setups/design-system.mjs (or
// uses the one HA_URL, HA_USER and HA_PASS name, which must be loopback) and
// writes four PNG pictures per route under design-system/pages, plus the
// ledger design-system/pictures.json. --parts captures one gallery per lib/ui
// part from the local preview of part-preview.mjs, with no HolyArrs server,
// plus a states table under design-system/states for every part whose fixture
// names one. --check reads files and hashes only: it starts no server and no
// browser and writes nothing. It also checks every states table against the
// states the part's code shows. Exit codes: 0 success, 1 a stale or missing
// picture or a capture fault, 2 bad usage or an unsafe address.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { hostname, networkInterfaces, userInfo } from 'node:os';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inflateSync } from 'node:zlib';
import { startPartPreview } from './part-preview.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const routesDir = join(root, 'app/frontend/src/routes');
const ledgerFile = join(root, 'design-system/pictures.json');
const runFile = join(root, 'app/tests/.tmp-design-system/run.json');
const setupFile = join(root, 'app/tests/setups/design-system.mjs');
const TOKENS = 'app/frontend/src/lib/core/tokens.css';
const APP_CSS = 'app/frontend/src/app.css';
const COMPONENTS_FILE = 'design-system/components.json';
const MAX_BYTES = 2 * 1024 * 1024;
const SETTLE_MS = 20_000;
// How many times the ready rule is checked again right before a picture,
// after the still and video waits.
const SHOT_SETTLES = 2;
// How many times a coloured field is checked again before the shot faults.
// A picture still warming up answers late; one that never comes stays a field.
const FIELD_SETTLES = 4;

// The fixed clock every page runs on, so two captures of the same route show
// the same relative times. It matches the calendar week the setup seeds
// (DS_CALENDAR_WEEK in app/tests/setups/design-system-fakes.mjs).
export const FIXED_TIME = '2026-12-28T12:00:00Z';

// The four pictures every route gets, in the order the ledger lists them.
export const SHOTS = [
	{ file: 'desktop-light.png', mode: 'light', viewport: '1440x900', phone: false },
	{ file: 'desktop-dark.png', mode: 'dark', viewport: '1440x900', phone: false },
	{ file: 'phone-light.png', mode: 'light', viewport: '390x844', phone: true },
	{ file: 'phone-dark.png', mode: 'dark', viewport: '390x844', phone: true }
];

// The routes that answer with another address, read from the route files.
// The path and the query parameters named here must match; extra parameters
// are allowed.
export const REDIRECTS = {
	'/account': '/settings/account',
	'/settings/logs': '/health?tab=logs',
	'/downloads/decide': '/downloads?show=problems.decide',
	'/downloads/groups': '/downloads/history?tab=groups',
	'/downloads/turned-down': '/library/turned-down'
};

// The routes captured in a fresh signed-out context.
const SIGNED_OUT = new Set(['/login', '/invite/[token]']);

const ENTRY_FIELDS = ['kind', 'name', 'route', 'file', 'mode', 'viewport', 'sources', 'sourceHash', 'imageHash', 'width', 'height'].sort();

export function folderOf(route) {
	return route === '/' ? 'home' : route.slice(1);
}

// Every +page.svelte under the routes folder as its route pattern. Group
// folders such as (home) are not part of the address; the root maps to /.
export function scanRoutes(dir) {
	const out = [];
	const walk = (d, url) => {
		for (const e of readdirSync(d, { withFileTypes: true })) {
			if (e.isDirectory()) walk(join(d, e.name), /^\(.*\)$/.test(e.name) ? url : `${url}/${e.name}`);
			else if (e.name === '+page.svelte') out.push({ route: url || '/', dir: d });
		}
	};
	walk(dir, '');
	return out.sort((a, b) => (a.route < b.route ? -1 : a.route > b.route ? 1 : 0));
}

const isTest = (name) => /\.(test|spec)\./.test(name);
const isSourceFile = (name) => !isTest(name) && (name.endsWith('.svelte.ts') || name.endsWith('.svelte') || name.endsWith('.ts'));
const KINDS = ['.svelte.ts', '.svelte', '.ts'];
const IMPORT_RE = /(?:import|export)[^'"]*?\bfrom\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]/g;

// Where a local import points: #lib/ goes to src/lib, a relative specifier to
// the importing file. Anything else (a package, $app, $env) is not a file.
function resolveImport(spec, fromFile, rootDir) {
	let base = null;
	if (spec.startsWith('#lib/')) base = join(rootDir, 'app/frontend/src/lib', spec.slice(5));
	else if (spec.startsWith('.')) base = resolve(dirname(fromFile), spec);
	else return null;
	const candidates = [base, ...KINDS.map((k) => base + k), ...KINDS.map((k) => join(base, 'index' + k))];
	for (const c of candidates) {
		try {
			if (statSync(c).isFile() && isSourceFile(basename(c))) return c;
		} catch {
			// Not on disk; try the next candidate.
		}
	}
	return null;
}

// The sources of one route: every non-test .svelte, .ts and .svelte.ts file
// directly in the route directory, every local file they import at any depth,
// and tokens.css. Layout files and message JSON are not followed. Sorted,
// repo-relative, with forward slashes.
export function routeSources(routeDir, rootDir = root) {
	const seen = new Set();
	const queue = [];
	for (const e of readdirSync(routeDir, { withFileTypes: true })) {
		if (e.isFile() && isSourceFile(e.name)) queue.push(join(routeDir, e.name));
	}
	while (queue.length) {
		const f = queue.pop();
		if (seen.has(f)) continue;
		seen.add(f);
		for (const m of readFileSync(f, 'utf8').matchAll(IMPORT_RE)) {
			const r = resolveImport(m[1] ?? m[2], f, rootDir);
			if (r && !seen.has(r)) queue.push(r);
		}
	}
	const rel = (f) => relative(rootDir, f).split(sep).join('/');
	return [...seen].map(rel).concat([TOKENS]).sort();
}

// The sources of one part: its file, every local file it imports at any
// depth, tokens.css, app.css and the layer's fixture file. Sorted,
// repo-relative, with forward slashes. Package and $app imports are not
// files, so resolveImport skips them.
export function partSources(component, rootDir = root) {
	const seen = new Set();
	const queue = [join(rootDir, component.file)];
	while (queue.length) {
		const f = queue.pop();
		if (seen.has(f)) continue;
		seen.add(f);
		let text;
		try {
			text = readFileSync(f, 'utf8');
		} catch {
			continue;
		}
		for (const m of text.matchAll(IMPORT_RE)) {
			const r = resolveImport(m[1] ?? m[2], f, rootDir);
			if (r && !seen.has(r)) queue.push(r);
		}
	}
	const rel = (f) => relative(rootDir, f).split(sep).join('/');
	return [...seen]
		.map(rel)
		.concat([TOKENS, APP_CSS, `design-system/preview/fixtures/${component.layer}.ts`])
		.sort();
}

// sha256 over each path and its content bytes, each with a length prefix, in
// sorted path order.
export function hashSources(sources, rootDir = root) {
	const h = createHash('sha256');
	for (const s of [...sources].sort()) {
		const p = Buffer.from(s, 'utf8');
		const c = readFileSync(join(rootDir, s));
		const lb = Buffer.alloc(4);
		lb.writeUInt32BE(p.length);
		h.update(lb).update(p);
		const lc = Buffer.alloc(4);
		lc.writeUInt32BE(c.length);
		h.update(lc).update(c);
	}
	return 'sha256:' + h.digest('hex');
}

export function hashImage(bytes) {
	return 'sha256:' + createHash('sha256').update(bytes).digest('hex');
}

// Builds the sourceSets object from a map of page folder to its sorted source
// paths. Paths are stored once: paths used by the same set of folders share
// one set, and the set every folder uses is named "shared". Each folder gets
// a set named after it that includes the sets it needs. The result is
// deterministic: sets are named in sorted order of their path lists.
//
// A set is either an array of paths (shared) or an object { includes, paths }
// where includes names other sets and paths lists its own.
export function buildSourceSets(folderSources) {
	const folders = [...folderSources.keys()].sort();
	// Map each path to the folders that use it.
	const pathFolders = new Map();
	for (const folder of folders) {
		for (const p of folderSources.get(folder)) {
			if (!pathFolders.has(p)) pathFolders.set(p, new Set());
			pathFolders.get(p).add(folder);
		}
	}
	// Group paths by the set of folders that use them.
	const bySignature = new Map();
	for (const [p, users] of pathFolders) {
		const sig = [...users].sort().join('\n');
		if (!bySignature.has(sig)) bySignature.set(sig, { folders: [...users].sort(), paths: [] });
		bySignature.get(sig).paths.push(p);
	}
	// Name the sets: "shared" for the one every folder uses, then s1, s2, ...
	// in sorted order of their path lists, so the same input gives the same
	// names on every run.
	const groups = [...bySignature.values()].sort((a, b) => {
		const ka = a.paths.sort().join('\n');
		const kb = b.paths.sort().join('\n');
		return ka < kb ? -1 : ka > kb ? 1 : 0;
	});
	const sets = {};
	const signatureName = new Map();
	let n = 0;
	for (const g of groups) {
		const paths = [...g.paths].sort();
		if (g.folders.length === folders.length) {
			sets.shared = paths;
			signatureName.set(g.folders.join('\n'), 'shared');
		} else {
			n++;
			const name = `s${n}`;
			sets[name] = { includes: ['shared'], paths };
			signatureName.set(g.folders.join('\n'), name);
		}
	}
	// Each folder's set includes the signature sets that contain it.
	for (const folder of folders) {
		const includes = [];
		for (const g of groups) {
			if (g.folders.includes(folder)) includes.push(signatureName.get(g.folders.join('\n')));
		}
		sets[folder] = { includes: includes.sort(), paths: [] };
	}
	return sets;
}

// The full sorted source list of a set, following includes. Exported so a
// later script can read the sources of a picture without knowing the set
// layout.
export function sourcesOf(sourceSets, name, seen = new Set()) {
	if (seen.has(name)) return [];
	seen.add(name);
	const set = sourceSets[name];
	if (!set) return [];
	if (Array.isArray(set)) return [...set];
	const out = new Set(set.paths ?? []);
	for (const inc of set.includes ?? []) {
		for (const p of sourcesOf(sourceSets, inc, seen)) out.add(p);
	}
	return [...out].sort();
}

// The pixel size of a PNG, read from its IHDR chunk.
export function pngSize(buf) {
	if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47 || buf.toString('ascii', 12, 16) !== 'IHDR') {
		throw new Error('not a PNG file');
	}
	return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// Decodes an 8-bit, non-interlaced PNG (colour types 2 and 6, the shapes a
// Chromium screenshot takes) into { width, height, data } with RGBA bytes.
// The capture uses it to look at what a view actually drew, which a hash
// cannot say.
export function decodePng(buf) {
	if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47 || buf.toString('ascii', 12, 16) !== 'IHDR') {
		throw new Error('not a PNG file');
	}
	const width = buf.readUInt32BE(16);
	const height = buf.readUInt32BE(20);
	const depth = buf[24];
	const colour = buf[25];
	if (depth !== 8 || (colour !== 2 && colour !== 6) || buf[28] !== 0) throw new Error(`unsupported PNG shape depth=${depth} colour=${colour}`);
	const bpp = colour === 6 ? 4 : 3;
	const idat = [];
	let at = 8;
	while (at + 12 <= buf.length) {
		const len = buf.readUInt32BE(at);
		const type = buf.toString('ascii', at + 4, at + 8);
		if (type === 'IDAT') idat.push(buf.subarray(at + 8, at + 8 + len));
		if (type === 'IEND') break;
		at += 12 + len;
	}
	const raw = inflateSync(Buffer.concat(idat));
	const stride = width * bpp;
	const out = Buffer.alloc(width * height * 4);
	let prev = Buffer.alloc(stride);
	for (let y = 0; y < height; y++) {
		const rowAt = y * (stride + 1);
		const filter = raw[rowAt];
		const line = Buffer.from(raw.subarray(rowAt + 1, rowAt + 1 + stride));
		for (let x = 0; x < stride; x++) {
			const a = x >= bpp ? line[x - bpp] : 0;
			const b = prev[x];
			const c = x >= bpp ? prev[x - bpp] : 0;
			if (filter === 1) line[x] = (line[x] + a) & 0xff;
			else if (filter === 2) line[x] = (line[x] + b) & 0xff;
			else if (filter === 3) line[x] = (line[x] + ((a + b) >> 1)) & 0xff;
			else if (filter === 4) {
				const p = a + b - c;
				const pa = Math.abs(p - a);
				const pb = Math.abs(p - b);
				const pc = Math.abs(p - c);
				line[x] = (line[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
			}
		}
		for (let x = 0; x < width; x++) {
			const s = x * bpp;
			const d = (y * width + x) * 4;
			out[d] = line[s];
			out[d + 1] = line[s + 1];
			out[d + 2] = line[s + 2];
			out[d + 3] = bpp === 4 ? line[s + 3] : 255;
		}
		prev = line;
	}
	return { width, height, data: out };
}

// How far one pixel may sit from the page colour and still count as page.
const PIXEL_TOLERANCE = 10;
// A view with fewer differing pixels than this shows nothing worth looking at.
const MIN_DRAWN_PIXELS = 64;
// A part smaller than this fraction of its view in both directions is lost.
const MIN_COVERAGE = 0.1;

// The three per-view checks of a part gallery. `image` is a decoded view,
// `bg` the page colour of its mode as [r, g, b]. Returns the failed check
// names: 'faint' (almost no pixel differs from the page), 'edge' (a drawn
// pixel touches the outermost ring of the view) and 'small' (the drawn pixels
// cover less than a tenth of the view in both directions). A fixture may
// excuse one check through `allow`, with the reason as the value.
export function viewProblems(image, { bg, allow = {} }) {
	const { width, height, data } = image;
	const differs = (i) =>
		Math.abs(data[i] - bg[0]) > PIXEL_TOLERANCE || Math.abs(data[i + 1] - bg[1]) > PIXEL_TOLERANCE || Math.abs(data[i + 2] - bg[2]) > PIXEL_TOLERANCE;
	let count = 0;
	let x1 = Infinity;
	let y1 = Infinity;
	let x2 = -Infinity;
	let y2 = -Infinity;
	let edge = false;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			const i = (y * width + x) * 4;
			if (!differs(i)) continue;
			count++;
			if (x < x1) x1 = x;
			if (x > x2) x2 = x;
			if (y < y1) y1 = y;
			if (y > y2) y2 = y;
			if (x === 0 || y === 0 || x === width - 1 || y === height - 1) edge = true;
		}
	}
	const problems = [];
	if (count < MIN_DRAWN_PIXELS) problems.push('faint');
	if (edge) problems.push('edge');
	if (count > 0 && x2 - x1 + 1 < width * MIN_COVERAGE && y2 - y1 + 1 < height * MIN_COVERAGE) problems.push('small');
	return problems.filter((p) => !allow[p]);
}

// A fixture may excuse a check for every view (`{ edge: 'reason' }`) or only
// for one kind of view (`{ phone: { edge: 'reason' } }`). The reason says why
// that view cannot keep the check, such as a scrim that fills the window.
export function allowFor(allow, mode, phone) {
	const out = {};
	if (!allow) return out;
	for (const [key, value] of Object.entries(allow)) {
		if (typeof value === 'string') out[key] = value;
		else if (value && typeof value === 'object') {
			const applies = key === 'phone' ? phone : key === 'desktop' ? !phone : key === mode;
			if (applies) Object.assign(out, value);
		}
	}
	return out;
}

// The address after settling must be the sample path, or the target REDIRECTS
// names for the route. The path and the query parameters the target names
// must match; extra parameters are allowed.
export function addressOk(actual, route, samplePath) {
	let a;
	try {
		a = new URL(actual);
	} catch {
		return false;
	}
	const w = new URL(REDIRECTS[route] ?? samplePath, 'http://check.local');
	if (a.pathname !== w.pathname) return false;
	for (const [k, v] of w.searchParams) if (a.searchParams.get(k) !== v) return false;
	return true;
}

export function isLoopback(raw) {
	try {
		const h = new URL(raw).hostname;
		return h === '127.0.0.1' || h === 'localhost' || h === '::1' || h === '[::1]';
	} catch {
		return false;
	}
}

// The words a public picture must not show, each with the made-up text that
// replaces it: paths of this machine, its host name, its user name and its
// local addresses. Longest first, so a folder inside the repository is
// replaced before the repository itself.
export function scrubRules() {
	const rules = [];
	const add = (find, replace) => {
		if (find && find.length > 2 && !rules.some(([f]) => f === find)) rules.push([find, replace]);
	};
	add(join(root, 'app/tests/.tmp-design-system'), '/demo');
	add(root, '/demo/src');
	add(userInfo().homedir, '/home/demo');
	add(hostname(), 'demo-server');
	add(userInfo().username, 'demo');
	add('127.0.0.1', '192.0.2.10');
	add('localhost', 'demo-server');
	for (const list of Object.values(networkInterfaces())) {
		for (const net of list ?? []) {
			if (net.family === 'IPv4' && !net.internal) add(net.address, '192.0.2.10');
		}
	}
	return rules.sort((a, b) => b[0].length - a[0].length);
}

// Replaces every rule in the text, in rule order. This is the function the
// picture scrub and the tests share.
export function scrubText(text, rules) {
	let out = text;
	for (const [find, replace] of rules) out = out.split(find).join(replace);
	return out;
}

// Applies scrubText to every text node and field value of the document. It is
// stringified into the page together with scrubText, so the picture shows the
// same words the tests check.
export function scrubDocument(doc, rules) {
	const walk = doc.createTreeWalker(doc.body, 4);
	const nodes = [];
	while (walk.nextNode()) nodes.push(walk.currentNode);
	for (const n of nodes) n.nodeValue = scrubText(n.nodeValue, rules);
	for (const el of doc.querySelectorAll('input, textarea')) {
		if (el.value) el.value = scrubText(el.value, rules);
		for (const a of ['placeholder', 'title', 'aria-label']) {
			const v = el.getAttribute(a);
			if (v) el.setAttribute(a, scrubText(v, rules));
		}
	}
}

// Every loading mark and skeleton of the app, read from app/frontend/src/lib/ui:
// .sk (Skeleton and the sk/* shapes), .orbit (sk/Orbit), .ow (OrbitMark, the
// page loader's mark), [data-testid="page-loader"] (PageLoader), and
// .aph.loading (ArtPlaceholder's loading sweep). ProgressBar (.ui-progress)
// shows real download progress and LoadError (.ui-loaderr) shows an error, so
// neither blocks.
// The alerts drawing of the Settings home (.ntf) names its cards .sk too. They
// always show, so they are no loading mark.
export const STAND_IN_SELECTOR = '.sk:not(.ntf .sk), .orbit, .ow, [data-testid="page-loader"], .aph.loading';

// The notices' whole container, not only one toast: the "+n more" button that
// counts the toasts pushed out of view lives inside it (ToastList.svelte in
// routes/(frame)), and it would stand over the picture. The setup also marks
// the inbox read before the capture, so no notice is pushed in the first
// place. The function inlines the selector: it is serialized into the page,
// where outer constants do not exist.
export const NOTICES_SELECTOR = '.toasts';

// Removes the notices' container from the document and answers how many were
// removed. Takes the document so a test can hand it a fake one.
export function removeNotices(doc) {
	const els = Array.from(doc.querySelectorAll('.toasts'));
	for (const el of els) el.remove();
	return els.length;
}

// What still blocks the ready rule, as one function of the document so a test
// can hand it a document that keeps a stand-in. /dev/ui shows a skeleton on
// purpose and is exempt. The selector is inlined: the function is serialized
// into the page, where outer constants do not exist. mounted says the app has
// rendered #main at all: before the single page app mounts, the document is
// empty and must not pass as ready. The sign-in pages render without the app
// frame, so their own <main> carries no id: on those routes any <main> says
// the app has mounted.
export function readyBlocks(doc, route) {
	const main = doc.querySelector('#main');
	const bare = route === '/login' || route === '/plex-done' || route.startsWith('/invite/');
	const busy = !!main && main.getAttribute('aria-busy') === 'true';
	const height = doc.defaultView ? doc.defaultView.innerHeight : 0;
	// No innerWidth means no horizontal limit, so a fake window without one
	// keeps the old rule.
	const width = doc.defaultView?.innerWidth ?? Number.POSITIVE_INFINITY;
	// inView says the element's box touches the window, so it can show in the
	// picture. A mark or an image off to the side of a horizontal shelf or
	// below the fold stays lazy and never loads, so it must not hold the shot.
	// A fake element without a box counts as in view.
	const inView = (el) => {
		if (typeof el.getBoundingClientRect !== 'function') return true;
		const r = el.getBoundingClientRect();
		const left = r.left ?? 0;
		const top = r.top ?? 0;
		const right = r.right ?? left + (r.width ?? 0);
		const bottom = r.bottom ?? top + (r.height ?? 0);
		return (r.width ?? 1) > 0 && (r.height ?? 1) > 0 && right > 0 && bottom > 0 && left < width && top < height;
	};
	const standIns = route === '/dev/ui' ? 0 : Array.from(doc.querySelectorAll('.sk:not(.ntf .sk), .orbit, .ow, [data-testid="page-loader"], .aph.loading')).filter(inView).length;
	let incomplete = 0;
	for (const img of Array.from(doc.images ?? [])) {
		if (!img.complete && inView(img)) incomplete++;
	}
	return { busy, standIns, incomplete, mounted: !!main || (bare && !!doc.querySelector('main')) };
}

export function settled(blocks) {
	return !blocks.busy && blocks.standIns === 0 && blocks.incomplete === 0;
}

// The gate right before the picture. A first settle can pass on the empty
// document before the app mounts, and a mark can come back during the still
// and video waits, so the rule is asked again here. A mark that is back costs
// one re-settle; when they run out the shot faults rather than showing a
// loading page.
export function shotGate(blocks, settlesLeft) {
	if (blocks.mounted && settled(blocks)) return 'shoot';
	return settlesLeft > 0 ? 'wait' : 'fault';
}

// Coloured fields standing in for pictures, counted so a shot can fault on
// them. ArtPlaceholder draws a plain coloured field with the name's first
// letters when no picture exists (ArtPlaceholder.svelte). A poster, wide or
// square field inside a picture fails the capture: the setup must answer the
// picture, never a plain field in silence. Circle fields name the made-up
// people of the server and stay allowed. /dev/ui shows the component on
// purpose and is exempt. The selector is inlined: the function is serialized
// into the page, where outer constants do not exist.
export function placeholderFields(doc, route) {
	if (route === '/dev/ui') return 0;
	// No window sizes mean no viewport limit, so a fake document without them
	// keeps every field visible.
	const height = doc.defaultView?.innerHeight ?? Number.POSITIVE_INFINITY;
	const width = doc.defaultView?.innerWidth ?? Number.POSITIVE_INFINITY;
	let n = 0;
	for (const el of Array.from(doc.querySelectorAll('[data-testid="art-placeholder"], [data-testid="artist-photo-placeholder"]'))) {
		const r = el.getBoundingClientRect();
		if (r.width <= 0 || r.height <= 0) continue;
		// Only a field inside the picture counts: one off to the side of a
		// horizontal shelf never shows in the shot. The defaults keep a fake
		// rect without sides visible.
		const left = r.left ?? 0;
		const top = r.top ?? 0;
		const right = r.right ?? left + r.width;
		const bottom = r.bottom ?? top + r.height;
		if (right <= 0 || bottom <= 0 || left >= width || top >= height) continue;
		if (el.getAttribute('data-testid') === 'artist-photo-placeholder') {
			n++;
			continue;
		}
		const cls = el.getAttribute('class') ?? '';
		if (/(^|\s)(poster|wide|square)(\s|$)/.test(cls)) n++;
	}
	return n;
}

// The ledger's shape: schema 1, a description, a sourceSets object and a
// sorted pictures array whose entries carry exactly the planned fields. Each
// entry's sources names a set in sourceSets.
export function ledgerProblems(ledger) {
	const out = [];
	if (!ledger || typeof ledger !== 'object') return ['ledger is not an object'];
	if (ledger.schema !== 1) out.push('schema is not 1');
	if (typeof ledger.description !== 'string' || !ledger.description) out.push('description is missing');
	if (!ledger.sourceSets || typeof ledger.sourceSets !== 'object' || Array.isArray(ledger.sourceSets)) {
		out.push('sourceSets is missing');
	} else if (!Array.isArray(ledger.sourceSets.shared)) {
		out.push('sourceSets.shared is not an array');
	}
	if (!Array.isArray(ledger.pictures)) {
		out.push('pictures is not an array');
		return out;
	}
	const key = (e) => `${e.kind}|${e.name}|${e.file}`;
	const keys = ledger.pictures.map(key);
	const sorted = [...keys].sort();
	for (let i = 0; i < keys.length; i++) {
		if (keys[i] !== sorted[i]) {
			out.push('pictures is not sorted by kind, name, file');
			break;
		}
	}
	for (const e of ledger.pictures) {
		const fields = Object.keys(e).sort();
		if (fields.join(',') !== ENTRY_FIELDS.join(',')) out.push(`entry ${e.file ?? '?'} has wrong fields`);
		if (typeof e.sources !== 'string' || !e.sources) out.push(`entry ${e.file ?? '?'} has a bad sources`);
		else if (ledger.sourceSets && !(e.sources in ledger.sourceSets)) out.push(`entry ${e.file ?? '?'} names an unknown source set ${e.sources}`);
		if (typeof e.sourceHash !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(e.sourceHash)) out.push(`entry ${e.file ?? '?'} has a bad sourceHash`);
		if (typeof e.imageHash !== 'string' || !/^sha256:[0-9a-f]{64}$/.test(e.imageHash)) out.push(`entry ${e.file ?? '?'} has a bad imageHash`);
	}
	return out;
}

export function sortEntries(pictures) {
	return [...pictures].sort((a, b) => {
		const ka = `${a.kind}|${a.name}|${a.file}`;
		const kb = `${b.kind}|${b.name}|${b.file}`;
		return ka < kb ? -1 : ka > kb ? 1 : 0;
	});
}

export function readLedger(file = ledgerFile) {
	if (!existsSync(file)) return null;
	return JSON.parse(readFileSync(file, 'utf8'));
}

// The read-only check. Returns { faults, count }: every fault as a line, and
// how many ledger entries were verified.
export function checkTree(opts = {}) {
	const rootDir = opts.root ?? root;
	const only = opts.only ?? null;
	const faults = [];
	const routes = scanRoutes(join(rootDir, 'app/frontend/src/routes'));
	const folders = new Map(routes.map((r) => [folderOf(r.route), r]));
	if (only && !folders.has(only)) return { faults: [`unknown page folder ${only}`], count: 0, usage: true };
	const ledger = readLedger(opts.ledgerFile ?? join(rootDir, 'design-system/pictures.json'));
	if (!ledger) return { faults: ['missing design-system/pictures.json'], count: 0 };
	faults.push(...ledgerProblems(ledger).map((p) => `bad ledger: ${p}`));
	const entries = (ledger.pictures ?? []).filter((e) => e.kind === 'page' && (!only || e.name === only));
	let count = 0;
	for (const r of routes) {
		const folder = folderOf(r.route);
		if (only && folder !== only) continue;
		const mine = entries.filter((e) => e.name === folder);
		const wantFiles = SHOTS.map((s) => `pages/${folder}/screenshots/${s.file}`);
		const missingEntry = wantFiles.some((f) => !mine.some((e) => e.file === f));
		if (missingEntry) faults.push(`missing ${r.route}`);
		for (const e of mine) {
			const png = join(rootDir, 'design-system', e.file);
			if (!existsSync(png)) {
				faults.push(`missing ${e.file}`);
				continue;
			}
			let sources;
			try {
				sources = routeSources(r.dir, rootDir);
			} catch (err) {
				faults.push(`stale ${e.file} (sources: ${err.message})`);
				continue;
			}
			if (hashSources(sources, rootDir) !== e.sourceHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			if (hashImage(readFileSync(png)) !== e.imageHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			count++;
		}
	}
	for (const e of entries) {
		if (!folders.has(e.name)) faults.push(`unknown ${e.file}`);
	}
	return { faults, count };
}

// The part manifest: every lib/ui part with its layer, file and gallery name.
export function readComponents(rootDir = root) {
	return JSON.parse(readFileSync(join(rootDir, COMPONENTS_FILE), 'utf8')).components;
}

// The gallery file of a part, repo-relative: components/<layer>/<gallery>.png.
export function partGalleryFile(component) {
	return `components/${component.layer}/${component.gallery}/${component.gallery}.png`;
}

// The read-only check for part entries. Returns { faults, count }: every
// fault as a line, and how many part entries were verified. A part of the
// manifest without an entry is missing; an entry without a part is unknown.
export function checkParts(opts = {}) {
	const rootDir = opts.root ?? root;
	const only = opts.only ?? null;
	const faults = [];
	let components;
	try {
		components = readComponents(rootDir);
	} catch {
		// No part manifest: there are no parts to check.
		return { faults: [], count: 0 };
	}
	const byName = new Map(components.map((c) => [c.name, c]));
	if (only && !byName.has(only)) return { faults: [`unknown part ${only}`], count: 0, usage: true };
	const ledger = readLedger(opts.ledgerFile ?? join(rootDir, 'design-system/pictures.json'));
	if (!ledger) return { faults: ['missing design-system/pictures.json'], count: 0 };
	const entries = (ledger.pictures ?? []).filter((e) => e.kind === 'part' && (!only || e.name === only));
	let count = 0;
	for (const c of components) {
		if (only && c.name !== only) continue;
		const file = partGalleryFile(c);
		const mine = entries.filter((e) => e.name === c.name);
		if (!mine.some((e) => e.file === file)) {
			faults.push(`missing ${c.name}`);
			continue;
		}
		for (const e of mine) {
			const png = join(rootDir, 'design-system', e.file);
			if (!existsSync(png)) {
				faults.push(`missing ${e.file}`);
				continue;
			}
			let sources;
			try {
				sources = partSources(c, rootDir);
			} catch (err) {
				faults.push(`stale ${e.file} (sources: ${err.message})`);
				continue;
			}
			if (hashSources(sources, rootDir) !== e.sourceHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			if (hashImage(readFileSync(png)) !== e.imageHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			count++;
		}
	}
	for (const e of entries) {
		if (!byName.has(e.name)) faults.push(`unknown ${e.file}`);
	}
	return { faults, count };
}

// The states a part's own code shows, read from its source markers and its
// prop names, and the variant axes its props declare. The states check uses
// this to ask whether the part's table lists everything the code can show.
const STATE_MARKERS = [
	['hover', /:hover\b/],
	['pressed', /:active\b|use:press\b|data-pressed\b/],
	['focused', /:focus(?:-visible|-within)?\b/],
	['disabled', /:disabled\b|aria-disabled\b/],
	['busy', /aria-busy\b/],
	['chosen', /aria-(?:pressed|checked|selected|current)\b/],
	['open', /aria-expanded\b/],
	['error', /aria-invalid\b|:invalid\b/]
];
// A prop named like a state shows that state when the fixture sets it.
const STATE_PROPS = {
	disabled: 'disabled',
	busy: 'busy',
	loading: 'busy',
	pressed: 'chosen',
	selected: 'chosen',
	chosen: 'chosen',
	open: 'open',
	error: 'error'
};

export function derivePart(component, rootDir = root) {
	let text = '';
	try {
		text = readFileSync(join(rootDir, component.file), 'utf8');
	} catch {
		return { states: [], variants: [] };
	}
	const states = new Set();
	for (const [name, re] of STATE_MARKERS) if (re.test(text)) states.add(name);
	// A type alias declared in the same file can hide a literal union behind
	// a name, as ArtPill's ArtTone does. Only a pure union of quoted values
	// counts: an object type or a keyof lookup is a name space, not a variant
	// axis, and stays out.
	const aliases = new Map();
	for (const m of text.matchAll(/export\s+type\s+(\w+)\s*=\s*([\s\S]*?);/g)) {
		const rhs = m[2].trim();
		if (!/^'[^']+'(\s*\|\s*'[^']+')*$/.test(rhs)) continue;
		aliases.set(m[1], [...rhs.matchAll(/'([^']+)'/g)].map((x) => x[1]));
	}
	const variants = new Map();
	// One value is not a variant: a prop that only ever takes '_blank' has no
	// second form to show.
	const addValues = (property, values) => {
		if (values.length >= 2 && !variants.has(property)) variants.set(property, values);
	};
	for (const p of component.props ?? []) {
		const mapped = STATE_PROPS[p.name];
		if (mapped) states.add(mapped);
		const type = String(p.type ?? '');
		addValues(
			p.name,
			[...type.matchAll(/'([^']+)'/g)].map((m) => m[1])
		);
		for (const [alias, values] of aliases) {
			if (new RegExp(`\\b${alias}\\b`).test(type)) addValues(p.name, values);
		}
	}
	for (const a of component.axes ?? []) addValues(a.property, a.values ?? []);
	return {
		states: [...states].sort(),
		variants: [...variants.entries()]
			.map(([property, values]) => ({ property, values }))
			.sort((a, b) => (a.property < b.property ? -1 : 1))
	};
}

// The states table file of a part, repo-relative under design-system:
// states/<layer>/<gallery>-states.png. It lives outside components/ so the
// gallery count there stays one picture per part.
export function partStateFile(component) {
	return `states/${component.layer}/${component.gallery}-states.png`;
}

// The sources of a part's states table: the part's own sources, the sidecar
// that records what the table shows, and every art file the layer fixture
// names. Art files are data the fixture points at, not imports, so the
// import walk does not see them; they are read from the fixture text.
export function partStateSources(component, rootDir = root) {
	const sources = new Set(partSources(component, rootDir));
	sources.add(`design-system/${partStateFile(component).replace(/\.png$/, '.json')}`);
	// The table is rendered by the preview harness, so a harness edit must
	// stale the tables the way a part edit does.
	for (const f of ['design-system/preview/states.ts', 'design-system/preview/main.ts', 'design-system/preview/index.html']) sources.add(f);
	let fixtureText = '';
	try {
		fixtureText = readFileSync(join(rootDir, `design-system/preview/fixtures/${component.layer}.ts`), 'utf8');
	} catch {
		fixtureText = '';
	}
	for (const m of fixtureText.matchAll(/design-system\/preview\/art\/[\w.-]+/g)) sources.add(m[0]);
	return [...sources].sort();
}

// Whether two equally sized regions of a decoded image hold the same pixels.
// The caller has already checked the bounds and the sizes.
function regionEqual(image, a, b) {
	for (let y = 0; y < a.h; y++) {
		for (let x = 0; x < a.w; x++) {
			const ia = ((a.y + y) * image.width + (a.x + x)) * 4;
			const ib = ((b.y + y) * image.width + (b.x + x)) * 4;
			for (let k = 0; k < 4; k++) {
				if (image.data[ia + k] !== image.data[ib + k]) return false;
			}
		}
	}
	return true;
}

// The coverage and pixel problems of one captured states table. Coverage asks
// that every state and variant value the code shows is either listed in the
// table or excused in the fixture with a reason. The pixel check asks that
// every state cell differs from its rest cell, so a state that draws nothing
// new cannot pass as shown. Cells of one row are captured at one size, so
// their regions compare directly.
function stateProblems(component, fixture, derived, sidecar, image) {
	const faults = [];
	const name = component.name;
	const excuses = fixture?.states?.excuses ?? {};
	const shown = new Set(sidecar.columns ?? []);
	for (const s of derived.states) {
		if (!shown.has(s) && !excuses[`state:${s}`]) faults.push(`unlisted state ${s} of ${name}`);
	}
	const shownValues = new Set();
	for (const v of sidecar.views ?? []) {
		for (const r of v.rows ?? []) {
			for (const [k, val] of Object.entries(r.props ?? {})) shownValues.add(`${k}=${val}`);
			for (const cell of r.cells ?? []) {
				for (const [k, val] of Object.entries(cell.props ?? {})) shownValues.add(`${k}=${val}`);
			}
		}
	}
	for (const v of derived.variants) {
		for (const val of v.values) {
			if (!shownValues.has(`${v.property}=${val}`) && !excuses[`value:${v.property}=${val}`]) {
				faults.push(`unlisted value ${v.property}=${val} of ${name}`);
			}
		}
	}
	for (const v of sidecar.views ?? []) {
		for (const r of v.rows ?? []) {
			if (r.kind !== 'states') continue;
			const cells = r.cells ?? [];
			const rest = cells.find((cell) => cell.column === 'rest');
			if (!rest) {
				faults.push(`no rest cell ${name} ${r.name} ${v.label}`);
				continue;
			}
			for (const cell of cells) {
				if (cell.column === 'rest') continue;
				const a = rest.rect;
				const b = cell.rect;
				const bad =
					!a ||
					!b ||
					a.w !== b.w ||
					a.h !== b.h ||
					a.x < 0 ||
					a.y < 0 ||
					b.x < 0 ||
					b.y < 0 ||
					a.x + a.w > image.width ||
					b.x + b.w > image.width ||
					a.y + a.h > image.height ||
					b.y + b.h > image.height;
				if (bad) {
					faults.push(`geometry ${name} ${r.name} ${cell.column} ${v.label}`);
					continue;
				}
				if (regionEqual(image, a, b)) faults.push(`no change ${name} ${r.name} ${cell.column} ${v.label}`);
			}
		}
	}
	return faults;
}

// The read-only check for states tables. Returns { faults, count, todo }:
// every fault as a line, how many tables were verified clean, and the parts
// whose code shows states or variants but that have no table yet. Those
// parts are not faults unless strict is set, so one layer can land before
// the next one builds its tables on the same form.
export async function checkStates(opts = {}) {
	const rootDir = opts.root ?? root;
	const only = opts.only ?? null;
	const strict = opts.strict ?? false;
	const faults = [];
	const todo = [];
	let count = 0;
	let components;
	try {
		components = readComponents(rootDir);
	} catch {
		// No part manifest: there are no parts to check.
		return { faults: [], count: 0, todo: [] };
	}
	const byName = new Map(components.map((c) => [c.name, c]));
	if (only && !byName.has(only)) return { faults: [`unknown part ${only}`], count: 0, todo: [], usage: true };
	const ledger = readLedger(opts.ledgerFile ?? join(rootDir, 'design-system/pictures.json'));
	if (!ledger) return { faults: ['missing design-system/pictures.json'], count: 0, todo: [] };
	const entries = (ledger.pictures ?? []).filter((e) => e.kind === 'part-states' && (!only || e.name === only));
	for (const c of components) {
		if (only && c.name !== only) continue;
		let fixture = null;
		try {
			fixture = await loadFixture(c, rootDir);
		} catch (err) {
			faults.push(`fixture of ${c.name} does not load: ${err.message}`);
			continue;
		}
		const derived = derivePart(c, rootDir);
		const file = partStateFile(c);
		const mine = entries.filter((e) => e.name === c.name && e.file === file);
		if (!mine.length) {
			const spec = fixture?.states;
			// A fixture with columns or rows names a table that must exist. A
			// fixture with only excuses names a part that needs no table:
			// every state and value its code shows is excused there.
			const hasTable = !!(spec && ((spec.columns ?? []).length || (spec.rows ?? []).length || (spec.stateRows ?? []).length));
			if (hasTable) {
				faults.push(`missing states ${c.name}`);
				continue;
			}
			const excuses = spec?.excuses ?? {};
			const open = [
				...derived.states.filter((s) => !excuses[`state:${s}`]),
				...derived.variants.flatMap((v) => v.values.filter((val) => !excuses[`value:${v.property}=${val}`]))
			];
			if (open.length) {
				if (strict) faults.push(`still to do ${c.name}`);
				else todo.push(c.name);
			}
			continue;
		}
		for (const e of mine) {
			const png = join(rootDir, 'design-system', e.file);
			if (!existsSync(png)) {
				faults.push(`missing ${e.file}`);
				continue;
			}
			// The sidecar is read before the hashes: it is one of the sources,
			// so a missing sidecar must not reach the hash as a read error.
			const sidecarFile = e.file.replace(/\.png$/, '.json');
			const sidecarPath = join(rootDir, 'design-system', sidecarFile);
			if (!existsSync(sidecarPath)) {
				faults.push(`missing ${sidecarFile}`);
				continue;
			}
			let sources;
			try {
				sources = partStateSources(c, rootDir);
			} catch (err) {
				faults.push(`stale ${e.file} (sources: ${err.message})`);
				continue;
			}
			if (hashSources(sources, rootDir) !== e.sourceHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			const bytes = readFileSync(png);
			if (hashImage(bytes) !== e.imageHash) {
				faults.push(`stale ${e.file}`);
				continue;
			}
			let sidecar;
			try {
				sidecar = JSON.parse(readFileSync(sidecarPath, 'utf8'));
			} catch (err) {
				faults.push(`bad sidecar ${sidecarFile}: ${err.message}`);
				continue;
			}
			let image;
			try {
				image = decodePng(bytes);
			} catch (err) {
				faults.push(`bad picture ${e.file}: ${err.message}`);
				continue;
			}
			const problems = stateProblems(c, fixture, derived, sidecar, image);
			faults.push(...problems);
			if (!problems.length) count++;
		}
	}
	for (const e of entries) {
		if (!byName.has(e.name)) faults.push(`unknown ${e.file}`);
	}
	return { faults, count, todo };
}

const USAGE = `usage: node design-system/scripts/capture-screenshots.mjs <mode> [--only <page folder|Part>] [--parts] [--strict]
  --apply   capture the pictures from the throwaway app or the part preview and write the ledger
  --check   read the ledger, the sources and the pictures and compare hashes
  --only    one page folder, such as home or settings/account, or one part name, such as Button
  --parts   all lib/ui parts, captured from the local preview (no HolyArrs server)
  --strict  fail the check when a part with states in its code has no states table yet
  --help    this line`;

function parseArgs(argv) {
	const opts = { mode: null, only: null, parts: false, strict: false, help: false };
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === '--help' || a === '-h') opts.help = true;
		else if (a === '--apply') opts.mode = 'apply';
		else if (a === '--check') opts.mode = 'check';
		else if (a === '--parts') opts.parts = true;
		else if (a === '--strict') opts.strict = true;
		else if (a === '--only') opts.only = argv[++i] ?? '';
		else return { error: `unknown argument ${a}` };
	}
	if (opts.help) return opts;
	if (!opts.mode) return { error: 'name a mode: --apply or --check' };
	if (opts.only === '') return { error: '--only needs a page folder or a part name' };
	return opts;
}

// The capture. Starts the throwaway app when HA_URL does not name one already
// running, then walks every route at both widths in both modes.
async function apply(opts) {
	const haUrl = (process.env.HA_URL ?? '').replace(/\/$/, '');
	if (haUrl && !isLoopback(haUrl)) {
		console.error(`refusing ${haUrl}: a capture only runs against a loopback address`);
		process.exit(2);
	}
	let run;
	let stop = () => {};
	if (haUrl) {
		if (!existsSync(runFile)) {
			console.error(`missing ${relative(root, runFile)}: start node app/tests/setups/design-system.mjs first`);
			process.exit(2);
		}
		run = JSON.parse(readFileSync(runFile, 'utf8'));
		if (run.url !== haUrl) {
			console.error(`run.json names ${run.url}, not ${haUrl}`);
			process.exit(2);
		}
		run.user = process.env.HA_USER ?? run.user;
		run.password = process.env.HA_PASS ?? run.password;
	} else {
		const { startThrowawayApp } = await import(setupFile);
		run = await startThrowawayApp();
		stop = run.stop;
	}
	const routes = scanRoutes(routesDir);
	const folders = new Map(routes.map((r) => [folderOf(r.route), r]));
	if (opts.only && !folders.has(opts.only)) {
		console.error(`unknown page folder ${opts.only}`);
		stop();
		process.exit(2);
	}
	const targets = routes.filter((r) => !opts.only || folderOf(r.route) === opts.only);

	const require = createRequire(join(root, 'app/frontend/package.json'));
	const { chromium } = require('@playwright/test');
	const browser = await chromium.launch();
	const rules = scrubRules();
	const faults = [];
	const ledger = readLedger() ?? {
		schema: 1,
		description: 'The picture ledger of the HolyArrs design system: every picture with the sources and the hashes that prove it is still current.',
		sourceSets: { shared: [] },
		pictures: []
	};
	const byKey = new Map(ledger.pictures.map((e) => [`${e.kind}|${e.name}|${e.file}`, e]));
	// The full source list of each ledger set, resolved from the existing
	// ledger's sets and updated as pictures are captured. saveLedger rebuilds
	// sourceSets from this map. The map keys by the set name an entry names,
	// not by the entry name, so a part and its states table keep their own
	// sets and a page capture keeps the part sets it did not touch.
	const folderSources = new Map();
	for (const e of ledger.pictures) {
		if (folderSources.has(e.sources)) continue;
		const resolved = sourcesOf(ledger.sourceSets ?? {}, e.sources);
		if (resolved.length) folderSources.set(e.sources, resolved);
	}
	const saveLedger = () => {
		ledger.sourceSets = buildSourceSets(folderSources);
		ledger.pictures = sortEntries([...byKey.values()]);
		writeFileSync(ledgerFile, JSON.stringify(ledger, null, 2) + '\n');
	};

	// One signed-in context pair per app address: the throwaway app and the
	// plugin test server. Every page gets the fixed clock before any script
	// runs, so relative times read the same on every capture.
	const contexts = [];
	const openPair = async (base) => {
		const pair = {};
		for (const phone of [false, true]) {
			const ctx = await browser.newContext({
				viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
				deviceScaleFactor: 1,
				reducedMotion: 'reduce',
				...(phone ? { isMobile: true, hasTouch: true } : {})
			});
			const page = await ctx.newPage();
			await page.clock.setFixedTime(new Date(FIXED_TIME));
			const login = await page.request.post(`${base}/api/v1/auth/login`, { data: { name: run.user, password: run.password } });
			if (!login.ok()) throw new Error(`sign-in on ${base} failed: ${login.status()}`);
			const me = await (await page.request.get(`${base}/api/v1/auth/me`)).json();
			pair[phone ? 'phone' : 'desktop'] = { ctx, page, csrf: me.csrf ?? '' };
			contexts.push(ctx);
		}
		return pair;
	};
	const setMode = async (pair, base, mode) => {
		const r = await pair.desktop.page.request.put(`${base}/api/v1/my/theme`, {
			headers: { 'X-CSRF-Token': pair.desktop.csrf },
			data: { id: 'holyarrs', mine: 0, plugin: '', mode, accent: '', colour_blind: false }
		});
		if (!r.ok()) throw new Error(`theme ${mode} on ${base}: ${r.status()}`);
	};

	// Waits for the ready rule, then for fonts and half a second more.
	// Returns false when the page did not settle in time. The app mounts after
	// the load event, so the rule also asks for #main: the empty document
	// before the mount is not ready.
	const settle = async (page, route) => {
		const started = Date.now();
		for (;;) {
			const blocks = await page.evaluate(`(${readyBlocks.toString()})(document, ${JSON.stringify(route)})`);
			if (settled(blocks) && blocks.mounted) break;
			if (Date.now() - started > SETTLE_MS) return false;
			await page.waitForTimeout(100);
		}
		await page.evaluate(() => document.fonts.ready);
		await page.waitForTimeout(500);
		return true;
	};

	// Waits until the main text has not changed for half a second, capped at
	// eight seconds. The ready rule sees stand-ins, but a page can also fill
	// in late without any (a search answer, a track list), and the picture
	// would catch the empty or half-drawn state. A page that never stops
	// changing just costs the cap; the wait never fails the shot.
	const waitStill = async (page) => {
		const started = Date.now();
		let last = null;
		let changed = Date.now();
		for (;;) {
			const text = await page.evaluate(() => {
				const main = document.querySelector('#main');
				return main ? main.innerText : '';
			});
			if (text !== last) {
				last = text;
				changed = Date.now();
			}
			if (Date.now() - changed > 500) return;
			if (Date.now() - started > 8000) return;
			await page.waitForTimeout(150);
		}
	};

	// Waits for every visible video to have its first frame, capped at five
	// seconds. A buffering video shows its own spinner, which is a loading
	// stand-in too. A video that never loads keeps it either way.
	const waitVideos = async (page) => {
		await page
			.waitForFunction(
				() => [...document.querySelectorAll('video')].filter((v) => v.getBoundingClientRect().width > 0).every((v) => v.readyState >= 2),
				null,
				{ timeout: 5000, polling: 150 }
			)
			.catch(() => {});
	};

	const shoot = async (page, route, folder, shot, samplePath) => {
		if (!(await settle(page, route))) {
			faults.push(`not settled ${route}`);
			return false;
		}
		if (!addressOk(page.url(), route, samplePath)) {
			faults.push(`address ${route}: ${page.url()}`);
			return false;
		}
		await waitStill(page);
		await waitVideos(page);
		// Notices drop in at the top right and would cover the page. The whole
		// container goes before the picture, the "+n more" button with it, and
		// again after every wait below, so a toast that arrives late is never
		// captured either.
		const clearNotices = () => page.evaluate(`(${removeNotices.toString()})(document)`);
		await clearNotices();
		// The ready rule is checked once more right before the picture: a mark
		// that came back during the waits must not be captured. Each return
		// costs one re-settle; when they run out the shot fails.
		let blocks = await page.evaluate(`(${readyBlocks.toString()})(document, ${JSON.stringify(route)})`);
		for (let left = SHOT_SETTLES; ; left--) {
			const gate = shotGate(blocks, left);
			if (gate === 'shoot') break;
			if (gate === 'fault') {
				faults.push(`loading mark at shot ${route} ${shot.file}`);
				return false;
			}
			if (!(await settle(page, route))) {
				faults.push(`not settled at shot ${route} ${shot.file}`);
				return false;
			}
			await waitStill(page);
			await clearNotices();
			blocks = await page.evaluate(`(${readyBlocks.toString()})(document, ${JSON.stringify(route)})`);
		}
		// A coloured field in place of a picture fails the shot: the setup must
		// answer the picture, never a plain field in silence. A field whose
		// picture is still warming up gets re-checked, the way a loading mark
		// does; one that stays faults the shot.
		let fields = await page.evaluate(`(${placeholderFields.toString()})(document, ${JSON.stringify(route)})`);
		for (let left = FIELD_SETTLES; fields > 0 && left > 0; left--) {
			await page.waitForTimeout(2500);
			await waitStill(page);
			fields = await page.evaluate(`(${placeholderFields.toString()})(document, ${JSON.stringify(route)})`);
		}
		if (fields > 0) {
			faults.push(`coloured field in place of a picture at ${route} ${shot.file}: ${fields}`);
			return false;
		}
		await page.evaluate(`(() => { ${scrubText.toString()} ${scrubDocument.toString()} ; scrubDocument(document, ${JSON.stringify(rules)}) })()`);
		await clearNotices();
		const png = await page.screenshot({ type: 'png' });
		if (png.length > MAX_BYTES) {
			faults.push(`too big ${route} ${shot.file}: ${png.length} bytes`);
			return false;
		}
		const dir = join(root, 'design-system/pages', folder, 'screenshots');
		mkdirSync(dir, { recursive: true });
		writeFileSync(join(dir, shot.file), png);
		const size = pngSize(png);
		const sources = routeSources(folders.get(folder).dir);
		folderSources.set(folder, sources);
		byKey.set(`page|${folder}|pages/${folder}/screenshots/${shot.file}`, {
			kind: 'page',
			name: folder,
			route,
			file: `pages/${folder}/screenshots/${shot.file}`,
			mode: shot.mode,
			viewport: shot.viewport,
			sources: folder,
			sourceHash: hashSources(sources),
			imageHash: hashImage(png),
			width: size.width,
			height: size.height
		});
		saveLedger();
		return true;
	};

	try {
		const main = await openPair(run.url);
		const plugin = run.pluginUrl ? await openPair(run.pluginUrl) : null;
		const pluginOrigin = run.pluginUrl ? new URL(run.pluginUrl).origin : '';
		for (const mode of ['light', 'dark']) {
			await setMode(main, run.url, mode);
			if (plugin) await setMode(plugin, run.pluginUrl, mode);
			for (const width of ['desktop', 'phone']) {
				const shot = SHOTS.find((s) => s.mode === mode && (width === 'phone') === s.phone);
				const sized = main[width];
				await sized.page.emulateMedia({ colorScheme: mode });
				if (plugin) await plugin[width].page.emulateMedia({ colorScheme: mode });
				for (const r of targets) {
					const folder = folderOf(r.route);
					const sample = run.samples?.[r.route];
					if (r.route.includes('[') && !sample) {
						faults.push(`no sample ${r.route}`);
						continue;
					}
					const target = sample ?? run.url + r.route;
					const samplePath = new URL(target).pathname + new URL(target).search;
					const view = width === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
					let page;
					let own = null;
					if (SIGNED_OUT.has(r.route) || r.route === '/plex-done') {
						// A fresh context: signed out for the sign-in pages, and for
						// /plex-done one whose window.close stub dies with it.
						own = await browser.newContext({
							viewport: view,
							deviceScaleFactor: 1,
							reducedMotion: 'reduce',
							colorScheme: mode,
							...(width === 'phone' ? { isMobile: true, hasTouch: true } : {})
						});
						page = await own.newPage();
						await page.clock.setFixedTime(new Date(FIXED_TIME));
						contexts.push(own);
						if (r.route === '/plex-done') {
							const login = await page.request.post(`${run.url}/api/v1/auth/login`, { data: { name: run.user, password: run.password } });
							if (!login.ok()) throw new Error(`sign-in for /plex-done failed: ${login.status()}`);
							await page.addInitScript(() => {
								window.close = () => {};
							});
						}
					} else if (plugin && new URL(target).origin === pluginOrigin) {
						page = plugin[width].page;
					} else {
						page = sized.page;
					}
					// A busy machine can make one page late, so a failed page is
					// loaded once more. A page that fails twice is a fault, and the
					// other pages are still captured.
					const before = faults.length;
					let ok = false;
					for (let tries = 0; tries < 2 && !ok; tries++) {
						faults.length = before;
						await page.goto(target, { waitUntil: 'load' });
						if (r.route === '/plex-done') await page.waitForSelector('[data-testid="plex-done"] p', { timeout: 5000 }).catch(() => {});
						ok = await shoot(page, r.route, folder, shot, samplePath);
					}
					if (own) await own.close();
					process.stdout.write(`${ok ? 'ok' : 'FAULT'} ${r.route} ${shot.file}\n`);
				}
			}
		}
	} finally {
		await browser.close();
		stop();
	}
	saveLedger();
	if (faults.length) {
		for (const f of faults) console.error(f);
		process.exit(1);
	}
	// The states tables report on their own lines, so the pictures total keeps
	// its old meaning: pages and part galleries.
	console.log(`pictures ${[...byKey.values()].filter((e) => e.kind !== 'part-states').length} ok`);
}

// The part capture. Starts the local preview of part-preview.mjs, then walks
// every selected part at both widths in both modes. Each part gets one gallery
// PNG: four shots joined into a 2x2 sheet, light above dark, desktop left of
// phone. Every request outside 127.0.0.1 is blocked. A part that throws, logs
// a console error, calls an unmocked address or draws nothing fails by name.
async function applyParts(opts) {
	const components = readComponents();
	const byName = new Map(components.map((c) => [c.name, c]));
	let targets = components;
	if (opts.only) {
		if (!byName.has(opts.only)) {
			console.error(`unknown part ${opts.only}`);
			process.exit(2);
		}
		targets = [byName.get(opts.only)];
	}

	const server = await startPartPreview();
	const port = server.httpServer.address().port;
	const base = `http://127.0.0.1:${port}/design-system/preview/`;

	const require = createRequire(join(root, 'app/frontend/package.json'));
	const { chromium } = require('@playwright/test');
	const browser = await chromium.launch();
	const faults = [];
	const ledger = readLedger() ?? {
		schema: 1,
		description: 'The picture ledger of the HolyArrs design system: every picture with the sources and the hashes that prove it is still current.',
		sourceSets: { shared: [] },
		pictures: []
	};
	const byKey = new Map(ledger.pictures.map((e) => [`${e.kind}|${e.name}|${e.file}`, e]));
	const folderSources = new Map();
	for (const e of ledger.pictures) {
		if (folderSources.has(e.sources)) continue;
		const resolved = sourcesOf(ledger.sourceSets ?? {}, e.sources);
		if (resolved.length) folderSources.set(e.sources, resolved);
	}
	const saveLedger = () => {
		ledger.sourceSets = buildSourceSets(folderSources);
		ledger.pictures = sortEntries([...byKey.values()]);
		writeFileSync(ledgerFile, JSON.stringify(ledger, null, 2) + '\n');
	};

	// Blocks every request whose address is not the preview server. A part
	// that reaches outside the machine fails the capture.
	const blockOutside = async (page) => {
		await page.route('**/*', (route) => {
			const url = new URL(route.request().url());
			if (url.hostname === '127.0.0.1' || url.hostname === 'localhost') return route.continue();
			faults.push(`outside request ${url.hostname}`);
			return route.abort();
		});
	};

	// Waits for every visible video to show its first frame and start, capped
	// at five seconds. A player shot before it starts would show an empty box.
	const waitFirstFrame = async (page) => {
		await page
			.waitForFunction(
				() =>
					[...document.querySelectorAll('video')]
						.filter((v) => v.getBoundingClientRect().width > 0)
						.every((v) => v.readyState >= 2 && (v.paused || v.currentTime > 0)),
				null,
				{ timeout: 5000, polling: 150 }
			)
			.catch(() => {});
	};

	try {
		for (const component of targets) {
			const fixture = await loadFixture(component);
			const frame = fixture?.frame ?? 'content';
			const shots = [];
			for (const mode of ['light', 'dark']) {
				for (const phone of [false, true]) {
					const view = phone ? { width: 390, height: 844 } : { width: 1440, height: 900 };
					const ctx = await browser.newContext({
						viewport: view,
						deviceScaleFactor: 1,
						reducedMotion: 'reduce',
						colorScheme: mode,
						...(phone ? { isMobile: true, hasTouch: true } : {})
					});
					const page = await ctx.newPage();
					await page.clock.setFixedTime(new Date(FIXED_TIME));
					await blockOutside(page);
					const label = `${component.name} ${mode} ${phone ? 'phone' : 'desktop'}`;
					try {
						await page.goto(`${base}?part=${encodeURIComponent(component.name)}&theme=${mode}`, {
							waitUntil: 'load',
							timeout: 30_000
						});
						await page.waitForFunction(() => window.__partReady === true, null, { timeout: 20_000 });
						const errors = await page.evaluate(() => window.__partErrors ?? []);
						if (errors.length) {
							faults.push(`${label}: ${errors.join('; ')}`);
							await ctx.close();
							break;
						}
						await page.evaluate(() => document.fonts.ready);
						await page.waitForTimeout(300);
						// A fixture may ask the capture to press the part's trigger,
						// for a part that opens on a press and has no open prop.
						if (fixture?.press) {
							const sel = typeof fixture.press === 'string' ? fixture.press : 'button';
							await page.locator(`#part ${sel}`).first().click({ timeout: 5000 });
							await page.waitForTimeout(400);
							const late = await page.evaluate(() => window.__partErrors ?? []);
							if (late.length) {
								faults.push(`${label}: ${late.join('; ')}`);
								await ctx.close();
								break;
							}
						}
						// A part with a video is shot only once it shows a frame.
						await waitFirstFrame(page);
						let png;
						if (frame === 'viewport') {
							png = await page.screenshot({ type: 'png' });
						} else {
							// A part taller than the window would be cut by the clip
							// below, so the window grows to fit it first. The width
							// stays, so layouts that read vw do not move.
							let shotH = view.height;
							const need = await page.evaluate(() => document.documentElement.scrollHeight);
							if (need > shotH) {
								shotH = need;
								await page.setViewportSize({ width: view.width, height: need });
								await page.waitForTimeout(200);
							}
							// Crop to the drawn box with 24px around it. The box is the
							// union of every visible element's box in the page, so a
							// portaled panel counts next to its trigger. Elements that
							// cover nearly the whole window (a scrim) and subtrees that
							// paint nothing stay out, so the crop hugs what a reader
							// sees. A fixture may name a selector to crop to instead.
							// When nothing has a box (a text-only part), the mount
							// target's own box is the fallback.
							const box = await page.evaluate((cropSel) => {
								const part = document.getElementById('part');
								const vw = window.innerWidth;
								const vh = window.innerHeight;
								const paints = (el) => {
									for (let n = el; n && n !== document.body; n = n.parentElement) {
										const cs = getComputedStyle(n);
										if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
									}
									return true;
								};
								let x1 = Infinity;
								let y1 = Infinity;
								let x2 = -Infinity;
								let y2 = -Infinity;
								const add = (r) => {
									if (r.width <= 0 || r.height <= 0) return;
									x1 = Math.min(x1, r.left);
									y1 = Math.min(y1, r.top);
									x2 = Math.max(x2, r.right);
									y2 = Math.max(y2, r.bottom);
								};
								// A shadow or an outline paints outside its element's box,
								// which getBoundingClientRect does not count. The union
								// grows by them, so the crop keeps them inside the margin.
								const painted = (el, r) => {
									let a = r.left;
									let b = r.top;
									let c = r.right;
									let d = r.bottom;
									const grow = (l, t, rr, bb) => {
										a = Math.min(a, l);
										b = Math.min(b, t);
										c = Math.max(c, rr);
										d = Math.max(d, bb);
									};
									const cs = getComputedStyle(el);
									// Top-level commas separate the shadows; the ones
									// inside a colour's brackets do not.
									for (const shadow of (cs.boxShadow ?? '').split(/,(?![^()]*\))/)) {
										if (!shadow || shadow.includes('inset')) continue;
										const n = (shadow.match(/-?[\d.]+px/g) ?? []).map((s) => parseFloat(s));
										if (n.length < 2) continue;
										const ox = n[0];
										const oy = n[1];
										const blur = n[2] ?? 0;
										const spread = n[3] ?? 0;
										const rx = Math.abs(ox) + blur + spread;
										const ry = Math.abs(oy) + blur + spread;
										grow(r.left - rx, r.top - ry, r.right + rx, r.bottom + ry);
									}
									const ow = parseFloat(cs.outlineWidth) || 0;
									const oo = parseFloat(cs.outlineOffset) || 0;
									if (ow > 0 && cs.outlineStyle !== 'none') grow(r.left - ow - oo, r.top - ow - oo, r.right + ow + oo, r.bottom + ow + oo);
									return { left: a, top: b, right: c, bottom: d, width: c - a, height: d - b };
								};
								const roots = cropSel ? Array.from(document.querySelectorAll(cropSel)) : Array.from(document.body.querySelectorAll('*'));
								for (const el of roots) {
									if (el === part || el === document.body || el === document.documentElement) continue;
									if (!paints(el)) continue;
									const r = el.getBoundingClientRect();
									if (r.width >= vw * 0.9 && r.height >= vh * 0.9) continue;
									add(painted(el, r));
								}
								// Bare text has no element box of its own, so measure text
								// nodes with a range too. Without this a sentence crops to
								// the middle of itself, around its link and code marks.
								if (!cropSel) {
									const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
									for (let t = walker.nextNode(); t; t = walker.nextNode()) {
										if (!t.nodeValue.trim()) continue;
										const parent = t.parentElement;
										if (!parent || parent === document.body || parent === document.documentElement) continue;
										if (!paints(parent)) continue;
										const range = document.createRange();
										range.selectNodeContents(t);
										const r = range.getBoundingClientRect();
										if (r.width <= 0 || r.height <= 0) continue;
										if (r.width >= vw * 0.9 && r.height >= vh * 0.9) continue;
										add(r);
									}
								}
								if (x1 === Infinity && part) add(part.getBoundingClientRect());
								if (x1 === Infinity) return null;
								return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
							}, fixture?.crop ?? null);
							if (!box || box.width <= 0 || box.height <= 0) {
								faults.push(`${label}: no box to crop`);
								await ctx.close();
								break;
							}
							const pad = 24;
							png = await page.screenshot({
								type: 'png',
								clip: {
									x: Math.max(0, box.x - pad),
									y: Math.max(0, box.y - pad),
									width: Math.min(view.width - Math.max(0, box.x - pad), box.width + pad * 2),
									height: Math.min(shotH - Math.max(0, box.y - pad), box.height + pad * 2)
								}
							});
						}
						// The per-view checks: what one view drew is measured against
						// the page colour of its mode, never over the whole gallery.
						// A fixture may excuse one check through allow, with the
						// reason as the value.
						const bgText = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
						const bg = (bgText.match(/\d+/g) ?? []).slice(0, 3).map(Number);
						if (bg.length < 3) {
							faults.push(`${label}: cannot read the page colour (${bgText})`);
							await ctx.close();
							break;
						}
						const problems = viewProblems(decodePng(png), { bg, allow: allowFor(fixture?.allow, mode, phone) });
						if (problems.length) {
							faults.push(`${label}: ${problems.join(', ')}`);
							await ctx.close();
							break;
						}
						if (png.length > MAX_BYTES) {
							faults.push(`too big ${label}: ${png.length} bytes`);
							await ctx.close();
							break;
						}
						shots.push({ mode, phone, png });
					} catch (err) {
						faults.push(`${label}: ${err.message}`);
					}
					await ctx.close();
					if (faults.length) break;
				}
				if (faults.length) break;
			}
			if (faults.length) break;
			if (shots.length !== 4) {
				faults.push(`${component.name}: got ${shots.length} shots, want 4`);
				break;
			}

			// Join the four shots into one 2x2 sheet: light above dark,
			// desktop left of phone. The sheet page is shot at scale 1.
			const gallery = await joinShots(browser, shots);
			if (gallery.length > MAX_BYTES) {
				faults.push(`too big ${component.name} gallery: ${gallery.length} bytes`);
				break;
			}
			const file = partGalleryFile(component);
			const dir = join(root, 'design-system', dirname(file));
			mkdirSync(dir, { recursive: true });
			writeFileSync(join(root, 'design-system', file), gallery);
			const size = pngSize(gallery);
			const sources = partSources(component);
			folderSources.set(component.name, sources);
			byKey.set(`part|${component.name}|${file}`, {
				kind: 'part',
				name: component.name,
				route: null,
				file,
				mode: 'both',
				viewport: 'both',
				sources: component.name,
				sourceHash: hashSources(sources),
				imageHash: hashImage(gallery),
				width: size.width,
				height: size.height
			});
			saveLedger();
			process.stdout.write(`ok ${component.name} ${file}\n`);
			// A fixture that names a states table gets it captured right after
			// its gallery, from the same preview server. A fixture with only
			// excuses names no table, so there is nothing to capture.
			const spec = fixture?.states;
			if (spec && ((spec.columns ?? []).length || (spec.rows ?? []).length || (spec.stateRows ?? []).length)) {
				await captureStates({ browser, base, component, fixture, faults, byKey, folderSources, saveLedger, blockOutside });
				if (faults.length) break;
			}
		}
	} finally {
		await browser.close();
		await server.close();
	}
	saveLedger();
	if (faults.length) {
		for (const f of faults) console.error(f);
		process.exit(1);
	}
	// The states tables report on their own lines, so the pictures total keeps
	// its old meaning: pages and part galleries.
	console.log(`pictures ${[...byKey.values()].filter((e) => e.kind !== 'part-states').length} ok`);
}

// Captures the states table of one part whose fixture names one: one page
// load per view, one shot per cell, then a join that lays the cells out as a
// labelled table. Every state comes from the real browser: a real pointer for
// hover and press, a real Tab and focus for the ring, real props for the
// rest. Returns nothing; faults land in the shared list.
async function captureStates({ browser, base, component, fixture, faults, byKey, folderSources, saveLedger, blockOutside }) {
	const spec = fixture.states;
	const file = partStateFile(component);
	const views = [];
	for (const mode of ['light', 'dark']) {
		for (const phone of [false, true]) {
			// A part whose phone form equals its desktop form shows its states
			// once per mode.
			if (spec.views === 'modes' && phone) continue;
			views.push({ mode, phone });
		}
	}
	const shotViews = [];
	for (const view of views) {
		const viewport = view.phone ? { width: 390, height: 844 } : { width: 1440, height: 900 };
		const ctx = await browser.newContext({
			viewport,
			deviceScaleFactor: 1,
			reducedMotion: 'reduce',
			colorScheme: view.mode,
			// A phone view takes hasTouch without isMobile: every phone media
			// query matches either way, but isMobile lets the layout viewport
			// grow to the width of the table, and the cell clips are measured
			// against the window.
			...(view.phone ? { hasTouch: true } : {})
		});
		const page = await ctx.newPage();
		await page.clock.setFixedTime(new Date(FIXED_TIME));
		await blockOutside(page);
		const label = `${component.name} states ${view.mode} ${view.phone ? 'phone' : 'desktop'}`;
		try {
			await page.goto(`${base}?part=${encodeURIComponent(component.name)}&theme=${view.mode}&states=1`, {
				waitUntil: 'load',
				timeout: 30_000
			});
			await page.waitForFunction(() => window.__partReady === true, null, { timeout: 20_000 });
			const errors = await page.evaluate(() => window.__partErrors ?? []);
			if (errors.length) {
				faults.push(`${label}: ${errors.join('; ')}`);
				await ctx.close();
				return;
			}
			await page.evaluate(() => document.fonts.ready);
			await page.evaluate(() => (document.documentElement.style.scrollBehavior = 'auto'));
			const meta = await page.evaluate(() => window.__statesMeta ?? null);
			if (!meta || !meta.rows.length) {
				faults.push(`${label}: no states table rendered`);
				await ctx.close();
				return;
			}
			const colSpec = (name) => (spec.columns ?? []).find((c) => c.name === name) ?? { name };
			const rows = [];
			for (const row of meta.rows) {
				const specs = row.cells.map((c) => colSpec(c.column));
				const cellSel = (column) => `.st-row[data-row="${row.index}"] .st-cell[data-column="${column}"]`;
				const measure = () =>
					page.evaluate((rowIndex) => {
						const rowEl = document.querySelector(`.st-row[data-row="${rowIndex}"]`);
						return [...rowEl.querySelectorAll('.st-cell')].map((cell) => {
							const r = cell.querySelector('.st-box').getBoundingClientRect();
							return { column: cell.dataset.column, x: r.x, y: r.y, width: r.width, height: r.height };
						});
					}, row.index);
				// Measure every box at its max-content size first. A part that
				// caps itself at 100% of its parent, such as a phone button,
				// otherwise shrinks into a cycle with the shrink-wrapped box
				// and wraps its own label. A box whose row asked for a width
				// keeps it, marked by the preview as data-fixed.
				await page.evaluate((rowIndex) => {
					const rowEl = document.querySelector(`.st-row[data-row="${rowIndex}"]`);
					for (const box of rowEl.querySelectorAll('.st-box')) {
						if (!box.dataset.fixed) box.style.width = 'max-content';
						box.style.height = 'max-content';
					}
				}, row.index);
				await page.waitForTimeout(50);
				let boxes = await measure();
				let margin = 24;
				// Set the explicit size: the row maximum for a states row, so
				// every cell clip in the row compares pixel for pixel, and the
				// cell's own measured size for a variant row. The margin is the
				// largest the row's columns ask for, so a tooltip keeps its room.
				const uniform = row.kind === 'states';
				const w = uniform ? Math.ceil(Math.max(...boxes.map((b) => b.width))) : 0;
				const h = uniform ? Math.ceil(Math.max(...boxes.map((b) => b.height))) : 0;
				if (uniform) margin = Math.max(16, ...specs.map((c) => c.margin ?? 0));
				await page.evaluate(
					({ rowIndex, sizes, uni }) => {
						const rowEl = document.querySelector(`.st-row[data-row="${rowIndex}"]`);
						[...rowEl.querySelectorAll('.st-box')].forEach((box, i) => {
							const s = uni ? sizes : sizes[i];
							box.style.width = `${s.w}px`;
							box.style.height = `${s.h}px`;
						});
					},
					{
						rowIndex: row.index,
						sizes: uniform ? { w, h } : boxes.map((b) => ({ w: Math.ceil(b.width), h: Math.ceil(b.height) })),
						uni: uniform
					}
				);
				await page.waitForTimeout(100);
				boxes = await measure();
				if (uniform) {
					for (const b of boxes) {
						if (Math.abs(b.width - w) > 1 || Math.abs(b.height - h) > 1) {
							faults.push(`${label}: cell ${b.column} of row ${row.name} did not take the row size`);
						}
					}
					if (faults.length) {
						await ctx.close();
						return;
					}
				}
				const cells = [];
				for (const box of boxes) {
					const col = colSpec(box.column);
					const sel = cellSel(box.column);
					const m = row.kind === 'states' ? margin : 16;
					// Scroll the cell into view, so a table wider than the window
					// still shoots whole cells, and measure the control.
					await page.evaluate((s) => document.querySelector(s).querySelector('.st-box').scrollIntoView({ block: 'center', inline: 'center' }), sel);
					await page.waitForTimeout(50);
					const control = await page.evaluate(
						({ s, selector }) => {
							const cell = document.querySelector(s);
							const el = selector ? cell.querySelector(selector) : cell.querySelector('.st-box').firstElementChild;
							if (!el) return null;
							const r = el.getBoundingClientRect();
							return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
						},
						{ s: sel, selector: col.control ?? null }
					);
					if ((col.pseudo || col.press || col.focus) && !control) {
						faults.push(`${label}: no control in cell ${box.column} of row ${row.name}`);
						await ctx.close();
						return;
					}
					if (col.pseudo === 'hover' && control) {
						await page.mouse.move(control.x, control.y);
						const hovered = await page.evaluate(
							({ s, selector }) => {
								const cell = document.querySelector(s);
								const el = selector ? cell.querySelector(selector) : cell.querySelector('.st-box').firstElementChild;
								return el.matches(':hover');
							},
							{ s: sel, selector: col.control ?? null }
						);
						if (!hovered) faults.push(`${label}: hover did not take in cell ${box.column} of row ${row.name}`);
					}
					if (col.press && control) {
						// The press scale is a transition, and the reduced motion
						// setting kills it, so a pressed cell shoots with motion
						// allowed and waits for the transition to land.
						await page.emulateMedia({ reducedMotion: 'no-preference' });
						await page.mouse.move(control.x, control.y);
						await page.mouse.down();
						await page.waitForTimeout(400);
						const pressed = await page.evaluate((s) => !!document.querySelector(s).querySelector('[data-pressed]'), sel);
						if (!pressed) faults.push(`${label}: press did not take in cell ${box.column} of row ${row.name}`);
					}
					if (col.focus && control) {
						// A real Tab sets the keyboard modality, then a real focus
						// shows the ring the app draws for it. The Tab can scroll
						// the page to another cell, so the cell is re-centred.
						await page.keyboard.press('Tab');
						await page.evaluate((s) => document.querySelector(s).querySelector('.st-box').scrollIntoView({ block: 'center', inline: 'center' }), sel);
						await page.evaluate(
							({ s, selector }) => {
								const cell = document.querySelector(s);
								const el = selector ? cell.querySelector(selector) : cell.querySelector('.st-box').firstElementChild;
								el.focus({ preventScroll: true });
							},
							{ s: sel, selector: col.control ?? null }
						);
						const focused = await page.evaluate(
							({ s, selector }) => {
								const cell = document.querySelector(s);
								const el = selector ? cell.querySelector(selector) : cell.querySelector('.st-box').firstElementChild;
								return el.matches(':focus-visible');
							},
							{ s: sel, selector: col.control ?? null }
						);
						if (!focused) faults.push(`${label}: focus did not take in cell ${box.column} of row ${row.name}`);
					}
					if (faults.length) {
						await ctx.close();
						return;
					}
					// Re-measure the box right before the shot: a Tab can scroll
					// the page under the cell.
					const rect = await page.evaluate((s) => {
						const r = document.querySelector(s).querySelector('.st-box').getBoundingClientRect();
						return { x: r.x, y: r.y, width: r.width, height: r.height };
					}, sel);
					if (rect.width + 2 * m > viewport.width || rect.height + 2 * m > viewport.height) {
						faults.push(`${label}: cell ${box.column} of row ${row.name} plus its margin exceeds the view`);
						await ctx.close();
						return;
					}
					await page.waitForTimeout(col.wait ?? 250);
					const x = Math.max(0, rect.x - m);
					const y = Math.max(0, rect.y - m);
					const png = await page.screenshot({
						type: 'png',
						clip: {
							x,
							y,
							width: Math.min(viewport.width - x, rect.width + 2 * m),
							height: Math.min(viewport.height - y, rect.height + 2 * m)
						}
					});
					cells.push({ column: box.column, props: row.cells.find((c) => c.column === box.column)?.props ?? {}, png });
					// Reset: pointer parked off the table, focus cleared, motion
					// back to reduced. The pointer is released away from the
					// part, so no click lands on it.
					await page.evaluate(() => window.scrollTo(0, 0));
					await page.mouse.move(2, 2);
					if (col.press) {
						await page.mouse.up();
						await page.emulateMedia({ reducedMotion: 'reduce' });
					}
					if (col.focus) await page.evaluate(() => document.activeElement?.blur?.());
				}
				rows.push({ name: row.name, kind: row.kind, props: row.props, cells });
			}
			shotViews.push({ mode: view.mode, phone: view.phone, label: `${view.phone ? 'Phone' : 'Desktop'}, ${view.mode}`, rows });
		} catch (err) {
			faults.push(`${label}: ${err.message}`);
		}
		await ctx.close();
		if (faults.length) return;
	}
	const { png, sidecar } = await joinStates(browser, component, file, shotViews, spec);
	if (png.length > MAX_BYTES) {
		faults.push(`too big ${component.name} states: ${png.length} bytes`);
		return;
	}
	mkdirSync(join(root, 'design-system', dirname(file)), { recursive: true });
	writeFileSync(join(root, 'design-system', file), png);
	// The sidecar is one of the table's sources, so it is written before the
	// hashes are taken.
	writeFileSync(join(root, 'design-system', file.replace(/\.png$/, '.json')), JSON.stringify(sidecar, null, 2) + '\n');
	const size = pngSize(png);
	const sources = partStateSources(component);
	folderSources.set(`${component.name} states`, sources);
	byKey.set(`part-states|${component.name}|${file}`, {
		kind: 'part-states',
		name: component.name,
		route: null,
		file,
		mode: 'both',
		viewport: 'both',
		sources: `${component.name} states`,
		sourceHash: hashSources(sources),
		imageHash: hashImage(png),
		width: size.width,
		height: size.height
	});
	saveLedger();
	process.stdout.write(`ok ${component.name} ${file}\n`);
}

// Lays the captured cells out as one labelled table per view and shoots the
// whole sheet. Every position is computed here in whole pixels, so the
// sidecar rectangles match the picture exactly. Returns the sheet PNG and
// the sidecar that records what the table shows.
async function joinStates(browser, component, file, shotViews, spec) {
	// Tight constants: the sheet stays near the width of a gallery picture,
	// so the labels stay readable where GitHub scales the picture down.
	const PAD = 16;
	const LABEL_W = 132;
	const LABEL_GAP = 16;
	const COL_GAP = 20;
	const ROW_GAP = 18;
	const VIEW_LABEL_H = 28;
	const HEAD_H = 24;
	const sections = [];
	let sheetW = 0;
	let y = 0;
	for (const view of shotViews) {
		// Every row packs its own cells from the left edge. Rows name
		// different column subsets, so a shared column grid would leave gaps
		// where a row skips a column.
		let sectionW = 0;
		// The view label sits in the section's top padding, so the rows start
		// below it.
		let ry = y + PAD + VIEW_LABEL_H;
		const headers = [];
		const placed = [];
		for (const row of view.rows) {
			const headerY = row.kind === 'states' ? ry : null;
			if (headerY !== null) ry += HEAD_H;
			const h = Math.max(...row.cells.map((c) => pngSize(c.png).height));
			let cx = PAD + LABEL_W + LABEL_GAP;
			const cells = row.cells.map((c) => {
				const size = pngSize(c.png);
				const cell = { column: c.column, props: c.props, x: cx, y: ry, w: size.width, h: size.height, png: c.png };
				cx += size.width + COL_GAP;
				return cell;
			});
			// The column names sit directly above their own states row.
			if (headerY !== null) headers.push({ y: headerY, cells });
			sectionW = Math.max(sectionW, cx - COL_GAP + PAD);
			placed.push({ row, cells, y: ry });
			ry += h + ROW_GAP;
		}
		const sectionH = ry - ROW_GAP + PAD - y;
		sections.push({ view, y, h: sectionH, w: sectionW, headers, placed });
		y += sectionH;
		sheetW = Math.max(sheetW, sectionW);
	}
	const sheetH = y;
	const tokens = readFileSync(join(root, TOKENS), 'utf8');
	const html = [];
	html.push(`<!doctype html><html><head><style>${tokens}html,body{margin:0;padding:0;}#sheet{position:relative;width:${sheetW}px;height:${sheetH}px;}</style></head><body><div id="sheet">`);
	for (const s of sections) {
		html.push(
			`<div data-theme="${s.view.mode}" style="position:absolute;left:0;top:${s.y}px;width:${sheetW}px;height:${s.h}px;background:var(--bg);">`
		);
		html.push(
			`<div style="position:absolute;left:${PAD}px;top:${PAD}px;font:13px/20px system-ui,sans-serif;color:var(--text-muted);white-space:nowrap;">${s.view.label}</div>`
		);
		for (const h of s.headers) {
			for (const c of h.cells) {
				html.push(
					`<div style="position:absolute;left:${c.x}px;top:${h.y - s.y}px;font:13px/20px system-ui,sans-serif;color:var(--text-muted);white-space:nowrap;">${c.column}</div>`
				);
			}
		}
		for (const p of s.placed) {
			html.push(
				`<div style="position:absolute;left:${PAD}px;top:${p.y - s.y}px;width:${LABEL_W}px;font:13px/20px system-ui,sans-serif;color:var(--text-muted);">${p.row.name}</div>`
			);
			for (const c of p.cells) {
				html.push(
					`<img src="data:image/png;base64,${c.png.toString('base64')}" style="position:absolute;left:${c.x}px;top:${c.y - s.y}px;width:${c.w}px;height:${c.h}px;" />`
				);
			}
		}
		html.push('</div>');
	}
	html.push('</div></body></html>');
	const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1, colorScheme: 'light' });
	await page.setContent(html.join(''), { waitUntil: 'load' });
	const size = await page.evaluate(() => {
		const r = document.getElementById('sheet').getBoundingClientRect();
		return { width: Math.ceil(r.width), height: Math.ceil(r.height) };
	});
	await page.setViewportSize(size);
	const png = await page.screenshot({ type: 'png' });
	await page.close();
	const sidecar = {
		part: component.name,
		file,
		columns: ['rest', ...(spec.columns ?? []).map((c) => c.name)].filter(
			(n, i, a) => a.indexOf(n) === i && shotViews.some((v) => v.rows.some((r) => r.cells.some((c) => c.column === n)))
		),
		views: sections.map((s) => ({
			mode: s.view.mode,
			phone: s.view.phone,
			label: s.view.label,
			rows: s.placed.map((p) => ({
				name: p.row.name,
				kind: p.row.kind,
				props: p.row.props,
				cells: p.cells.map((c) => ({ column: c.column, props: c.props, rect: { x: c.x, y: c.y, w: c.w, h: c.h } }))
			}))
		}))
	};
	return { png, sidecar };
}

// Reads the fixture of one part from its layer file. Returns null when the
// part has no fixture or the layer file is missing.
async function loadFixture(component, rootDir = root) {
	const file = join(rootDir, 'design-system/preview/fixtures', `${component.layer}.ts`);
	let text;
	try {
		text = readFileSync(file, 'utf8');
	} catch {
		return null;
	}
	// The content hash in the address keeps an edited fixture from coming
	// back cached when one run reads the same layer file twice.
	const version = createHash('sha1').update(text).digest('hex');
	const mod = await import(`${pathToFileURL(file).href}?v=${version}`);
	return (mod.default ?? {})[component.name] ?? null;
}

// Joins four shots into one 2x2 sheet: light above dark, desktop left of
// phone. Every view gets a small label above it. Both views of a row get the
// same height, and the space around a shorter or narrower shot fills with the
// page colour of its mode, so no strip stands where the views differ.
async function joinShots(browser, shots) {
	const cell = (s) => {
		const size = pngSize(s.png);
		return { ...s, width: size.width, height: size.height, data: s.png.toString('base64') };
	};
	const cells = shots.map(cell);
	const pick = (mode, phone) => cells.find((c) => c.mode === mode && c.phone === phone);
	// The page colours come from the app's own tokens, so any gap fills with
	// exactly the colour the mode paints.
	const tokens = readFileSync(join(root, TOKENS), 'utf8');
	// A grid column takes the width of its widest cell, label included, and a
	// grid row stretches both of its cells to one height. That keeps the label
	// on one line in narrow cells and leaves no strip where the views differ.
	const cellHtml = (c) =>
		`<div data-theme="${c.mode}" style="background:var(--bg);">` +
		`<div style="height:24px;line-height:24px;padding:0 10px;font:12px system-ui,sans-serif;color:var(--text-muted);white-space:nowrap;">${c.phone ? 'Phone' : 'Desktop'}, ${c.mode}</div>` +
		`<img src="data:image/png;base64,${c.data}" style="display:block;width:${c.width}px;height:${c.height}px;" />` +
		`</div>`;
	const html =
		`<!doctype html><html><head><style>${tokens}html,body{margin:0;padding:0;}</style></head><body>` +
		`<div id="sheet" style="display:grid;grid-template-columns:auto auto;width:max-content;">` +
		cellHtml(pick('light', false)) +
		cellHtml(pick('light', true)) +
		cellHtml(pick('dark', false)) +
		cellHtml(pick('dark', true)) +
		`</div></body></html>`;
	const page = await browser.newPage({ viewport: { width: 800, height: 600 }, deviceScaleFactor: 1, colorScheme: 'light' });
	await page.setContent(html, { waitUntil: 'load' });
	const size = await page.evaluate(() => {
		const r = document.getElementById('sheet').getBoundingClientRect();
		return { width: Math.ceil(r.width), height: Math.ceil(r.height) };
	});
	await page.setViewportSize(size);
	const png = await page.screenshot({ type: 'png' });
	await page.close();
	return png;
}

// Run only when called directly, so the tests can import the functions
// without starting a capture.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const opts = parseArgs(process.argv.slice(2));
	if (opts.error) {
		console.error(opts.error);
		console.error(USAGE);
		process.exit(2);
	}
	if (opts.help) {
		console.log(USAGE);
		process.exit(0);
	}
	// A part name in --only or the --parts flag selects the part preview.
	// Neither needs HA_URL: the preview is a local Vite server. For --apply,
	// no flag keeps the page capture. For --check, no --only covers pages
	// and parts together.
	let isPartOp = opts.parts;
	let isPageOp = !opts.parts;
	if (opts.only && !opts.parts) {
		try {
			isPartOp = readComponents().some((c) => c.name === opts.only);
			isPageOp = !isPartOp;
		} catch {
			isPartOp = false;
			isPageOp = true;
		}
	}
	if (opts.mode === 'check') {
		// With no --only, check pages and parts together.
		if (!opts.only && !opts.parts) {
			isPartOp = true;
			isPageOp = true;
		}
		const allFaults = [];
		const notes = [];
		let total = 0;
		if (isPageOp) {
			const { faults, count, usage } = checkTree({ only: opts.only });
			if (usage) {
				console.error(faults[0]);
				process.exit(2);
			}
			allFaults.push(...faults);
			total += count;
		}
		if (isPartOp) {
			const { faults, count, usage } = checkParts({ only: opts.only });
			if (usage) {
				console.error(faults[0]);
				process.exit(2);
			}
			allFaults.push(...faults);
			total += count;
			// The states tables are checked with the parts but counted on
			// their own line, so the pictures total keeps its old meaning.
			const states = await checkStates({ only: opts.only, strict: opts.strict });
			if (states.usage) {
				console.error(states.faults[0]);
				process.exit(2);
			}
			allFaults.push(...states.faults);
			for (const name of states.todo) notes.push(`still to do ${name}`);
			if (states.count) notes.push(`states ${states.count} ok`);
		}
		if (allFaults.length) {
			for (const f of allFaults) console.error(f);
			process.exit(1);
		}
		for (const n of notes) console.log(n);
		console.log(`pictures ${total} ok`);
		process.exit(0);
	}
	if (isPartOp) {
		await applyParts(opts);
		process.exit(0);
	}
	await apply(opts);
}
