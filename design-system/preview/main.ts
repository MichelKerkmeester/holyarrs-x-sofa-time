// Mounts one lib/ui part with its fixture content. The address names the part
// and the theme: /design-system/preview/?part=Button&theme=dark. The capture
// script reads window.__partErrors and window.__partReady after the mount.
// Svelte loads by its path inside the app's node_modules, the same file the
// compiled parts import, so one runtime copy mounts every part.
import { createRawSnippet, mount } from '/app/frontend/node_modules/svelte/src/index-client.js';
import '/app/frontend/src/app.css';
import { trackInputModality } from '/app/frontend/src/routes/(frame)/focus.ts';

// Every problem the capture must fail on lands here: a thrown error, a console
// error, a fetch the fixture does not answer, or a part that draws nothing.
window.__partErrors = [];
window.__partReady = false;

const recordError = (msg) => {
	window.__partErrors.push(String(msg));
};

window.addEventListener('error', (e) => {
	// The browser sends this notice when a resize observer changes layout
	// inside its own callback. It names no broken part, so the preview
	// ignores it and keeps every other error.
	if (String(e.message).includes('ResizeObserver loop completed')) return;
	recordError(`error: ${e.message}`);
});
window.addEventListener('unhandledrejection', (e) => recordError(`rejection: ${e.reason?.message ?? e.reason}`));

const originalConsoleError = console.error.bind(console);
console.error = (...args) => {
	recordError(`console.error: ${args.map(String).join(' ')}`);
	originalConsoleError(...args);
};

const escapeHtml = (s) =>
	String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A snippet that renders one line of plain text. Parts that take a snippet
// get their sample words this way, so no fixture holds HTML by accident.
function textSnippet(text) {
	return createRawSnippet(() => ({
		render: () => escapeHtml(text)
	}));
}

// A fixture snippet value is one of three shapes: a string (plain text,
// escaped), an object with `html` (raw HTML, for a control the part expects
// such as an input), or a function that returns an HTML string per call (for
// a per-item snippet such as a shelf's card).
function makeSnippet(value) {
	if (typeof value === 'function') {
		return createRawSnippet((...params) => {
			// Snippet parameters arrive as getters, so read each one before
			// handing them to the fixture's own function.
			const args = params.map((p) => (typeof p === 'function' ? p() : p));
			const out = value(...args);
			return { render: () => String(out) };
		});
	}
	if (value && typeof value === 'object' && 'html' in value) {
		// One root element only: a raw snippet keeps the first root of its
		// HTML and drops any sibling roots after it.
		const html = String(value.html);
		return createRawSnippet(() => ({ render: () => html }));
	}
	return textSnippet(value);
}

// A bare function type: "() => void" or "(id: string) => void". Object types
// that merely mention a function inside (an action with an onclick) must not
// be replaced, or the part sees a truthy wrong value.
const BARE_FUNCTION = /^\s*(\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/;

async function main() {
	const params = new URLSearchParams(location.search);
	const partName = params.get('part') ?? '';
	const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
	// The states address renders the whole table of one view instead of one
	// mounted part, so the gallery-only mount options below stay out.
	const statesMode = params.get('states') === '1';
	document.documentElement.dataset.theme = theme;
	if (statesMode) {
		// The app tracks how the person last moved on its own root flag, and
		// the focus ring follows it. The preview loads the same tracker, so a
		// real Tab press sets the flag the way the app does.
		trackInputModality();
	}

	if (!partName) {
		recordError('no part named in the address');
		window.__partReady = true;
		return;
	}

	let manifest;
	try {
		manifest = await (await fetch('/design-system/components.json')).json();
	} catch (err) {
		recordError(`cannot load components.json: ${err.message}`);
		window.__partReady = true;
		return;
	}

	const component = manifest.components.find((c) => c.name === partName);
	if (!component) {
		recordError(`unknown part ${partName}`);
		window.__partReady = true;
		return;
	}

	// Every fixture file feeds one map keyed by component name.
	const fixtures = {};
	for (const layer of ['atoms', 'molecules', 'organisms', 'skeletons']) {
		try {
			const mod = await import(/* @vite-ignore */ `./fixtures/${layer}.ts`);
			Object.assign(fixtures, mod.default ?? {});
		} catch {
			// A missing fixture file means no fixtures for that layer yet.
		}
	}

	const fixture = fixtures[partName];
	if (!fixture) {
		recordError(`no fixture for ${partName}`);
		window.__partReady = true;
		return;
	}

	// Answer fetch calls from the fixture's api map. A call the map does not
	// name is an error: the preview must need no server. The map key is
	// "METHOD /path" with an optional query. A fresh= timestamp is dropped
	// before matching, so a cache-busting read still hits its answer.
	const apiMap = fixture.api ?? {};
	window.fetch = async (input, init) => {
		const raw = input instanceof Request ? input.url : String(input);
		const url = new URL(raw, location.origin);
		const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
		let path = url.pathname + url.search;
		if (path.startsWith('/api/v1/')) path = path.slice('/api/v1'.length);
		// Drop a fresh= cache-buster: its timestamp changes on every call.
		path = path.replace(/([?&])fresh=\d+(&?)/, (m, p1, p2) => (p1 === '?' && !p2 ? '' : p2 ? p1 : '')).replace(/[?&]$/, '');
		const key = `${method} ${path}`;
		if (key in apiMap) {
			return new Response(JSON.stringify(apiMap[key]), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}
		// Also try without the query string, so one answer covers all reads.
		const bareKey = `${method} ${url.pathname.replace(/^\/api\/v1/, '')}`;
		if (bareKey in apiMap) {
			return new Response(JSON.stringify(apiMap[bareKey]), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}
		recordError(`unmocked fetch ${key}`);
		return new Response(JSON.stringify({ error: 'not mocked in the fixture' }), {
			status: 404,
			headers: { 'Content-Type': 'application/json' }
		});
	};

	const target = document.getElementById('part');

	if (fixture.frame === 'viewport') document.body.classList.add('frame-viewport');

	// A part that belongs on a picture (a glass button, a ratings strip) draws
	// on a made-up backdrop, the same gradient family the art placeholder uses.
	if (!statesMode && fixture.backdrop) {
		const bd = document.createElement('div');
		bd.className = 'backdrop';
		target.parentNode.insertBefore(bd, target);
		bd.appendChild(target);
		// A box inside a shrink-wrapped backdrop takes its width on the
		// backdrop, because a percentage inside a shrink-wrapped grid has no
		// definite width to resolve against.
		if (fixture.box) bd.style.width = `min(${fixture.box.width}px, 100%)`;
	}
	// A part that fills a box (a hero backdrop, a player) gets one, so its
	// absolute roots have a parent to fill.
	if (!statesMode && fixture.box) {
		const { width, height } = fixture.box;
		target.style.position = 'relative';
		target.style.minWidth = '0';
		target.style.width = fixture.backdrop ? '100%' : `min(${width}px, 100%)`;
		target.style.aspectRatio = `${width} / ${height}`;
		// A box may carry the made-up art itself, so a part's absolute corner
		// marks sit on the card edge the way they do on a real poster. The art
		// is a child of the mount target and not the target itself, because
		// the capture crop walks the target's children and skips the target.
		if (fixture.box.art) {
			const art = document.createElement('div');
			art.style.cssText =
				'position:absolute;inset:0;border-radius:18px;background:linear-gradient(145deg,hsl(210 28% 30%),hsl(235 30% 18%));';
			target.appendChild(art);
		}
	}
	// A wide part takes the width a page gives it.
	if (!statesMode && fixture.wide) {
		target.style.minWidth = '0';
		target.style.width = '100%';
	}

	// Build the props for one mount: the fixture's own values plus the
	// variant's, a snippet per named snippet, a no-op for a bare function prop
	// the fixture leaves out, and a real element for a required HTMLElement
	// prop such as an anchor. A bindable or optional element prop is an output
	// the part fills itself, so it gets no stand-in.
	const buildProps = (extra, host) => {
		const props = { ...(fixture.props ?? {}), ...(extra?.props ?? {}) };
		const snippets = { ...(fixture.snippets ?? {}), ...(extra?.snippets ?? {}) };
		for (const [name, value] of Object.entries(snippets)) {
			props[name] = makeSnippet(value);
		}
		for (const prop of component.props ?? []) {
			if (props[prop.name] !== undefined) continue;
			if (prop.type === 'HTMLElement') {
				if (prop.optional || String(prop.default ?? '').includes('$bindable')) continue;
				// The anchor stands mid-window like a tile a reader hovered, so
				// the card that grows from it has room for its shadow on every
				// side. A corner anchor would pin the card to the window edge.
				const el = document.createElement('div');
				el.style.cssText =
					'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:160px;height:90px;border-radius:12px;background:linear-gradient(145deg,hsl(210 28% 30%),hsl(235 30% 18%));';
				host.appendChild(el);
				props[prop.name] = el;
			} else if (BARE_FUNCTION.test(prop.type)) {
				// A prop with its own default keeps it, such as the key function
				// a keyed list needs. Only a prop with no default gets a no-op.
				if (prop.default == null) props[prop.name] = () => {};
			}
		}
		// A component with a children snippet that the fixture does not name
		// gets its own name as text, so it draws something to look at.
		if (props.children === undefined && (component.slots ?? []).includes('children')) {
			props.children = textSnippet(partName);
		}
		return props;
	};

	let mod;
	try {
		mod = await import(/* @vite-ignore */ '/' + component.file);
	} catch (err) {
		recordError(`load ${partName}: ${err.message}`);
		window.__partReady = true;
		return;
	}

	try {
		// The states address renders the table instead of one mount.
		if (statesMode) {
			const { renderStates } = await import('./states.ts');
			await renderStates({ component, fixture, mod, target, buildProps, recordError });
		} else if (fixture.empty) {
			// A part that truly draws nothing by itself says so in the fixture,
			// and the gallery shows the reason as a line of text instead of a
			// blank view.
			const note = document.createElement('p');
			note.className = 'empty-note';
			note.textContent = `Draws nothing on its own: ${fixture.empty}`;
			target.appendChild(note);
			window.__partReady = true;
			return;
		} else if (Array.isArray(fixture.variants) && fixture.variants.length) {
			// A fixture with variants mounts one instance per variant, side by
			// side, each under its name.
			const wrap = document.createElement('div');
			wrap.className = 'variants';
			for (const v of fixture.variants) {
				const cell = document.createElement('div');
				cell.className = 'variant';
				const name = document.createElement('div');
				name.className = 'vname';
				name.textContent = String(v.name ?? '');
				const box = document.createElement('div');
				box.className = 'vbox';
				// A variant may ask for a width, for a part whose root grows to
				// fill its parent, such as a progress bar's track. The box then
				// stretches its child, or the child would size to its content.
				if (v.width) {
					box.style.width = `${v.width}px`;
					box.style.alignItems = 'stretch';
				}
				// A variant that belongs on a picture draws its own backdrop,
				// so a glass look is never judged on the page surface.
				let host = box;
				if (v.backdrop) {
					const bd = document.createElement('div');
					bd.className = 'backdrop';
					bd.appendChild(box);
					host = bd;
				}
				cell.append(name, host);
				wrap.appendChild(cell);
				mount(mod.default, { target: box, props: buildProps(v, box) });
			}
			target.appendChild(wrap);
		} else {
			mount(mod.default, { target, props: buildProps(null, target) });
		}
	} catch (err) {
		recordError(`mount ${partName}: ${err.message}`);
		window.__partReady = true;
		return;
	}

	// Let the part settle: effects run, fetch answers arrive, overlays open.
	// Some parts wait on a timer before their first read, so the wait is long.
	await new Promise((r) => setTimeout(r, 600));

	// A part that drew nothing fails. Text-only parts leave no element
	// children, so the text content counts too.
	const drew = target.children.length > 0 || target.textContent.trim().length > 0 || document.body.children.length > 2;
	if (!drew) {
		recordError(`drew nothing (fixture lacks empty with a reason)`);
	}
	window.__partReady = true;
}

main();
