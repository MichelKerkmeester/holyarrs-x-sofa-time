// Sample content for the molecule parts. The titles and people are real public
// works, and their pictures are the public poster and profile images of those
// works, kept as local files under design-system/preview/art so a capture never
// asks the outside. Everything that could belong to an owner (accounts,
// folders, servers) is invented.

const switchOn = '<label class="switch"><input type="checkbox" checked /><span class="sw" aria-hidden="true"></span></label>';
const switchOff = '<label class="switch"><input type="checkbox" /><span class="sw" aria-hidden="true"></span></label>';

const addItems = [
	{ id: 'movies', icon: 'film', title: 'Movies', body: 'Films in your library' },
	{ id: 'shows', icon: 'tv', title: 'Shows', body: 'Episodes and their seasons' }
];
// The open column carries the same items with one row expanded, because the
// expanded flag lives on the item, not on the part.
const addItemsOpen = [
	{ id: 'movies', icon: 'film', title: 'Movies', body: 'Films in your library', expanded: true },
	{ id: 'shows', icon: 'tv', title: 'Shows', body: 'Episodes and their seasons' }
];

const viewOptions = [
	{ value: 'grid', label: 'Grid' },
	{ value: 'list', label: 'List' }
];

const filterOptions = [
	{ value: 'all', label: 'All' },
	{ value: 'failed', label: 'Failed' },
	{ value: 'imported', label: 'Imported' },
	{ value: 'progress', label: 'In progress' },
	{ value: 'done', label: 'Done' }
];

const tabItems = [
	{ v: 'overview', label: 'Overview' },
	{ v: 'library', label: 'Library' },
	{ v: 'history', label: 'History' },
	{ v: 'settings', label: 'Settings' }
];

const versionRows = [
	{
		id: 1,
		name: '1080p',
		mainTag: true,
		chip: 'Any',
		facts: [
			['Rules', 'Any'],
			['Edition', '1080p'],
			['Audio', 'Any'],
			['Folder', 'Movies']
		]
	},
	{
		id: 2,
		name: '720p',
		chip: 'Any',
		facts: [
			['Rules', 'Any'],
			['Edition', '720p'],
			['Folder', 'Movies']
		]
	}
];

export default {
	AddChoices: {
		props: {
			label: 'Add to',
			items: addItems
		},
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.row' },
				{ name: 'focused', focus: true, control: '.row' },
				{ name: 'open', props: { items: addItemsOpen } }
			],
			// The cells are whole option rows, so the states sit in two rows
			// to keep the sheet narrow enough to read.
			stateRows: [
				{ name: 'rows', columns: ['rest', 'hover', 'focused'] },
				{ name: 'rows, open', columns: ['rest', 'open'] }
			],
			excuses: {
				// The pressed look is the CSS :active scale on a row. The table
				// proves a press by the data-pressed flag of the shared press
				// action, and this part draws its press with :active alone.
				'state:pressed':
					'The pressed look is the :active scale on a row. The table proves a press by the data-pressed flag of the shared press action, and this part sets no such flag.'
			}
		}
	},
	CardBadges: {
		// The marks sit over card art, so the box carries the made-up art and
		// the marks land on its corners the way a card corner carries them.
		box: { width: 180, height: 270, art: true },
		props: {
			owned: { state: 'available', label: 'In library' },
			fresh: { kind: 'new_episode', text: 'New episode' }
		},
		states: {
			// The marks draw absolute over a card's art and the part has no
			// positioned root of its own, so a table cell cannot hold them:
			// they would land on the window instead of a card. The gallery
			// shows them on the made-up card.
			excuses: {
				'value:size=sm':
					'The marks sit absolute over card art, and a table cell holds no card box for them. The gallery shows the md marks on the made-up card.',
				'value:size=md':
					'The marks sit absolute over card art, and a table cell holds no card box for them. The gallery shows the md marks on the made-up card.'
			}
		}
	},
	Chip: {
		props: { label: 'Drama' },
		variants: [
			{ name: 'chosen', props: { selected: true } },
			{ name: 'not chosen', props: { selected: false } }
		],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover' },
				{ name: 'pressed', press: true, control: '.main' },
				{ name: 'focused', focus: true, control: '.main' },
				{ name: 'chosen', props: { selected: true } }
			],
			rows: [
				{ name: 'excluded', props: { excluded: true } },
				{ name: 'with count and note', props: { count: 3, note: '4K' } }
			],
			stateRows: [{ name: 'chip', columns: ['rest', 'hover', 'pressed', 'focused', 'chosen'] }]
		}
	},
	ChoiceBar: {
		props: {
			options: viewOptions,
			value: 'grid',
			label: 'View'
		},
		states: {
			views: 'all',
			columns: [
				// The first pill is the picked one, and the hover look skips
				// it, so the columns point at the second pill.
				{ name: 'hover', pseudo: 'hover', control: '.seg > button:nth-of-type(2)' },
				{ name: 'focused', focus: true, control: '.seg > button:nth-of-type(2)' },
				{ name: 'chosen', props: { value: 'list' } }
			],
			rows: [
				{ name: 'fit', props: { fit: true } },
				{
					name: 'with custom',
					props: { moreOn: true },
					snippets: { more: { html: '<button type="button" class="trigger">Custom</button>' } }
				}
			],
			stateRows: [{ name: 'bar', columns: ['rest', 'hover', 'focused', 'chosen'] }],
			excuses: {
				'state:disabled': 'A disabled bar changes only the cursor, which a picture cannot show.'
			}
		}
	},
	EmptyState: {
		props: {
			icon: 'info',
			title: 'Nothing here yet',
			text: 'Add your first item to see it here.',
			action: { label: 'Add item' }
		},
		// The action button is the whole call to act here, so the slot that
		// sits beside it stays empty instead of holding filler text.
		snippets: { children: { html: '<span></span>' } },
		// The page flag only lifts the title to the page heading, which no
		// picture can show, so the gallery keeps the two visible forms.
		variants: [{ name: 'default' }, { name: 'compact', props: { compact: true } }]
	},
	FilterChips: {
		// A full row of chips, the way a page toolbar carries them, so no
		// view keeps an empty half beside the pills.
		props: {
			options: filterOptions,
			value: 'all',
			label: 'Filter'
		},
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: '.group button' },
				{ name: 'focused', focus: true, control: '.group button' },
				{ name: 'chosen', props: { value: 'failed' } }
			],
			stateRows: [{ name: 'chips', columns: ['rest', 'hover', 'focused', 'chosen'] }]
		}
	},
	FolderSeen: {
		props: { path: '/media/Movies' },
		api: { 'POST /migrate/folders': { folders: [{}, {}, {}] } }
	},
	FollowButton: {
		// The bell is a glass button on a picture, so the fixture draws one.
		// Each row reads its follow state from the answer its own target
		// gets, so the api map holds one answer per target.
		props: { kind: 'movie', tmdb: '693134' },
		backdrop: true,
		api: {
			'GET /metadata/movie/693134/follow': { following: false },
			'GET /metadata/movie/550/follow': { following: true },
			'GET /metadata/show/95396/follow': { following: false },
			'GET /titles/7/follow': { following: true }
		},
		states: {
			views: 'modes',
			rows: [
				{ name: 'movie', props: { kind: 'movie', tmdb: '693134' }, backdrop: true },
				{ name: 'movie, followed', props: { kind: 'movie', tmdb: '550' }, backdrop: true },
				{ name: 'show', props: { kind: 'show', tmdb: '95396' }, backdrop: true },
				{ name: 'artist', props: { kind: 'artist', titleId: 7 }, backdrop: true }
			],
			excuses: {
				'state:busy':
					'The busy look lasts only while the follow request runs. No prop starts the request, and a cell is shot at rest.'
			}
		}
	},
	FormActions: {
		// A note on the left and the buttons on the right. On a phone the row
		// wraps, so the note takes the first line and the buttons the second.
		// The note stays short: a table cell is measured at its widest line,
		// and a long note pushes that line past the phone view.
		props: { save: 'Save changes', form: 'demo-form', cancelLabel: 'Cancel', oncancel: () => {} },
		snippets: {
			start: { html: '<span style="color:var(--text-muted);font:14px system-ui,sans-serif">Draft saved</span>' },
			children: { html: '<span></span>' }
		},
		states: {
			views: 'all',
			columns: [
				{ name: 'busy', props: { busy: true } },
				{ name: 'disabled', props: { disabled: true } }
			],
			rows: [{ name: 'danger', props: { danger: true } }],
			stateRows: [{ name: 'actions', columns: ['rest', 'busy', 'disabled'] }]
		}
	},
	LibrarySection: {
		snippets: { children: 'Recently added' },
		states: {
			views: 'modes',
			columns: [{ name: 'focused', focus: true, control: 'summary' }],
			stateRows: [{ name: 'section', columns: ['rest', 'focused'] }],
			excuses: {
				'state:open':
					'The fold starts open and closes on a press of its summary. A table cell cannot press it, so only the open form shows.'
			}
		}
	},
	LoadError: {
		props: { hasData: false },
		states: {
			views: 'modes',
			columns: [{ name: 'busy', props: { busy: true } }],
			rows: [
				{ name: 'inline', props: { hasData: true } },
				{ name: 'network', props: { network: true } }
			],
			stateRows: [{ name: 'full', columns: ['rest', 'busy'] }]
		}
	},
	MoreOptions: {
		snippets: { children: 'More' },
		states: {
			views: 'modes',
			columns: [{ name: 'hover', pseudo: 'hover', control: 'summary' }],
			stateRows: [{ name: 'options', columns: ['rest', 'hover'] }],
			excuses: {
				'state:open':
					'The body opens on a press of the summary. A table cell cannot press it, so only the closed form shows.'
			}
		}
	},
	PageHeader: {
		props: { title: 'Library' },
		snippets: { actions: 'Sort' },
		states: {
			views: 'modes',
			rows: [
				{ name: 'large', props: { size: 'large' } },
				{ name: 'title1', props: { size: 'title1' } },
				{ name: 'with subtitle', props: { size: 'large', subtitle: 'Films and shows in one place' } }
			]
		}
	},
	PersonCircle: {
		// A real person with the public profile picture, kept as a local file
		// so the capture never asks the outside.
		props: {
			name: 'Timothée Chalamet',
			role: 'Paul Atreides',
			href: '/people/1190668',
			image: '/design-system/preview/art/timothee-chalamet.jpg'
		},
		states: {
			views: 'modes',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: 'a' },
				{ name: 'focused', focus: true, control: 'a' },
				{ name: 'pressed', press: true, control: 'a' }
			],
			// Without a link the part asks no wiki for a backup photo, so the
			// row keeps the initials the placeholder draws.
			rows: [{ name: 'initials', props: { image: null, href: '' } }],
			stateRows: [{ name: 'link', columns: ['rest', 'hover', 'focused', 'pressed'] }],
			excuses: {
				'state:busy':
					'The busy look shows only while the picture loads, and the local file lands long before a cell is shot.'
			}
		}
	},
	RatingsStrip: {
		// The strip draws white text for a picture, so the fixture draws one.
		props: {
			scores: [
				{ source: 'imdb', value: 8.5, max: 10, votes: 1500000 },
				{ source: 'rt_critics', value: 92, max: 100 }
			]
		},
		backdrop: true,
		states: {
			views: 'modes',
			rows: [
				{ name: 'with scores', backdrop: true },
				// With no scores the part draws nothing, so the row shows the
				// bare picture the strip would sit on.
				{ name: 'no scores', props: { scores: [] }, backdrop: true }
			]
		}
	},
	SegmentedControl: {
		props: {
			options: viewOptions,
			value: 'grid',
			label: 'View',
			size: 'md'
		},
		states: {
			views: 'all',
			columns: [
				// The first segment is the picked one, and the hover look skips
				// it, so the columns point at the second segment.
				{ name: 'hover', pseudo: 'hover', control: '.ui-seg button:nth-of-type(2)' },
				{ name: 'focused', focus: true, control: '.ui-seg button:nth-of-type(2)' },
				{ name: 'chosen', props: { value: 'list' } },
				{
					name: 'disabled',
					props: {
						options: [
							{ value: 'grid', label: 'Grid' },
							{ value: 'list', label: 'List', disabled: true }
						]
					}
				}
			],
			rows: [
				{ name: 'sm', props: { size: 'sm' } },
				{
					name: 'wrap',
					props: {
						wrap: true,
						options: [
							{ value: 'grid', label: 'Grid' },
							{ value: 'list', label: 'List' },
							{ value: 'posters', label: 'Posters' },
							{ value: 'backdrops', label: 'Backdrops' },
							{ value: 'compact', label: 'Compact' }
						]
					}
				},
				{ name: 'fit', props: { fit: true } }
			],
			// The cells are whole bars, so the states sit in two rows to keep
			// the sheet narrow enough to read.
			stateRows: [
				{ name: 'bar', columns: ['rest', 'hover', 'focused', 'chosen'] },
				{ name: 'bar, disabled segment', columns: ['rest', 'disabled'] }
			]
		}
	},
	SettingGroup: {
		props: { label: 'Downloader' },
		// A group holds real rows, like the Field the downloaders settings
		// page puts inside its group, not bare text.
		snippets: {
			children: { html: '<div class="field"><label for="sg-name">Name</label><input id="sg-name" class="input" value="My downloader" /></div>' }
		}
	},
	SettingPick: {
		props: {
			label: 'Quality',
			text: 'Auto',
			items: [{ label: 'Auto' }, { label: 'High' }]
		},
		states: {
			views: 'all',
			columns: [{ name: 'hover', pseudo: 'hover', control: '.trigger' }],
			// The row asks for a width: the pick caps itself at 55 percent of
			// its parent, and a shrink-wrapped cell would squeeze the label out.
			stateRows: [{ name: 'pick', columns: ['rest', 'hover'], width: 150 }],
			excuses: {
				'state:open':
					'The choices open on a press of the trigger. SettingPick gives its menu no open prop, and a table cell cannot press the trigger, so only the closed form shows.'
			}
		}
	},
	SettingRow: {
		props: { label: 'Autoplay', tip: 'Play trailers on hover', dir: 'auto' },
		// The control is the app's own switch: a checkbox and its track.
		snippets: { children: { html: switchOn } },
		variants: [
			{
				name: 'switch on',
				snippets: { children: { html: switchOn } }
			},
			{
				name: 'switch off',
				snippets: { children: { html: switchOff } }
			}
		],
		states: {
			views: 'modes',
			columns: [
				{ name: 'hover', pseudo: 'hover', control: 'button' },
				{ name: 'focused', focus: true, control: 'button' },
				{ name: 'disabled', props: { disabled: true } }
			],
			rows: [
				// The dir values show on a tip that holds a path, where the
				// direction changes what the reader sees. The label stays long
				// and the tip short, so the right-to-left tip visibly moves to
				// the other side of the text column.
				{
					name: 'ltr',
					props: { dir: 'ltr', label: 'Autoplay trailers when a title page opens', tip: 'Saved to /media/Movies' }
				},
				{
					name: 'rtl',
					props: { dir: 'rtl', label: 'Autoplay trailers when a title page opens', tip: 'Saved to /media/Movies' }
				},
				{ name: 'wrapped tip', props: { tipWrap: true, tip: 'Play trailers on hover, and keep the sound low when another title plays' } },
				{ name: 'stacked', props: { stack: true } },
				{ name: 'danger', props: { danger: true } }
			],
			// The cells are whole rows, so the states sit in two rows to keep
			// the sheet narrow enough to read.
			stateRows: [
				{ name: 'row', columns: ['rest', 'hover', 'focused'] },
				{ name: 'row, disabled', columns: ['rest', 'disabled'] }
			]
		}
	},
	SettingsGroup: {
		props: { title: 'Downloads' },
		// The rows of a title's Settings tab are SettingRow components, and
		// their styles are scoped to that component, so snippet HTML cannot
		// wear them. The rows here carry the same layout inline, and the
		// switch is the app's own global one. One root element only: a raw
		// snippet keeps the first root and drops the rest.
		snippets: {
			children: {
				html: '<div><div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 20px;"><span style="display:grid;gap:3px;"><b style="font:600 15px/1.2 var(--font-ui);">Keep up to date</b><small style="color:var(--text-muted);font:500 13px/1.3 var(--font-ui);">New episodes are added on their own</small></span><label class="switch"><input type="checkbox" checked /><span class="sw" aria-hidden="true"></span></label></div><div style="display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 20px;box-shadow:inset 0 .5px 0 color-mix(in srgb, var(--text) 10%, transparent);"><span style="display:grid;gap:3px;"><b style="font:600 15px/1.2 var(--font-ui);">Refresh details</b><small style="color:var(--text-muted);font:500 13px/1.3 var(--font-ui);">Ask for new albums and tracks</small></span><span style="color:var(--accent-text);font:600 14px/1 var(--font-ui);">Refresh</span></div></div>'
			}
		},
		variants: [{ name: 'downloads' }, { name: 'danger', props: { danger: true, title: '' } }]
	},
	SettingsLinks: {
		props: {
			links: [
				{ href: '/settings/account', label: 'Account', note: 'Name and sign-in' },
				{ href: '/settings/library', label: 'Library', note: 'Folders and scanning' }
			]
		},
		states: {
			views: 'modes',
			columns: [{ name: 'hover', pseudo: 'hover', control: 'a' }],
			rows: [
				{
					name: 'with ok chip',
					props: {
						links: [
							{ href: '/settings/account', label: 'Account', note: 'Name and sign-in', tone: 'ok' },
							{ href: '/settings/library', label: 'Library', note: 'Folders and scanning' }
						]
					}
				},
				{
					name: 'with wait chip',
					props: {
						links: [
							{ href: '/settings/account', label: 'Account', note: 'Name and sign-in', tone: 'wait' },
							{ href: '/settings/library', label: 'Library', note: 'Folders and scanning' }
						]
					}
				},
				{
					name: 'with problem chip',
					props: {
						links: [
							{ href: '/settings/account', label: 'Account', note: 'Name and sign-in', tone: 'fail' },
							{ href: '/settings/library', label: 'Library', note: 'Folders and scanning' }
						]
					}
				}
			],
			stateRows: [{ name: 'links', columns: ['rest', 'hover'] }]
		}
	},
	StatusCard: {
		// A real film for the title, with invented facts about the copy.
		props: {
			kind: 'have',
			title: 'Dune: Part Two',
			sub: 'In your library',
			facts: [
				{ k: 'edition', v: '1080p' },
				{ k: 'audio', v: 'Any' }
			]
		},
		snippets: { children: 'Checked on their own every night' },
		states: {
			views: 'all',
			rows: [
				{ name: 'have', props: { kind: 'have' } },
				{ name: 'downloading', props: { kind: 'downloading', sub: 'Downloading now', pct: 42 } },
				{ name: 'failed', props: { kind: 'failed', warn: 'The download failed.' } },
				{ name: 'missing', props: { kind: 'missing', sub: 'Not in your library' } }
			]
		}
	},
	StatusLabel: {
		// Every look the label's own styles define, with its words.
		variants: [
			{ name: 'have', props: { tone: 'have' }, snippets: { children: 'Have' } },
			{ name: 'downloading', props: { tone: 'downloading' }, snippets: { children: 'Downloading' } },
			{ name: 'failed', props: { tone: 'failed' }, snippets: { children: 'Failed' } },
			{ name: 'not out yet', props: { tone: 'future' }, snippets: { children: 'Not out yet' } },
			{ name: 'missing', props: { tone: 'missing' }, snippets: { children: 'Missing' } }
		]
	},
	StatusPill: {
		props: { kind: 'in_library', on: 'surface' },
		// Every kind the pill names, each with its own words.
		variants: [
			{ name: 'in_library', props: { kind: 'in_library' } },
			{ name: 'downloading', props: { kind: 'downloading', percent: 42 } },
			{ name: 'missing', props: { kind: 'missing' } },
			{ name: 'requested', props: { kind: 'requested' } },
			{ name: 'approved', props: { kind: 'approved' } },
			{ name: 'turned_down', props: { kind: 'turned_down' } },
			{ name: 'failed', props: { kind: 'failed' } },
			{ name: 'coming_soon', props: { kind: 'coming_soon' } }
		],
		states: {
			views: 'modes',
			rows: [
				{ name: 'in_library', props: { kind: 'in_library' } },
				{ name: 'downloading', props: { kind: 'downloading', percent: 42 } },
				{ name: 'missing', props: { kind: 'missing' } },
				{ name: 'requested', props: { kind: 'requested' } },
				{ name: 'approved', props: { kind: 'approved' } },
				{ name: 'turned_down', props: { kind: 'turned_down' } },
				{ name: 'failed', props: { kind: 'failed' } },
				{ name: 'coming_soon', props: { kind: 'coming_soon' } },
				// Over art the pill switches to the frosted art pill, so those
				// rows draw their own picture.
				{ name: 'on art', props: { kind: 'in_library', on: 'art' }, backdrop: true },
				{ name: 'on art, downloading', props: { kind: 'downloading', on: 'art', percent: 42 }, backdrop: true },
				{ name: 'compact', props: { kind: 'in_library', compact: true } }
			]
		}
	},
	TitleSection: {
		props: { id: 'cast', title: 'Cast' },
		snippets: { children: 'The people in it' },
		states: {
			// On a phone the section is a fold, and the primary flag opens it,
			// so the two rows show the open and the closed fold there.
			views: 'all',
			rows: [
				{ name: 'primary', props: { primary: true } },
				{ name: 'standard', props: { primary: false } }
			],
			excuses: {
				'state:focused':
					'The focus ring sits on the summary of the phone fold. A column renders in every view, and the desktop section has no summary to focus, so no cell can hold the ring.'
			}
		}
	},
	TitleTabs: {
		props: {
			tabs: tabItems,
			value: 'overview'
		},
		states: {
			views: 'all',
			columns: [
				// The first tab is the open one, and its hover look is already
				// on, so the columns point at the second tab.
				{ name: 'hover', pseudo: 'hover', control: 'button:nth-of-type(2)' },
				{ name: 'focused', focus: true, control: 'button:nth-of-type(2)' },
				{ name: 'chosen', props: { value: 'library' } }
			],
			// The alert chip of a tab is left out: with the four tabs of a
			// title page it widens the row past the phone view, and a set
			// width would cut the desktop row instead.
			rows: [
				{
					name: 'with count',
					props: {
						tabs: [
							{ v: 'overview', label: 'Overview' },
							{ v: 'library', label: 'Library', count: 3 },
							{ v: 'history', label: 'History' },
							{ v: 'settings', label: 'Settings' }
						]
					}
				}
			],
			// The cells are whole tab rows, so the states sit in two rows to
			// keep the sheet narrow enough to read.
			stateRows: [
				{ name: 'tabs', columns: ['rest', 'hover', 'focused'] },
				{ name: 'tabs, chosen', columns: ['rest', 'chosen'] }
			]
		}
	},
	VersionRoutingFields: {
		props: { id: 'demo' },
		api: { 'GET /downloaders': { downloaders: [{ id: 1, name: 'Main' }] } }
	},
	VersionRows: {
		props: {
			id: 'demo',
			rows: versionRows
		},
		// The gallery opens the first row, so the picture shows what an open
		// row holds, and crops to the rows so no view keeps an empty half.
		press: '.vrow summary',
		crop: '.vrows',
		states: {
			views: 'modes',
			columns: [{ name: 'focused', focus: true, control: 'summary' }],
			stateRows: [{ name: 'rows', columns: ['rest', 'focused'] }],
			excuses: {
				'state:open':
					'An open row shows in the gallery picture, which presses a row open. A table cell mounts every row closed and cannot press one.'
			}
		}
	}
};
