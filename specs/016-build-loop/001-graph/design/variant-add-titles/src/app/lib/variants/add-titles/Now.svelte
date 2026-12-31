<script lang="ts">
	// The present Add titles view, drawn from the same props as the five forms,
	// so ?v=now shows today's component with the same data. The markup and the
	// styles are the present ones; only the facts arrive as props now.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import TitleSearchField from '#lib/requests/TitleSearchField.svelte';
	import Head from './head.svelte';
	import Donebar from './donebar.svelte';
	import { lineOf, onList, suggestionLine, type AddTitlesProps } from './types.ts';
	import type { SearchResult } from '#lib/requests/personal-lists.ts';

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
</script>

<div class="view" class:inline>
	{#if chrome}
		<Head {list} {listHref} />
	{/if}

	<TitleSearchField bind:term oninput={() => oninput?.(term)} label={t('requests.personalLists.searchLabel')} placeholder={t('requests.personalLists.searchPlaceholder')} {note} />

	{#if !term.trim() && suggestions.length > 0}
		<section class="suggest">
			<h2>{t('requests.personalLists.fromWatchlist')}</h2>
			<div class="rows">
				{#each suggestions as i (i.id)}
					<div class="row">
						<span class="poster">
							{#if i.poster}<img src={i.poster} alt="" loading="lazy" />{:else}<ArtPlaceholder name={i.name} shape="poster" />{/if}
						</span>
						<span class="text">
							<span class="name">{i.name}</span>
							<span class="line">{suggestionLine(i)}</span>
						</span>
						{#if suggestionAddedIds.has(i.id)}
							<Button variant="secondary" size="sm" icon="check" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: i.name })} onclick={() => {}}>
								{t('requests.personalLists.added')}
							</Button>
						{:else}
							<Button variant="primary" size="sm" icon="plus" busy={suggestionBusyId === i.id} aria-label={t('requests.personalLists.addName', { name: i.name })} onclick={() => onaddSuggestion(i)}>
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
			{#each [1, 2, 3] as n (n)}
				<div class="result sk" aria-hidden="true">
					<span class="poster"></span>
					<span class="text"><span class="line-sk"></span><span class="line-sk short"></span></span>
				</div>
			{/each}
		{:else if results && results.length > 0}
			{#each results as r (r.key)}
				<div class="result">
					<span class="poster">
						{#if r.poster}<img src={r.poster} alt="" />{:else}<ArtPlaceholder name={r.name} shape="poster" />{/if}
					</span>
					<span class="text">
						<span class="name">{r.name}</span>
						<span class="line">{lineOf(r)}</span>
					</span>
					{#if added(r)}
						<Button variant="secondary" size="sm" icon="check" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: r.name })} onclick={() => {}}>
							{t('requests.personalLists.added')}
						</Button>
					{:else}
						<Button variant="primary" size="sm" icon="plus" busy={busyKey === r.key} aria-label={t('requests.personalLists.addName', { name: r.name })} onclick={() => onadd(r)}>
							{t('requests.personalLists.add')}
						</Button>
					{/if}
				</div>
			{/each}
			{#if searchFailed}
				<div class="failed">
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
		margin-top: var(--s-5);
	}
	.suggest h2 {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-3);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-4);
	}
	.result,
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-height: 72px;
	}
	.poster {
		/* Positioned so a missing poster's placeholder fills this box and not
		   the page; the present file misses this and its data never showed a
		   missing poster, so the bug stayed hidden. */
		position: relative;
		flex: none;
		width: var(--s-12);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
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
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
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
	/* The skeleton heights below are the present view's own numbers, kept so
	   now matches the live component exactly; no token holds them. */
	.result.sk {
		background: var(--surface-1);
	}
	.sk .poster,
	.line-sk {
		display: block;
		border-radius: var(--r-sm);
		background: color-mix(in srgb, var(--text) 8%, transparent);
	}
	.sk .poster {
		height: 72px;
	}
	.line-sk {
		height: 14px;
		width: 60%;
	}
	.line-sk.short {
		width: 35%;
		height: 11px;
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
