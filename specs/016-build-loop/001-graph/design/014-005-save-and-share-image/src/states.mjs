// The states of the save and share image. Each state answers the routes the page
// reads from the made-up dataset in data.mjs, so every picture tells one story.
import { monthAnswer, dayAnswer, profileAnswer, settingsAnswer } from './data.mjs';

function answers(opts = {}, monthFn) {
	const profile = async ({ real }) => ({
		...((await real()) ?? {}),
		...profileAnswer(),
		...(opts.longName ? { display_name: 'Alexandria-Cassandra' } : {}),
	});
	return {
		'GET /api/v1/my/profile': opts.plainProfile ? async ({ real }) => (await real()) ?? {} : profile,
		'GET /api/v1/my/profile-settings': opts.settings404 ? { status: 404, json: { error: 'not here' } } : settingsAnswer(opts.activity ?? false),
		'GET /api/v1/my/month': monthFn ?? (({ url }) => monthAnswer(url.searchParams.get('month') ?? '2026-12', opts)),
		'GET /api/v1/my/month/day': ({ url }) => dayAnswer(url.searchParams.get('date') ?? '', opts),
	};
}

// Park the mouse in a corner after a click, so no button tooltip shows in the picture.
const parkMouse = async (page) => {
	await page.mouse.move(4, 4);
	await page.waitForTimeout(300);
};

const openWrapped = async (page) => {
	await page.locator('[data-testid="wrapped-open"]').click();
	await parkMouse(page);
};

// The share sheet exists only where the browser offers it, so each state stubs it.
const stubShare = (mode) => async (page) => {
	await page.evaluate((mode) => {
		if (mode === 'none') {
			Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
			Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
			return;
		}
		Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
		Object.defineProperty(navigator, 'share', {
			value: mode === 'fail' ? async () => Promise.reject(new Error('no share sheet')) : async () => {},
			configurable: true,
		});
	}, mode);
};

const waitForPng = (page) => page.waitForFunction(() => Boolean(window.__wrappedBlob), null, { timeout: 30000 });

// The saved PNG itself, alone on the app ground. The dialog closes first, because
// a modal dialog stands in the top layer above every positioned element.
const showImage = async (page) => {
	await openWrapped(page);
	await waitForPng(page);
	await page.evaluate(async () => {
		document.querySelector('dialog.wrapped')?.close();
		await new Promise((r) => setTimeout(r, 100));
		const box = document.createElement('div');
		box.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:var(--surface-1)';
		const img = document.createElement('img');
		img.alt = '';
		img.src = URL.createObjectURL(window.__wrappedBlob);
		img.style.cssText = 'max-width:100vw;max-height:100vh;object-fit:contain';
		box.appendChild(img);
		document.body.appendChild(box);
		await img.decode();
	});
	await parkMouse(page);
};

export default {
	// The Wrapped view with both buttons and the server name line.
	'actions-share': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: async (page) => {
			await stubShare('ok')(page);
			await openWrapped(page);
			await waitForPng(page);
		},
	},
	// No share sheet in this browser, so only Save image shows.
	'actions-only-save': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: async (page) => {
			await stubShare('none')(page);
			await openWrapped(page);
			await waitForPng(page);
		},
	},
	// The PNG is still building, so both buttons are busy.
	'actions-working': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: async (page) => {
			await stubShare('ok')(page);
			await page.evaluate(() => {
				const orig = HTMLCanvasElement.prototype.toBlob;
				HTMLCanvasElement.prototype.toBlob = function (cb, ...rest) {
					setTimeout(() => orig.call(this, cb, ...rest), 60000);
				};
			});
			await openWrapped(page);
		},
	},
	// The share sheet refused, so the answer line stands under the buttons.
	'actions-failed': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: async (page) => {
			await stubShare('fail')(page);
			await openWrapped(page);
			await waitForPng(page);
			await page.locator('[data-testid="wrapped-share"]').click();
			await parkMouse(page);
		},
	},
	// After a save, the toast says the image is saved.
	'actions-saved': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		notices: true,
		steps: async (page) => {
			await stubShare('ok')(page);
			await openWrapped(page);
			await waitForPng(page);
			await page.locator('[data-testid="wrapped-save"]').click();
			await parkMouse(page);
		},
	},
	// The saved PNG of the November dataset.
	'image-filled': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: showImage,
	},
	// A long person name and a long show title. The title takes two lines, so the
	// saved image never hides the rest of a name.
	'image-long': {
		path: '/profile/viewing?month=2026-08',
		answers: answers({ longName: true }),
		steps: showImage,
	},
	// The same card drawn right to left.
	'image-rtl': {
		path: '/profile/viewing?month=2026-11',
		answers: answers(),
		steps: async (page) => {
			await page.evaluate(() => {
				document.documentElement.dir = 'rtl';
			});
			await showImage(page);
		},
	},
	// A most watched show without artwork leaves a plain ground.
	'image-no-art': {
		path: '/profile/viewing?month=2026-05',
		answers: answers(),
		steps: showImage,
	},
};
