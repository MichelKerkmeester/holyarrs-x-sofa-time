<script lang="ts">
	// The variant part page: one form of the sort, filter and view switch
	// alone, picked with ?v=now or ?v=A to ?v=E. The box with data-part holds
	// the component as people meet it, under a heading with a search beside it,
	// then the states that matter, each under a small label. The shows come
	// from GET /api/v1/my/up-next and the list names from GET /api/v1/my/lists,
	// which the states file answers with the same data the page pictures use,
	// so every picture agrees.
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SplitDaysControl from '#lib/mediafiles/SplitDaysControl.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import Now from '#lib/variants/watch-filter/Now.svelte';
	import A from '#lib/variants/watch-filter/A.svelte';
	import B from '#lib/variants/watch-filter/B.svelte';
	import C from '#lib/variants/watch-filter/C.svelte';
	import D from '#lib/variants/watch-filter/D.svelte';
	import E from '#lib/variants/watch-filter/E.svelte';
	import DaysEditor from '#lib/variants/watch-filter/DaysEditor.svelte';
	import FilterChoices from '#lib/variants/watch-filter/FilterChoices.svelte';
	import BMenu from '#lib/variants/watch-filter/BMenu.svelte';
	import EPanel from '#lib/variants/watch-filter/EPanel.svelte';
	import type { WatchFilterProps } from '#lib/variants/watch-filter/types.ts';
	import Demo from './Demo.svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms: Record<string, Component<WatchFilterProps>> = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[v] ?? Now);

	let shows = $state<UpNextShow[]>([]);
	let lists = $state<string[]>([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			shows = a.shows;
		} catch {
			shows = [];
		}
		try {
			const l = await api.get<{ lists: { name: string }[] }>('/my/lists');
			lists = l.lists.map((x) => x.name).sort();
		} catch {
			lists = [];
		}
		loading = false;
	});

	const genres = $derived([...new Set(shows.flatMap((s) => s.genres ?? []))].sort());
	const count = $derived(shows.length);

	// A genre and a list name that run long, for the state that matters.
	const LONG_GENRE = 'Science Fiction, Fantasy and Adventure';
	const LONG_LIST = 'Rainy Sundays and other slow evenings';
	const longGenres = $derived([...new Set([...genres, LONG_GENRE])].sort());
	const longLists = $derived([...lists, LONG_LIST].sort());

	const noop = () => {};
</script>

<div class="wf-page">
	{#if loading}
		<div class="wf-box" data-part aria-busy="true">
			<p class="wf-loading">{t('watch.variant.state.loading')}</p>
		</div>
	{:else}
		<div class="wf-box" data-part>
			<div class="wf-meet">
				<div class="wf-head">
					<h1 class="wf-title">{t('watch.upNext')}<span class="n">{tn('watch.shows', count)}</span></h1>
					<div class="wf-search" aria-hidden="true">
						<Icon name="search" size={16} />
						<span>{t('watch.filter.search')}</span>
					</div>
				</div>
				<Demo {Form} {genres} {lists} />
			</div>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.filterOn')}</h2>
				<Demo {Form} {genres} {lists} initial={{ server: 'not_on_server', genre: 'Comedy', list: 'Rainy Sundays' }} />
				{#if v === 'now' || v === 'D'}
					<div class="wf-drawn">
						<FilterChoices server="not_on_server" genre="Comedy" {genres} {lists} list="Rainy Sundays" onchange={noop} wrapNames={v === 'D'}>
							{#snippet bottom()}
								<SplitDaysControl days={7} editable={true} onsaved={noop} />
							{/snippet}
						</FilterChoices>
					</div>
				{:else if v === 'B'}
					<div class="wf-drawn"><BMenu server="not_on_server" genre="Comedy" {genres} {lists} list="Rainy Sundays" onfilter={noop} sort="last" onsort={noop} view="list" onview={noop} /></div>
				{:else if v === 'E'}
					<div class="wf-drawn"><EPanel server="not_on_server" genre="Comedy" {genres} {lists} list="Rainy Sundays" onfilter={noop} sort="last" onsort={noop} view="list" onview={noop} /></div>
				{/if}
			</section>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.longNames')}</h2>
				<Demo {Form} genres={longGenres} lists={longLists} initial={{ server: 'not_on_server', genre: LONG_GENRE, list: LONG_LIST }} />
				{#if v === 'now' || v === 'D'}
					<div class="wf-drawn">
						<FilterChoices server="not_on_server" genre={LONG_GENRE} genres={longGenres} lists={longLists} list={LONG_LIST} onchange={noop} wrapNames={v === 'D'}>
							{#snippet bottom()}
								<SplitDaysControl days={7} editable={true} onsaved={noop} />
							{/snippet}
						</FilterChoices>
					</div>
				{:else if v === 'B'}
					<div class="wf-drawn"><BMenu server="not_on_server" genre={LONG_GENRE} genres={longGenres} lists={longLists} list={LONG_LIST} onfilter={noop} sort="last" onsort={noop} view="list" onview={noop} /></div>
				{:else if v === 'E'}
					<div class="wf-drawn"><EPanel server="not_on_server" genre={LONG_GENRE} genres={longGenres} lists={longLists} list={LONG_LIST} onfilter={noop} sort="last" onsort={noop} view="list" onview={noop} /></div>
				{/if}
			</section>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.daysInvalid')}</h2>
				<div class="wf-drawn"><DaysEditor days={7} ondays={noop} moment="invalid" draft="0" /></div>
			</section>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.daysBusy')}</h2>
				<div class="wf-drawn"><DaysEditor days={7} ondays={noop} moment="busy" /></div>
			</section>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.daysFailed')}</h2>
				<div class="wf-drawn"><DaysEditor days={7} ondays={noop} moment="failed" /></div>
			</section>

			<section class="wf-group">
				<h2 class="wf-label">{t('watch.variant.state.member')}</h2>
				<Demo {Form} {genres} {lists} initial={{ canEditDays: false }} />
				{#if v === 'now' || v === 'D'}
					<div class="wf-drawn">
						<FilterChoices server="all" genre="" {genres} {lists} list="" onchange={noop} wrapNames={v === 'D'}>
							{#snippet bottom()}
								<SplitDaysControl days={7} editable={false} onsaved={noop} />
							{/snippet}
						</FilterChoices>
					</div>
				{:else if v === 'B'}
					<div class="wf-drawn"><BMenu sort="last" onsort={noop} onfilter={noop} {genres} {lists} days={7} canEditDays={false} ondays={noop} view="list" onview={noop} /></div>
				{:else if v === 'E'}
					<div class="wf-drawn"><EPanel sort="last" onsort={noop} onfilter={noop} {genres} {lists} days={7} canEditDays={false} ondays={noop} view="list" onview={noop} /></div>
				{/if}
			</section>
		</div>
	{/if}
</div>

<style>
	.wf-page {
		padding: var(--s-4);
		max-width: calc(var(--s-16) * 14);
		margin-inline: auto;
	}
	.wf-box {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--bg);
	}
	.wf-meet { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.wf-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--s-2) var(--s-4); }
	.wf-title { display: flex; align-items: baseline; gap: var(--s-2); font: var(--t-title2); letter-spacing: var(--t-title2-track, normal); }
	.n { color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.wf-search {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--s-8);
		padding-inline: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.wf-group { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.wf-label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
	.wf-drawn {
		max-width: calc(var(--s-16) * 5);
		padding: var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
	}
	.wf-loading { color: var(--text-muted); font: var(--t-subhead); }
</style>
