<script lang="ts">
	// Form B: every story folds into a capsule that fills from inside. The
	// watched capsule tints green behind its words, the season capsules carry
	// their own state fill, and a tick closes a finished watch. No tracks, no
	// bars outside the capsules.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import type { TitleProgressProps } from './types.ts';
	import { regularSeasons, seasonState, seasonsHeard, watchedPct } from './shared.ts';

	let { watched, loading, server }: TitleProgressProps = $props();

	const watchedShow = $derived(!!watched);
	const serverShow = $derived(!!server);
	const card = $derived(watchedShow || serverShow || loading);
	const pct = $derived(watched ? watchedPct(watched) : 0);
	const done = $derived(!!watched && watched.aired > 0 && watched.seen >= watched.aired);
	const regular = $derived(server ? regularSeasons(server) : []);
	// A season capsule fills to its download percentage while it downloads.
	const fillOf = (s: (typeof regular)[number]) => {
		const state = seasonState(s);
		if (state === 'full') return 1;
		if (state === 'downloading' && server?.downloading?.season === s.number) return server.downloading.percent / 100;
		return 0;
	};
</script>

{#if card}
	<div class="b" data-testid="title-progress">
		{#if watchedShow || loading}
			<div class="b-row">
				{#if loading && !watchedShow}
					<span class="b-cap"><Skeleton lines={1} width="calc(var(--s-16) * 3)" /></span>
				{:else if watched}
					<span class="b-cap b-watched">
						<span class="b-fill ok" style="--f: {pct / 100}"></span>
						<span class="b-label">{t('mediafiles.titleWatched.watchedOf', { seen: watched.seen, aired: watched.aired })}</span>
						{#if done}<Icon name="check" size={13} />{/if}
					</span>
					{#if watched.next}
						<span class="b-cap b-next">{t('mediafiles.titleWatched.next', { season: watched.next.season, episode: watched.next.episode })}</span>
					{/if}
				{/if}
			</div>
		{/if}
		{#if serverShow && server}
			<div class="b-row">
				<span class="b-cap b-summary">
					<span class="b-label">{t('discover.serverProgress.onServer', { have: server.have, aired: server.aired })}</span>
					{#if server.downloading}<span class="b-dl">{t('discover.serverProgress.seasonDownloading', { n: server.downloading.season, percent: server.downloading.percent })}</span>{/if}
				</span>
			</div>
			<div class="b-row b-seasons" aria-hidden="true">
				{#each regular as s (s.number)}
					{@const state = seasonState(s)}
					<span class="b-cap b-season {state}">
						{#if state !== 'empty'}<span class="b-fill {state === 'full' ? 'ok' : 'wait'}" style="--f: {fillOf(s)}"></span>{/if}
						<span class="b-label">{t('discover.serverProgress.seasonLabel', { n: s.number })}</span>
					</span>
				{/each}
			</div>
			<span class="sr-only">{seasonsHeard(server)}</span>
		{/if}
	</div>
{/if}

<style>
	.b { flex: 1 1 100%; display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.b-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); min-width: 0; }
	/* One capsule shape for every piece, from the app's own pill tokens. */
	.b-cap {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		height: var(--pill-h);
		padding: var(--pill-pad);
		border-radius: var(--r-pill);
		background: var(--on-art-scrim);
		box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring);
		color: var(--on-art);
		font: var(--pill-font);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		overflow: hidden;
	}
	.b-watched { flex: 0 1 auto; min-width: 0; }
	.b-next { color: var(--on-art-soft); }
	.b-summary { max-width: 100%; }
	.b-dl { color: var(--wait-on-art); }
	.b-seasons { gap: var(--s-1); }
	.b-season { flex: 1 1 0; justify-content: center; min-width: 0; padding: 0 var(--s-1); }
	/* The fill lives inside the capsule and grows from the inline start. */
	.b-fill {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: 100%;
		transform: scaleX(var(--f, 0));
		transform-origin: left;
		transition: transform var(--dur-slow) var(--ease-out);
	}
	:global([dir='rtl']) .b-fill { transform: scaleX(calc(-1 * var(--f, 0))); }
	.b-fill.ok { background: color-mix(in srgb, var(--ok-on-art) 38%, transparent); }
	.b-fill.wait { background: color-mix(in srgb, var(--wait-on-art) 45%, transparent); }
	.b-label { position: relative; }
	/* The tick paints above the fill, like the words. */
	.b-cap :global(.icon) { position: relative; }
</style>
