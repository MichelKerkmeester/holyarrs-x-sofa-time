// The shared state of the check step: the rows, the part choices, the Watchlist
// choice and the start. Every form reads the same facts and calls the same
// actions from here, so the words and the doings stay the same in all five.
import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { plainMessage as message } from '#lib/core/settings.ts';
import { ApiError } from '#lib/core/api.ts';
import type { IconName } from '#lib/ui/Icon.svelte';
import {
	checkRows,
	conflictRun,
	partKey,
	sourceNameKey,
	startRun,
	type CheckRow,
	type ImportPart
} from '#lib/historyimport/historyimport.ts';
import type { ImportCheckProps } from './types.ts';

export class Check {
	readonly props: ImportCheckProps;

	// Every available part starts on. A part the source did not share has no control.
	readonly ui = $state({
		choices: {} as Record<ImportPart, boolean>,
		busy: false,
		error: '',
		download: false
	});

	readonly name = $derived(t(sourceNameKey(this.props.source)));
	readonly isFile = $derived(this.props.source === 'sofa_time');
	readonly rows = $derived(checkRows(this.props.preview));
	readonly anyOn = $derived(Object.values(this.ui.choices).some(Boolean));
	// The summary repeats the chosen parts and their counts.
	readonly chosen = $derived(this.rows.filter((r) => r.available && this.ui.choices[r.part]));
	// The parts the source did not share, folded into one quiet line in some forms.
	readonly notShared = $derived(this.rows.filter((r) => !r.available));
	readonly notSharedLine = $derived.by(() => {
		const parts = this.notShared.map((r) => this.label(r.part));
		if (!parts.length) return '';
		const names = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} ${t('historyimport.and')} ${parts[parts.length - 1]}`;
		return t(pluralKey('historyimport.notSharedParts', parts.length), { parts: names, source: this.name });
	});
	readonly watchRow = $derived(this.rows.find((r) => r.part === 'watchlist'));
	readonly watchOn = $derived(!!this.watchRow?.available);
	// The second card is disabled when its switch is off or nothing is missing.
	readonly secondOff = $derived(!this.ui.choices.watchlist || !this.watchRow?.missing);
	readonly sendDownload = $derived(this.ui.download && !this.secondOff);

	constructor(props: ImportCheckProps) {
		this.props = props;
		this.ui.choices = {
			movies: true,
			episodes: true,
			ratings: true,
			watchlist: true,
			lists: true,
			favourites: !!props.preview.parts.favourites?.available,
			dropped: !!props.preview.parts.dropped?.available
		};
		// The choice falls back to the first card while the second is disabled.
		$effect(() => {
			if (this.secondOff) this.ui.download = false;
		});
	}

	get canManage() {
		return this.props.canManage;
	}
	get switchedOn() {
		return this.props.switchedOn ?? false;
	}
	get partial() {
		return this.props.preview.partial;
	}
	get notes() {
		return this.props.notes;
	}

	readonly num = (n: number) => n.toLocaleString(appLocale());
	// A counted line with the right plural form and a formatted number.
	readonly counted = (base: string, n: number) => t(pluralKey(base, n), { n: this.num(n) });

	readonly icon = (part: ImportPart): IconName =>
		part === 'episodes'
			? 'tv'
			: part === 'movies'
				? 'film'
				: part === 'watchlist'
					? 'clock'
					: part === 'ratings'
						? 'star'
						: part === 'lists'
							? 'list'
							: part === 'favourites'
								? 'heart'
								: 'eyeOff';

	readonly label = (part: ImportPart) => t(partKey(part));

	readonly subline = (r: CheckRow): string => {
		if (!r.available) return t('historyimport.notShared', { source: this.name });
		if (r.part === 'watchlist') return t('historyimport.watchlistSplit', { shows: this.num(r.shows ?? 0), movies: this.num(r.movies ?? 0) });
		if (r.part === 'ratings') return t('historyimport.ratingsLine');
		if (r.part === 'lists' && r.names?.length) return t('historyimport.listNames', { names: r.names.join(', ') });
		if (r.part === 'dropped') return t('historyimport.leaveUpNext');
		return '';
	};

	readonly start = async () => {
		if (!this.anyOn || this.ui.busy) return;
		this.ui.busy = true;
		this.ui.error = '';
		try {
			this.props.onrun(await startRun(this.props.source, this.ui.choices, undefined, this.props.uploadToken, this.sendDownload));
		} catch (e) {
			// A file whose upload expired asks for the file again, with the sheet open.
			if (e instanceof ApiError && e.status === 410) this.props.onrechoose?.();
			else {
				const id = conflictRun(e);
				if (id) this.props.onconflict(id);
				else this.ui.error = message(e);
			}
		} finally {
			this.ui.busy = false;
		}
	};
}
