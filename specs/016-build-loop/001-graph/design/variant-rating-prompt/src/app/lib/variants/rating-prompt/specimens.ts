// The made-up facts of the part page, so every picture tells the same story:
// one movie finished elsewhere, one finished season with a score and a note.
// The names and posters arrive from the demo server, not from here, and every
// word comes from the same message files the app uses.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { RatingPromptProps } from './types.ts';

const noop = () => {};

export interface Meta {
	name: string;
	poster: string | null;
}

// A movie finished on another screen: the plain question, no score yet.
export function movieProps(meta: Meta, over: Partial<RatingPromptProps> = {}): RatingPromptProps {
	return {
		name: meta.name,
		poster: meta.poster,
		finished: t('requests.ratings.promptDoneMovie'),
		question: t('requests.ratings.promptWas', { name: meta.name }),
		reading: false,
		readFailed: false,
		score: undefined,
		note: '',
		saveFailed: false,
		detail: '',
		busy: false,
		phone: false,
		inline: true,
		open: true,
		onpick: noop,
		onnote: noop,
		onsave: noop,
		onretry: noop,
		onclose: noop,
		...over
	};
}

// A finished season: the season lines ask how the show is so far.
export function seasonProps(meta: Meta, over: Partial<RatingPromptProps> = {}): RatingPromptProps {
	return {
		...movieProps(meta, over),
		finished: t('requests.ratings.promptDoneSeason', { n: 1 }),
		question: t('requests.ratings.promptSoFar', { name: meta.name })
	};
}
