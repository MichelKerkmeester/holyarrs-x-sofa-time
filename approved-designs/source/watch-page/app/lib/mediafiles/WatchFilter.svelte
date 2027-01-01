<script lang="ts" module>
	export type FilterPick = { server: string; genre: string; list: string };
	export const NO_FILTER: FilterPick = { server: 'all', genre: '', list: '' };
	export const picked = (f: FilterPick) => [f.server !== 'all', f.genre !== '', f.list !== ''].filter(Boolean).length;
</script>

<script lang="ts">
	// The filter of a list of shows, in two places: the button on the line of the sort and the
	// view, and the choices that are on, each with its own cross, on the line under it.
	// Every choice says how many shows it leaves, so nobody picks an empty list.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import FilterChip from '#lib/ui/FilterChip.svelte';
	import WatchFilterMenu from './WatchFilterMenu.svelte';
	import WatchFilterSheet from './WatchFilterSheet.svelte';
	import { filterShows, type UpNextShow } from './watch-view.ts';

	let {
		part,
		shows,
		filter = $bindable(),
		listNames = {},
		wide = true,
		onopen,
		open = $bindable(false),
		button = true
	}: {
		part: 'button' | 'chosen';
		shows: UpNextShow[];
		filter: FilterPick;
		/** The list names per show, joined with a semicolon. */
		listNames?: Record<string, string>;
		wide?: boolean;
		/** Called when the choices open, so the page reads the lists only then. */
		onopen?: () => void;
		/** Lets a caller open the sheet from its own button. */
		open?: boolean;
		/** The sheet keeps its own button unless a caller brings one. */
		button?: boolean;
	} = $props();

	type Key = keyof FilterPick;
	const left = (f: FilterPick) => filterShows(shows, { ...f, listNames } as Parameters<typeof filterShows>[1]).length;
	const count = $derived(picked(filter));
	const label = $derived(count ? `${t('watch.filter.button')}, ${tn('watch.filter.on', count)}` : t('watch.filter.button'));
	const serverWord = (v: string) => (v === 'on_server' ? t('watch.state.onServer') : t('watch.state.missing'));
	const genres = $derived([...new Set(shows.flatMap((s) => s.genres ?? []))].sort());
	const lists = $derived([...new Set(Object.values(listNames).flatMap((n) => n.split('; ')))].filter((n) => n && filterShows(shows, { list: n, listNames }).length > 0).sort());
	const groups = $derived(
		[
			{ key: 'server' as Key, name: t('watch.filter.next'), options: ['on_server', 'not_on_server'].map((v) => ({ value: v, word: serverWord(v) })) },
			{ key: 'genre' as Key, name: t('watch.filter.genre'), options: genres.map((v) => ({ value: v, word: v })) },
			{ key: 'list' as Key, name: t('watch.filter.list'), options: lists.map((v) => ({ value: v, word: v })) }
		].filter((g) => g.options.length > 0)
	);
	const chosen = $derived(groups.filter((g) => filter[g.key] !== NO_FILTER[g.key]).map((g) => ({ key: g.key, word: g.key === 'server' ? serverWord(filter.server) : filter[g.key] })));

	const off = (key: Key) => (filter = { ...filter, [key]: NO_FILTER[key] });
	const pick = (key: Key, value: string) => (filter[key] === value ? off(key) : (filter = { ...filter, [key]: value }));
	const ready = $derived(
		groups.map((g) => ({
			key: g.key,
			name: g.name,
			chosen: chosen.find((c) => c.key === g.key)?.word ?? '',
			options: g.options.map((o) => {
				const many = left({ ...filter, [g.key]: o.value });
				const on = filter[g.key] === o.value;
				return { value: o.value, word: o.word, many, on, empty: many === 0 && !on };
			})
		}))
	);
</script>

{#if part === 'button'}
	{#if wide}
		<WatchFilterMenu groups={ready} {count} left={left(filter)} total={shows.length} {label} {pick} clear={() => (filter = NO_FILTER)} onopen={() => onopen?.()} />
	{:else}
		<WatchFilterSheet groups={ready} {count} left={left(filter)} {label} {pick} clear={() => (filter = NO_FILTER)} onopen={() => onopen?.()} bind:open {button} />
	{/if}
{:else if count}
	<div class="chosen" role="group" aria-label={label}>
		<div class="chips">
		{#each chosen as c (c.key)}
			<FilterChip label={c.word} onremove={() => off(c.key)} />
		{/each}
		</div>
		<button type="button" class="clear" onclick={() => (filter = NO_FILTER)}>{t('watch.filter.clear')}</button>
	</div>
{/if}

<style>
	/* Lines stand further apart than the tap areas reach, so no area covers a chip above it. */
	.chosen { display: flex; align-items: flex-start; gap: .75rem; }
	.chips { display: flex; flex-wrap: wrap; gap: .75rem .5rem; min-width: 0; }
	/* On a phone it stands at the end of the line, and the labels wrap before they reach it. */
	@media (max-width: 767px) { .chips { flex: 1; } .clear { margin-inline-end: -.375rem; } }
	/* Words only, in the size of the chips, with the same large tap area. */
	.clear { position: relative; flex: none; height: var(--pill-h); padding: 0 .375rem; border: 0; border-radius: var(--pill-r); background: none; color: var(--text-muted); font: var(--pill-font); cursor: pointer; }
	@media (hover: hover) { .clear:hover { color: var(--text); } }
	.clear:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.clear::after { content: ''; position: absolute; inset: -.25rem; }
	@media (pointer: coarse) { .clear::after { inset: -.75rem -.5rem; } }
</style>
