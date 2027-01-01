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
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import FilterDropdown from './filter-dropdown.svelte';
	import FilterSheet from './filter-sheet.svelte';
	import { filterShows, type UpNextShow } from '#lib/mediafiles/index.ts';

	let {
		part,
		shows,
		filter = $bindable(),
		listNames = {},
		wide = true,
		onopen
	}: {
		part: 'button' | 'chosen';
		shows: UpNextShow[];
		filter: FilterPick;
		/** The list names per show, joined with a semicolon. */
		listNames?: Record<string, string>;
		wide?: boolean;
		/** Called when the choices open, so the page reads the lists only then. */
		onopen?: () => void;
	} = $props();

	const Form = $derived(wide ? FilterDropdown : FilterSheet);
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
	<Form groups={ready} {count} left={left(filter)} total={shows.length} {label} {pick} {off} clear={() => (filter = NO_FILTER)} onopen={() => onopen?.()} />
{:else if count}
	<div class="chosen" role="group" aria-label={label}>
		{#each chosen as c (c.key)}
			<button type="button" class="pill" aria-label={t('ui.chip.remove', { label: c.word })} onclick={() => off(c.key)}>{c.word}<Icon name="x" size={14} /></button>
		{/each}
		<Button variant="plain" size="sm" onclick={() => (filter = NO_FILTER)}>{t('watch.filter.clear')}</Button>
	</div>
{/if}

<style>
	.chosen { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
	.pill { position: relative; display: inline-flex; align-items: center; gap: .375rem; min-height: var(--ctl-sm); padding-inline: .75rem .625rem; border: 0; border-radius: var(--r-ctl); background: var(--ctl-track); color: var(--ctl-ink); font: 600 .875rem/1.2 var(--font-ui); letter-spacing: -.01em; cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.pill:hover { background: var(--ctl-fill-hover); }
	.pill:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pill > :global(svg) { width: .875rem; height: .875rem; color: var(--ctl-ink-soft); }
	.pill:hover > :global(svg) { color: inherit; }
	@media (max-width: 767px) { .pill { min-height: 2.25rem; } }
	/* The touch area grows, the pill keeps its size. */
	@media (pointer: coarse) { .pill::after { content: ''; position: absolute; inset: -.25rem 0; } }
</style>
