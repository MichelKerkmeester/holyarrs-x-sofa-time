<script lang="ts">
	// The one host that opens the add, ask and "all" sheets of a list.
	// one(item) is a row press, all(name, items) is the menu press for every missing movie,
	// walk(items) goes over the missing TV shows one dialog at a time.
	// In this mockup a row press marks the row sent in place; the real build opens the
	// one-tap add or ask sheet of phase 007-f02 here, and walk opens one show dialog at a time.
	import { session } from '#lib/core/session.svelte.ts';
	import type { ExploreCard } from '#lib/ui/title-cards.ts';
	import AskAllSheet from './AskAllSheet.svelte';
	import IncludeWatchedSheet from './IncludeWatchedSheet.svelte';
	import { bulkPlan, type ListItem } from './personal-lists.ts';

	let { onsent }: { onsent?: (item: ListItem, word: 'search' | 'request') => void } = $props();

	let askAll: ReturnType<typeof AskAllSheet> | undefined = $state();
	let question = $state(false);
	let qCount = $state(0);
	let qAllWatched = $state(false);
	let pending: { name: string; plan: ReturnType<typeof bulkPlan> } | null = null;
	// The items the open sheet plans from, so a finished line can mark its row sent.
	let sheetItems: ListItem[] = [];

	const canManage = $derived(session.can('manage_library'));

	// The card the sheet plans from: the TMDB id in ref is what the plan and the send read.
	function cardOf(item: ListItem): ExploreCard {
		return {
			key: `list-${item.id}`,
			kind: item.kind,
			name: item.name,
			year: item.year,
			image: item.poster,
			ref: item.tmdb_id ? `tmdb:${item.tmdb_id}` : undefined,
			titleId: item.title_id ?? undefined,
			badges: []
		};
	}

	function openSheet(name: string, movies: ListItem[], plan: ReturnType<typeof bulkPlan>) {
		sheetItems = [...movies, ...plan.notOut];
		const cards = sheetItems.map(cardOf);
		const notOut = new Set(plan.notOut.map((i) => String(i.tmdb_id)));
		askAll?.open(name, cards, canManage, undefined, { notOut, max: 100, showsLeftOut: plan.showsLeftOut });
	}

	// A line the sheet finished marks its row sent in place, as a row press does.
	function online(l: { card: { key: string }; state: string }) {
		if (l.state !== 'requested') return;
		const id = Number(String(l.card.key).slice(5));
		const item = sheetItems.find((i) => i.id === id);
		if (item) onsent?.(item, canManage ? 'search' : 'request');
	}

	/** A row press: the real build opens the one-tap add or ask sheet for this title. */
	export function one(item: ListItem) {
		onsent?.(item, canManage ? 'search' : 'request');
	}

	/** The menu press: every missing movie, after the question when watched ones are missing. */
	export function all(name: string, items: ListItem[]) {
		const plan = bulkPlan(items);
		if (!plan.send.length) return;
		if (plan.watchedMissing.length) {
			pending = { name, plan };
			qCount = plan.watchedMissing.length;
			qAllWatched = plan.watchedMissing.length === plan.send.length;
			question = true;
			return;
		}
		openSheet(name, plan.send, plan);
	}

	/** The missing TV shows, one dialog at a time in the real build; not drawn in this mockup. */
	export function walk(items: ListItem[]) {
		void items;
	}

	function chose(choice: 'only' | 'too') {
		if (!pending) return;
		const movies = choice === 'too' ? pending.plan.send : pending.plan.send.filter((i) => !i.watched);
		openSheet(pending.name, movies, pending.plan);
		pending = null;
	}
</script>

<AskAllSheet bind:this={askAll} {online} />
<IncludeWatchedSheet bind:open={question} count={qCount} allWatched={qAllWatched} onchoice={chose} />
