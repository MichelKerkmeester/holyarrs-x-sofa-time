// The wiring every still-to-rate variant shares: the read of the still store,
// the one-press save with its toast and Undo, the score sheet, Show more and
// the focus that moves to the next row. A variant only draws the view it gets.
// With data injected (the part page) nothing is read or saved; the callbacks
// take the presses instead.
import { tick } from 'svelte';
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { message } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { ratingAt, type Rating, type StillItem } from '../../requests/ratings.ts';
import { ratings } from '../../requests/ratings.svelte.ts';
import { keyOf, type StillToRateProps, type StillView } from './types.ts';

export interface StillOptions {
	injected?: StillView;
	callbacks?: Pick<StillToRateProps, 'onscore' | 'onrate' | 'onmore' | 'onretry'>;
	root: () => HTMLElement | undefined;
	/** The element one item occupies, for the focus that follows a save. */
	rowSelector?: string;
	/** The row index the focus goes to after a save, as the variant draws it. */
	focusAt?: (at: number) => number;
}

export function stillController(opts: StillOptions) {
	const st = ratings.still;
	const s = $state({ busy: '', moreBusy: false, sheetOpen: false, sheetItem: null as StillItem | null });
	const rowSelector = opts.rowSelector ?? '[data-still-row]';
	const focusAt = opts.focusAt ?? ((at: number) => at);

	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// A getter, not a derived of this module: the variant reads it inside its
	// own $derived, so the store reads above are tracked there and the view
	// follows the store.
	const readView = (): StillView =>
		opts.injected ?? {
			state: st.answer ? 'ready' : st.error ? 'failed' : 'loading',
			enabled: st.answer?.enabled ?? true,
			linked: st.answer?.linked ?? true,
			complete: st.answer?.complete ?? true,
			checkFailed: !!st.answer && !st.answer.complete && st.tries >= 5,
			items: st.answer?.items ?? [],
			total: st.answer?.total ?? 0,
			busy: s.busy,
			moreBusy: s.moreBusy
		};

	// Focus moves to the same score or Rate of the next row, then to Show more, else to the count line.
	async function focusNext(at: number, n?: number) {
		await tick();
		const root = opts.root();
		const seen = (el: HTMLElement | null | undefined) => !!el && el.offsetParent !== null;
		const rows = [...(root?.querySelectorAll<HTMLElement>(rowSelector) ?? [])];
		const next = rows[focusAt(at)];
		let target: HTMLElement | null | undefined;
		if (next) {
			target = [next.querySelector<HTMLElement>(n ? `[data-score="${n}"]` : '[data-rate]'), next.querySelector<HTMLElement>('[data-rate]'), next.querySelector<HTMLElement>('button')].find(seen);
		}
		if (!seen(target)) target = root?.querySelector<HTMLElement>('[data-more]');
		if (!seen(target)) target = root?.querySelector<HTMLElement>('[data-count]');
		target?.focus();
	}

	// One press saves at once. The rows are read again first, so a score saved in another tab is never overwritten.
	async function press(item: StillItem, n: number) {
		if (opts.injected) {
			opts.callbacks?.onscore?.(item, n);
			return;
		}
		if (s.busy) return;
		s.busy = keyOf(item);
		try {
			const rows = await ratings.refresh(item.kind, item.tmdb_id);
			if (ratingAt(rows, item.season)) {
				// Scored elsewhere meanwhile: that score is kept and the row still leaves.
				const at = ratings.takeStillRow(item);
				toasts.push(t('requests.ratings.stillAlready'), 'ok', {
					action: { label: t('requests.ratingSheet.undo'), run: () => ratings.putStillRow(item, at) }
				});
				await focusNext(at, n);
				return;
			}
			const { previous } = await ratings.save(item.kind, item.tmdb_id, item.season, n, '');
			const at = ratings.takeStillRow(item);
			toasts.push(t(phone ? 'requests.ratingSheet.savedPhone' : 'requests.ratingSheet.saved'), 'ok', {
				action: {
					label: t('requests.ratingSheet.undo'),
					run: () =>
						void (async () => {
							if (previous) await ratings.save(item.kind, item.tmdb_id, item.season, previous.score, previous.note, previous.import_run_id);
							else await ratings.remove(item.kind, item.tmdb_id, item.season);
							ratings.putStillRow(item, at);
						})()
				}
			});
			await focusNext(at, n);
		} catch (e) {
			toasts.push(t('requests.ratingSheet.saveFailed'), 'fail', { body: message(e) });
		} finally {
			s.busy = '';
		}
	}

	function rate(item: StillItem) {
		if (opts.injected) {
			opts.callbacks?.onrate?.(item);
			return;
		}
		s.sheetItem = item;
		s.sheetOpen = true;
	}

	// The sheet saved or cleared a row. A save on this row's own season takes the row off the list at once.
	function sheetChanged(item: StillItem, r: Rating | null) {
		if (opts.injected) return;
		if (r && r.season === item.season) {
			const at = ratings.takeStillRow(item);
			void focusNext(at);
			return;
		}
		void ratings.refreshStill();
	}

	async function more() {
		if (opts.injected) {
			opts.callbacks?.onmore?.();
			return;
		}
		if (s.moreBusy) return;
		s.moreBusy = true;
		try {
			await ratings.moreStill();
		} catch (e) {
			toasts.push(t('requests.ratings.stillError'), 'fail', { body: message(e) });
		} finally {
			s.moreBusy = false;
		}
	}

	function retry() {
		if (opts.injected) {
			opts.callbacks?.onretry?.();
			return;
		}
		void ratings.refreshStill();
	}

	return {
		get view() {
			return readView();
		},
		s,
		press,
		rate,
		more,
		retry,
		sheetChanged
	};
}

export type StillController = ReturnType<typeof stillController>;
