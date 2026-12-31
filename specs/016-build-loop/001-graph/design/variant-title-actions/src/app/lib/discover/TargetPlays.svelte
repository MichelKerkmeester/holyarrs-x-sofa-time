<script lang="ts">
	// Stand-in for feature 1's TargetPlays.svelte, which this app does not have
	// yet, drawn only in the seasonsOnly form the title page mounts for a show
	// outside the Library: the list of seasons, one row each with the season
	// name and the watched circle of that season, and no Mark watched button of
	// its own. The real part reads the plays itself, shows skeleton rows while
	// it reads, lists specials last and draws nothing when the read answers 404
	// (a Kid, or a hidden kind); a failed read draws nothing here too. Feature 1
	// owns the real part, its SeasonTick and the press behaviour of the circle.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { seasonName } from '#lib/shows/labels.ts';
	import { titlePlays, loadTitlePlays } from '#lib/mediafiles/plays.svelte.ts';
	import TickCircle from '#lib/shows/TickCircle.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { untrack } from 'svelte';

	let {
		kind,
		tmdb,
		name,
		seasons = [],
		seasonsOnly = false
	}: {
		kind: string;
		tmdb: string;
		name: string;
		seasons?: { number: number; episodes?: number }[];
		seasonsOnly?: boolean;
	} = $props();

	$effect(() => {
		const k = kind;
		const key = tmdb;
		untrack(() => void loadTitlePlays(k, key));
	});
	const entry = $derived(titlePlays(kind, tmdb));
	const failed = $derived(entry === 'error');
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes : []);
	// Specials last, as the real part lists them.
	const rows = $derived(
		[...seasons]
			.sort((a, b) => Number(a.number === 0) - Number(b.number === 0) || a.number - b.number)
			.map((s) => ({
				number: s.number,
				label: s.number === 0 ? t('shows.season.specials') : seasonName(s.number),
				total: s.episodes ?? 0,
				watched: plays.filter((p) => p.watched && p.season === s.number).length
			}))
	);
</script>

{#if seasonsOnly && !failed && rows.length}
	<section class="tp-plays" aria-label={name} data-testid="target-plays">
		{#if !entry || entry === 'loading'}
			<div class="sk" aria-busy="true">{#each [0, 1] as i (i)}<Skeleton lines={1} />{/each}</div>
		{:else}
			<ul>
				{#each rows as r (r.number)}
					<li>
						<span class="nm">{r.label}</span>
						<TickCircle watched={r.watched} total={r.total} />
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/if}

<style>
	.tp-plays { margin-top: var(--s-4); padding: var(--s-2) var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	ul { list-style: none; margin: 0; padding: 0; }
	li { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); min-height: var(--tap); }
	li + li { border-top: var(--border-w) solid var(--line); }
	.nm { font: var(--t-headline); }
	.sk { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-2) 0; }
</style>
