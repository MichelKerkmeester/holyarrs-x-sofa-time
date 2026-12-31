// The states of the title-side-panel variant mockup. The part states show one
// variant alone on the variant-part page. The page states show the variant in
// its real place on the Severance title page, scrolled so the panel is well
// in view: the side column on desktop, the first phone place on a phone.
import {
	severanceTitleAnswer,
	severanceMetadataAnswer,
	severanceEpisodesAnswer,
	severanceWatchedAnswer,
	severanceDownloadsAnswer,
	foldersAnswer,
	forTitleAnswer,
	favouritesAnswer,
	droppedAnswer
} from './data.mjs';

// The lists, favourites and dropped reads every title page of this phase makes.
const marksRead = {
	'GET /api/v1/my/lists/for-title': ({ url }) => forTitleAnswer(url.searchParams.get('kind'), url.searchParams.get('tmdb_id')),
	'GET /api/v1/my/favourites': favouritesAnswer,
	'GET /api/v1/my/dropped': () => droppedAnswer()
};

// Severance with every episode on the server, as the present pictures use.
function severanceAnswers(mode) {
	return {
		'GET /api/v1/titles/5': severanceTitleAnswer(mode),
		'GET /api/v1/metadata/show/800001': severanceMetadataAnswer,
		'GET /api/v1/titles/5/episodes': () => severanceEpisodesAnswer(mode),
		'GET /api/v1/my/watched/show/800001': () => severanceWatchedAnswer(mode),
		'GET /api/v1/downloads/view': (args) => severanceDownloadsAnswer(mode, args),
		'GET /api/v1/library-folders': foldersAnswer
	};
}

async function scrollToPanel(page, view) {
	await page.evaluate(
		(phone) => {
			const el = document.querySelector(phone ? '.panel-phone' : '.panel-side');
			if (!el) return;
			const y = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, Math.max(0, y - (phone ? 104 : 96)));
		},
		view.phone
	);
}

const variants = ['A', 'B', 'C', 'D', 'E'];

const partStates = Object.fromEntries([
	['part-now', { path: '/variant-part?v=now', crop: '[data-part]' }],
	...variants.map((v) => [`part-${v}`, {
		path: `/variant-part?v=${v}`,
		crop: '[data-part]',
		// The drawers show closed, and the second title shows open.
		...(v === 'D' ? { steps: (page) => page.locator('[data-part] details').nth(2).locator('summary').click() } : {})
	}])
]);

const pageStates = Object.fromEntries(
	variants.map((v) => [
		`page-${v}`,
		{
			path: `/title/show/800001?variant=${v}`,
			answers: { ...severanceAnswers('on-server'), ...marksRead },
			steps: (page, view) => scrollToPanel(page, view)
		}
	])
);

export default () => ({
	...partStates,
	...pageStates
});
