<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { entryArt, entryHref, type Follows } from './calendar.ts';
	import { entryTitle, type CalGroup } from './calendar-groups.ts';
	import { seasonCount, clockTime, DEFAULT_LOOK, type CaptionLook } from './calendar-captions.ts';
	import { secondLine } from './calendar-status.ts';
	import FollowWho from './FollowWho.svelte';
	import CalStatus from './CalStatus.svelte';
	import CalWindow from './CalWindow.svelte';
	import Details from '#lib/variants/calendar-details/Details.svelte';
	import { variantKey } from '#lib/variants/calendar-details/pick.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';
	import { to } from '#lib/core/paths.ts';
	import { sized } from '#lib/core/tmdb-image.ts';

	// The Cards tile: a 2:3 poster with no name on the art, then the title and the second line inside
	// the caption button, then the status words and a Download button as wide as the tile.
	// Several episodes of one show on one day are one tile, drawn as a small stack.
	let {
		g,
		today,
		mode = 'library',
		look = { ...DEFAULT_LOOK, region: 'global' },
		onfollow,
		onchanged
	}: {
		g: CalGroup;
		today: string;
		/** Everyone's follows names who follows the title. */ mode?: Follows;
		/** Which caption each kind shows. */ look?: CaptionLook;
		/** Follow or stop following the title (a bell on the art). */ onfollow?: (e: CalendarEntry, on: boolean) => void;
		onchanged?: () => void;
	} = $props();

	const e = $derived<CalendarEntry>(g.lead);
	const n = $derived(g.entries.length);
	const src = $derived(e.poster ?? (e.kind === 'album' ? null : entryArt(e)));
	const time = $derived(clockTime(e));
	const line = $derived(secondLine(g, time));
	const season = $derived(seasonCount(g));
	let failed = $state(false);
	let open = $state(false);
	// The address asks for one of the five forms: ?variant=A to E puts it in the tile and its sheet.
	const vk = $derived(variantKey());
	const page = $derived(to(entryHref(e)));
	function show(ev: MouseEvent) {
		// A modified click (new tab, new window) still goes to the page.
		if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
		ev.preventDefault();
		open = true;
	}
</script>

<article class="ct" class:album={e.kind === 'album'} class:stacked={n > 1} class:past={g.day < today} data-testid="cal-tile">
	<div class="pile">
		{#if n > 1}<span class="layer l2" aria-hidden="true"></span><span class="layer l1" aria-hidden="true"></span>{/if}
		<a class="art" href={page} onclick={show} aria-haspopup="dialog" aria-label={[entryTitle(e), line, season?.words].filter(Boolean).join(', ')}>
			{#if src && !failed}
				<img class="bg" src={sized(src, 'poster', 400)} alt="" loading="lazy" decoding="async" onerror={() => (failed = true)} />
			{:else}
				<ArtPlaceholder name={entryTitle(e)} shape="poster" />
			{/if}
		</a>
		{#if onfollow}
			<span class="bell" class:on={e.following}>
				<IconButton icon={e.following ? 'bellOn' : 'bell'} size="sm" variant="glass" label={e.following ? t('discover.calTile.unfollow', { name: entryTitle(e) }) : t('discover.calTile.follow', { name: entryTitle(e) })} aria-pressed={!!e.following} onclick={() => onfollow(e, !e.following)} data-testid="cal-follow" />
			</span>
		{/if}
	</div>
	<button type="button" class="caps tap" onclick={() => (open = true)} aria-haspopup="dialog" data-testid="cal-open">
		<span class="ttl">{entryTitle(e)}</span>
		<span class="sub" data-testid="cal-cap">{line}</span>
		{#if season}<span class="season" class:full={season.full} data-testid="cal-season">{season.words}</span>{/if}
	</button>
	{#if vk}<Details k={vk} face="line" place="card" {g} {today} {onchanged} />{:else}<CalStatus {g} {today} variant="card" onchanged={onchanged} />{/if}
	{#if vk}<Details k={vk} face="sheet" bind:open {g} {today} {look} />{:else}<CalWindow bind:open {g} {today} {look} />{/if}
	{#if mode === 'everyone'}<p class="who"><FollowWho {e} size={16} /></p>{/if}
</article>

<style>
	.ct { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	/* A past day fades its picture only; the words keep full contrast. */
	.ct.past .pile { opacity: 0.75; }
	/* Every tile keeps 8px under its art so a stack's layers peek out there and all tops line up. */
	.pile { position: relative; display: flex; flex-direction: column; padding-bottom: 8px; }
	.layer { position: absolute; border-radius: var(--r-card); background: var(--surface-3); box-shadow: var(--shadow-card); }
	.l1 { bottom: 4px; left: 4%; right: 4%; height: 40px; opacity: 0.9; }
	.l2 { bottom: 0; left: 8%; right: 8%; height: 40px; opacity: 0.55; }
	.art { position: relative; display: block; aspect-ratio: 2 / 3; border-radius: var(--r-card); overflow: hidden; background: var(--surface-2); box-shadow: var(--shadow-card), 0 8px 22px -10px color-mix(in srgb, var(--shade, #000) 22%, transparent); transition: transform var(--dur-slow) var(--ease-out), box-shadow var(--dur-slow) var(--ease-out); }
	.art:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.album .bg { object-position: center 30%; }
	.bell { position: absolute; top: 8px; right: 8px; z-index: 2; }
	.bell.on :global(.ui-ibtn) { color: var(--text); background: color-mix(in srgb, var(--surface-1) 88%, transparent); }
	.caps { display: flex; flex-direction: column; gap: 2px; min-width: 0; text-align: start; }
	.ttl { color: var(--text); font: var(--t-headline); font-size: 15px; line-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.sub { color: var(--text-muted); font: var(--t-footnote); line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.season { color: var(--text-muted); font: var(--t-caption); line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.season.full { color: var(--ok-text, var(--ok)); }
	.tap { all: unset; display: flex; flex-direction: column; gap: 2px; min-width: 0; cursor: pointer; border-radius: var(--r-sm); box-sizing: border-box; }
	.tap:hover .ttl { text-decoration: underline; text-underline-offset: 3px; }
	.tap:focus-visible { box-shadow: var(--focus-ring); }
	.who { display: flex; min-width: 0; }
	@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
		.art:hover { transform: translateY(var(--lift)); box-shadow: var(--shadow-lift); }
	}
	/* Phones: the caption button's tap area grows to 44px, with padding and margin cancelling so the tile keeps its size. */
	@media (max-width: 767px) and (pointer: coarse) { .tap { position: relative; padding-block: 3px; margin-block: -3px; } }
</style>
