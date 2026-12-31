<!--
	The tick of one season, at the end of the line with its episode count.
	None, some and all of the aired episodes watched show as a ring, a ring
	with a green arc, and a green fill. A press opens the mark sheet: the date
	sheet while episodes are unwatched, the rewatch menu when all are watched.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import MarkPlayedSheet from './MarkPlayedSheet.svelte';
	import { todayDay } from './month-picker.ts';
	import { seasonEpisodes, type PlayEpisode, type PlayTarget } from './plays.ts';
	import { episodeStateOf, seasonStateOf } from './plays.svelte.ts';

	let {
		target,
		season,
		episodes,
		seasonWord,
		name = '',
		poster,
		watched,
		fraction: given
	}: {
		target: PlayTarget;
		season: number;
		episodes: PlayEpisode[];
		seasonWord: string;
		name?: string;
		poster?: string | null;
		watched?: 'none' | 'some' | 'all';
		/** The watched share of the aired episodes, from a caller that reads the rows itself. */
		fraction?: number;
	} = $props();

	let open = $state(false);
	const today = todayDay();
	const state = $derived(watched ?? seasonStateOf(target, season, episodes, today));
	const aired = $derived(seasonEpisodes(episodes, season, today));
	const fraction = $derived(
		given ?? (aired.length ? aired.filter((e) => episodeStateOf(target, season, e.episode)?.watched).length / aired.length : 0)
	);
	// Ring length for radius 9, used to draw the arc of the some state.
	const C = 2 * Math.PI * 9;
</script>

{#if state}
	<button
		type="button"
		class="stick"
		class:all={state === 'all'}
		class:some={state === 'some'}
		aria-pressed={state === 'all' ? true : state === 'some' ? 'mixed' : false}
		aria-label={t('mediafiles.mark.season', { season: seasonWord })}
		data-testid="season-tick"
		data-season={season}
		onclick={() => (open = true)}
	>
		{#if state === 'some'}
			<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true">
				<circle cx="12" cy="12" r="9" fill="none" style="stroke: var(--line-strong)" stroke-width="2" />
				<circle
					cx="12"
					cy="12"
					r="9"
					fill="none"
					style="stroke: var(--ok)"
					stroke-width="2"
					stroke-linecap="round"
					stroke-dasharray="{(fraction * C).toFixed(2)} {C.toFixed(2)}"
					transform="rotate(-90 12 12)"
				/>
			</svg>
			<span class="check"><Icon name="check" size={16} /></span>
		{:else}
			<Icon name="check" size={20} />
		{/if}
	</button>
	<MarkPlayedSheet bind:open mode={state === 'all' ? 'rewatch' : 'season'} {target} {name} {poster} {season} {seasonWord} {episodes} />
{/if}

<style>
	.stick {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		inline-size: var(--tap);
		block-size: var(--tap);
		border: 2px solid var(--line-strong);
		border-radius: var(--r-pill);
		background: none;
		color: var(--text-muted);
		cursor: pointer;
	}
	.stick:hover {
		border-color: var(--text-muted);
		color: var(--text);
	}
	.stick.some {
		border-color: transparent;
	}
	.stick.all {
		background: var(--ok);
		border-color: var(--ok);
		color: var(--on-art);
	}
	.stick:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.check {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
</style>
