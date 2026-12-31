<script lang="ts">
	// Form E, one panel: the field and everything it finds live in a single
	// bordered panel, so there is never a question which search is which. Before
	// typing, the panel holds the own Watchlist rows; while typing, the results
	// take its rows over and the field stays put at the top. On desktop the
	// whole view narrows to one reading column instead of stretching. The Add
	// of a row is a plain word with a plus, quiet until pressed, and turns into
	// a check in place.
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
</script>

<div class="view" class:inline>
	{#if chrome}
		<Head {list} {listHref} />
	{/if}

	<div class="pane">
		<Field bind:term {note} look="panel" {oninput} />
		<div class="rows">
			{#if !term.trim() && suggestions.length > 0}
				<h2 class="panelhead">{t('requests.personalLists.fromWatchlist')}</h2>
				{#each suggestions as i (i.id)}
					<div class="row">
						<span class="poster"><Poster src={i.poster} name={i.name} /></span>
						<span class="text">
							<span class="name">{i.name}</span>
							<span class="line">{suggestionLine(i)}</span>
						</span>
						{#if sAdded(i)}
							<Button variant="plain" size="sm" icon="check" class="okword" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: i.name })} onclick={() => {}}>
								{t('requests.personalLists.added')}
							</Button>
						{:else}
							<Button variant="plain" size="sm" icon="plus" busy={suggestionBusyId === i.id} aria-label={t('requests.personalLists.addName', { name: i.name })} onclick={() => onaddSuggestion(i)}>
								{t('requests.personalLists.add')}
							</Button>
						{/if}
					</div>
				{/each}
			{/if}

			{#if searching}
				{#each [1, 2, 3] as n (n)}
					<div class="row" aria-hidden="true">
						<span class="poster"><Skeleton shape="poster" /></span>
						<span class="text"><Skeleton shape="line" width="75%" /><Skeleton shape="line" width="45%" /></span>
					</div>
				{/each}
			{:else if results && results.length > 0}
				{#each results as r (r.key)}
					<div class="row">
						<span class="poster"><Poster src={r.poster} name={r.name} /></span>
						<span class="text">
							<span class="name">{r.name}</span>
							<span class="line">{lineOf(r)}</span>
						</span>
						{#if added(r)}
							<Button variant="plain" size="sm" icon="check" class="okword" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: r.name })} onclick={() => {}}>
								{t('requests.personalLists.added')}
							</Button>
						{:else}
							<Button variant="plain" size="sm" icon="plus" busy={busyKey === r.key} aria-label={t('requests.personalLists.addName', { name: r.name })} onclick={() => onadd(r)}>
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
				{#if searchFailed}
					<div class="failed" role="alert">
						<span>{t('requests.personalLists.searchFailed')}</span>
						<Button variant="secondary" size="sm" onclick={onretry}>{t('requests.personalLists.tryAgain')}</Button>
					</div>
				{/if}
			{:else if results && searchFailed}
				<div class="panelbody">
					<LoadError hasData={false} message={t('requests.personalLists.searchFailed')} {onretry} />
				</div>
			{:else if results}
				<div class="panelbody">
					<EmptyState icon="search" title={t('requests.personalLists.searchNoResults')} compact />
				</div>
			{/if}
		</div>
	</div>

	{#if chrome}
		<Donebar {listHref} {inline} />
	{/if}
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
		width: 100%;
		/* One reading column for one search; no token holds its width. */
		max-width: 640px;
		margin-inline: auto;
	}
	.pane {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
	}
	/* While the field holds the focus, the whole pane wears the focus ring. */
	.pane:focus-within {
		box-shadow: var(--focus-ring);
	}
	.rows > * {
		border-block-end: var(--border-w) solid var(--line);
	}
	.rows > *:first-child {
		border-block-start: var(--border-w) solid var(--line);
	}
	.rows > *:last-child {
		border-block-end: 0;
	}
	.panelhead {
		padding: var(--s-3) var(--s-4);
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		flex-wrap: nowrap;
		padding: var(--s-3) var(--s-4);
	}
	.poster {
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
		overflow-wrap: break-word;
	}
	.okword {
		color: var(--ok-text);
	}
	.panelbody {
		padding: var(--s-4);
	}
	.failstrip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-4);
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
		padding: var(--s-3) var(--s-4);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	@media (max-width: 767px) {
		.view {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
		.view.inline {
			min-height: 0;
		}
	}
</style>
