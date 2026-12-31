<script lang="ts">
	// The variant part page: one add-titles form alone, chosen by ?v=now or
	// ?v=A to ?v=E. The box with data-part holds the form as people meet it,
	// in use with real results, and under it the other states that matter,
	// each under a small label and drawn inline. The shoot tool crops to
	// data-part, so one picture carries the form and its states together.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Now from '#lib/variants/add-titles/Now.svelte';
	import A from '#lib/variants/add-titles/A.svelte';
	import B from '#lib/variants/add-titles/B.svelte';
	import C from '#lib/variants/add-titles/C.svelte';
	import D from '#lib/variants/add-titles/D.svelte';
	import E from '#lib/variants/add-titles/E.svelte';
	import { existingKeys } from '#lib/variants/add-titles/types.ts';
	import { addListItem, fetchList, fetchOwnWatchlist, searchTitles, watchlistSuggestions, type ListAnswer, type ListItem, type SearchResult } from '#lib/requests/personal-lists.ts';

	const variant = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[variant as keyof typeof forms] ?? Now);

	let list = $state<ListAnswer | null>(null);
	let watchlist = $state<ListAnswer | null>(null);
	let ready = $state(false);

	// The main draw is in use: its own field, search and add, as on the real page.
	let term = $state('the');
	let results = $state<SearchResult[] | null>(null);
	let searching = $state(false);
	let searchFailed = $state(false);
	let addedKeys = $state<Set<string>>(new Set());
	let busyKey = $state<string | null>(null);
	let failedKey = $state<string | null>(null);
	let suggestAdded = $state<Set<number>>(new Set());
	let suggestBusyId = $state<number | null>(null);
	// The results of the open search, kept for the state draws under the main one.
	let base = $state<SearchResult[] | null>(null);

	let timer: ReturnType<typeof setTimeout> | undefined;
	function typed(value: string) {
		term = value;
		clearTimeout(timer);
		const q = value.trim();
		if (!q) {
			results = null;
			searchFailed = false;
			searching = false;
			failedKey = null;
			return;
		}
		searching = true;
		timer = setTimeout(() => void run(q), 250);
	}

	async function run(q: string) {
		searchFailed = false;
		searching = true;
		const { results: found, failed: f } = await searchTitles(q);
		// A slow answer never replaces the words now in the field.
		if (term.trim() !== q) return;
		results = found;
		searchFailed = f;
		searching = false;
	}

	const isAdded = (r: SearchResult) => addedKeys.has(r.key) || (!!r.title_id && !!list && list.items.some((i) => i.title_id === r.title_id));

	async function add(r: SearchResult) {
		if (!list || busyKey !== null || isAdded(r)) return;
		busyKey = r.key;
		failedKey = null;
		try {
			await addListItem(list.id, r);
			addedKeys = new Set([...addedKeys, r.key]);
		} catch {
			failedKey = r.key;
		} finally {
			busyKey = null;
		}
	}

	const resultOf = (i: ListItem): SearchResult => ({
		key: `${i.kind}:${i.tmdb_id || i.ref}`,
		kind: i.kind,
		name: i.name,
		year: i.year,
		poster: i.poster,
		tmdb_id: i.tmdb_id,
		ref: i.ref
	});

	async function addSuggestion(i: ListItem) {
		if (!list || suggestBusyId !== null || suggestAdded.has(i.id)) return;
		suggestBusyId = i.id;
		try {
			await addListItem(list.id, resultOf(i));
			suggestAdded = new Set([...suggestAdded, i.id]);
			addedKeys = new Set([...addedKeys, resultOf(i).key]);
		} finally {
			suggestBusyId = null;
		}
	}

	onMount(async () => {
		try {
			list = await fetchList('2');
			watchlist = await fetchOwnWatchlist().catch(() => null);
			addedKeys = existingKeys(list);
			await run('the');
			base = results;
		} finally {
			ready = true;
		}
	});

	const listHref = $derived(list ? to(`/lists/${list.id}`) : to('/lists'));
	const suggestions = $derived(list ? watchlistSuggestions(watchlist, list.id, list.items) : []);
	const note = $derived(results && !searching && (results.length > 0 || !searchFailed) ? tn('requests.personalLists.resultCount', results.length) : '');
	const noop = () => {};

	// The key of a result by its name, for the state draws that mark one row.
	const keyOf = (name: string) => base?.find((r) => r.name === name)?.key ?? null;

	// The other states that matter, each drawn inline under its own label.
	// The present form shows a failed add as a toast only, so its page skips
	// that draw: there is no inline state to show.
	interface StateDraw {
		label: string;
		term: string;
		results: SearchResult[] | null;
		searching?: boolean;
		searchFailed?: boolean;
		busyKey?: string | null;
		failedKey?: string | null;
		note?: string;
	}
	const states = $derived(
		(
			[
				{ label: 'requests.variantAddTitles.stateBefore', term: '', results: null },
				{ label: 'requests.variantAddTitles.stateLoading', term: 'the', results: null, searching: true },
				{ label: 'requests.variantAddTitles.stateBusy', term: 'the', results: base, busyKey: keyOf('The Prestige') },
				{ label: 'requests.variantAddTitles.stateNone', term: 'the', results: [], note: tn('requests.personalLists.resultCount', 0) },
				{ label: 'requests.variantAddTitles.stateSearchFailed', term: 'the', results: [], searchFailed: true },
				{ label: 'requests.variantAddTitles.stateAddFailed', term: 'the', results: base, failedKey: keyOf('The Last of Us') }
			] as StateDraw[]
		).filter((s) => variant !== 'now' || s.label !== 'requests.variantAddTitles.stateAddFailed')
	);
</script>

<div class="box" data-part aria-busy={ready ? undefined : true}>
	<header class="head">
		<h1 class="title">{t('requests.personalLists.addTitlesTitle')}</h1>
		<p class="subtitle">{variant === 'now' ? t('requests.variantAddTitles.formNow') : t('requests.variantAddTitles.formLetter', { letter: variant })}</p>
	</header>

	{#if !ready || !list}
		<p class="loading">{t('frame.layout.loading')}</p>
	{:else}
		<section class="group">
			<h2 class="label">{t('requests.variantAddTitles.stateMain')}</h2>
			<Form
				{list}
				{listHref}
				bind:term
				{note}
				{results}
				{searching}
				searchFailed={searchFailed}
				{addedKeys}
				{busyKey}
				{failedKey}
				{suggestions}
				suggestionAddedIds={suggestAdded}
				suggestionBusyId={suggestBusyId}
				inline
				oninput={(v) => typed(v)}
				onadd={(r) => void add(r)}
				onaddSuggestion={(i) => void addSuggestion(i)}
				onretry={() => void run(term.trim())}
			/>
		</section>

		{#each states as s (s.label)}
			<section class="group">
				<h2 class="label">{t(s.label)}</h2>
				<Form
					{list}
					{listHref}
					term={s.term}
					note={s.note ?? ''}
					results={s.results}
					searching={s.searching ?? false}
					searchFailed={s.searchFailed ?? false}
					{addedKeys}
					busyKey={s.busyKey ?? null}
					failedKey={s.failedKey ?? null}
					{suggestions}
					chrome={false}
					inline
					oninput={noop}
					onadd={noop}
					onaddSuggestion={noop}
					onretry={noop}
				/>
			</section>
		{/each}
	{/if}
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.title {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.subtitle {
		color: var(--text-muted);
		font: var(--t-body);
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.loading {
		color: var(--text-muted);
		font: var(--t-body);
	}
</style>
