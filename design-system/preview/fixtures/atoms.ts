// Sample content for the atom parts. The titles and people are real public
// works, and their pictures are the public poster and profile images of
// those works, kept as local files under design-system/preview/art so a
// capture never asks the outside. Everything that could belong to an owner
// (accounts, folders, servers) is invented.

const art = (a: string, b: string, w = 200, h = 300) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${w * 0.7}" cy="${h * 0.3}" r="${w * 0.22}" fill="rgba(255,255,255,.18)"/></svg>`)}`;

export default {
	ActionButton: {
		// A glass button belongs on a picture, so the fixture draws one.
		props: { icon: 'plus', label: 'Add to library' },
		backdrop: true,
		variants: [
			{ name: 'round' },
			{ name: 'pill', props: { pill: true } },
			{ name: 'primary', props: { primary: true } }
		],
		states: {
			views: 'all',
			columns: [
				// The hover label opens outside the button, so these columns
				// keep room for it on every side.
				{ name: 'hover', pseudo: 'hover', margin: 48 },
				{ name: 'pressed', press: true },
				{ name: 'focused', focus: true, margin: 48 },
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'busy', props: { busy: true } },
				{ name: 'chosen', props: { pressed: true } }
			],
			rows: [
				{ name: 'below', props: { tipAt: 'below' }, backdrop: true },
				{ name: 'above-start', props: { tipAt: 'above-start' }, backdrop: true }
			],
			stateRows: [
				// The tip opens outside the button, so the columns that show
				// it sit in their own row: its margin would widen every cell
				// of a shared row past a readable width.
				{ name: 'round', props: { tipAt: 'below' }, backdrop: true, columns: ['rest', 'chosen'] },
				{ name: 'round, tip', props: { tipAt: 'below' }, backdrop: true, columns: ['rest', 'hover', 'pressed', 'focused'] },
				{ name: 'pill', props: { pill: true }, backdrop: true, columns: ['rest', 'disabled', 'busy'] }
			]
		}
	},
	AdminLinkButton: {
		props: { href: '/settings' },
		snippets: { children: 'Open settings' },
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover' },
				{ name: 'pressed', press: true },
				{ name: 'focused', focus: true }
			],
			rows: [
				{ name: 'primary', props: { variant: 'primary', size: 'md' } },
				{ name: 'secondary', props: { variant: 'secondary', size: 'md' } },
				{ name: 'plain', props: { variant: 'plain', size: 'md' } },
				{ name: 'destructive', props: { variant: 'destructive', size: 'md' } },
				{ name: 'large', props: { variant: 'secondary', size: 'lg' } },
				{ name: 'small', props: { variant: 'secondary', size: 'sm' } }
			],
			stateRows: [{ name: 'secondary', props: { variant: 'secondary', size: 'md' }, columns: ['rest', 'hover', 'pressed', 'focused'] }]
		}
	},
	ArtPill: {
		props: { text: '4K' },
		states: {
			// The pill is frosted for artwork, so every row draws a picture.
			// The tone colors the glyph, so each row carries one.
			views: 'modes',
			rows: [
				{ name: 'plain', props: { tone: 'plain', icon: 'check' }, backdrop: true },
				{ name: 'ok', props: { tone: 'ok', icon: 'check' }, backdrop: true },
				{ name: 'info', props: { tone: 'info', icon: 'check' }, backdrop: true },
				{ name: 'wait', props: { tone: 'wait', icon: 'check' }, backdrop: true },
				{ name: 'fail', props: { tone: 'fail', icon: 'check' }, backdrop: true },
				{ name: 'compact', props: { compact: true, icon: 'check' }, backdrop: true }
			]
		}
	},
	ArtPlaceholder: {
		// Inline mode puts the tile in normal flow with its own size, so the
		// preview box has a shape to crop. The absolute default fills a parent
		// the preview does not provide.
		props: { name: 'Dune: Part Two', inline: true, size: '96px', shape: 'poster' },
		states: {
			views: 'modes',
			columns: [{ name: 'busy', props: { loading: true } }],
			rows: [
				{ name: 'circle', props: { shape: 'circle' } },
				{ name: 'square', props: { shape: 'square' } },
				{ name: 'poster', props: { shape: 'poster' } },
				{ name: 'wide', props: { shape: 'wide' } }
			],
			stateRows: [{ name: 'poster', props: { shape: 'poster' }, columns: ['rest', 'busy'] }]
		}
	},
	Avatar: {
		// The forms the code has: a picture, the generated initials, and the
		// bare mark with no circle behind it.
		props: { name: 'Timothée Chalamet' },
		variants: [
			{ name: 'picture', props: { src: '/design-system/preview/art/timothee-chalamet.jpg', size: 44 } },
			{ name: 'initials', props: { size: 44 } },
			{ name: 'initials small', props: { size: 20 } },
			{ name: 'bare', props: { src: '/design-system/preview/art/timothee-chalamet.jpg', size: 44, bare: true } }
		]
	},
	Badge: {
		props: { label: 'New' },
		variants: [
			{ name: 'surface', props: { on: 'surface' } },
			{ name: 'art', props: { on: 'art' } }
		],
		states: {
			views: 'modes',
			rows: [
				{ name: 'surface', props: { on: 'surface' } },
				{ name: 'art', props: { on: 'art' }, backdrop: true }
			]
		}
	},
	BrandMark: {
		states: {
			// The at values place a person's own decoration, drawn from theme
			// variables. The preview sets no theme decoration, so no table can
			// show the difference.
			excuses: {
				'value:at=sidebar': 'The decoration shows only when a theme sets one, and the preview sets none.',
				'value:at=loading': 'The decoration shows only when a theme sets one, and the preview sets none.',
				'value:at=always': 'The decoration shows only when a theme sets one, and the preview sets none.'
			}
		}
	},
	Button: {
		snippets: { children: 'Get it' },
		variants: [
			{ name: 'primary', props: { variant: 'primary' } },
			{ name: 'secondary', props: { variant: 'secondary' } },
			{ name: 'plain', props: { variant: 'plain' } },
			{ name: 'destructive', props: { variant: 'destructive' } },
			{ name: 'disabled', props: { variant: 'secondary', disabled: true } },
			{ name: 'busy', props: { variant: 'primary', busy: true } }
		],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover' },
				{ name: 'pressed', press: true },
				{ name: 'focused', focus: true },
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'busy', props: { busy: true } }
			],
			rows: [
				{ name: 'primary', props: { variant: 'primary', size: 'md' } },
				{ name: 'secondary', props: { variant: 'secondary', size: 'md' } },
				{ name: 'plain', props: { variant: 'plain', size: 'md' } },
				{ name: 'destructive', props: { variant: 'destructive', size: 'md' } },
				{ name: 'large', props: { variant: 'primary', size: 'lg' } },
				{ name: 'small', props: { variant: 'primary', size: 'sm' } }
			],
			stateRows: [{ name: 'primary', props: { variant: 'primary', size: 'md' } }]
		}
	},
	ConnectHelp: {
		props: { text: 'mediaserver → not found.' }
	},
	Field: {
		props: { id: 'demo-field', label: 'Library name' },
		// The input box is the field's child; .input is a global app style.
		snippets: { children: { html: '<input id="demo-field" class="input" value="My library" />' } },
		variants: [
			{ name: 'input' },
			{ name: 'with help', props: { hint: 'The name shows in the library row.' } },
			{ name: 'with error', props: { error: 'That name is already taken.' } }
		],
		states: {
			// The phone form sets a larger input font, so both forms show.
			views: 'all',
			columns: [{ name: 'error', props: { error: 'That name is already taken.' } }],
			rows: [{ name: 'required', props: { required: true } }],
			stateRows: [{ name: 'input', columns: ['rest', 'error'] }]
		}
	},
	Icon: {
		props: { size: 20 },
		variants: [
			{ name: 'plus', props: { name: 'plus' } },
			{ name: 'search', props: { name: 'search' } },
			{ name: 'download', props: { name: 'download' } },
			{ name: 'settings', props: { name: 'settings' } },
			{ name: 'heart', props: { name: 'heart' } },
			{ name: 'star', props: { name: 'star' } },
			{ name: 'bell', props: { name: 'bell' } },
			{ name: 'trash', props: { name: 'trash' } }
		]
	},
	IconButton: {
		// The looks the variant prop names, side by side. Only glass belongs
		// on a picture, so that variant draws its own backdrop and the rest
		// sit on the page surface where their labels stay readable.
		props: { icon: 'plus', label: 'Add' },
		variants: [
			{ name: 'plain', props: { variant: 'plain' } },
			{ name: 'tinted', props: { variant: 'tinted' } },
			{ name: 'filled', props: { variant: 'filled' } },
			{ name: 'glass', props: { variant: 'glass' }, backdrop: true }
		],
		states: {
			views: 'all',
			columns: [
				// The tooltip waits half a second even when motion is reduced,
				// so these columns wait longer and keep room for it.
				{ name: 'hover', pseudo: 'hover', margin: 56, wait: 700 },
				{ name: 'pressed', press: true, margin: 56, wait: 700 },
				{ name: 'focused', focus: true, margin: 56, wait: 700 },
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'chosen', props: { 'aria-pressed': 'true' } },
				{ name: 'open', props: { 'aria-expanded': 'true' } }
			],
			rows: [
				{ name: 'plain', props: { variant: 'plain', size: 'md', tipSide: 'below' } },
				{ name: 'tinted', props: { variant: 'tinted', size: 'md', tipSide: 'below' } },
				{ name: 'filled', props: { variant: 'filled', size: 'md', tipSide: 'below' } },
				{ name: 'glass', props: { variant: 'glass', size: 'md', tipSide: 'below' }, backdrop: true },
				{ name: 'small', props: { variant: 'plain', size: 'sm', tipSide: 'below' } },
				{ name: 'large', props: { variant: 'plain', size: 'lg', tipSide: 'below' } }
			],
			stateRows: [
				{ name: 'plain', props: { variant: 'plain', size: 'md', tipSide: 'below' }, columns: ['rest', 'hover', 'pressed', 'focused'] },
				{ name: 'tinted', props: { variant: 'tinted', size: 'md', tipSide: 'below' }, columns: ['rest', 'disabled', 'chosen', 'open'] },
				{ name: 'tip above', props: { tipSide: 'above' }, columns: ['rest', 'hover'] },
				{ name: 'tip below-end', props: { tipSide: 'below-end' }, columns: ['rest', 'hover'] },
				{ name: 'tip right', props: { tipSide: 'right' }, columns: ['rest', 'hover'] }
			]
		}
	},
	Isolated: {
		// A path inside a sentence, marked so it keeps its own direction.
		props: { text: 'Saved to ⁦/media/Movies/Quiet Harbour⁩ on Monday.' }
	},
	KeepTick: {
		props: { look: 'on', label: 'Keep' },
		states: {
			views: 'modes',
			columns: [
				{ name: 'focused', focus: true },
				{ name: 'disabled', props: { disabled: true } },
				{ name: 'chosen', props: { look: 'on' } }
			],
			rows: [
				{ name: 'on', props: { look: 'on' } },
				{ name: 'off', props: { look: 'off' } },
				{ name: 'part', props: { look: 'part' } },
				{ name: 'small', props: { look: 'on', small: true } }
			],
			stateRows: [{ name: 'off', props: { look: 'off' }, columns: ['rest', 'focused', 'disabled', 'chosen'] }]
		}
	},
	OrbitMark: {
		// The ring turns unless the screen has ended, which still stops it.
		variants: [{ name: 'turning' }, { name: 'still', props: { still: true } }]
	},
	PersonText: {
		// Both forms: a plain name, and a deleted name between its invisible
		// marks, which the code turns into the slashed circle and muted name.
		variants: [
			{ name: 'plain', props: { text: 'Asked by Timothée Chalamet on Monday.' } },
			{ name: 'deleted', props: { text: 'Asked by ⁣Timothée Chalamet⁤ on Monday.' } }
		]
	},
	PillButton: {
		snippets: { children: 'Movies' },
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover' },
				{ name: 'focused', focus: true },
				{ name: 'disabled', props: { disabled: true } }
			],
			rows: [
				{ name: 'primary', props: { primary: true } },
				{ name: 'small', props: { small: true } }
			],
			stateRows: [{ name: 'default', columns: ['rest', 'hover', 'focused', 'disabled'] }]
		}
	},
	Poster: {
		// The poster of a real film next to the placeholder the code draws
		// when no art exists. The root grows to fill its parent, so each
		// variant asks for the width a poster row gives it.
		props: { name: 'Dune: Part Two' },
		variants: [
			{ name: 'poster', width: 200, props: { src: '/design-system/preview/art/dune-part-two.jpg' } },
			{ name: 'placeholder', width: 200 }
		]
	},
	ProgressBar: {
		// The track grows to fill its parent, so each variant asks for a width.
		props: { label: 'Downloading', showValue: true },
		variants: [
			{ name: '25%', width: 220, props: { value: 25 } },
			{ name: '64%', width: 220, props: { value: 64 } },
			{ name: '100%', width: 220, props: { value: 100 } }
		],
		states: {
			views: 'modes',
			rows: [
				{ name: 'accent', props: { value: 64, size: 'md', tone: 'accent', on: 'surface' }, width: 220 },
				{ name: 'small', props: { value: 64, size: 'sm', tone: 'accent', on: 'surface' }, width: 220 },
				{ name: 'info', props: { value: 64, size: 'md', tone: 'info', on: 'surface' }, width: 220 },
				{ name: 'ok', props: { value: 64, size: 'md', tone: 'ok', on: 'surface' }, width: 220 },
				{ name: 'neutral', props: { value: 64, size: 'md', tone: 'neutral', on: 'surface' }, width: 220 },
				{ name: 'art', props: { value: 64, size: 'md', tone: 'accent', on: 'art' }, width: 220, backdrop: true },
				{ name: 'done', props: { value: 100, size: 'md', tone: 'accent', on: 'surface' }, width: 220 }
			]
		}
	},
	RowIcon: {
		// The icons the library rows really use for their actions.
		variants: [
			{ name: 'search', props: { icon: 'search', label: 'Look for it' } },
			{ name: 'grid', props: { icon: 'grid', label: 'Choose a release' } },
			{ name: 'folder', props: { icon: 'folder', label: 'Link a folder' } },
			{ name: 'trash', props: { icon: 'trash', label: 'Delete' } }
		],
		states: {
			views: 'all',
			columns: [
				{ name: 'hover', pseudo: 'hover' },
				{ name: 'focused', focus: true },
				{ name: 'disabled', props: { disabled: true } }
			],
			stateRows: [{ name: 'search', props: { icon: 'search', label: 'Look for it' }, columns: ['rest', 'hover', 'focused', 'disabled'] }]
		}
	},
	SettingsTile: {
		props: { icon: 'settings' },
		states: {
			views: 'modes',
			rows: [
				{ name: 'xs', props: { size: 'xs' } },
				{ name: 'sm', props: { size: 'sm' } },
				{ name: 'md', props: { size: 'md' } },
				{ name: 'lg', props: { size: 'lg' } }
			]
		}
	},
	Skeleton: {
		// The shapes the loading pages really draw. The percentage widths need a set width.
		variants: [
			{ name: 'lines', width: 220, props: { lines: 3 } },
			{ name: 'block', width: 220, props: { shape: 'block' } },
			{ name: 'poster', width: 120, props: { shape: 'poster' } },
			{ name: 'wide', width: 220, props: { shape: 'wide' } },
			{ name: 'circle', props: { shape: 'circle' } }
		],
		states: {
			views: 'modes',
			rows: [
				{ name: 'line', props: { shape: 'line' }, width: 220 },
				{ name: 'block', props: { shape: 'block' }, width: 220 },
				{ name: 'poster', props: { shape: 'poster' }, width: 120 },
				{ name: 'wide', props: { shape: 'wide' }, width: 220 },
				{ name: 'circle', props: { shape: 'circle' } },
				{ name: 'lines', props: { shape: 'line', lines: 3 }, width: 220 }
			]
		}
	},
	StatusDot: {
		// Every look the dot's own styles define.
		variants: [
			{ name: 'missing', props: { tone: 'missing' } },
			{ name: 'have', props: { tone: 'have' } },
			{ name: 'part', props: { tone: 'part' } },
			{ name: 'downloading', props: { tone: 'downloading' } },
			{ name: 'failed', props: { tone: 'failed' } }
		]
	},
	StatusIcon: {
		props: { size: 20 },
		variants: [
			{ name: 'pending', props: { status: 'pending' } },
			{ name: 'upcoming', props: { status: 'upcoming' } },
			{ name: 'searching', props: { status: 'searching' } },
			{ name: 'downloading', props: { status: 'downloading' } },
			{ name: 'importing', props: { status: 'importing' } },
			{ name: 'processing', props: { status: 'processing' } },
			{ name: 'ready', props: { status: 'ready' } },
			{ name: 'failed', props: { status: 'failed' } },
			{ name: 'declined', props: { status: 'declined' } }
		],
		states: {
			views: 'modes',
			rows: [
				{ name: 'pending', props: { status: 'pending' } },
				{ name: 'upcoming', props: { status: 'upcoming' } },
				{ name: 'searching', props: { status: 'searching' } },
				{ name: 'downloading', props: { status: 'downloading' } },
				{ name: 'importing', props: { status: 'importing' } },
				{ name: 'processing', props: { status: 'processing' } },
				{ name: 'ready', props: { status: 'ready' } },
				{ name: 'failed', props: { status: 'failed' } },
				{ name: 'declined', props: { status: 'declined' } }
			]
		}
	},
	TestTag: {
		// Both forms: a passed test with its label, and a failed one.
		variants: [
			{ name: 'ok', props: { ok: true, app: 'Plex' } },
			{ name: 'not connected', props: { ok: false } }
		]
	},
	Words: {
		// One key with a link, a code mark and filled variables.
		props: {
			key: 'accounts.account.traktDeviceSteps',
			vars: { url: 'example.com/activate', code: 'ABCD-1234' },
			links: { a: '/settings/account' }
		}
	}
};
