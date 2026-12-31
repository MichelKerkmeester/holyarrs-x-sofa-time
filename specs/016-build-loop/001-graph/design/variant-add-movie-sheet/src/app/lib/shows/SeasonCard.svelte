<script lang="ts" module>
	// The state line of a season card, in the order the spec names. Returns
	// null for a card without server facts (a show outside the Library).
	export function seasonState(facts: {
		aired?: number;
		in_library?: number;
		downloading?: number;
		failed?: number;
		not_out_yet?: number;
	} | null): { key: 'downloading' | 'failed' | 'onServer' | 'notOutYet' | 'missing' | 'notOnServer'; n?: number } | null {
		if (!facts) return null;
		if ((facts.downloading ?? 0) > 0) return { key: 'downloading' };
		if ((facts.failed ?? 0) > 0) return { key: 'failed' };
		if ((facts.aired ?? 0) > 0 && (facts.in_library ?? 0) >= (facts.aired ?? 0)) return { key: 'onServer' };
		if ((facts.aired ?? 0) === 0 && (facts.in_library ?? 0) === 0 && (facts.not_out_yet ?? 0) > 0) return { key: 'notOutYet' };
		if ((facts.in_library ?? 0) > 0 && (facts.aired ?? 0) > (facts.in_library ?? 0)) return { key: 'missing', n: (facts.aired ?? 0) - (facts.in_library ?? 0) };
		return { key: 'notOnServer' };
	}
</script>

<script lang="ts">
	// One season of a show on the title page: art, name with a chevron, the
	// air dates and episode count, one state line with a bar, the watched
	// circle and the dots menu. The header is one button; the Download button,
	// the tick and the dots sit beside it, never inside it. The dots menu shows
	// for a manager and for everyone who may mark the season watched.
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import TickCircle from './TickCircle.svelte';
	import { date } from '#lib/core/format.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { Snippet } from 'svelte';

	let {
		season,
		open = false,
		manage = false,
		canSave = false,
		canMark = false,
		titleId,
		busy = false,
		watched = 0,
		nextUp = null,
		percent = null,
		ontoggle,
		ondownload,
		oncheck,
		onsave,
		onmark,
		children
	}: {
		season: {
			number: number;
			label: string;
			episodes: number;
			year?: number;
			art?: string | null;
			first?: string | null;
			last?: string | null;
			facts?: { aired?: number; in_library?: number; downloading?: number; failed?: number; not_out_yet?: number } | null;
		};
		open?: boolean;
		manage?: boolean;
		canSave?: boolean;
		/** May mark the season watched: the dots menu carries the entry. */
		canMark?: boolean;
		titleId?: number;
		busy?: boolean;
		watched?: number;
		/** The episode number of the next episode, when this season holds it. */
		nextUp?: number | null;
		percent?: number | null;
		ontoggle: (n: number) => void;
		ondownload: (n: number) => void;
		oncheck: (n: number) => void;
		onsave: (n: number) => void;
		onmark?: (n: number) => void;
		children?: Snippet;
	} = $props();

	const st = $derived(seasonState(season.facts ?? null));
	// Episodes to fetch: more aired than the server has or is downloading.
	const toFetch = $derived(season.facts ? (season.facts.aired ?? 0) > (season.facts.in_library ?? 0) + (season.facts.downloading ?? 0) : true);
	// The dots show for a manager and for everyone who may mark the season.
	const dots = $derived(!!titleId && (manage || canMark));
	const showDownload = $derived(manage && toFetch);
	const seasonWord = $derived(season.label.toLowerCase());
	const countWord = $derived(t(season.episodes === 1 ? 'shows.list.countOne' : 'shows.list.countOther', { n: season.episodes }));
	// Closed cards read the first air date, opened cards the first and last.
	// The card of the next episode adds its words to the same line.
	const dateLine = $derived(
		(season.first
			? open && season.last
				? `${date(season.first)} to ${date(season.last)}`
				: `${date(season.first)} · ${countWord}`
			: season.year
				? `${season.year} · ${countWord}`
				: countWord) + (nextUp ? ` · ${t('mediafiles.titleWatched.nextUpCard', { episode: nextUp })}` : '')
	);
	const items = $derived(
		!dots
			? []
			: [
					...(manage
						? [
								{ label: t('shows.seasonCard.downloadSeason', { season: seasonWord }), icon: 'download' as const, accent: true, disabled: busy, onselect: () => ondownload(season.number) },
								{ label: t('shows.seasonCard.checkReleases'), icon: 'list' as const, onselect: () => oncheck(season.number) }
							]
						: []),
					...(canMark ? [{ label: t('discover.titleWatched.markSeasonWatched'), icon: 'check' as const, onselect: () => onmark?.(season.number) }] : []),
					...(manage && canSave && (season.facts?.in_library ?? 0) > 0
						? [{ label: t('shows.seasonCard.saveToDevice'), icon: 'download' as const, onselect: () => onsave(season.number) }]
						: [])
				]
	);
</script>

<!-- The class is season, not card: the title page styles reset every .card box inside .tp. -->
<article class="season" class:open class:has-dots={dots} data-testid="season-card">
	<button type="button" class="head" aria-expanded={open} aria-controls="season-body-{season.number}" onclick={() => ontoggle(season.number)}>
		<span class="art">
			{#if season.art}<img src={season.art} alt="" loading="lazy" decoding="async" />{:else}<ArtPlaceholder name={season.label} shape="wide" />{/if}
		</span>
		<span class="titles">
			<span class="name">{season.label}<Icon name={open ? 'chevronUp' : 'chevronDown'} size={14} /></span>
			<span class="dates">{dateLine}</span>
		</span>
	</button>
	<div class="side">
		{#if st}
			<span class="state {st.key}">
				{#if st.key === 'downloading'}
					<span class="bar" aria-hidden="true"><span class="fill" style="width: {percent ?? 0}%"></span></span>
					<span>{percent !== null ? t('shows.seasonCard.downloadingPercent', { percent }) : t('shows.seasonCard.downloading')}</span>
				{:else if st.key === 'failed'}
					<Icon name="alert" size={14} /><span>{t('shows.seasonCard.failed')}</span>
				{:else if st.key === 'onServer'}
					<Icon name="check" size={14} /><span>{t('shows.seasonCard.onServer')}</span>
				{:else if st.key === 'notOutYet'}
					<span>{t('shows.seasonCard.notOutYet')}</span>
				{:else if st.key === 'missing'}
					<span>{t('shows.season.missing', { n: st.n ?? 0 })}</span>
				{:else}
					<span>{t('shows.seasonCard.notOnServer')}</span>
				{/if}
			</span>
		{/if}
		{#if showDownload}
			<Button size="sm" icon="download" class="dl" aria-label={t('shows.seasonCard.downloadSeason', { season: seasonWord })} onclick={() => ondownload(season.number)}>{t('shows.seasonCard.download')}</Button>
		{/if}
		<TickCircle {watched} total={season.episodes} />
		{#if dots}
			<Menu label={t('shows.seasonCard.actions', { season: season.label })} icon="more" {items} width={240} />
		{/if}
	</div>
	{@render children?.()}
</article>

<style>
	.season {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 10px 14px 10px 10px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.season.open { border-color: var(--line-strong); flex-wrap: wrap; }
	.head { flex: 1; display: flex; align-items: center; gap: 14px; min-width: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
	.side { flex: none; display: flex; align-items: center; gap: 14px; }
	.head:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-btn); }
	.art { position: relative; flex: none; width: 132px; aspect-ratio: 16 / 9; border-radius: calc(8px * var(--radius-scale, 1)); overflow: hidden; background: var(--surface-2); }
	.art img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.titles { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.name { display: inline-flex; align-items: center; gap: 6px; font: 600 15px/1.3 var(--font-ui); }
	.dates { color: var(--text-muted); font: var(--t-callout); }
	.state { flex: none; display: inline-flex; align-items: center; gap: 6px; color: var(--text-muted); font: var(--t-callout); white-space: nowrap; }
	.state.onServer { color: var(--ok); }
	.state.failed { color: var(--fail); }
	.state.downloading { flex-direction: column; align-items: flex-start; gap: 4px; color: var(--text); }
	.bar { display: block; width: 120px; height: 4px; border-radius: 2px; background: var(--line); overflow: hidden; }
	.fill { display: block; height: 100%; background: var(--accent-fill); }
	:global(.ui-btn.dl) { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red); }
	:global(.ui-btn.dl:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	/* On a phone a card with a dots menu hides the Download button of its head
	   row: the menu carries Download season. The rows of an opened card keep
	   their own buttons. */
	@media (max-width: 767px) {
		.season.has-dots .side :global(.ui-btn.dl) { display: none; }
		.art { width: 96px; }
		.season { flex-wrap: wrap; gap: 10px; }
		.head { flex: 1 1 100%; }
		/* The side row packs at the right end, as on the cards of a show in
		   the Library. The state keeps its own push to the left. */
		.side { flex: 1 1 100%; gap: 12px; justify-content: flex-end; }
		.state { margin-right: auto; white-space: normal; }
	}
</style>
