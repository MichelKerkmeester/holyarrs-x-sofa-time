<script lang="ts">
	// The done view: tiles of what came across, Go to Up next, Undo import with its question, and the stopped, failed and undone states.
	import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { ask } from '#lib/ui/ask.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { undoPath, stepUrl, type ImportRun, type ImportRunPart } from './historyimport.ts';

	let {
		run,
		openMatches = 0,
		canManage,
		onchoose,
		onretry,
		onundone
	}: {
		run: ImportRun;
		openMatches?: number;
		canManage: boolean;
		onchoose?: () => void;
		onretry?: () => void;
		onundone: (run: ImportRun) => void;
	} = $props();

	const num = (n: number) => n.toLocaleString(appLocale());
	// A counted line with the right plural form and a formatted number.
	const counted = (base: string, n: number, vars: Record<string, string | number> = {}) => t(pluralKey(base, n), { n: num(n), ...vars });
	const failed = $derived(run.state === 'failed');
	const undone = $derived(run.state === 'undone');
	// A tile per chosen part, in the order the concept draws them. A failed run shows tiles only for what came across.
	const tileOrder = ['episodes', 'movies', 'ratings', 'lists', 'watchlist', 'favourites', 'dropped'];
	const tiles = $derived(
		tileOrder
			.map((p) => run.parts.find((x) => x.part === p))
			.filter((p): p is ImportRunPart => !!p && p.state !== 'skipped' && (!failed || p.imported + p.skipped > 0))
	);
	// A stopped run shows the tiles of what came across, including a part that was mid read when the stop landed.
	const stoppedTiles = $derived(
		tileOrder
			.map((p) => run.parts.find((x) => x.part === p))
			.filter((p): p is ImportRunPart => !!p && p.imported + p.skipped > 0)
	);
	const somethingIn = $derived(run.parts.some((p) => p.imported + p.skipped > 0));
	const partErrors = $derived(run.parts.filter((p) => p.state === 'failed' && p.error));
	const undated = $derived(run.parts.reduce((n, p) => n + p.undated, 0));
	const label = (p: ImportRunPart) => t(`historyimport.part${p.part.charAt(0).toUpperCase()}${p.part.slice(1)}`);

	let busy = $state(false);

	function tileBig(p: ImportRunPart): string {
		return num(p.imported + p.skipped);
	}

	function tileSmall(p: ImportRunPart): string {
		const n = p.imported + p.skipped;
		if (p.part === 'episodes') return counted('historyimport.tileEpisodesOf', p.total, { total: num(p.total) });
		if (p.part === 'movies') return counted('historyimport.tileMoviesOf', p.total, { total: num(p.total) });
		if (p.part === 'ratings') return counted('historyimport.tileRatings', n);
		if (p.part === 'lists') return counted('historyimport.tileLists', n);
		if (p.part === 'watchlist') return t('historyimport.tileWatchlist', { n: num(n) });
		if (p.part === 'favourites') return counted('historyimport.tileFavourites', n);
		return counted('historyimport.tileDropped', n);
	}

	async function undo() {
		if (busy) return;
		// The question and its note read as two lines in the sheet.
		const said = await ask(`${t('historyimport.undoQuestion')}\n${t('historyimport.undoNote')}`, { yes: t('historyimport.undoImport'), danger: true });
		if (!said) return;
		busy = true;
		try {
			onundone(await api.post<ImportRun>(undoPath(run.id), {}));
		} finally {
			busy = false;
		}
	}
</script>

{#if undone}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.undoneTitle')}</h1>
	<p class="line">{t('historyimport.undoneLine')}</p>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if run.stopped_at}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.done.stopped')}</h1>
	<p class="line">{t('historyimport.done.stoppedNote')}</p>
	{#if stoppedTiles.length}
		<ul class="tiles">
			{#each stoppedTiles as p (p.part)}
				<li class="tile card">
					<span class="big">{tileBig(p)}</span>
					<span class="small">{tileSmall(p)}</span>
				</li>
			{/each}
		</ul>
	{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	<div class="actions">
		{#if somethingIn}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else if failed}
	<h1 class="title" tabindex="-1" data-step-heading>{t('historyimport.failedTitle')}</h1>
	{#if run.error}<p class="line fail">{run.error}</p>{/if}
	{#if tiles.length}
		<ul class="tiles">
			{#each tiles as p (p.part)}
				<li class="tile card">
					<span class="big">{tileBig(p)}</span>
					<span class="small">{tileSmall(p)}</span>
				</li>
			{/each}
		</ul>
	{/if}
	{#each partErrors as p (p.part)}
		<p class="err" role="alert">{t('historyimport.partError', { part: label(p), error: p.error })}</p>
	{/each}
	<div class="actions">
		<Button variant="primary" size="lg" icon="refresh" onclick={() => onretry?.()}>{t('historyimport.tryAgain')}</Button>
		{#if somethingIn}<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>{/if}
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{:else}
	<h1 class="title" tabindex="-1" data-step-heading>
		<span class="tick" aria-hidden="true"><Icon name="check" size={22} /></span>
		<span class="wide">{t('historyimport.doneTitle')}</span>
		<span class="short">{t('historyimport.doneTitleShort')}</span>
	</h1>
	<p class="line">{run.download_missing ? (canManage ? t('historyimport.done.noteDownload') : t('historyimport.done.noteAsked')) : t('historyimport.doneLine')}</p>

	<ul class="tiles">
		{#each tiles as p (p.part)}
			<li class="tile card">
				<span class="big">{tileBig(p)}</span>
				<span class="small">{tileSmall(p)}</span>
			</li>
		{/each}
	</ul>
	{#if undated > 0}<p class="note">{counted('historyimport.undated', undated)}</p>{/if}
	{#if run.missing_failed > 0}<p class="err" role="alert">{counted('historyimport.done.missingFailed', run.missing_failed)}</p>{/if}
	{#each partErrors as p (p.part)}
		<p class="err" role="alert">{t('historyimport.partError', { part: label(p), error: p.error })}</p>
	{/each}

	{#if openMatches > 0}
		<section class="help card">
			<div>
				<h2>{counted('historyimport.needHelp', openMatches)}</h2>
				<p>{t('historyimport.moreThanOne')}</p>
			</div>
			<Button variant="primary" size="md" onclick={() => onchoose?.()}>{t('historyimport.chooseMatches')}</Button>
		</section>
	{/if}

	<div class="actions">
		<Button variant="primary" size="lg" href="/watch">{t('historyimport.goUpNext')}</Button>
		<Button variant="secondary" size="lg" busy={busy} onclick={undo}>{t('historyimport.undoImport')}</Button>
	</div>
	<p class="else"><a href={stepUrl('source')}>{t('historyimport.importElse')}</a></p>
{/if}

<style>
	.title { display: flex; align-items: center; gap: var(--s-3); margin: var(--s-4) 0 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.title:focus { outline: none; }
	.tick { flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--ok-fill); color: #fff; }
	.short { display: none; }
	.line { margin: var(--s-3) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.line.fail { color: var(--fail-text); }
	.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); grid-auto-rows: 1fr; gap: var(--s-3); margin: var(--s-4) 0 0; padding: 0; list-style: none; }
	/* The global .card + .card margin must not push a tile down inside the one grid. */
	.tiles > .tile + .tile { margin-top: 0; }
	.tile { padding: var(--s-4); }
	.big { display: block; font: var(--t-large-title); font-variant-numeric: tabular-nums; }
	.small { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.note { margin: var(--s-3) 0 0; color: var(--text-muted); font: var(--t-callout); }
	.err { margin: var(--s-3) 0 0; color: var(--fail-text); font: var(--t-callout); }
	.help { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: var(--s-3); margin: var(--s-4) 0 0; padding: var(--s-4); border: 1px solid color-mix(in srgb, var(--wait) 40%, transparent); background: color-mix(in srgb, var(--wait) 10%, var(--surface-1)); }
	.help h2 { margin: 0; font: var(--t-headline); }
	.help p { margin: var(--s-1) 0 0; color: var(--text-muted); font: var(--t-callout); }
	.actions { display: flex; flex-wrap: wrap; gap: var(--s-3); margin: var(--s-5) 0 0; }
	.else { margin: var(--s-4) 0 0; font: var(--t-callout); }
	.else a { color: var(--accent-text); }
	@media (max-width: 767px) {
		.wide { display: none; }
		.short { display: inline; }
		.tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		/* A last tile alone in its row takes the full width, so no half row stands lonely. */
		.tiles > .tile:last-child:nth-child(odd) { grid-column: 1 / -1; }
		.actions :global(.ui-btn) { flex: 1; }
	}
</style>
