<script lang="ts">
	// Form D, yours apart: a result that is already on the list leaves the
	// rows and waits in an Added panel of its own, beside the open rows on
	// desktop and above them on the phone. What is still addable keeps a
	// bordered card with a quiet Add, so the two cases never look alike and a
	// person never presses Add on a title the list already holds. The move
	// itself is the confirmation: the row you pressed joins the Added panel.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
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
	const zone = $derived(results ? results.filter(added) : []);
	const open = $derived(results ? results.filter((r) => !added(r)) : []);
</script>

<div class="view" class:inline>
	{#if chrome}
		<Head {list} {listHref} />
	{/if}

	<Field bind:term {note} look="card" {oninput} />

	{#if !term.trim() && suggestions.length > 0}
		<section class="suggest">
			<h2>{t('requests.personalLists.fromWatchlist')}</h2>
			<div class="cards">
				{#each suggestions as i (i.id)}
					<div class="card">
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
			<div class="cards" aria-hidden="true">
				{#each [1, 2, 3] as n (n)}
					<div class="card">
						<span class="poster"><Skeleton shape="poster" /></span>
						<span class="text"><Skeleton shape="line" width="75%" /><Skeleton shape="line" width="45%" /></span>
					</div>
				{/each}
			</div>
		{:else if results && searchFailed}
			<LoadError hasData={false} message={t('requests.personalLists.searchFailed')} {onretry} />
		{:else if results && results.length === 0}
			<EmptyState icon="search" title={t('requests.personalLists.searchNoResults')} compact />
		{:else if results}
			<div class="cols" class:withzone={zone.length > 0 && open.length > 0}>
				{#if zone.length > 0}
					<section class="zone">
						<h2>{t('requests.personalLists.added')}</h2>
						<div class="zonerows">
							{#each zone as r (r.key)}
								<div class="zrow">
									<span class="zposter"><Poster src={r.poster} name={r.name} /></span>
									<span class="text">
										<span class="name">{r.name}</span>
										<span class="line">{lineOf(r)}</span>
									</span>
									<span class="zmark" aria-hidden="true"><Icon name="check" size={16} /></span>
								</div>
							{/each}
						</div>
					</section>
				{/if}
				{#if open.length > 0}
					<div class="main">
						<div class="cards">
							{#each open as r (r.key)}
								<div class="card">
									<span class="poster"><Poster src={r.poster} name={r.name} /></span>
									<span class="text">
										<span class="name">{r.name}</span>
										<span class="line">{lineOf(r)}</span>
									</span>
									<Button variant="secondary" size="sm" icon="plus" busy={busyKey === r.key} aria-label={t('requests.personalLists.addName', { name: r.name })} onclick={() => onadd(r)}>
										{t('requests.personalLists.add')}
									</Button>
								</div>
								{#if failedKey === r.key}
									<div class="failstrip" role="alert">
										<span>{t('requests.personalLists.addFailed')}</span>
										<Button variant="plain" size="sm" onclick={() => onadd(r)}>{t('requests.personalLists.tryAgain')}</Button>
									</div>
								{/if}
							{/each}
						</div>
					</div>
				{/if}
			</div>
			{#if searchFailed}
				<div class="failed" role="alert">
					<span>{t('requests.personalLists.searchFailed')}</span>
					<Button variant="secondary" size="sm" onclick={onretry}>{t('requests.personalLists.tryAgain')}</Button>
				</div>
			{/if}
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
	.cards {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	/* The app's global card style adds a margin between sibling cards; the gap
	   above already spaces them. */
	.cards > .card + .card {
		margin-block-start: 0;
	}
	.suggest .cards {
		margin-block-start: var(--s-3);
	}
	.card {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.poster {
		flex: none;
		width: var(--s-12);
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
	.cols {
		display: grid;
		gap: var(--s-4);
	}
	.zone {
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.zone h2 {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.zonerows {
		display: flex;
		flex-direction: column;
		margin-block-start: var(--s-2);
	}
	.zrow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-2) 0;
		border-block-end: var(--border-w) solid var(--line);
	}
	.zonerows > .zrow:last-child {
		border-block-end: 0;
	}
	.zposter {
		flex: none;
		width: var(--s-10);
		border-radius: var(--r-sm);
		overflow: hidden;
	}
	.zmark {
		flex: none;
		display: grid;
		place-items: center;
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
		margin-block-start: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	@media (min-width: 768px) {
		.cols.withzone {
			/* The Added column beside the open rows; no token holds its width. */
			grid-template-columns: minmax(0, 1fr) 280px;
			grid-template-areas: 'main zone';
			align-items: start;
		}
		.cols.withzone .main {
			grid-area: main;
		}
		.cols.withzone .zone {
			grid-area: zone;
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
