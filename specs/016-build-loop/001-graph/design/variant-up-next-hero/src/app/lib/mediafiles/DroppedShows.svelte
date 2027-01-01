<script lang="ts">
	// The shows a person stopped watching: one way in, and a sheet that lists them by month with a way back.
	import { t, tn, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import SidePanel from '#lib/ui/SidePanel.svelte';
	import SidePanelRow from '#lib/ui/SidePanelRow.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { progressPercent } from '#lib/mediafiles/watch-view.ts';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	type Row = DroppedTitle & { watched?: number; total?: number; last?: { season: number; episode: number } };

	let {
		panel = false,
		titles,
		count,
		failed = false,
		onback,
		onretry
	}: {
		/** The form of the side column on a computer. Without it the part is a card above the list. */
		panel?: boolean;
		titles: Row[];
		count: number;
		failed?: boolean;
		onback: (title: DroppedTitle) => void;
		onretry?: () => void;
	} = $props();

	let open = $state(false);
	let drawn = $state(false);
	let query = $state('');
	const heading = $derived(t('watch.dropped.heading', { n: count }));
	const key = (row: Row) => row.tmdb_id || row.ref;
	const month = (row: Row) => new Date(row.dropped_at).toLocaleDateString(appLocale('en-GB'), { month: 'long', year: 'numeric' });
	const nameOf = (row: Row) => row.name || t('watch.dropped.unknown');
	const matches = $derived.by(() => {
		const term = query.trim().toLocaleLowerCase();
		return term ? titles.filter(row => `${nameOf(row)} ${month(row)}`.toLocaleLowerCase().includes(term)) : titles;
	});

	function show() {
		query = '';
		drawn = true;
		open = true;
	}

	function back(row: Row) {
		// Close before saving so the page's Undo action is reachable.
		open = false;
		onback(row);
	}
</script>

{#snippet restore(row: Row)}
	<Button size="sm" aria-label={t('watch.dropped.backAria', { name: nameOf(row) })} onclick={() => back(row)}>{t('watch.dropped.back')}</Button>
{/snippet}

{#snippet entry(row: Row)}
	<article data-testid="dropped-row">
		<div class="art"><Poster src={row.poster ?? undefined} name={nameOf(row)} /></div>
		<div class="details">
			{#if row.title_id}<a href={to(`/library/${row.title_id}`)}>{nameOf(row)}</a>{:else}<strong>{nameOf(row)}</strong>{/if}
			{#if row.last}<span>{t('watch.dropped.at', { code: t('watch.code', { s: row.last.season, e: row.last.episode }) })}</span>{/if}
			<time datetime={row.dropped_at}>{t('watch.dropped.on', { date: new Date(row.dropped_at).toLocaleDateString(appLocale('en-GB'), { day: 'numeric', month: 'short', year: 'numeric' }) })}</time>
			{#if row.watched !== undefined && row.total}
				{@const label = t('watch.hero.ofTotal', { watched: row.watched, total: row.total })}
				<div class="progress"><ProgressBar value={progressPercent(row.watched, row.total)} {label} size="sm" tone="neutral" />{label}</div>
			{/if}
		</div>
		<div class="restore">{@render restore(row)}</div>
	</article>
{/snippet}

{#snippet pile()}
	{#if titles.length && !failed}<span class="pile" aria-hidden="true">{#each titles.slice(0, 3) as row (key(row))}<span><Poster src={row.poster ?? undefined} name="" /></span>{/each}</span>{/if}
{/snippet}

{#snippet content()}
	{#if failed}
		<LoadError hasData={false} message={t('watch.dropped.loadError')} {onretry} />
	{:else if !titles.length}
		<p aria-busy="true">{tn('watch.shows', count)}</p>
	{:else}
		{#if titles.length > 6 || query}
			<div class="search">
				<label><Icon name="search" size={18} /><input type="search" bind:value={query} aria-label={t('watch.dropped.search')} placeholder={t('watch.dropped.search')} /></label>
			</div>
		{/if}
		<div class="entries">
			{#each matches as row, i (key(row))}
				{#if titles.length > 1 && (!i || month(matches[i - 1]) !== month(row))}
					<h3>{month(row)}</h3>
				{/if}
				{@render entry(row)}
			{:else}
				<p role="status">{t('watch.dropped.none')}</p>
			{/each}
		</div>
	{/if}
{/snippet}

{#if count}
	<div class="drops" data-testid="dropped-section">
		{#if panel}
			<!-- The last two, and a link to all of them. -->
			<SidePanel title={t('watch.dropped.title')} note={tn('watch.shows', count)} more={t('watch.movies.seeAll', { n: count })} moreLabel={`${t('watch.movies.seeAll', { n: count })}, ${heading}`} onmore={show} testid="dropped-panel">
				{#if !failed}
					{#each titles.slice(0, 2) as row (key(row))}
						<SidePanelRow name={nameOf(row)} poster={row.poster} href={row.title_id ? to(`/library/${row.title_id}`) : undefined} lines={row.last ? [t('watch.dropped.at', { code: t('watch.code', { s: row.last.season, e: row.last.episode }) })] : []}>
							{#snippet end()}{@render restore(row)}{/snippet}
						</SidePanelRow>
					{/each}
				{/if}
			</SidePanel>
		{:else}
			<!-- All of the card opens the sheet. -->
			<div class="card">
				{@render pile()}
				<h2>{t('watch.dropped.title')}<span class="n">{tn('watch.shows', count)}</span></h2>
				<Button size="sm" variant="secondary" aria-label={`${t('watch.dropped.view')} ${heading}`} aria-haspopup="dialog" onclick={show}>{t('watch.dropped.view')}</Button>
			</div>
		{/if}
		<Sheet bind:open title={heading} size="md" steady={titles.length > 6} onclose={() => (drawn = false)}>
			{#if drawn}<div class="journal">{@render content()}</div>{/if}
		</Sheet>
	</div>
{/if}

<style>
	.drops { color: var(--text); min-width: 0; }
	label:focus-within { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-btn); }
	.search { padding-block: .375rem .75rem; }
	.journal .search { position: sticky; inset-block-start: 0; z-index: 1; background: var(--surface-1); }
	label { display: flex; align-items: center; gap: .5rem; background: var(--surface-2); padding-inline: .75rem; border-radius: var(--r-btn); color: var(--text-muted); }
	input { flex: 1; min-width: 0; min-height: var(--tap); color: var(--text); font: var(--t-headline); font-weight: 400; border: 0; background: transparent; outline: none; }
	input::placeholder { color: var(--text-muted); }
	h2 { margin: 0; font: var(--t-headline); font-weight: 600; }
	/* The posters stand in the column of the posters in the list below, so the words line up too. */
	.card { position: relative; display: grid; grid-template-columns: 5rem minmax(0, 1fr) auto; align-items: center; gap: .75rem; padding: 1rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--shadow-rest); }
	.card h2 { grid-column: 2; }
	.n { margin-inline-start: .5rem; color: var(--text-muted); font: var(--t-subhead); font-weight: 400; }
	.pile { display: flex; }
	.pile span { width: 2.25rem; border-radius: .25rem; overflow: hidden; box-shadow: 0 0 0 2px var(--surface-1); }
	.pile span + span { margin-inline-start: -.875rem; }
	/* All of the card presses its button. */
	.drops .card :global(.ui-btn) { position: static; }
	.drops .card :global(.ui-btn)::after { inset: 0; border-radius: var(--r-card); }
	h3 { display: flex; gap: .75rem; align-items: center; font: var(--t-subhead); color: var(--text-muted); margin-block: .75rem 0; }
	h3::after { content: ''; flex: 1; height: 1px; background: var(--line); }
	.journal { container-type: inline-size; }
	.journal:has(.search) article :global(:focus) { scroll-margin-block-start: 4rem; }
	.journal .restore :global(.ui-btn) { max-width: 100%; white-space: normal; overflow-wrap: anywhere; }
	article { display: grid; grid-template-columns: 4rem minmax(0, 1fr) auto; gap: .625rem 1rem; align-items: center; padding-block: 1rem; }
	article + article { border-block-start: 1px solid var(--line); }
	.details { display: grid; min-width: 0; gap: .125rem; color: var(--text-muted); font: var(--t-subhead); overflow-wrap: anywhere; }
	a, strong { color: var(--text); font: var(--t-headline); text-decoration: none; }
	a { padding-block: .75rem; margin-block: -.75rem; }
	a:hover { text-decoration: underline; }
	.progress { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem; align-items: center; margin-block-start: .25rem; font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.drops :global(.ui-btn) { position: relative; }
	.drops :global(.ui-btn)::after { content: ''; position: absolute; inset: -.375rem -.25rem; }
	@container (max-width: 27rem) {
		article { grid-template-columns: 4.75rem minmax(0, 1fr); column-gap: .75rem; }
		.art { grid-row: span 2; align-self: start; }
		.restore { grid-column: 2; min-width: 0; }
	}
</style>
