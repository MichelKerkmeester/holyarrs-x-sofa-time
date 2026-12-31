<script lang="ts">
	// The finished titles that still have no own score, newest watched first.
	// A row in a list at least 820px wide keeps ten one-press score buttons, a narrower list keeps Rate, which opens the sheet.
	// The switch is a CSS container query, so both forms stand in the DOM and the query shows one.
	import { tick } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { to } from '#lib/core/paths.ts';
	import { message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import RatingSheet from '#lib/variants/rating-sheet/Host.svelte';
	import { ratingAt, type Rating, type StillItem } from './ratings.ts';
	import { ratings } from './ratings.svelte.ts';

	const st = ratings.still;
	const answer = $derived(st.answer);
	const items = $derived(answer?.items ?? []);
	const rest = $derived(answer ? Math.max(0, answer.total - items.length) : 0);
	const countText = $derived(answer ? t(answer.total === 1 ? 'requests.ratings.stillCountOne' : 'requests.ratings.stillCount', { n: answer.total }) : '');

	let box = $state<HTMLElement>();
	let phone = $state(false);
	let busy = $state('');
	let moreBusy = $state(false);
	let sheetItem = $state<StillItem | null>(null);
	let sheetOpen = $state(false);

	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	const keyOf = (item: StillItem) => `${item.kind}:${item.tmdb_id}:${item.season}`;

	// A season row carries its season number beside the show name. A whole show row does not.
	const nameOf = (item: StillItem) => (item.kind === 'show' && item.season > 0 ? t('requests.ratings.stillSeasonName', { name: item.name, n: item.season }) : item.name);

	// The date line. Wide rows name the kind, narrow rows stay short. An unknown date leaves the kind word alone.
	function lineOf(item: StillItem, wide: boolean): string {
		const d = date(item.watched_at);
		if (item.kind === 'movie') {
			if (!d) return t('requests.ratings.stillMovie');
			const key = wide ? (item.again ? 'requests.ratings.stillMovieAgain' : 'requests.ratings.stillMovieWatched') : item.again ? 'requests.ratings.stillAgain' : 'requests.ratings.stillWatched';
			return t(key, { date: d });
		}
		return d ? t('requests.ratings.stillFinished', { date: d }) : t('requests.ratings.stillFinishedNoDate');
	}

	// One press saves at once. The rows are read again first, so a score saved in another tab is never overwritten.
	async function press(item: StillItem, n: number) {
		if (busy) return;
		busy = keyOf(item);
		try {
			const rows = await ratings.refresh(item.kind, item.tmdb_id);
			if (ratingAt(rows, item.season)) {
				// Scored elsewhere meanwhile: that score is kept and the row still leaves.
				const at = ratings.takeStillRow(item);
				toasts.push(t('requests.ratings.stillAlready'), 'ok', {
					action: { label: t('requests.ratingSheet.undo'), run: () => ratings.putStillRow(item, at) }
				});
				await focusAfter(at, n);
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
			await focusAfter(at, n);
		} catch (e) {
			toasts.push(t('requests.ratingSheet.saveFailed'), 'fail', { body: message(e) });
		} finally {
			busy = '';
		}
	}

	// The sheet saved or cleared a row. A save on this row's own season takes the row off the list at once.
	function sheetChanged(item: StillItem, r: Rating | null) {
		if (r && r.season === item.season) {
			const at = ratings.takeStillRow(item);
			void focusAfter(at);
			return;
		}
		void ratings.refreshStill();
	}

	// Focus moves to the same score or Rate of the next row, then to Show more, else to the count line.
	async function focusAfter(at: number, n?: number) {
		await tick();
		const seen = (el: HTMLElement | null | undefined) => !!el && el.offsetParent !== null;
		const rows = [...(box?.querySelectorAll<HTMLElement>('[data-still-row]') ?? [])];
		const next = rows[at];
		let target: HTMLElement | null | undefined;
		if (next) {
			target = [next.querySelector<HTMLElement>(n ? `[data-score="${n}"]` : '[data-rate]'), next.querySelector<HTMLElement>('[data-rate]'), next.querySelector<HTMLElement>('button')].find(seen);
		}
		if (!seen(target)) target = box?.querySelector<HTMLElement>('[data-more]');
		if (!seen(target)) target = box?.querySelector<HTMLElement>('[data-count]');
		target?.focus();
	}

	async function more() {
		if (moreBusy) return;
		moreBusy = true;
		try {
			await ratings.moreStill();
		} catch (e) {
			toasts.push(t('requests.ratings.stillError'), 'fail', { body: message(e) });
		} finally {
			moreBusy = false;
		}
	}
</script>

<div class="still" bind:this={box}>
	{#if st.loading && !answer}
		<PageLoader loading={true} immediate status={t('requests.ratings.stillChecking')} label={t('requests.ratings.stillTitle')} />
	{:else if st.error && !answer}
		<LoadError hasData={false} message={t('requests.ratings.stillError')} onretry={() => void ratings.refreshStill()} busy={st.loading} />
	{:else if answer}
		{#if items.length > 0}
			<p class="count" data-count tabindex="-1" aria-live="polite">{countText}<span class="only-wide">. {t('requests.ratings.stillOnePress')}</span></p>
		{/if}
		{#if !answer.complete}
			{#if st.tries >= 5}
				<div class="checkfail" role="alert">
					<p>{t('requests.ratings.stillCheckFailed')}</p>
					<Button variant="secondary" size="sm" icon="refresh" onclick={() => void ratings.refreshStill()} busy={st.loading}>{t('requests.ratingSheet.retry')}</Button>
				</div>
			{:else}
				<p class="checking" role="status">{t('requests.ratings.stillChecking')}</p>
			{/if}
		{/if}
		{#if items.length > 0}
			<ul class="rows">
				{#each items as item (keyOf(item))}
					<li class="row" data-still-row>
						<a class="ident" href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
							<span class="art"><Poster src={item.poster} name={item.name} /></span>
							<span class="text">
								<span class="nm">{nameOf(item)}</span>
								<span class="date only-wide">{lineOf(item, true)}</span>
								<span class="date only-narrow">{lineOf(item, false)}</span>
								{#if !item.on_server}<span class="off">{t('requests.ratings.notOnServer')}</span>{/if}
							</span>
						</a>
						<span class="acts">
							<span class="scores only-wide" role="group" aria-label={nameOf(item)}>
								{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
									<button type="button" class="score" data-score={n} disabled={busy === keyOf(item)} aria-label={t('requests.ratings.stillScoreLabel', { name: nameOf(item), n })} onclick={() => void press(item, n)}>{n}</button>
								{/each}
							</span>
							<span class="only-narrow">
								<Button variant="secondary" size="sm" data-rate disabled={busy === keyOf(item)} onclick={() => { sheetItem = item; sheetOpen = true; }}>{t('requests.ratings.stillRate')}</Button>
							</span>
						</span>
					</li>
				{/each}
			</ul>
			{#if rest > 0}
				<div class="more">
					<Button variant="secondary" data-more onclick={() => void more()} busy={moreBusy}>{t('requests.ratings.stillShowMore', { n: Math.min(rest, 200) })}</Button>
				</div>
			{/if}
		{:else if answer.complete}
			{#if !answer.enabled}
				<EmptyState icon="clock" title={t('requests.ratings.stillWatchOffTitle')} text={t('requests.ratings.stillWatchOffBody')} />
			{:else if !answer.linked}
				<EmptyState icon="info" title={t('requests.ratings.stillUnlinkedTitle')} text={t('requests.ratings.stillUnlinkedBody')} />
			{:else}
				<EmptyState icon="check" title={t('requests.ratings.stillEmptyTitle')} text={t('requests.ratings.stillEmptyBody')} />
			{/if}
		{/if}
	{/if}
</div>

{#if sheetItem}
	<RatingSheet bind:open={sheetOpen} kind={sheetItem.kind} tmdb={sheetItem.tmdb_id} season={sheetItem.season} onchanged={(r) => sheetChanged(sheetItem!, r)} />
{/if}

<style>
	.still { container-type: inline-size; display: grid; gap: var(--s-4); align-content: start; }
	.count { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.count:focus { outline: none; }
	.checking { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.checkfail { display: flex; align-items: center; gap: var(--s-3); flex-wrap: wrap; padding: var(--s-3) var(--s-4); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-2); }
	.checkfail p { margin: 0; color: var(--text); font: var(--t-callout); }
	.rows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	.ident { display: flex; align-items: center; gap: var(--s-3); flex: 1; min-width: 0; color: var(--text); text-decoration: none; }
	.art { width: var(--s-16); flex: none; }
	.text { display: grid; gap: var(--s-1); min-width: 0; }
	.nm { font: 600 15px/1.3 var(--font-ui); overflow-wrap: anywhere; }
	.date { color: var(--text-muted); font: var(--t-footnote); }
	.off { color: var(--text-muted); font: var(--t-footnote); }
	.acts { flex: none; display: flex; align-items: center; }
	.scores { display: flex; gap: var(--s-1); }
	.score {
		min-width: var(--tap);
		min-height: var(--tap);
		padding: 0 var(--s-1);
		border: 1px solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: 600 14px/1 var(--font-ui);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.score:hover { border-color: var(--accent); color: var(--accent-text); }
	.score:disabled { opacity: 0.5; cursor: default; }
	.more { display: flex; justify-content: center; }
	.only-narrow { display: none; }
	@container (max-width: 819px) {
		.only-wide { display: none; }
		.only-narrow { display: inline; }
	}
	/* The phone top bar of the page stands directly above, so the list keeps a little air under it. */
	@media (max-width: 767px) {
		.still { padding-block-start: var(--s-3); }
	}
</style>
