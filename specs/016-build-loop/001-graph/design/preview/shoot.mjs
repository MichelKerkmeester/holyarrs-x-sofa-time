// Takes the four pictures of each state of a mockup.
//
//   node specs/016-build-loop/001-graph/design/preview/shoot.mjs <mockup folder> [state or start*, more with commas] [--keep]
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
import { cpus, loadavg } from 'node:os';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../../..');
const frontend = join(root, 'app/frontend');
const runFile = join(root, 'app/tests/.tmp-design-system/run.json');
const sessionFile = join(root, 'app/tests/.tmp-design-system/session.json');
const NOW = '2026-12-28T12:00:00Z';
const USAGE = 'usage: node specs/016-build-loop/001-graph/design/preview/shoot.mjs <mockup folder> [state or start*, more with commas] [--keep]';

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
	// The text wrapping and the button spacing the owner chose for the whole app. They go away once the app holds them.
	// An icon has empty space inside its own box, so without the correction the gap looks wide and the sides uneven.
	// The released app keeps its own look.
	const css = join(copy, 'src/app.css');
	// Redrawn buttons bring their own spacing.
	const own = existsSync(join(src, 'app/lib/ui/controls.css'));
	const rule = `body { text-wrap-style: balance; } textarea, pre, [contenteditable] { text-wrap-style: auto; }${own ? '' : `
.ui-btn.ui-btn.ui-btn:has(> svg) { column-gap: 6px; }
.ui-btn > svg:first-child { margin-inline-start: -2px; } .ui-btn > svg:last-child { margin-inline-end: -2px; }`}`;
	if (existsSync(join(src, 'app')) && !readFileSync(css, 'utf8').includes('text-wrap-style')) writeFileSync(css, `${readFileSync(css, 'utf8')}\n${rule}\n`);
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
			const a = typeof answers[key] === 'function' ? await answers[key]({ real, url, body: req.postDataJSON?.bind(req) }) : answers[key];
			if (typeof a?.status === 'number') return route.fulfill({ status: a.status, json: a.json ?? {} });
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

// Still means: mounted, no loading mark in view, pictures in view loaded, and the text
// unchanged for half a second. What lies below the window loads only when it comes near.
// The full page picture grows the window to the end first, so there everything counts. A state that shows loading sets loading: true.
async function still(page, loading) {
	const started = Date.now();
	let last = '';
	let since = Date.now();
	let why = '';
	while (Date.now() - started < 45_000) {
		const now = await page.evaluate(() => {
			const main = document.querySelector('#main');
			const marks = [...document.querySelectorAll('#main[aria-busy="true"], .sk, .orbit, .ow, [data-testid="page-loader"], .aph.loading')].filter((m) => {
				const r = m.getBoundingClientRect();
				return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
			});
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

// The server refuses more than a few sign-ins a minute, so all runs share one session until it ends.
async function session(browser, base, run) {
	const ctx = await browser.newContext(existsSync(sessionFile) ? { storageState: sessionFile } : {});
	try {
		if ((await ctx.request.get(`${base}/api/v1/auth/me`)).ok()) return await ctx.storageState();
		for (let left = 6; ; left--) {
			const login = await ctx.request.post(`${base}/api/v1/auth/login`, { data: { name: run.user, password: run.password } });
			if (login.ok()) return await ctx.storageState({ path: sessionFile });
			if (login.status() !== 429 || !left) throw new Error(`sign-in failed: ${login.status()}`);
			await new Promise((done) => setTimeout(done, 15_000));
		}
	} finally {
		await ctx.close();
	}
}

async function shoot(browser, base, storageState, folder, name, state, view) {
	const label = `${name} ${view.name}`;
	const faults = [];
	const ctx = await browser.newContext({
		viewport: view.phone ? { width: 402, height: 812 } : { width: 1650, height: 1050 },
		deviceScaleFactor: view.phone ? 2 : 1,
		reducedMotion: 'reduce',
		colorScheme: view.mode,
		storageState,
		...(view.phone ? { isMobile: true, hasTouch: true } : {})
	});
	try {
		const page = await ctx.newPage();
		await page.clock.setFixedTime(new Date(NOW));
		// The pictures show the normal look, also on a Mac that asks for less transparency, where the app drops every blur.
		await (await ctx.newCDPSession(page)).send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'no-preference' }, { name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: view.mode }] });
		// On an iPhone the page starts under the clock (added to the picture later) and runs on behind the home bar.
		if (view.phone) await (await ctx.newCDPSession(page)).send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, bottom: 34 } });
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
		// A crop shows one part. The window grows to its height, and bars that float over the page step aside.
		if (state.crop) {
			const part = page.locator(state.crop).first();
			const box = await part.boundingBox();
			if (!box) throw new Error(`nothing matches crop ${state.crop}`);
			await page.setViewportSize({ width: page.viewportSize().width, height: Math.ceil(Math.max(box.height + 400, page.viewportSize().height)) });
			await part.evaluate((e) => Object.assign(e.style, { position: 'relative', zIndex: 2147483647, background: 'var(--bg)' }));
			const late = await still(page, state.loading);
			if (late) faults.push(`not still in the crop: ${late}`);
			writeFileSync(join(folder, `v1-${name}-${view.name}.png`), await part.screenshot({ type: 'png' }));
		} else {
			// The whole page: the window grows to the end of the page. A part sized by the window keeps the height it had.
			if (state.full) {
				await page.evaluate((s) => document.querySelectorAll(s).forEach((e) => (e.style.minHeight = `${e.offsetHeight}px`)), state.full);
				for (let i = 0; i < 2; i++) {
					const height = await page.evaluate(() => document.scrollingElement.scrollHeight);
					await page.setViewportSize({ width: page.viewportSize().width, height });
					const late = await still(page, state.loading);
					if (late) faults.push(`not still at full height: ${late}`);
				}
			}
			const shot = await page.screenshot({ type: 'png' });
			writeFileSync(join(folder, `v1-${name}-${view.name}.png`), view.phone ? await iphone(ctx, page, shot) : shot);
		}
		for (const m of await misfits(page)) console.log(`MISFIT ${name}: ${m}`);
	} catch (e) {
		faults.push(e.message.split('\n').slice(0, 4).join(' '));
	} finally {
		await ctx.close();
	}
	if (!faults.length) console.log(`ok ${label}`);
	return [...new Set(faults)].map((f) => `${label}: ${f}`);
}

// The picture as the phone shows it: the bar with the clock in the page colour above it and the home bar over its foot.
async function iphone(ctx, page, shot) {
	const { bg, ink, home } = await page.evaluate(() => {
		const s = getComputedStyle(document.body);
		// An open sheet darkens the bar through the colour the page asks for. The phone writes the clock in white on a dark one.
		const asked = document.querySelector('dialog[open]') && document.querySelector('meta[name=theme-color]')?.content;
		const dark = asked && /^rgb/.test(asked) && Math.max(...asked.match(/\d+/g).map(Number)) < 140;
		return { ...(dark ? { bg: asked, ink: '#fff' } : { bg: s.backgroundColor, ink: s.color }), home: s.color };
	});
	const { height } = page.viewportSize();
	const frame = await ctx.newPage();
	await frame.setViewportSize({ width: 402, height: height + 62 });
	await frame.setContent(`<meta name="viewport" content="width=device-width"><body style="margin:0;position:relative;background:${bg};color:${ink}"><svg width="402" height="62" viewBox="0 -2 402 62" style="display:block" fill="currentColor"><text x="52" y="35" font-size="17" font-weight="600" font-family="-apple-system,system-ui" text-anchor="middle">9:41</text><rect x="138" y="11" width="126" height="37" rx="18.5" fill="#000"/><g transform="translate(12 0)"><rect x="296" y="30" width="3" height="5" rx="1"/><rect x="301" y="28" width="3" height="7" rx="1"/><rect x="306" y="25" width="3" height="10" rx="1"/><rect x="311" y="22" width="3" height="13" rx="1"/><rect x="323" y="22.5" width="25" height="12.5" rx="4" fill="none" stroke="currentColor"/><rect x="325" y="24.5" width="21" height="8.5" rx="2.5"/></g></svg><img width="402" height="${height}" style="display:block" src="data:image/png;base64,${shot.toString('base64')}"><i style="position:absolute;bottom:8px;left:131px;width:140px;height:5px;border-radius:5px;background:${home}"></i></body>`);
	const out = await frame.screenshot({ type: 'png' });
	await frame.close();
	return out;
}

// Names what the owner sent back before: an icon that is not level with the first line of wrapped text, and a button with narrow or uneven sides.
const misfits = (page) =>
	page.evaluate(() => {
		const out = new Set();
		const middle = (r) => r.top + r.height / 2;
		for (const svg of document.querySelectorAll('svg')) {
			const icon = svg.getBoundingClientRect();
			if (!icon.width || icon.width > 26 || svg.closest('button, .ui-btn, .ui-ibtn')) continue;
			let el = svg;
			while (el && !el.nextSibling && el.parentElement?.childNodes.length === 1) el = el.parentElement;
			let next = el?.nextSibling;
			while (next && !next.textContent.trim()) next = next.nextSibling;
			if (!next) continue;
			const text = document.createTreeWalker(next, NodeFilter.SHOW_TEXT, (n) => (n.textContent.trim() ? 1 : 3));
			const node = next.nodeType === 3 ? next : text.nextNode();
			if (!node) continue;
			const range = document.createRange();
			range.selectNodeContents(node);
			const lines = [...range.getClientRects()].filter((r) => r.width > 1);
			if (lines.length < 2 || lines.at(-1).top - lines[0].top < 6 || lines[0].left < icon.left) continue;
			if (Math.abs(middle(icon) - middle(lines[0])) > 3) out.add(`icon beside "${node.textContent.trim().slice(0, 40)}" is not level with its first line`);
		}
		for (const b of document.querySelectorAll(':is(.ui-btn, .ui-act:not(.round)):has(> svg)')) {
			const s = getComputedStyle(b);
			const words = b.innerText.trim();
			const sides = [parseFloat(s.paddingLeft), parseFloat(s.paddingRight)];
			const icon = b.querySelector(':scope > svg'), text = icon.nextElementSibling;
			const gap = text ? text.getBoundingClientRect().left - icon.getBoundingClientRect().right : 8;
			if (words && !b.closest('[data-released]') && s.direction === 'ltr' && gap < (parseFloat(s.fontSize) >= 16 ? 8 : 6) - .5) out.add(`button "${words.slice(0, 40)}" has ${gap} px between icon and words, Untitled UI has 6 and 8 beside words of 16 px`);
			if (words && b.matches('.ui-btn') && b.offsetWidth > 48 && (Math.min(...sides) < 12 || Math.abs(sides[0] - sides[1]) > 2)) out.add(`button "${words.slice(0, 40)}" has sides of ${sides.join(' and ')} px, the shared button has 14 or more`);
		}
		return [...out];
	});

async function main() {
	const args = process.argv.slice(2);
	const keep = args.includes('--keep');
	const [mockup, only] = args.filter((a) => !a.startsWith('--'));
	if (!mockup) fail(USAGE);
	const folder = join(here, '..', mockup);
	const src = join(folder, 'src');
	if (!existsSync(join(src, 'states.mjs'))) fail(`no design/${mockup}/src/states.mjs`);
	if (!existsSync(runFile)) fail('no demo server: start app/tests/setups/design-system.mjs first');
	const run = JSON.parse(readFileSync(runFile, 'utf8'));
	const all = (await import(pathToFileURL(join(src, 'states.mjs')).href)).default;
	const states = typeof all === 'function' ? all(run) : all;
	const names = Object.keys(states).filter((n) => !only || only.split(',').some((o) => n === o || (o.endsWith('*') && n.startsWith(o.slice(0, -1)))));
	if (!names.length) fail(`no state ${only} (has: ${Object.keys(states).join(', ')})`);

	const server = await serve(prepare(mockup, src), run.url);
	const { chromium } = createRequire(join(frontend, 'package.json'))('@playwright/test');
	const browser = await chromium.launch();
	const faults = [];
	try {
		// The first page load compiles the app, so it happens once before the four.
		const warm = await browser.newPage();
		await warm.goto(server.base, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {});
		await warm.close();
		const signedIn = await session(browser, server.base, run);
		// Two states at a time on a machine that has room, one when it is busy.
		const queue = [...names];
		const lane = async () => {
			for (let name = queue.shift(); name; name = queue.shift()) {
				faults.push(...(await Promise.all(VIEWS.map((v) => shoot(browser, server.base, signedIn, folder, name, states[name], v)))).flat());
			}
		};
		await Promise.all(loadavg()[0] > 2 * cpus().length ? [lane()] : [lane(), lane()]);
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
