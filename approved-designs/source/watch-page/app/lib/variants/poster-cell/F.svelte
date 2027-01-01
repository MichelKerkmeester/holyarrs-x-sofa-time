<script lang="ts">
	// One show as a poster card. The poster stays clean but for the check. Under it
	// come the same words, bar and button as in the list row, so the two views of one
	// list say the same. The buttons of cards side by side stand on one line.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import type { RowAct } from '#lib/mediafiles/next-action.ts';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
	import { progressPercent, rawEpisode, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		watchHref,
		onact
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** The address of the show on the media server. */
		watchHref?: string;
		onact?: (show: UpNextShow, act: RowAct) => void;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<article class="cell" data-testid="poster-cell">
	<div class="art">
		<a {href} tabindex="-1" aria-hidden="true"><Poster src={show.poster} name={show.name} /></a>
		{#if ontick}
			<span class="check">
				<PlayTick
					kind="show"
					{target}
					season={raw.season}
					episode={raw.episode}
					displaySeason={show.next.season}
					displayEpisode={show.next.episode}
					name={show.name}
					pressed={false}
					{pending}
					ontick={(episodes) => ontick(show, episodes)}
				/>
			</span>
		{/if}
	</div>
	<div class="main">
		<a class="name" {href}>{show.name}</a>
		<p class="episode"><b>{code}</b>{#if show.next.name}{' '}<span>{show.next.name}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	</div>
	<div class="foot">
		<div class="progress">
			<p class="facts"><span>{tn('watch.hero.episodesLeft', show.left)}</span><span>{t('watch.hero.ofTotal', { watched: show.watched, total: show.total })}</span></p>
			<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
		</div>
		<div class="end">
			<NextAction {show} {canDownload} {searching} {ondownload} {watchHref} {onact} />
			{#if ondrop}<DropMenu raised name={show.name} busy={dropping} ondrop={() => ondrop(show)} />{/if}
		</div>
	</div>
</article>

<style>
	.cell { display: flex; flex-direction: column; gap: .75rem; min-width: 0; content-visibility: auto; contain-intrinsic-block-size: auto 24rem; }
	.art { position: relative; }
	.art > a { display: block; }
	.check { position: absolute; inset-block-start: .5rem; inset-inline-end: .5rem; }
	/* The button is the circle of the check itself: a soft white ring until it is set, a solid white
	   circle after. The dark field keeps it clear on a white poster too, and its blur calms a busy one. */
	.check :global(.tick) {
		position: relative; width: 2.25rem; height: 2.25rem;
		border: 2px solid color-mix(in srgb, var(--on-art) 50%, transparent); background: var(--on-art-scrim-mid); background-clip: padding-box; color: var(--on-art);
		box-shadow: 0 .125rem .5rem var(--on-art-scrim-mid);
		-webkit-backdrop-filter: blur(.375rem); backdrop-filter: blur(.375rem);
	}
	/* Placed from the middle of the button, so an icon larger than its field stays centred too. */
	.check :global(.tick svg) { position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; width: 1.25rem; height: 1.25rem; }
	.check :global(.tick:hover) { background: var(--on-art-scrim); }
	/* The filled icon is a circle of its own. Drawn this large it covers the button, and the check in it shows the dark field. */
	.check :global(.tick[aria-pressed='true']) { border-color: transparent; background: radial-gradient(var(--on-art-ink) 60%, transparent 62%); }
	.check :global(.tick[aria-pressed='true'] svg) { width: 2.75rem; height: 2.75rem; }
	/* The tap area reaches 44px without a larger circle on the poster. */
	.check :global(.tick)::before { content: ''; position: absolute; inset: -.375rem; }
	.main { min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
	.name { color: var(--text); font: var(--t-headline); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.episode { color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.episode b { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.again { color: var(--text-muted); font: var(--t-footnote); }
	.foot { margin-block-start: auto; display: flex; flex-direction: column; gap: .75rem; }
	.progress { display: flex; flex-direction: column; gap: .5rem; }
	.facts { display: flex; justify-content: space-between; gap: .5rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.end { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: .5rem; }
	/* The button is as wide as the card allows, so its sides can give way to the longest word. */
	.end :global(.lead > .ui-pop) { min-width: 0; }
	.end :global(.lead .trigger) { min-width: 0; padding-inline: .5rem; }
</style>
