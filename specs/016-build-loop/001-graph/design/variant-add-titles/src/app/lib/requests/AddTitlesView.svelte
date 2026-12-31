<script lang="ts">
	// The Add titles page: one search field over movies and shows, on and off the server.
	// Each result adds itself to the list with one call; nothing downloads.
	// The search and add logic stays here; the drawing belongs to the picked form,
	// so any form replaces any other without a change in this host or the page.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import { goto } from '$app/navigation';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Now from '#lib/variants/add-titles/Now.svelte';
	import A from '#lib/variants/add-titles/A.svelte';
	import B from '#lib/variants/add-titles/B.svelte';
	import C from '#lib/variants/add-titles/C.svelte';
	import D from '#lib/variants/add-titles/D.svelte';
	import E from '#lib/variants/add-titles/E.svelte';
	import { addListItem, searchTitles, watchlistSuggestions, type ListAnswer, type ListItem, type SearchResult } from './personal-lists.ts';

	let { list, watchlist = null, variant = 'now' }: { list: ListAnswer; watchlist?: ListAnswer | null; variant?: string } = $props();

	const forms = { now: Now, A, B, C, D, E };
	const Form = $derived(forms[variant as keyof typeof forms] ?? Now);

	const listHref = $derived(to(`/lists/${list.id}`));
	// Keys already on the list, so a result reads Added instead of offering a second add.
	const existing = $derived(new Set(list.items.map((i) => `${i.kind}:${i.tmdb_id || i.ref}`)));
	let added = $state<Set<string>>(new Set());
	const addedKeys = $derived(new Set([...existing, ...added]));
	let term = $state('');
	let results = $state<SearchResult[] | null>(null);
	let searching = $state(false);
	let failed = $state(false);
	let busyKey = $state<string | null>(null);
	let failedKey = $state<string | null>(null);
	let suggestAdded = $state<Set<number>>(new Set());
	let suggestBusyId = $state<number | null>(null);

	let timer: ReturnType<typeof setTimeout> | undefined;
	function typed(value: string) {
		term = value;
		clearTimeout(timer);
		const q = value.trim();
		if (!q) {
			results = null;
			failed = false;
			searching = false;
			failedKey = null;
			return;
		}
		searching = true;
		timer = setTimeout(() => void run(q), 250);
	}

	async function run(q: string) {
		failed = false;
		const { results: found, failed: f } = await searchTitles(q);
		// A slow answer never replaces the words now in the field.
		if (term.trim() !== q) return;
		results = found;
		failed = f;
		searching = false;
	}

	const isAdded = (r: SearchResult) => addedKeys.has(r.key) || (!!r.title_id && list.items.some((i) => i.title_id === r.title_id));
	const note = $derived(results && !searching && (results.length > 0 || !failed) ? tn('requests.personalLists.resultCount', results.length) : '');

	async function add(r: SearchResult) {
		if (busyKey !== null || isAdded(r)) return;
		busyKey = r.key;
		failedKey = null;
		try {
			await addListItem(list.id, r);
			added = new Set([...added, r.key]);
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				toasts.push(t('requests.personalLists.listGone'), 'fail');
				void goto(to('/lists'));
				return;
			}
			failedKey = r.key;
			toasts.push(t('requests.personalLists.addFailed'), 'fail');
		} finally {
			busyKey = null;
		}
	}

	// A Watchlist suggestion adds through the same call, as a result of its own.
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
		if (suggestBusyId !== null || suggestAdded.has(i.id)) return;
		suggestBusyId = i.id;
		try {
			await addListItem(list.id, resultOf(i));
			suggestAdded = new Set([...suggestAdded, i.id]);
			added = new Set([...added, resultOf(i).key]);
			toasts.push(t('requests.personalLists.addedName', { name: i.name }), 'ok');
		} catch {
			toasts.push(t('requests.personalLists.addFailed'), 'fail');
		} finally {
			suggestBusyId = null;
		}
	}

	// The own Watchlist offers its first titles while no search is running.
	const suggestions = $derived(watchlistSuggestions(watchlist, list.id, list.items));
</script>

<Form
	{list}
	{listHref}
	bind:term
	{note}
	{results}
	{searching}
	searchFailed={failed}
	{addedKeys}
	{busyKey}
	{failedKey}
	{suggestions}
	suggestionAddedIds={suggestAdded}
	suggestionBusyId={suggestBusyId}
	oninput={(v) => typed(v)}
	onadd={(r) => void add(r)}
	onaddSuggestion={(i) => void addSuggestion(i)}
	onretry={() => void run(term.trim())}
/>
