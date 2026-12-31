// Takes the four pictures of each state of a mockup, one view at a time.
//
//   node specs/016-build-loop/001-graph/design/<phase>/src/shoot-seq.mjs <mockup folder> [state] [--keep]
//
// A mockup is the real app with changed files on top. The tool copies
// app/frontend to an ignored folder, lays src/app/ of the mockup over its
// src/, serves the copy with the dev server of the app and opens the page of
// each state in a browser. The data comes from the demo server of the design
// system pictures (app/tests/setups/design-system.mjs), whose address and
// sign-in stand in app/tests/.tmp-design-system/run.json. A state can change
// or add answers of the API. Nothing is ever written to the demo server.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Private copy of design/preview/shoot.mjs for this worker only. Two changes:
// the views of a state run one after another, because the demo server takes
// three sign-ins at once and turns the fourth away, and a turned away sign-in
// is tried again after a pause. The shared tool is not changed.
// This file sits in design/<phase>/src, six folders below the root.
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../../../..');
const design = join(root, 'specs/016-build-loop/001-graph/design');
const frontend = join(root, 'app/frontend');
const runFile = join(root, 'app/tests/.tmp-design-system/run.json');
const NOW = '2026-12-28T12:00:00Z';
const USAGE = 'usage: node design/<phase>/src/shoot-seq.mjs <mockup folder> [state ...] [--keep]';

const VIEWS = [
	{ name: 'phone-light', phone: true, mode: 'light' },
	{ name: 'phone-dark', phone: true, mode: 'dark' },
	{ name: 'desktop-light', phone: false, mode: 'light' },
	{ name: 'desktop-dark', phone: false, mode: 'dark' }
];

const fail = (text) => {
	console.error(text);
	process.exit(2);
};

const freePort = () =>
	new Promise((done) => {
		const s = createServer().listen(0, '127.0.0.1', () => {
			const { port } = s.address();
			s.close(() => done(port));
		});
	});

// A fresh copy per run, so a file removed from the mockup is gone here too.
function prepare(mockup, src) {
	const copy = join(root, 'app/tests/.tmp-mock', mockup, 'frontend');
	rmSync(copy, { recursive: true, force: true });
	mkdirSync(copy, { recursive: true });
	const skip = new Set(['node_modules', 'dist', '.svelte-kit', 'lang-out', 'test-results'].map((n) => join(frontend, n)));
	cpSync(frontend, copy, { recursive: true, filter: (p) => !skip.has(p) });
	symlinkSync(join(frontend, 'node_modules'), join(copy, 'node_modules'));
	if (existsSync(join(src, 'app'))) cpSync(join(src, 'app'), join(copy, 'src'), { recursive: true });
	const pack = spawnSync(process.execPath, ['scripts/pack-lang.mjs'], { cwd: copy, encoding: 'utf8' });
	if (pack.status !== 0) fail(`language files: ${pack.stderr || pack.stdout}`);
	return copy;
}

async function serve(copy, backend) {
	const port = await freePort();
	const child = spawn(process.execPath, [join(frontend, 'node_modules/vite/bin/vite.js'), 'dev', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
		cwd: copy,
		env: { ...process.env, HOLYARRS_DEV_BACKEND: backend },
		stdio: ['ignore', 'pipe', 'pipe']
	});
	let log = '';
	for (const s of [child.stdout, child.stderr]) s.on('data', (d) => (log += d));
	const base = `http://127.0.0.1:${port}`;
	for (let i = 0; i < 300; i++) {
		if (child.exitCode !== null) fail(`the dev server ended:\n${log}`);
		if (await fetch(base).then((r) => r.ok, () => false)) return { base, stop: () => child.kill(), log: () => log };
		await new Promise((r) => setTimeout(r, 200));
	}
	child.kill();
	return fail(`the dev server did not answer:\n${log}`);
}

// Answers of the state first, then the theme, then the demo server. A write
// nobody answers would change the demo server for everybody, so it fails.
async function routeApi(page, state, view, base, faults) {
	const answers = state.answers ?? {};
	await page.route('**/*', async (route) => {
		const req = route.request();
		const url = new URL(req.url());
		if (!['127.0.0.1', 'localhost'].includes(url.hostname)) {
			if (/^https?:$/.test(url.protocol)) faults.push(`outside request ${url.hostname}`);
			return /^https?:$/.test(url.protocol) ? route.abort() : route.continue();
		}
		if (!url.pathname.startsWith('/api/')) return route.continue();
		const method = req.method();
		const key = [`${method} ${url.pathname}${url.search}`, `${method} ${url.pathname}`].find((k) => k in answers);
		const real = async () => {
			const r = await route.fetch();
			return r.ok() ? r.json() : null;
		};
		if (key) {
			let a;
			try {
				a = typeof answers[key] === 'function' ? await answers[key]({ real, url, view: view.name, body: req.postDataJSON?.bind(req) }) : answers[key];
			} catch {
				// An answer that throws stands for a network failure: the request is dropped before it reaches the server.
				return route.abort('failed');
			}
			if (a && a.status) return route.fulfill({ status: a.status, json: a.json ?? {} });
			return route.fulfill({ json: a });
		}
		if (method === 'GET' && url.pathname === '/api/v1/my/theme') {
			const t = await real();
			return route.fulfill({ json: { ...t, pick: { ...t.pick, mode: view.mode } } });
		}
		if (method !== 'GET') {
			faults.push(`write without an answer: ${method} ${url.pathname}`);
			return route.abort();
		}
		return route.continue();
	});
}

// Still means: mounted, no loading mark, pictures in view loaded, and the text
// unchanged for half a second. A state that shows loading sets loading: true.
async function still(page, loading) {
	const started = Date.now();
	let last = '';
	let since = Date.now();
	let why = '';
	while (Date.now() - started < 15_000) {
		const now = await page.evaluate(() => {
			const main = document.querySelector('#main');
			const marks = [...document.querySelectorAll('#main[aria-busy="true"], .sk, .orbit, .ow, [data-testid="page-loader"], .aph.loading')].filter((m) => m.getBoundingClientRect().width > 0);
			const open = [...document.images].filter((i) => {
				const r = i.getBoundingClientRect();
				return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && !i.complete;
			});
			return { mounted: !!main, busy: marks[0]?.outerHTML.slice(0, 160) ?? '', open: open[0]?.src ?? '', text: document.body.innerText };
		});
		const wait = !now.mounted || now.open || (now.busy && !loading);
		if (wait || now.text !== last) {
			why = !now.mounted ? 'nothing drawn' : now.open ? `picture ${now.open}` : now.busy ? `loading mark ${now.busy}` : 'the text keeps changing';
			last = now.text;
			since = Date.now();
		} else if (Date.now() - since > 500) {
			await page.evaluate(() => document.fonts.ready);
			return '';
		}
		await page.waitForTimeout(100);
	}
	return why;
}

async function shoot(browser, base, run, folder, name, state, view) {
	const label = `${name} ${view.name}`;
	const faults = [];
	const ctx = await browser.newContext({
		viewport: view.phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
		deviceScaleFactor: view.phone ? 2 : 1,
		reducedMotion: 'reduce',
		colorScheme: view.mode,
		...(view.phone ? { isMobile: true, hasTouch: true } : {})
	});
	try {
		const page = await ctx.newPage();
		await page.clock.setFixedTime(new Date(NOW));
		let login = await page.request.post(`${base}/api/v1/auth/login`, { data: { name: run.user, password: run.password } });
		for (let i = 0; i < 5 && login.status() === 429; i++) {
			await new Promise((r) => setTimeout(r, 5000));
			login = await page.request.post(`${base}/api/v1/auth/login`, { data: { name: run.user, password: run.password } });
		}
		if (!login.ok()) throw new Error(`sign-in failed: ${login.status()}`);
		page.on('pageerror', (e) => faults.push(`page error: ${e.message}`));
		await routeApi(page, state, view, base, faults);
		await page.goto(base + state.path, { waitUntil: 'load' });
		const early = await still(page, state.loading);
		if (early) faults.push(`not still: ${early}`);
		const notices = () => page.evaluate(() => document.querySelectorAll('.toasts > *').forEach((n) => n.remove()));
		if (!state.notices) await notices();
		if (state.steps) {
			await state.steps(page, view);
			const late = await still(page, state.loading);
			if (late) faults.push(`not still after the steps: ${late}`);
			if (!state.notices) await notices();
		}
		writeFileSync(join(folder, `v1-${name}-${view.name}.png`), await page.screenshot({ type: 'png' }));
	} catch (e) {
		faults.push(e.message.split('\n').slice(0, 4).join(' '));
	} finally {
		await ctx.close();
	}
	if (!faults.length) console.log(`ok ${label}`);
	return [...new Set(faults)].map((f) => `${label}: ${f}`);
}

async function main() {
	const args = process.argv.slice(2);
	const keep = args.includes('--keep');
	const [mockup, ...only] = args.filter((a) => !a.startsWith('--'));
	if (!mockup) fail(USAGE);
	const folder = join(design, mockup);
	const src = join(folder, 'src');
	if (!existsSync(join(src, 'states.mjs'))) fail(`no design/${mockup}/src/states.mjs`);
	if (!existsSync(runFile)) fail('no demo server: start app/tests/setups/design-system.mjs first');
	const run = JSON.parse(readFileSync(runFile, 'utf8'));
	const all = (await import(pathToFileURL(join(src, 'states.mjs')).href)).default;
	const states = typeof all === 'function' ? all(run) : all;
	for (const name of only) if (!states[name]) fail(`no state ${name} (has: ${Object.keys(states).join(', ')})`);

	const server = await serve(prepare(mockup, src), run.url);
	const { chromium } = createRequire(join(frontend, 'package.json'))('@playwright/test');
	const browser = await chromium.launch();
	const faults = [];
	try {
		// The first page load compiles the app, so it happens once before the four.
		const warm = await browser.newPage();
		await warm.goto(server.base, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
		await warm.close();
		for (const name of only.length ? only : Object.keys(states)) {
			for (const v of VIEWS) faults.push(...(await shoot(browser, server.base, run, folder, name, states[name], v)));
		}
		if (keep) {
			console.log(`open ${server.base}, end with Ctrl+C`);
			await new Promise((done) => process.once('SIGINT', done));
		}
	} finally {
		await browser.close();
		server.stop();
	}
	if (faults.length) {
		for (const f of faults) console.error(f);
		const compile = server.log().split('\n').filter((l) => /error/i.test(l) && !l.includes('ResizeObserver')).slice(-10);
		if (compile.length) console.error(compile.join('\n'));
		process.exit(1);
	}
}

main().catch((e) => fail(e.message));
