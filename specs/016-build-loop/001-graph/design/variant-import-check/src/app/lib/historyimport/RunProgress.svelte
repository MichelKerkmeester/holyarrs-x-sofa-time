<script lang="ts">
	// The run view: one percent and bar over all chosen parts, the leave sentence, one row per part, and Stop.
	import { t, tn, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { chosenParts, processed, runPercent, type ImportRun, type ImportRunPart } from './historyimport.ts';

	let { run, lost = false, stopping = false, onstop }: { run: ImportRun; lost?: boolean; stopping?: boolean; onstop?: () => void } = $props();

	const num = (n: number) => n.toLocaleString(appLocale());
	const percent = $derived(runPercent(run));
	const parts = $derived(chosenParts(run));
	const ended = $derived(run.state === 'done' || run.state === 'failed' || run.state === 'undone');
	const byPart = $derived(new Map(parts.map((p) => [p.part, p])));

	// The four rows: Movies, Episodes, Ratings, and Lists and Watchlist as one row. Chosen favourites and dropped shows get their own row.
	const singles = $derived(parts.filter((p) => p.part !== 'lists' && p.part !== 'watchlist'));
	const lists = $derived(byPart.get('lists'));
	const watchlist = $derived(byPart.get('watchlist'));

	const rowLabel: Record<string, string> = $derived({
		movies: t('historyimport.rowMovies'),
		episodes: t('historyimport.rowEpisodes'),
		ratings: t('historyimport.rowRatings'),
		favourites: t('historyimport.partFavourites'),
		dropped: t('historyimport.partDropped')
	});

	function line(p: ImportRunPart): string {
		const done = processed(p);
		if (p.state === 'done') return t('historyimport.read', { n: num(done) });
		if (p.state === 'running' || p.state === 'failed') return t('historyimport.readOf', { n: num(done), total: num(p.total) });
		return ended ? t('historyimport.notReached') : t('historyimport.toGo', { n: num(p.total) });
	}

	// Lists and Watchlist share one row, as the concept draws it.
	function joinedLine(): string {
		const present = [lists, watchlist].filter((p): p is ImportRunPart => !!p);
		if (!present.length) return '';
		const failed = present.find((p) => p.state === 'failed');
		if (failed) return t('historyimport.readOf', { n: num(processed(failed)), total: num(failed.total) });
		const running = present.find((p) => p.state === 'running');
		if (running) return t('historyimport.readOf', { n: num(processed(running)), total: num(running.total) });
		const words = present.map((p) => (p.part === 'lists' ? tn('historyimport.listsWord', p.total) : tn('historyimport.titlesWord', p.total))).join(` ${t('historyimport.and')} `);
		if (present.every((p) => p.state === 'done')) return t('historyimport.listsTitlesRead', { words });
		if (ended) return t('historyimport.notReached');
		return t('historyimport.listsTitlesToGo', { words });
	}

	const joinedError = $derived(lists?.error || watchlist?.error || '');
	const joinedNow = $derived(lists?.state === 'running' || watchlist?.state === 'running');
	const joinedDone = $derived(!!(lists || watchlist) && (!lists || lists.state === 'done') && (!watchlist || watchlist.state === 'done') && !joinedError);
</script>

<h1 class="title" tabindex="-1" data-step-heading>
	<span class="wide">{t('historyimport.runTitle')}</span>
	<span class="short">{t('historyimport.runTitleShort')}</span>
</h1>

<section class="card progress">
	<p class="percent">{t('historyimport.percent', { n: percent })}</p>
	<div class="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={t('historyimport.runTitle')}>
		<div class="fill" style={`width: ${percent}%`}></div>
	</div>
	<p class="leave">{t('historyimport.leaveLine')}</p>
	{#if lost}<p class="lost" role="status">{t('historyimport.retryNote')}</p>{/if}
</section>

<ul class="rows card">
	{#each singles as p (p.part)}
		<li>
			<span class="txt">
				<span class="label">{rowLabel[p.part]}</span>
				<span class="sub">{line(p)}</span>
				{#if p.error}<span class="err">{p.error}</span>{/if}
			</span>
			<span class="state">
				{#if p.state === 'done'}<Icon name="check" size={18} />{:else if p.state === 'running'}<span class="now">{t('historyimport.now')}</span>{:else if p.state === 'failed'}<Icon name="alert" size={18} />{/if}
			</span>
		</li>
	{/each}
	{#if lists || watchlist}
		<li>
			<span class="txt">
				<span class="label">{t('historyimport.rowListsWatchlist')}</span>
				<span class="sub">{joinedLine()}</span>
				{#if joinedError}<span class="err">{joinedError}</span>{/if}
			</span>
			<span class="state">
				{#if joinedError}<Icon name="alert" size={18} />{:else if joinedNow}<span class="now">{t('historyimport.now')}</span>{:else if joinedDone}<Icon name="check" size={18} />{/if}
			</span>
		</li>
	{/if}
</ul>

{#if run.state === 'queued' || run.state === 'running'}
	<div class="stop">
		<Button variant="secondary" size="lg" busy={stopping} onclick={() => onstop?.()}>{t('historyimport.run.stop')}</Button>
	</div>
{/if}

<style>
	.title { margin: var(--s-4) 0 var(--s-4); font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.title:focus { outline: none; }
	.short { display: none; }
	.progress { padding: var(--s-4); }
	.percent { margin: 0; font: var(--t-large-title); font-size: 44px; letter-spacing: var(--t-large-title-track); font-variant-numeric: tabular-nums; }
	.bar { margin: var(--s-3) 0 0; height: 8px; border-radius: var(--r-pill); background: var(--surface-2); overflow: hidden; }
	.fill { height: 100%; border-radius: var(--r-pill); background: var(--accent-fill); transition: width var(--dur) var(--ease-out); }
	.leave { margin: var(--s-3) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.lost { margin: var(--s-2) 0 0; color: var(--wait-text); font: var(--t-callout); }
	.rows { margin: var(--s-4) 0 0; padding: var(--s-2) 0; list-style: none; }
	.stop { margin: var(--s-4) 0 0; }
	.rows li { display: flex; align-items: center; gap: var(--s-3); min-height: 44px; padding: var(--s-3) var(--s-4); }
	.rows li + li { box-shadow: inset 0 1px 0 var(--line); }
	.txt { flex: 1; min-width: 0; }
	.label { display: block; color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: 2px; color: var(--text-muted); font: var(--t-subhead); }
	.err { display: block; margin-top: 2px; color: var(--fail-text); font: var(--t-subhead); }
	.state { flex: none; color: var(--ok-text); }
	.state :global(.icon) { display: block; }
	.now { color: var(--text-muted); font: var(--t-callout); }
	@media (max-width: 767px) {
		.wide { display: none; }
		.short { display: inline; }
	}
</style>
