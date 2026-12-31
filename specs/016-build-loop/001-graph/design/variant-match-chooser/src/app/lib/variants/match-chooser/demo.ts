// The made-up run behind every picture of the variant page, so all five forms
// and the present one draw the same facts. The three open titles are the present
// run's: The Office, Dune and The Thing.
import type { ImportMatch } from '#lib/historyimport/historyimport.ts';

export const RUN_MATCHES: ImportMatch[] = [
	{
		match_id: 101,
		kind: 'show',
		source_title: 'The Office',
		source_year: 2005,
		parts: ['episodes'],
		episodes: 6,
		candidates: [
			{ tmdb_id: '2316', title: 'The Office', year: 2005, country: 'US' },
			{ tmdb_id: '3499', title: 'The Office', year: 2001, country: 'GB' }
		]
	},
	{
		match_id: 102,
		kind: 'movie',
		source_title: 'Dune',
		source_year: 2021,
		parts: ['movies'],
		episodes: 1,
		candidates: [
			{ tmdb_id: '438631', title: 'Dune', year: 2021, country: 'US' },
			{ tmdb_id: '841', title: 'Dune', year: 1984, country: 'US' }
		]
	},
	{
		match_id: 103,
		kind: 'movie',
		source_title: 'The Thing',
		source_year: 1982,
		parts: ['movies'],
		episodes: 1,
		candidates: [
			{ tmdb_id: '1091', title: 'The Thing', year: 1982, country: 'US' },
			{ tmdb_id: '49591', title: 'The Thing', year: 2011, country: 'US' }
		]
	}
];

// A source name that came from outside as it was, long enough to wrap.
export const LONG_NAME_MATCHES: ImportMatch[] = [
	{
		match_id: 104,
		kind: 'show',
		source_title: 'The Office (US) complete series rewatch export 2026',
		source_year: 2005,
		parts: ['episodes'],
		episodes: 6,
		candidates: [
			{ tmdb_id: '2316', title: 'The Office', year: 2005, country: 'US' },
			{ tmdb_id: '3499', title: 'The Office', year: 2001, country: 'GB' }
		]
	}
];

// Two candidates that share their label, so each shows its own title under it.
export const SHARED_LABEL_MATCHES: ImportMatch[] = [
	{
		match_id: 105,
		kind: 'movie',
		source_title: 'Dune',
		source_year: 2021,
		parts: ['movies'],
		episodes: 1,
		candidates: [
			{ tmdb_id: '438631', title: 'Dune', year: 2021, country: 'US' },
			{ tmdb_id: '693134', title: 'Dune: Part Two', year: 2021, country: 'US' }
		]
	}
];

// The picks of the drawn states: the United Kingdom Office and the 2021 Dune.
export const TWO_PICKED: Record<number, string> = { 101: '3499', 102: '438631' };
