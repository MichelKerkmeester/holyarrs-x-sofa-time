<script lang="ts">
	// Form B, best match first: the first result becomes one large card that
	// carries the single red Add of the page, and the rest stay compact and
	// quiet under it, so the likeliest title is one press away without every
	// row shouting. Before typing, the own Watchlist waits as a shelf of
	// posters, so the empty field still offers something worth pressing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Head from './head.svelte';
	import Donebar from './donebar.svelte';
	import Field from './field.svelte';
	import { lineOf, onList, suggestionLine, type AddTitlesProps } from './types.ts';
	import type { ListItem, SearchResult } from '#lib/requests/personal-lists.ts';

	let {
		list,
		listHref,
		term = $bindable(''),
		note = '',
		results,
		searching = false,
		searchFailed = false,
		addedKeys,
		busyKey = null,
		failedKey = null,
		suggestions,
		suggestionAddedIds = new Set<number>(),
		suggestionBusyId = null,
		chrome = true,
		inline = false,
		oninput,
		onadd,
		onaddSuggestion,
		onretry
	}: AddTitlesProps = $props();

	const added = (r: SearchResult) => onList(r, list, addedKeys);
	const sAdded = (i: ListItem) => suggestionAddedIds.has(i.id);
	const top = $derived(results && results.length > 0 ? results[0] : null);
	const rest = $derived(results && results.length > 1 ? results.slice(1) : []);
</script>

<div class="view" class:inline>
	{#if chrome}
		<Head {list} {listHref} />
	{/if}

	<Field bind:term {note} look="well" {oninput} />

	{#if !term.trim() && suggestions.length > 0}
		<section class="suggest">
			<h2>{t('requests.personalLists.fromWatchlist')}</h2>
			<div class="shelf">
				{#each suggestions as i (i.id)}
					<div class="tile">
						<Poster src={i.poster} name={i.name} />
						<p class="tilename">{i.name}</p>
						<p class="tileline">{suggestionLine(i)}</p>
						{#if sAdded(i)}
							<Button variant="plain" size="sm" icon="check" class="okword" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: i.name })} onclick={() => {}}>
								{t('requests.personalLists.added')}
							</Button>
						{:else}
							<Button variant="secondary" size="sm" icon="plus" busy={suggestionBusyId === i.id} aria-label={t('requests.personalLists.addName', { name: i.name })} onclick={() => onaddSuggestion(i)}>
								{t('requests.personalLists.add')}
							</Button>
						{/if}
					</div>
				{/each}
			</div>
		</section>
	{/if}

	<div class="body">
		{#if searching}
			<div class="topcard" aria-hidden="true">
				<span class="topposter"><Skeleton shape="poster" /></span>
				<span class="toptext"><Skeleton shape="line" width="75%" /><Skeleton shape="line" width="45%" /></span>
			</div>
			{#each [1, 2] as n (n)}
				<div class="row" aria-hidden="true">
					<span class="rowposter"><Skeleton shape="poster" /></span>
					<span class="text"><Skeleton shape="line" width="75%" /><Skeleton shape="line" width="45%" /></span>
				</div>
			{/each}
		{:else if top}
			<div class="topcard">
				<span class="topposter"><Poster src={top.poster} name={top.name} /></span>
				<span class="toptext">
					<span class="topname">{top.name}</span>
					<span class="line">{lineOf(top)}</span>
				</span>
				{#if added(top)}
					<Button variant="secondary" icon="check" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: top.name })} onclick={() => {}}>
						{t('requests.personalLists.added')}
					</Button>
				{:else}
					<Button variant="primary" icon="plus" busy={busyKey === top.key} aria-label={t('requests.personalLists.addName', { name: top.name })} onclick={() => onadd(top)}>
						{t('requests.personalLists.add')}
					</Button>
				{/if}
			</div>
			{#if failedKey === top.key}
				<div class="failstrip" role="alert">
					<span>{t('requests.personalLists.addFailed')}</span>
					<Button variant="plain" size="sm" onclick={() => onadd(top)}>{t('requests.personalLists.tryAgain')}</Button>
				</div>
			{/if}
			<div class="rows">
				{#each rest as r (r.key)}
					<div class="row">
						<span class="rowposter"><Poster src={r.poster} name={r.name} /></span>
						<span class="text">
							<span class="name">{r.name}</span>
							<span class="line">{lineOf(r)}</span>
						</span>
						{#if added(r)}
							<Button variant="plain" size="sm" icon="check" class="okword" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: r.name })} onclick={() => {}}>
								{t('requests.personalLists.added')}
							</Button>
						{:else}
							<Button variant="secondary" size="sm" icon="plus" busy={busyKey === r.key} aria-label={t('requests.personalLists.addName', { name: r.name })} onclick={() => onadd(r)}>
								{t('requests.personalLists.add')}
							</Button>
						{/if}
					</div>
					{#if failedKey === r.key}
						<div class="failstrip" role="alert">
							<span>{t('requests.personalLists.addFailed')}</span>
							<Button variant="plain" size="sm" onclick={() => onadd(r)}>{t('requests.personalLists.tryAgain')}</Button>
						</div>
					{/if}
				{/each}
			</div>
			{#if searchFailed}
				<div class="failed" role="alert">
					<span>{t('requests.personalLists.searchFailed')}</span>
					<Button variant="secondary" size="sm" onclick={onretry}>{t('requests.personalLists.tryAgain')}</Button>
				</div>
			{/if}
		{:else if results && searchFailed}
			<LoadError hasData={false} message={t('requests.personalLists.searchFailed')} {onretry} />
		{:else if results}
			<EmptyState icon="search" title={t('requests.personalLists.searchNoResults')} compact />
		{/if}
	</div>

	{#if chrome}
		<Donebar {listHref} {inline} />
	{/if}
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
	}
	.suggest {
		margin-block-start: var(--s-5);
	}
	.suggest h2 {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.shelf {
		display: grid;
		/* The Watchlist offers at most three titles, so three columns always fit. */
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--s-3);
		margin-block-start: var(--s-3);
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.tilename {
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: break-word;
	}
	.tileline {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: break-word;
	}
	.tile :global(.ui-btn) {
		margin-block-start: var(--s-1);
		align-self: flex-start;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-block-start: var(--s-4);
	}
	.topcard {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.topposter {
		flex: none;
		/* The big poster of the best match; no token holds it. */
		width: 96px;
		border-radius: var(--r-sm);
		overflow: hidden;
	}
	.toptext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.topname {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
		overflow-wrap: break-word;
	}
	.rows {
		display: flex;
		flex-direction: column;
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		flex-wrap: nowrap;
		padding: var(--s-2) 0;
		border-block-end: var(--border-w) solid var(--line);
	}
	.rows > .row:last-child {
		border-block-end: 0;
	}
	.rowposter {
		flex: none;
		width: var(--s-10);
		border-radius: var(--r-sm);
		overflow: hidden;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: break-word;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.okword {
		color: var(--ok-text);
	}
	.failstrip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		background: color-mix(in srgb, var(--fail) 8%, transparent);
		color: var(--fail-text);
		font: var(--t-footnote);
	}
	/* A search that half failed says so under the rows it did find. */
	.failed {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	@media (min-width: 768px) {
		.shelf {
			/* On a wide screen the shelf keeps its tiles at poster width. */
			grid-template-columns: repeat(3, minmax(0, 104px));
		}
	}
	@media (max-width: 767px) {
		.view {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
		.view.inline {
			min-height: 0;
		}
		/* The one red press gets its own line under the name, so the name and
		   its fact line keep the width they need. */
		.topcard {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			gap: var(--s-3) var(--s-4);
		}
		.topposter {
			/* The phone poster of the best match; no token holds it. */
			width: 72px;
		}
		.topcard :global(.ui-btn) {
			grid-column: 1 / -1;
			width: 100%;
		}
	}
</style>
