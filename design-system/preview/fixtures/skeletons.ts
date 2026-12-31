// Sample content for the skeleton parts. Skeletons draw their loading shapes
// without sample content, so most need no props.

export default {
	Orbit: {
		// The ring alone, and the ring with its status line.
		variants: [{ name: 'ring' }, { name: 'with status', props: { status: 'Loading the shelf' } }]
	},
	Silhouette: {
		props: { loading: true },
		// The skeleton slot is the stand-in shape the page would show, here a
		// made-up title, two lines and a wide block. The status card with the
		// spinner sits over it while the load runs.
		snippets: {
			skeleton: {
				html:
					'<div style="display:flex;flex-direction:column;gap:12px;padding:8px 0">' +
					'<div style="height:28px;width:220px;max-width:100%;border-radius:8px;background:var(--surface-2)"></div>' +
					'<div style="height:14px;width:min(420px,100%);border-radius:7px;background:var(--surface-2)"></div>' +
					'<div style="height:14px;width:min(360px,100%);border-radius:7px;background:var(--surface-2)"></div>' +
					'<div style="height:180px;width:min(560px,100%);border-radius:12px;background:var(--surface-2)"></div>' +
					'</div>'
			},
			// The loaded form shows the content the skeleton stood in for.
			children: {
				html:
					'<div style="display:flex;flex-direction:column;gap:6px;padding:8px 0">' +
					'<p style="margin:0;font:600 20px/1.3 var(--font-ui)">Dune: Part Two</p>' +
					'<p style="margin:0;color:var(--text-muted);font:14px/1.4 var(--font-ui)">In your library</p>' +
					'</div>'
			}
		},
		states: {
			// The status card sits at a share of the window height, so the
			// phone and the desktop views differ and both show.
			views: 'all',
			columns: [{ name: 'busy', props: { loading: true } }],
			// The row rests on the loaded form, and the busy column turns the
			// load on, so the two cells show the two forms of the part.
			stateRows: [{ name: 'load', props: { loading: false }, columns: ['rest', 'busy'] }],
			excuses: {
				'state:hover':
					'The only hover look is the retry button of the reassure stage, which the code shows after ten seconds of loading. The table looks up the control before any wait, so no cell can show it.'
			}
		}
	},
	SkCard: {
		// Each form asks for the width a card row gives it, because the art
		// grows to fill its parent.
		variants: [
			{ name: 'poster', width: 160 },
			{ name: 'no text', width: 160, props: { text: false } },
			{ name: 'round', width: 96, props: { round: true } }
		]
	},
	// The grid takes the page width, like the real grids do, and four cards
	// fill one desktop row and two phone rows, so no view cuts it.
	SkGrid: {
		wide: true,
		props: { count: 4 },
		states: {
			// The rows ask for a width, because the grid fills its parent.
			// The width stays under the desktop window, and the table shows
			// one view per mode so no phone view cuts a wide row.
			views: 'modes',
			rows: [
				{ name: 'poster', width: 640, props: { kind: 'poster', count: 6 } },
				{ name: 'wide', width: 640, props: { kind: 'wide', count: 6 } },
				{ name: 'person', width: 640, props: { kind: 'person', count: 6 } }
			]
		}
	},
	SkPerson: {},
	SkRail: {
		states: {
			views: 'modes',
			// Each row asks for the width its cards fill, because the rail
			// clips whatever overflows on the right. A narrower row would cut
			// a card in half.
			rows: [
				{ name: 'poster', width: 720, props: { kind: 'poster', count: 4 } },
				{ name: 'wide', width: 814, props: { kind: 'wide', count: 3 } },
				{ name: 'person', width: 752, props: { kind: 'person', count: 6 } },
				{ name: 'no title', width: 720, props: { kind: 'poster', count: 4, title: false } }
			]
		}
	},
	SkRowTitle: {
		variants: [{ name: 'plain' }, { name: 'with subtitle', props: { subtitle: true } }]
	},
	SkSettings: {},
	SkTrackRow: {},
	SkWide: {
		variants: [
			{ name: 'plain', width: 280 },
			{ name: 'with text', width: 280, props: { text: true } }
		]
	}
};
