<script lang="ts">
	// The facts of a date, in the words of the present window: the when line, the
	// artist of an album, every episode with its name and description, the story of
	// a movie, the extra caption lines and the season count. Shared by all five
	// forms so no fact drops out of one of them.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { rowWords, seasonCount, type CaptionLook, DEFAULT_LOOK } from '#lib/discover/calendar-captions.ts';
	import { entryTitle, type CalGroup } from '#lib/discover/calendar-groups.ts';
	import { epText, movieText } from '#lib/discover/episode-text.svelte.ts';
	import { entryWord } from '#lib/discover/calendar-status.ts';
	import WhenLine from './WhenLine.svelte';

	let {
		g,
		today,
		look = { ...DEFAULT_LOOK, region: 'global' },
		story = true,
		showWhen = true
	}: { g: CalGroup; today: string; look?: CaptionLook; story?: boolean; showWhen?: boolean } = $props();

	const e = $derived(g.lead);
	const isEp = $derived(e.kind === 'episode');
	const words = $derived(rowWords(g, look, today));
	const title = $derived(entryTitle(e));
	// An album says its name once (the window title), then the artist once; repeats are dropped.
	const artist = $derived(e.kind === 'album' && e.name && e.name !== title ? e.name : '');
	const extra = $derived(words.lines.filter((l) => l !== title && l !== e.name));
	const season = $derived(seasonCount(g));
</script>

<div class="facts">
	{#if showWhen}<WhenLine {g} {today} {look} />{/if}
	{#if isEp}
		{#each g.entries as x (x.item_id ?? x.episode)}
			{@const text = epText(x.tmdb, x.season, x.episode)}
			{@const named = !!x.episode_name && !/^Episode \d+$/.test(x.episode_name)}
			<div class="ep">
				<p class="ep-num">{t('discover.calWindow.seasonEpisode', { season: x.season ?? 0, episode: x.episode ?? 0 })}{#if g.entries.length > 1}{' · '}{entryWord(x, today)}{/if}</p>
				{#if named}<h3 class="ep-name">{x.episode_name}</h3>{/if}
				{#if text}<p class="ep-text">{text}</p>{:else}<p class="ep-text none">{t('discover.calWindow.noDescriptionYet')}</p>{/if}
			</div>
		{/each}
	{:else}
		{#if artist}<p class="artist">{artist}</p>{/if}
		{#if e.kind !== 'album' && story}{@const text = movieText(e.tmdb)}{#if text}<p class="ep-text story">{text}</p>{/if}{/if}
		{#if extra.length}<p class="ep-text">{extra.join(' · ')}</p>{/if}
	{/if}
	{#if season}<p class="ep-text season" class:full={season.full} data-testid="cal-season">{season.words}</p>{/if}
</div>

<style>
	.facts { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.ep { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.ep-num { margin: 0; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
	.ep-name { margin: 0; font: var(--t-headline); }
	.ep-text { margin: 0; color: var(--text-muted); font: var(--t-body); }
	.ep-text.story { color: var(--text); }
	.ep-text.none { opacity: 0.7; }
	.artist { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.season.full { color: var(--ok-text, var(--ok)); }
</style>
