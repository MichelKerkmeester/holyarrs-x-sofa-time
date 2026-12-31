// Sample content for the organism parts. The titles and people are real
// public works, and their pictures are the public poster, backdrop, logo and
// profile images of those works, kept as local files under
// design-system/preview/art so a capture never asks the outside. Everything
// that could belong to an owner (accounts, folders, servers, addresses,
// review authors) is invented.

const dunePoster = '/design-system/preview/art/dune-part-two.jpg';
const duneBackdrop = '/design-system/preview/art/dune-part-two-backdrop.jpg';
const duneBackdrop2 = '/design-system/preview/art/dune-part-two-backdrop-2.jpg';
const duneLogo = '/design-system/preview/art/dune-part-two-logo.png';
const duneOldPoster = '/design-system/preview/art/dune.jpg';
const duneOldBackdrop = '/design-system/preview/art/dune-backdrop.jpg';
const dunePartThreePoster = '/design-system/preview/art/dune-part-three.jpg';
const dune1984Poster = '/design-system/preview/art/dune-1984.jpg';
const chaosWalkingPoster = '/design-system/preview/art/chaos-walking.jpg';
const oppenheimerPoster = '/design-system/preview/art/oppenheimer.jpg';
const oppenheimerBackdrop = '/design-system/preview/art/oppenheimer-backdrop.jpg';
const interstellarPoster = '/design-system/preview/art/interstellar.jpg';
const interstellarBackdrop = '/design-system/preview/art/interstellar-backdrop.jpg';
const arrivalPoster = '/design-system/preview/art/arrival.jpg';
const bladePoster = '/design-system/preview/art/blade-runner-2049.jpg';
const severancePoster = '/design-system/preview/art/severance.jpg';
const severanceBackdrop = '/design-system/preview/art/severance-backdrop.jpg';
const severanceBackdrop2 = '/design-system/preview/art/severance-backdrop-2.jpg';
const severanceBackdrop3 = '/design-system/preview/art/severance-backdrop-3.jpg';
const severanceLogo = '/design-system/preview/art/severance-logo.png';
const timothee = '/design-system/preview/art/timothee-chalamet.jpg';
const zendaya = '/design-system/preview/art/zendaya.jpg';
const rebecca = '/design-system/preview/art/rebecca-ferguson.jpg';
const javier = '/design-system/preview/art/javier-bardem.jpg';
const josh = '/design-system/preview/art/josh-brolin.jpg';
const austin = '/design-system/preview/art/austin-butler.jpg';
const florence = '/design-system/preview/art/florence-pugh.jpg';

// The settings answer every trailer-reading part asks for on mount. Reduced
// motion turns autoplay off, so no trailer address is ever asked for.
const settingsUI = { autoplay_trailers: false };

// The metadata answer the hero, the rows and the hover cards read for
// Dune: Part Two. Local picture paths pass through the image helpers
// unchanged, so the answer needs no outside request.
const duneMeta = {
	name: 'Dune: Part Two',
	year: 2024,
	backdrop: duneBackdrop,
	backdrops: [duneBackdrop, duneBackdrop2],
	poster: dunePoster,
	logo: duneLogo,
	genres: ['Science Fiction', 'Adventure'],
	runtime_minutes: 167,
	rating: 'PG-13',
	certification: 'PG-13',
	vote_average: 8.1,
	vote_count: 9446,
	overview:
		'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.',
	moods: ['Scary', 'Science Fiction', 'Adventure'],
	status: 'Released',
	tagline: 'Long live the fighters.',
	videos: []
};

const severanceMeta = {
	name: 'Severance',
	year: 2022,
	backdrop: severanceBackdrop,
	backdrops: [severanceBackdrop, severanceBackdrop2, severanceBackdrop3],
	poster: severancePoster,
	logo: severanceLogo,
	genres: ['Drama', 'Mystery', 'Sci-Fi & Fantasy'],
	rating: 'TV-MA',
	certification: 'TV-MA',
	vote_average: 8.4,
	vote_count: 3254,
	overview:
		'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.',
	seasons: [
		{ number: 1, episode_count: 9, year: 2022 },
		{ number: 2, episode_count: 10, year: 2025 }
	],
	status: 'Returning Series',
	tagline: "There's more to work than life.",
	videos: []
};

// The reviews answer, with invented authors. The source list gives the pills
// something to choose between.
const duneReviews = {
	source: 'tmdb',
	sources: [
		{ id: 'tmdb', name: 'TMDB', orders: ['newest', 'helpful'] },
		{ id: 'imdb', name: 'IMDb', orders: ['newest'] }
	],
	order: 'newest',
	score: 8.1,
	votes: 9446,
	reviews: [
		{
			author: 'Casey Jones',
			date: '2026-12-20',
			rating: 9,
			text: 'A desert epic that earns its slow start. The worm ride carries the whole middle hour.',
			likes: 42
		},
		{
			author: 'Maria Silva',
			date: '2026-12-18',
			rating: 8,
			text: 'Loud in the right places and quiet in the wrong ones, which is the point.',
			likes: 17
		}
	],
	page: 1,
	pages: 1
};

const severanceReviews = {
	source: 'tmdb',
	sources: [{ id: 'tmdb', name: 'TMDB', orders: ['newest', 'helpful'] }],
	order: 'newest',
	score: 8.4,
	votes: 3254,
	reviews: [
		{
			author: 'Tomas Berg',
			date: '2026-12-19',
			rating: 9,
			text: 'The lobby scene alone is worth the wait between seasons.',
			likes: 31
		}
	],
	page: 1,
	pages: 1
};

// Six invented folders under one invented library root, with the counts the
// setup step shows next to each name.
const folders = [
	{ path: '/media/Movies/Science Fiction', found: 48 },
	{ path: '/media/Movies/Adventure', found: 31 },
	{ path: '/media/Movies/Drama', found: 22 },
	{ path: '/media/Movies/Mystery', found: 12 },
	{ path: '/media/Movies/Comedy', found: 5 },
	{ path: '/media/Movies/Documentary', found: 2 }
];

const foldersAnswer = { path: '/media/Movies', folders, checked: 120 };

export default {
	ActionMenu: {
		// The glass trigger is white on white without a picture under it, so
		// the gallery and every table row draw the made-up backdrop.
		backdrop: true,
		props: {
			label: 'Actions',
			caption: 'Actions',
			items: [
				{ label: 'Edit', icon: 'pencil' },
				{ kind: 'separator' },
				{ label: 'Remove', icon: 'trash', destructive: true }
			],
			width: 180,
			align: 'start'
		},
		variants: [
			{ name: 'round' },
			{ name: 'open', props: { open: true } },
			{ name: 'pill', props: { round: false, icon: 'pencil', caption: 'Edit' } }
		],
		states: {
			views: 'all',
			columns: [
				// The label tip waits half a second even when motion is reduced.
				{ name: 'hover', pseudo: 'hover', control: '.trigger', margin: 56, wait: 700 },
				// The hover lands on the trigger of the open menu, where the
				// expanded rule already wins over the hover rule, so the hover
				// draws nothing new. That keeps the column on desktop only,
				// where the fixed panel fits: on a phone the panel clamps into
				// the narrow viewport and would paint into the next cell. The
				// margin covers the panel below and left of the trigger. The
				// open cell is shot before any press, which closes open menus.
				{ name: 'open', props: { open: true, align: 'end', width: 150 }, pseudo: 'hover', control: '.trigger', margin: 120 },
				{ name: 'pressed', press: true, control: '.trigger', margin: 56 },
				{ name: 'focused', focus: true, control: '.trigger', margin: 56 }
			],
			stateRows: [{ name: 'round', backdrop: true, columns: ['rest', 'hover', 'open', 'pressed', 'focused'] }]
		}
	},
	Billboard: {
		// A hero banner takes the width a page gives it and draws its picture.
		wide: true,
		props: { label: 'Featured', title: 'Dune: Part Two', pictures: [duneBackdrop], position: '70% 30%' },
		snippets: {
			heading: { html: `<h2 class="bb-logo"><img src="${duneLogo}" alt="Dune: Part Two" /></h2>` },
			meta: { html: '<p>2024 · Science Fiction · Adventure · 2 hr 47 min</p>' },
			fold: {
				html: '<p class="bb-desc">Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.</p>'
			},
			actions: {
				html: '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><a href="/title/693134" style="display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:12px;background:#fff;color:#111;font:600 16px/1 system-ui,sans-serif;text-decoration:none">More info</a><a href="/title/693134" aria-label="Add to library" style="display:inline-flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:rgb(255 255 255 / 16%);border:1px solid rgb(255 255 255 / 24%);color:#fff;font:600 22px/1 system-ui,sans-serif;text-decoration:none">+</a></div>'
			}
		},
		states: {
			views: 'all',
			rows: [
				{ name: 'movie', width: 340, props: { kind: 'movie' } },
				{
					name: 'show',
					width: 340,
					props: { kind: 'show', title: 'Severance', pictures: [severanceBackdrop] },
					snippets: {
						heading: { html: `<h2 class="bb-logo"><img src="${severanceLogo}" alt="Severance" /></h2>` },
						meta: { html: '<p>2022 · Drama · Mystery · 2 seasons</p>' },
						fold: {
							html: '<p class="bb-desc">Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.</p>'
						}
					}
				}
			],
			excuses: {
				// The hover and focus rules unfold the quiet text, and quiet
				// comes only after a trailer has played six seconds. Reduced
				// motion never starts a trailer, so no cell can reach it.
				'state:hover': 'The hover rule unfolds the quiet text, which needs a trailer that played six seconds. Reduced motion never starts one.',
				'state:focused': 'The focus rule unfolds the same quiet text, which needs a trailer that played six seconds. Reduced motion never starts one.'
			}
		}
	},
	Confirm: {
		// The session of the preview has a password and a fresh sign-in, so
		// the part asks for the password again with its submit still disabled.
		props: { action: 'password' },
		snippets: { children: 'The protected settings stay visible.' }
	},
	FolderBrowse: {
		props: { names: ['Movies'], title: 'Pick a folder', hint: 'HolyArrs reads the titles inside each folder.' },
		api: { 'POST /migrate/folders': foldersAnswer },
		variants: [{ name: 'browsing' }, { name: 'chosen', props: { current: '/media/Movies/Science Fiction' } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.pick' },
				{ name: 'focused', focus: true, control: '.pick' },
				{ name: 'chosen', props: { current: '/media/Movies/Science Fiction' } }
			],
			stateRows: [{ name: 'browsing', width: 340, columns: ['rest', 'hover', 'focused', 'chosen'] }],
			excuses: {
				// The list is busy only while the folder answer is in flight,
				// and the mock answers at once, so no cell can catch it.
				'state:busy': 'The list is busy only while the folder answer travels, and the mock answers at once.'
			}
		}
	},
	FolderField: {
		props: { id: 'demo-folder', label: 'Movie folder', kind: 'movie', value: '/media/Movies' },
		api: { 'POST /migrate/folders': { folders } },
		variants: [{ name: 'idle' }, { name: 'with error', props: { error: 'That folder is not on this server.' } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.tb' },
				{ name: 'focused', focus: true, control: 'input' },
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'error', props: { error: 'That folder is not on this server.' } }
			],
			stateRows: [{ name: 'folder', width: 340, columns: ['rest', 'hover', 'focused', 'disabled', 'error'] }]
		}
	},
	FolderPopup: {
		props: { title: 'Pick a folder', names: ['Movies'], current: '/media/Movies/Science Fiction' },
		// The scrim around the panel covers the whole window by design, so the
		// view's edge shows the scrim, not the page. The panel is translucent
		// over that scrim on purpose, which reads grey in a still picture.
		allow: { edge: 'the scrim around the panel covers the whole window' },
		api: { 'POST /migrate/folders': foldersAnswer }
	},
	GrowCard: {
		// The card opens on mount, next to its anchor tile. On a phone the card
		// takes the whole width the window allows, so its shadow reaches the
		// edge of the view there.
		allow: { phone: { edge: 'the grown card takes the full phone width, so its shadow reaches the view edge' } },
		props: { kind: 'movie', tmdb: '693134', title: 'Dune: Part Two', year: 2024, image: dunePoster, href: '/title/693134' },
		api: {
			'GET /metadata/movie/693134': duneMeta,
			'GET /settings/ui': settingsUI,
			'GET /trailer/movie/693134': null
		},
		states: {
			excuses: {
				// The grown card is a fixed overlay that any scroll closes, so
				// no table cell can hold it. The gallery shows the movie form.
				'state:hover': 'The card is a fixed overlay that any scroll closes, so no table cell can hold it.',
				'state:focused': 'The card is a fixed overlay that any scroll closes, so no table cell can hold it.',
				'state:chosen': 'The follow bell sits inside the fixed overlay that any scroll closes, so no table cell can hold it.',
				'value:kind=movie': 'The card is a fixed overlay that any scroll closes, so no table cell can hold it. The gallery shows the movie form.',
				'value:kind=show': 'The card is a fixed overlay that any scroll closes, so no table cell can hold it. The gallery shows the movie form.',
				'value:context=house': 'The context line takes an object, which the check cannot read as a flat value, inside an overlay no cell can hold.',
				'value:context=why': 'The context line takes an object, which the check cannot read as a flat value, inside an overlay no cell can hold.'
			}
		}
	},
	HeroMotion: {
		// The slideshow fills its box. The fixture gives it a box and the real
		// backdrops of one show.
		box: { width: 720, height: 405 },
		props: { pictures: [severanceBackdrop, severanceBackdrop2, severanceBackdrop3] }
	},
	HoverPreview: {
		// The preview opens on mount, beside its anchor tile. On a phone the
		// card takes the whole width the window allows, so its shadow reaches
		// the edge of the view there.
		allow: { phone: { edge: 'the preview card takes the full phone width, so its shadow reaches the view edge' } },
		props: { kind: 'movie', tmdb: '693134', title: 'Dune: Part Two', year: 2024, image: dunePoster, href: '/title/693134' },
		api: {
			'GET /metadata/movie/693134': duneMeta,
			'GET /settings/ui': settingsUI,
			'GET /trailer/movie/693134': null
		},
		states: {
			excuses: {
				'state:hover': 'The preview is a fixed overlay that any scroll closes, so no table cell can hold it.',
				'state:focused': 'The preview is a fixed overlay that any scroll closes, so no table cell can hold it.',
				'value:kind=movie': 'The preview is a fixed overlay that any scroll closes, so no table cell can hold it. The gallery shows the movie form.',
				'value:kind=show': 'The preview is a fixed overlay that any scroll closes, so no table cell can hold it. The gallery shows the movie form.'
			}
		}
	},
	LibraryRow: {
		// A season row as the Library tab draws it: the cover, the name, the
		// count, the row's own slim bar and one row action.
		props: {
			name: 'Season 1',
			cover: severancePoster,
			count: '3 / 9',
			countTone: 'part',
			pct: 33,
			actions: [{ key: 'search', icon: 'search', label: 'Look for it', onclick: () => {} }]
		},
		snippets: {
			note: 'Severance · 2022',
			children: {
				html: '<ul class="rows" style="list-style:none;margin:0;padding:0 4px"><li style="padding:8px 0;border-bottom:1px solid var(--line)"><b>Good News About Hell</b><br /><small style="color:var(--text-muted)">Episode 1</small></li><li style="padding:8px 0;border-bottom:1px solid var(--line)"><b>Half Loop</b><br /><small style="color:var(--text-muted)">Episode 2</small></li><li style="padding:8px 0"><b>In Perpetuity</b><br /><small style="color:var(--text-muted)">Episode 3</small></li></ul>'
			}
		},
		variants: [{ name: 'closed' }, { name: 'open', props: { open: true } }, { name: 'dim', props: { dim: true } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'focused', focus: true, control: '.main' },
				{ name: 'open', props: { open: true } }
			],
			rows: [
				{ name: 'full', props: { countTone: 'full', count: '9 / 9', pct: 100 } },
				{ name: 'part', props: { countTone: 'part', count: '3 / 9', pct: 33 } },
				{ name: 'none', props: { countTone: 'none', count: '0 / 9', pct: 0 } }
			],
			stateRows: [{ name: 'part', width: 340, props: { countTone: 'part', count: '3 / 9', pct: 33 }, columns: ['rest', 'focused', 'open'] }]
		}
	},
	Menu: {
		props: {
			label: 'Options',
			items: [
				{ label: 'Edit', icon: 'pencil' },
				{ kind: 'separator' },
				{ label: 'Remove', icon: 'trash', destructive: true }
			],
			variant: 'icon',
			align: 'start',
			placement: 'below',
			width: 180,
			// The panel stays in its cell instead of moving to the page top.
			portal: false
		},
		variants: [{ name: 'closed' }, { name: 'open', props: { open: true } }, { name: 'button', props: { variant: 'button' } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.trigger', margin: 24 },
				// The hover lands on the first row inside the open panel, so
				// the cell shows the open menu with its hovered row. That keeps
				// the column on desktop only, where the fixed panel fits: on a
				// phone the panel clamps into the narrow viewport and would
				// paint into the next cell. The margin covers the panel below
				// and beside the trigger. The open cells are shot before any
				// press, which closes open menus.
				{
					name: 'open',
					props: {
						open: true,
						width: 140,
						items: [
							{ label: 'Edit', icon: 'pencil' },
							{ label: 'Warnings', icon: 'bell', checked: true },
							{ label: 'Remove', icon: 'trash', destructive: true }
						]
					},
					pseudo: 'hover',
					control: '.item',
					margin: 120
				},
				// Every row here is disabled, so the mount moves focus nowhere
				// and this open menu stays open next to the one above. The
				// hover lands on the heading, which draws no hover look.
				{
					name: 'disabled',
					props: {
						open: true,
						width: 140,
						items: [
							{ kind: 'heading', label: 'Actions' },
							{ label: 'Edit', icon: 'pencil', disabled: true },
							{ label: 'Remove', icon: 'trash', disabled: true }
						]
					},
					pseudo: 'hover',
					control: '.heading',
					margin: 120
				},
				{ name: 'focused', focus: true, control: '.trigger', margin: 24 }
			],
			rows: [
				{ name: 'button, above, end', props: { variant: 'button', placement: 'above', align: 'end' } },
				{ name: 'row', props: { variant: 'row' }, width: 200 }
			],
			stateRows: [{ name: 'icon', columns: ['rest', 'hover', 'open', 'disabled', 'focused'] }],
			excuses: {
				// The checked row shows inside the open cell. A second open
				// menu with enabled rows closes the first when the mount moves
				// focus into its panel, so one table holds one such menu.
				'state:chosen': 'The checked row shows inside the open cell. A second open menu with enabled rows closes the first when the mount moves focus into its panel.'
			}
		}
	},
	PageLoader: {
		// The loader area is a page tall. The crop keeps to the mark and its line.
		props: { loading: true, immediate: true, status: 'Loading library' },
		crop: '.pl > *',
		snippets: {
			children: {
				html: '<div style="padding:32px 16px;text-align:center"><h1 style="font:700 24px/1.2 system-ui,sans-serif;margin:0 0 8px">Library</h1><p style="margin:0;color:var(--text-muted)">12 titles wait for you.</p></div>'
			}
		},
		states: {
			views: 'all',
			columns: [{ name: 'busy', props: { loading: true } }],
			stateRows: [{ name: 'page', width: 320, props: { loading: false }, columns: ['rest', 'busy'] }],
			excuses: {
				// The only hover rule styles the retry button, which exists
				// only after ten seconds of loading, past the moment a cell
				// looks for its control.
				'state:hover': 'The only hover rule styles the retry button, which appears after ten seconds of loading, past the moment a cell looks for its control.'
			}
		}
	},
	PluginCards: {
		props: {
			cards: [
				{
					plugin: 'reading-list',
					title: 'Reading list',
					rows: [
						{ value: '12', text: 'Titles tracked', sub: 'Since Monday', link: '/library' },
						{ value: '4', text: 'Waiting for you', sub: 'Since Friday', link: 'https://example.com/reading' }
					]
				}
			]
		},
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: 'a.fig' },
				{ name: 'focused', focus: true, control: 'a.fig' }
			],
			stateRows: [{ name: 'card', width: 300, columns: ['rest', 'hover', 'focused'] }]
		}
	},
	Popover: {
		props: {
			label: 'More info',
			icon: 'more',
			variant: 'icon',
			align: 'start',
			placement: 'below',
			haspopup: 'menu',
			panelRole: 'menu',
			width: 180,
			portal: false
		},
		variants: [{ name: 'closed' }, { name: 'open', props: { open: true } }],
		snippets: {
			// No control inside the panel, so an open panel never takes focus
			// and two open panels can sit in one table.
			children: {
				html: '<div style="padding:10px 12px;font:13px/1.5 system-ui,sans-serif"><b>Dune: Part Two</b><br /><span style="color:var(--text-muted)">2024 · Science Fiction · Adventure</span></div>'
			}
		},
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.trigger', margin: 24 },
				// The hover lands on the panel itself, whose note draws no
				// hover look, so the cell shows the clean open panel. That
				// keeps the column on desktop only, where the fixed panel fits:
				// on a phone the panel clamps into the narrow viewport and
				// would paint into the next cell. The margin covers the panel
				// below and beside the trigger. The open cell is shot before
				// any press, which closes open panels.
				{ name: 'open', props: { open: true, panelRole: 'none', width: 140 }, pseudo: 'hover', control: '.panel', margin: 120 },
				{ name: 'pressed', press: true, control: '.trigger', margin: 24 },
				{ name: 'focused', focus: true, control: '.trigger', margin: 24 }
			],
			rows: [
				{ name: 'button, above, end', props: { variant: 'button', placement: 'above', align: 'end' } },
				{ name: 'row, listbox, dialog', props: { variant: 'row', haspopup: 'listbox', panelRole: 'dialog' }, width: 200 },
				{ name: 'plain panel, dialog popup', props: { panelRole: 'none', haspopup: 'dialog' } }
			],
			stateRows: [{ name: 'icon', columns: ['rest', 'hover', 'open', 'pressed', 'focused'] }]
		}
	},
	PosterCard: {
		props: {
			title: 'Dune: Part Two',
			href: '/title/693134',
			image: dunePoster,
			subtitle: '2024',
			badges: ['4K'],
			width: '180px',
			kind: 'movie',
			typed: true,
			shape: 'poster',
			// The action button shows on hover, which is the hover state this
			// card really has while reduced motion stills the lift.
			actionOnHover: true
		},
		snippets: {
			action: {
				html: '<button type="button" aria-label="Add to library" style="width:36px;height:36px;border-radius:50%;border:0;background:rgb(255 255 255 / 92%);color:#111;font:600 18px/1 system-ui,sans-serif;cursor:pointer">+</button>'
			}
		},
		variants: [
			{ name: 'movie' },
			{ name: 'in library', props: { owned: { state: 'available', label: 'In library' } } },
			{ name: 'downloading', props: { owned: { state: 'downloading', label: 'Downloading' } } }
		],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.hit' },
				{ name: 'pressed', press: true, control: '.hit' },
				{ name: 'focused', focus: true, control: '.hit' }
			],
			rows: [
				{ name: 'square show', props: { shape: 'square', kind: 'show' } },
				{ name: 'round artist', props: { shape: 'round', kind: 'artist' } },
				{ name: 'episode', props: { kind: 'episode' } }
			],
			stateRows: [{ name: 'movie', columns: ['rest', 'hover', 'pressed', 'focused'] }],
			excuses: {
				// The owned badge and the preview take objects, which the check
				// cannot read as flat values. The gallery shows the owned badges.
				'value:owned=available': 'The owned badge takes an object, which the check cannot read as a flat value. The gallery shows the badge.',
				'value:owned=partial': 'The owned badge takes an object, which the check cannot read as a flat value. The gallery shows the badge.',
				'value:owned=downloading': 'The owned badge takes an object, which the check cannot read as a flat value. The gallery shows the badge.',
				'value:owned=requested': 'The owned badge takes an object, which the check cannot read as a flat value. The gallery shows the badge.',
				'value:owned=declined': 'The owned badge takes an object, which the check cannot read as a flat value. The gallery shows the badge.',
				'value:preview=movie': 'The preview opens a grown card on hover, which no still cell can hold.',
				'value:preview=show': 'The preview opens a grown card on hover, which no still cell can hold.'
			}
		}
	},
	SaveBar: {
		props: { dirty: true, form: 'demo-form', label: 'Save changes' },
		variants: [{ name: 'unsaved' }, { name: 'saving', props: { saving: true } }, { name: 'disabled', props: { disabled: true } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'busy', props: { saving: true } }
			],
			stateRows: [{ name: 'unsaved', width: 340, columns: ['rest', 'disabled', 'busy'] }]
		}
	},
	SettingsCard: {
		props: { title: 'Playback', description: 'How trailers play on a title page.', id: 'demo-playback', advancedName: 'Cache' },
		// A card holds real rows, like the Field the music settings page puts
		// in its card, built from the app's global field classes.
		snippets: {
			children: {
				html: '<div class="field"><label for="sc-quality">Quality</label><select id="sc-quality" class="input"><option>Auto</option><option>High</option></select><span class="hint">Auto picks the best file for the screen.</span></div>'
			},
			advanced: {
				html: '<div class="field"><label for="sc-cache">Cache</label><select id="sc-cache" class="input"><option>Auto</option><option>Always</option></select></div>'
			}
		},
		variants: [{ name: 'plain' }, { name: 'danger', props: { tone: 'danger' } }, { name: 'folds', props: { folds: true } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: 'summary' },
				{ name: 'focused', focus: true, control: '.ui-settings' }
			],
			stateRows: [{ name: 'card', width: 340, columns: ['rest', 'hover', 'focused'] }],
			excuses: {
				// The fold opens on a press and remembers itself per person, so
				// no cell can hold it open.
				'state:open': 'The fold opens on a press and remembers itself per person, so no cell can hold it open.'
			}
		}
	},
	Sheet: {
		props: { title: 'Details', description: 'Dune: Part Two', open: true },
		// The scrim covers the whole window, and on a phone the sheet is a
		// bottom sheet that spans the window width and sits on its bottom edge.
		allow: { edge: 'the scrim covers the whole window and the phone sheet spans the window width on its bottom edge' },
		snippets: {
			// Two season rows from the app's global rows classes. One root
			// element only, as a raw snippet keeps the first.
			children: {
				html: '<ul class="rows" style="list-style:none;margin:0;padding:0 20px;"><li><span class="grow"><b>Season 1</b><br /><small style="color:var(--text-muted);">9 episodes</small></span></li><li><span class="grow"><b>Season 2</b><br /><small style="color:var(--text-muted);">10 episodes</small></span></li></ul>'
			},
			footer: 'Close'
		},
		states: {
			excuses: {
				// The sheet is a modal dialog in the top layer, which no table
				// cell can hold. The gallery shows the open form.
				'state:open': 'The sheet is a modal dialog in the top layer, which no table cell can hold. The gallery shows the open form.',
				'value:size=sm': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:size=md': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:size=lg': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:size=xl': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=auto': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=center': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=bottom': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=top': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=side': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=right': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=full': 'The sheet is a modal dialog in the top layer, which no table cell can hold.',
				'value:placement=drawer': 'The sheet is a modal dialog in the top layer, which no table cell can hold.'
			}
		}
	},
	Shelf: {
		props: {
			title: 'Recently added',
			href: '/library',
			// Three cards fit the row at this item width, so no view cuts one.
			item: '100px',
			items: [
				{ title: 'Dune: Part Two', year: 2024, picture: dunePoster },
				{ title: 'Severance', year: 2022, picture: severancePoster },
				{ title: 'Oppenheimer', year: 2023, picture: oppenheimerPoster }
			]
		},
		// The card snippet renders one poster card per item, sized to the
		// column the shelf gives it.
		snippets: {
			card: (it: { title: string; year: number; picture: string }) =>
				`<div style="width:100%">` +
				`<img src="${it.picture}" alt="" style="display:block;width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:12px" />` +
				`<div style="margin-top:6px;font:600 13px/1.3 system-ui,sans-serif;color:var(--text)">${it.title}</div>` +
				`<div style="font:12px/1.3 system-ui,sans-serif;color:var(--text-muted)">${it.year}</div>` +
				`</div>`
		},
		states: {
			views: 'all',
			columns: [{ name: 'hover', pseudo: 'hover', control: '.all' }],
			stateRows: [{ name: 'row', width: 340, columns: ['rest', 'hover'] }],
			excuses: {
				// Under reduced motion the placeholder paints nothing. The
				// global rule removes its background image, and the part's own
				// background shorthand resets the tint, so the app itself shows
				// no placeholder there. The capture always runs reduced motion.
				'value:placeholder=poster':
					'Under reduced motion the placeholder paints nothing. The global rule removes its background image and the part shorthand resets the tint.',
				'value:placeholder=square':
					'Under reduced motion the placeholder paints nothing. The global rule removes its background image and the part shorthand resets the tint.',
				'value:placeholder=round':
					'Under reduced motion the placeholder paints nothing. The global rule removes its background image and the part shorthand resets the tint.',
				'value:placeholder=wide':
					'Under reduced motion the placeholder paints nothing. The global rule removes its background image and the part shorthand resets the tint.'
			}
		}
	},
	TagInput: {
		// Three chosen tags show as chips, and the tags already in use answer
		// the read the part makes on mount.
		props: { id: 'demo-tags', value: ['Drama', 'Mystery', 'Slow burn'] },
		api: { 'GET /tags': { tags: [{ label: 'Drama' }, { label: 'Mystery' }, { label: 'Slow burn' }, { label: 'Documentary' }] } },
		states: {
			views: 'all',
			columns: [{ name: 'disabled', props: { disabled: true } }],
			rows: [
				{ name: 'three tags', width: 340, props: { value: ['Drama', 'Mystery', 'Slow burn'] } },
				{ name: 'empty', width: 340, props: { value: [] } }
			],
			stateRows: [{ name: 'three tags', width: 340, columns: ['rest', 'disabled'] }],
			excuses: {
				// The suggestion list opens on a click, a typed character or
				// Arrow Down, and no cell can click or type.
				'state:open': 'The suggestion list opens on a click, a typed character or Arrow Down, and no cell can click or type.',
				'state:hover': 'The only hover rule styles an option inside the suggestion list, which no cell can open.',
				'state:chosen': 'The chosen option shows inside the suggestion list, which no cell can open.'
			}
		}
	},
	TitleCast: {
		wide: true,
		props: { titleId: 693134 },
		api: {
			'GET /titles/693134/people': {
				people: [
					{ person: { id: '1190668', name: 'Timothée Chalamet', profile: timothee, known_for: [] }, roles: ['Actor'], characters: ['Paul Atreides'] },
					{ person: { id: '505710', name: 'Zendaya', profile: zendaya, known_for: [] }, roles: ['Actor'], characters: ['Chani'] },
					{ person: { id: '933238', name: 'Rebecca Ferguson', profile: rebecca, known_for: [] }, roles: ['Actor'], characters: ['Jessica'] },
					{ person: { id: '3810', name: 'Javier Bardem', profile: javier, known_for: [] }, roles: ['Actor'], characters: ['Stilgar'] },
					{ person: { id: '16851', name: 'Josh Brolin', profile: josh, known_for: [] }, roles: ['Actor'], characters: ['Gurney Halleck'] },
					{ person: { id: '86654', name: 'Austin Butler', profile: austin, known_for: [] }, roles: ['Actor'], characters: ['Feyd-Rautha'] },
					{ person: { id: '1373737', name: 'Florence Pugh', profile: florence, known_for: [] }, roles: ['Actor'], characters: ['Princess Irulan'] }
				]
			}
		},
		states: {
			excuses: {
				// The busy form is the loading skeleton, which the instant mock
				// answer replaces before any cell is shot.
				'state:busy': 'The busy form is the loading skeleton, which the instant mock answer replaces before any cell is shot.'
			}
		}
	},
	TitleHero: {
		wide: true,
		props: {
			title: 'Dune: Part Two',
			kind: 'movie',
			tmdb: '693134',
			backdrop: duneBackdrop,
			backdrops: [duneBackdrop, duneBackdrop2],
			poster: dunePoster,
			logo: duneLogo,
			meta: ['2024', '2 hr 47 min', 'Science Fiction', 'Adventure'],
			certification: 'PG-13',
			score: 8.1,
			badges: ['4K'],
			status: 'in_library',
			tagline: 'Long live the fighters.',
			description:
				'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.'
		},
		snippets: {
			actions: {
				html: '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><a href="/title/693134" style="display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:12px;background:#fff;color:#111;font:600 16px/1 system-ui,sans-serif;text-decoration:none">More info</a></div>'
			}
		},
		api: {
			'GET /settings/ui': settingsUI,
			'GET /wiki/movie/693134': { badges: [], awards: [], bio: null },
			'GET /wiki/show/95396': { badges: [], awards: [], bio: null },
			'GET /extras/movie/693134': { backgrounds: [], scores: [] },
			'GET /extras/show/95396': { backgrounds: [], scores: [] },
			'GET /metadata/movie/693134': duneMeta,
			'GET /metadata/show/95396': severanceMeta
		},
		states: {
			views: 'all',
			rows: [
				{ name: 'movie', width: 340, props: { kind: 'movie', tmdb: '693134' } },
				{
					name: 'show',
					width: 340,
					props: {
						kind: 'show',
						tmdb: '95396',
						title: 'Severance',
						backdrop: severanceBackdrop,
						backdrops: [severanceBackdrop, severanceBackdrop2],
						poster: severancePoster,
						logo: severanceLogo,
						meta: ['2022', 'Drama', 'Mystery'],
						certification: 'TV-MA',
						score: 8.4,
						tagline: "There's more to work than life.",
						description: 'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives.'
					}
				}
			]
		}
	},
	TitleInfoMenu: {
		// The trigger is a glass button on a picture, and the menu opens on a
		// press, so the capture presses it. On a phone the menu opens as a
		// bottom sheet over a scrim that fills the window.
		allow: { phone: { edge: 'the phone menu is a bottom sheet over a scrim that fills the window' } },
		backdrop: true,
		press: 'button',
		props: {
			titleId: 693134,
			askers: [{ id: 1, name: 'Casey Jones', asked_at: '2026-12-20T10:00:00Z', me: false }],
			items: [{ label: 'Report', icon: 'alert' }],
			label: 'Info',
			search: true
		},
		api: {
			'GET /titles/693134/keep': { keep: false, leaves_at: null },
			'GET /titles/693134/search-outcome': {
				empty: true,
				at: '2026-12-27T09:00:00Z',
				sources: [{ id: 1, name: 'Harbour Search', why: 'rate_limited' }]
			}
		},
		states: {
			views: 'all',
			columns: [{ name: 'focused', focus: true, control: '.trigger', margin: 24 }],
			stateRows: [{ name: 'trigger', backdrop: true, columns: ['rest', 'focused'] }]
		}
	},
	TitleReviews: {
		props: { kind: 'movie', tmdb: '693134' },
		api: {
			'GET /metadata/movie/693134/reviews': duneReviews,
			'GET /metadata/show/95396/reviews': severanceReviews
		},
		states: {
			views: 'all',
			columns: [{ name: 'hover', pseudo: 'hover', control: '.rcard.review' }],
			rows: [{ name: 'show', width: 340, props: { kind: 'show', tmdb: '95396' } }],
			stateRows: [{ name: 'movie', width: 340, props: { kind: 'movie', tmdb: '693134' }, columns: ['rest', 'hover'] }],
			excuses: {
				// The busy mark sits on the more-reviews button while a page is
				// in flight, and the mock answers at once.
				'state:busy': 'The busy mark sits on the more-reviews button while a page travels, and the mock answers at once.',
				// The pressed pill follows the answer's own source, which one
				// fixture answer sets the same in every cell.
				'state:chosen': 'The pressed pill follows the answer source, which one fixture answer sets the same in every cell.'
			}
		}
	},
	TitleRows: {
		// The rows under a title take the width the page gives them.
		wide: true,
		props: { kind: 'movie', tmdb: '693134' },
		api: {
			'GET /metadata/movie/693134': {
				...duneMeta,
				streaming: [
					{ id: 1825, name: 'HBO Max Amazon Channel' },
					{ id: 2528, name: 'YouTube TV' },
					{ id: 363, name: 'TNT' }
				],
				similar: [
					{ tmdb_id: '438631', kind: 'movie', name: 'Dune', year: 2021, poster: duneOldPoster, backdrop: duneOldBackdrop },
					{ tmdb_id: '1170608', kind: 'movie', name: 'Dune: Part Three', year: 2026, poster: dunePartThreePoster },
					{ tmdb_id: '841', kind: 'movie', name: 'Dune', year: 1984, poster: dune1984Poster },
					{ tmdb_id: '412656', kind: 'movie', name: 'Chaos Walking', year: 2021, poster: chaosWalkingPoster }
				],
				collection: {
					name: 'Dune Collection',
					parts: [
						{ tmdb_id: '438631', kind: 'movie', name: 'Dune', year: 2021, poster: duneOldPoster, backdrop: duneOldBackdrop },
						{ tmdb_id: '693134', kind: 'movie', name: 'Dune: Part Two', year: 2024, poster: dunePoster, backdrop: duneBackdrop },
						{ tmdb_id: '1170608', kind: 'movie', name: 'Dune: Part Three', year: 2026, poster: dunePartThreePoster }
					]
				}
			},
			'GET /metadata/movie/693134/reviews': duneReviews,
			'GET /metadata/movie/693134/more-from': { items: [] },
			'GET /settings/ui': settingsUI
		},
		states: {
			excuses: {
				// The busy mark sits on the ask button while a request travels,
				// and the mock answers at once.
				'state:busy': 'The busy mark sits on the ask button while a request travels, and the mock answers at once.'
			}
		}
	},
	TrailerPlayer: {
		// The player fills its box and plays a test clip the repo already
		// carries, so the picture shows a playing trailer with its controls
		// and no request leaves this machine. No real trailer file can be
		// stored here, so the clip stays the repo's own test file.
		box: { width: 640, height: 360 },
		props: {
			sources: [{ kind: 'direct', url: '/app/backend/internal/mediafiles/testdata/intact.webm' }],
			title: 'Dune: Part Two trailer',
			controls: true,
			pausable: true
		},
		states: {
			excuses: {
				// The player fills a sized box, which a table cell does not
				// give it, so no cell can hold it. The gallery shows the playing form.
				'state:focused': 'The player fills a sized box, which a table cell does not give it. The gallery shows the playing form.'
			}
		}
	},
	WideCard: {
		props: {
			title: 'Dune: Part Two',
			href: '/title/693134',
			image: duneBackdrop,
			poster: dunePoster,
			subtitle: '2024',
			meta: 'Science Fiction · Adventure',
			badges: ['4K'],
			width: '260px',
			kind: 'movie',
			typed: true,
			badgesAt: 'top'
		},
		variants: [{ name: 'movie' }, { name: 'badges below', props: { badgesAt: 'bottom' } }],
		states: {
			views: 'all',
			columns: [
				{ name: 'pressed', press: true, control: '.hit' },
				{ name: 'focused', focus: true, control: '.hit' }
			],
			rows: [
				{ name: 'badges below', props: { badgesAt: 'bottom' } },
				{ name: 'show', props: { kind: 'show' } },
				{ name: 'artist', props: { kind: 'artist' } },
				{ name: 'episode', props: { kind: 'episode' } }
			],
			stateRows: [{ name: 'movie', columns: ['rest', 'pressed', 'focused'] }],
			excuses: {
				// The only hover rule sits inside a no-preference motion query,
				// which the capture's reduced motion turns off, so no still
				// cell can show the lift.
				'state:hover': 'The only hover rule sits inside a motion query that reduced motion turns off, so no still cell can show the lift.',
				'value:growContext=house': 'The context line takes an object, which the check cannot read as a flat value.',
				'value:growContext=why': 'The context line takes an object, which the check cannot read as a flat value.',
				'value:preview=movie': 'The preview opens a grown card on hover, which no still cell can hold.',
				'value:preview=show': 'The preview opens a grown card on hover, which no still cell can hold.'
			}
		}
	}
};
