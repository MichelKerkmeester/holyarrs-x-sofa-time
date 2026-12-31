<script lang="ts">
	// Form C, poster wall: the results become a grid of posters, each with its
	// name and fact line under it and a round add button on the art that turns
	// into a check once the title is on the list. A person scans pictures
	// instead of lines, and the line under the name tells near-identical titles
	// apart. Added tiles keep their place with an Added tag, so the wall never
	// jumps while a person adds several titles.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Head from './head.svelte';
	import Donebar from './donebar.svelte';
	import Field from './field.svelte';
	import AddDot from './add-dot.svelte';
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
	// The result whose add failed, so the wall can offer the press again below it.
	const failedResult = $derived(results?.find((r) => r.key === failedKey) ?? null);
</script>

<div class="view" class:inline>
	{#if chrome}
		<Head {list} {listHref} />
	{/if}

	<Field bind:term {note} look="card" {oninput} />

	{#if !term.trim() && suggestions.length > 0}
		<section class="suggest">
			<h2>{t('requests.personalLists.fromWatchlist')}</h2>
			<div class="grid">
				{#each suggestions as i (i.id)}
					<div class="tile">
						<div class="art">
							<Poster src={i.poster} name={i.name} />
							<span class="dotwrap">
								<AddDot
									label={sAdded(i) ? t('requests.personalLists.addedName', { name: i.name }) : t('requests.personalLists.addName', { name: i.name })}
									added={sAdded(i)}
									busy={suggestionBusyId === i.id}
									over
									onclick={() => onaddSuggestion(i)}
								/>
							</span>
						</div>
						<p class="name">{i.name}{#if sAdded(i)} <span class="tag">{t('requests.personalLists.added')}</span>{/if}</p>
						<p class="line">{suggestionLine(i)}</p>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	<div class="body">
		{#if searching}
			<div class="grid" aria-hidden="true">
				{#each [1, 2, 3, 4] as n (n)}
					<div class="tile">
						<Skeleton shape="poster" />
						<Skeleton shape="line" width="75%" />
						<Skeleton shape="line" width="45%" />
					</div>
				{/each}
			</div>
		{:else if results && results.length > 0}
			<div class="grid">
				{#each results as r (r.key)}
					<div class="tile">
						<div class="art">
							<Poster src={r.poster} name={r.name} />
							<span class="dotwrap">
								<AddDot
									label={added(r) ? t('requests.personalLists.addedName', { name: r.name }) : t('requests.personalLists.addName', { name: r.name })}
									added={added(r)}
									busy={busyKey === r.key}
									over
									onclick={() => onadd(r)}
								/>
							</span>
						</div>
						<p class="name">{r.name}{#if added(r)} <span class="tag">{t('requests.personalLists.added')}</span>{/if}</p>
						<p class="line">{lineOf(r)}</p>
					</div>
				{/each}
			</div>
			{#if failedResult}
				<div class="failstrip" role="alert">
					<span>{t('requests.personalLists.addFailed')}</span>
					<Button variant="secondary" size="sm" onclick={() => onadd(failedResult)}>{t('requests.personalLists.tryAgain')}</Button>
				</div>
			{/if}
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
	.body {
		margin-block-start: var(--s-4);
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--s-4) var(--s-3);
	}
	/* The Watchlist offers at most three titles, so three columns always fit. */
	.suggest .grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin-block-start: var(--s-3);
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.art {
		position: relative;
		margin-block-end: var(--s-1);
	}
	.dotwrap {
		position: absolute;
		inset-block-end: var(--s-2);
		inset-inline-end: var(--s-2);
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: break-word;
	}
	.tag {
		/* The block edge eats the space in the template, so the gap lives here. */
		margin-inline-start: var(--s-2);
		color: var(--ok-text);
		font: var(--t-footnote);
		font-weight: 600;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: break-word;
	}
	.failstrip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-block-start: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--fail) 8%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	/* A search that half failed says so under the wall it did find. */
	.failed {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-block-start: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	@media (min-width: 768px) {
		.grid {
			/* Tile width of the wall; no token holds it. Six results fill one row. */
			grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
			gap: var(--s-5) var(--s-4);
		}
		.suggest .grid {
			grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		}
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
