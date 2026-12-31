// Serves one lib/ui part at a time with sample content, and lists the parts
// against their fixtures.
//
//   node design-system/scripts/part-preview.mjs --list [--layer <name>]
//   node design-system/scripts/part-preview.mjs
//
// --list compares design-system/components.json with the fixture files under
// design-system/preview/fixtures and prints "parts <n> fixtures <n>", or one
// line per missing or extra name and exits 1. With no flag the script starts
// the preview server on 127.0.0.1 at HOLYARRS_DS_PARTS_PORT (default 18931).
// The server needs no HolyArrs backend: $app modules resolve to the stubs
// under design-system/preview/stubs and fetch answers from the fixtures.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const previewDir = join(root, 'design-system/preview');
const componentsFile = join(root, 'design-system/components.json');
const fixturesDir = join(previewDir, 'fixtures');

// The fixture file of each layer, in the order the layers are listed.
export const LAYER_FILES = {
	atoms: 'atoms.ts',
	molecules: 'molecules.ts',
	organisms: 'organisms.ts',
	skeletons: 'skeletons.ts'
};

// Reads the manifest and every fixture file, then compares the names. Returns
// { parts, fixtures, missing, extra } where missing and extra hold names.
export async function listParts(layer = null) {
	const manifest = JSON.parse(readFileSync(componentsFile, 'utf8'));
	const components = layer ? manifest.components.filter((c) => c.layer === layer) : manifest.components;
	const partNames = new Set(components.map((c) => c.name));

	const fixtureNames = new Set();
	for (const [name, file] of Object.entries(LAYER_FILES)) {
		if (layer && name !== layer) continue;
		let mod;
		try {
			mod = await import(pathToFileURL(join(fixturesDir, file)).href);
		} catch {
			// A layer without a fixture file has no fixtures yet.
			continue;
		}
		for (const key of Object.keys(mod.default ?? {})) fixtureNames.add(key);
	}

	const missing = [...partNames].filter((n) => !fixtureNames.has(n)).sort();
	const extra = [...fixtureNames].filter((n) => !partNames.has(n)).sort();
	return { parts: partNames.size, fixtures: fixtureNames.size, missing, extra };
}

// Starts the Vite preview server and returns it. The caller closes it with
// server.close(). The preview page is at /design-system/preview/index.html.
export async function startPartPreview() {
	const nm = join(root, 'app/frontend/node_modules');
	const { createServer } = await import(pathToFileURL(join(nm, 'vite/dist/node/index.js')).href);
	const { svelte } = await import(pathToFileURL(join(nm, '@sveltejs/vite-plugin-svelte/src/index.js')).href);

	const port = Number(process.env.HOLYARRS_DS_PARTS_PORT ?? 18931);
	const server = await createServer({
		configFile: false,
		// The repo root, so the preview page, the manifest, the app styles and
		// the part files all sit under one served tree. Bare packages still
		// resolve from the app's node_modules for files inside the app folder.
		root,
		// The dependency cache belongs in the test scratch folder, which Git
		// ignores, never in the repository root.
		cacheDir: join(root, 'app/tests/.tmp-design-system/part-preview-vite'),
		publicDir: join(root, 'app/frontend/static'),
		logLevel: 'error',
		plugins: [svelte()],
		// One copy of the svelte runtime: the optimizer must not wrap svelte's
		// internals in a second copy, or mount fails on the split.
		optimizeDeps: {
			exclude: [
				'svelte',
				'svelte/animate',
				'svelte/attachments',
				'svelte/compiler',
				'svelte/easing',
				'svelte/internal',
				'svelte/internal/client',
				'svelte/internal/disclose-version',
				'svelte/internal/flags/async',
				'svelte/internal/flags/legacy',
				'svelte/internal/flags/tracing',
				'svelte/internal/server',
				'svelte/legacy',
				'svelte/motion',
				'svelte/reactivity',
				'svelte/reactivity/window',
				'svelte/server',
				'svelte/store',
				'svelte/transition',
				'svelte/events'
			]
		},
		resolve: {
			dedupe: ['svelte'],
			alias: [
				{ find: /^#lib\//, replacement: join(root, 'app/frontend/src/lib') + '/' },
				{ find: /^\$app\/navigation$/, replacement: join(previewDir, 'stubs/app-navigation.ts') },
				{ find: /^\$app\/state$/, replacement: join(previewDir, 'stubs/app-state.ts') },
				{ find: /^\$app\/paths$/, replacement: join(previewDir, 'stubs/app-paths.ts') }
			]
		},
		server: {
			host: '127.0.0.1',
			port,
			strictPort: true
		}
	});
	await server.listen();
	return server;
}

const USAGE = `usage: node design-system/scripts/part-preview.mjs [--list [--layer <name>]]
  --list           compare components.json with the fixtures and print the counts
  --layer <name>   one layer only: atoms, molecules, organisms or skeletons
  (no flag)        start the preview server on 127.0.0.1`;

// Run only when called directly, so the tests can import the functions
// without starting a server.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2);
	if (args[0] === '--help' || args[0] === '-h') {
		console.log(USAGE);
		process.exit(0);
	}
	if (args[0] === '--list') {
		let layer = null;
		const li = args.indexOf('--layer');
		if (li !== -1) {
			layer = args[li + 1] ?? '';
			if (!LAYER_FILES[layer]) {
				console.error(`unknown layer ${layer}`);
				process.exit(2);
			}
		}
		try {
			const { parts, fixtures, missing, extra } = await listParts(layer);
			for (const n of missing) console.log(`missing fixture ${n}`);
			for (const n of extra) console.log(`extra fixture ${n}`);
			if (missing.length || extra.length) process.exit(1);
			console.log(`parts ${parts} fixtures ${fixtures}`);
			process.exit(0);
		} catch (err) {
			console.error(err.message);
			process.exit(1);
		}
	}
	if (args.length) {
		console.error(USAGE);
		process.exit(2);
	}
	const server = await startPartPreview();
	const addr = server.httpServer.address();
	console.log(`part preview on http://127.0.0.1:${addr.port}/design-system/preview/`);
}
