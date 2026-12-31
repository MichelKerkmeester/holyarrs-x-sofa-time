<!--
	One watched tick on a still or a row. It reads the shared plays state of the
	title, shows nothing until that state has loaded, and writes through the
	store so every tick of the same episode stays in step. The round button over
	the still is the glass IconButton with the on-art tokens, so the check stays
	readable over any picture.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { episodeStateOf, tickEpisode, untickEpisode } from './plays.svelte.ts';
	import type { EpisodeState, PlayTarget } from './plays.ts';

	let {
		kind,
		target,
		season,
		episode,
		name = '',
		pending = false,
		episodes,
		ontick,
		pressed,
		readonly = false
	}: {
		kind: 'show' | 'movie';
		target: PlayTarget;
		season: number;
		episode: number;
		name?: string;
		pending?: boolean;
		episodes?: { season: number; episode: number }[];
		ontick?: (on: boolean) => void;
		pressed?: boolean;
		readonly?: boolean;
	} = $props();

	let busy = $state(false);

	// Null until the title answer lands, so a card never flashes a state.
	let state = $derived<EpisodeState | null>(episodeStateOf(target, season, episode));
	// A parent that answers the press itself draws the tick at once.
	let controlled = $derived(ontick !== undefined || pressed !== undefined);
	let shown = $derived(controlled ? true : state !== null);
	let on = $derived(pressed ?? state?.watched ?? false);
	// The name stays the same pressed or not; aria-pressed carries the state.
	let label = $derived(kind === 'movie' ? t('mediafiles.plays.titleName', { name }) : t('mediafiles.plays.episodeName', { season, episode }));
	let wait = $derived(busy || pending);

	async function press() {
		if (wait || readonly) return;
		if (ontick) {
			ontick(!on);
			return;
		}
		busy = true;
		try {
			if (on) await untickEpisode(target, season, episode);
			else await tickEpisode(target, season, episode);
		} finally {
			busy = false;
		}
	}
</script>

{#if shown}
	<span class="tick" class:on>
		{#if readonly}
			<span class="ro" role="img" aria-label={label} data-testid="play-tick" data-kind={kind} data-season={season} data-episode={episode}>
				<Icon name="check" size={22} />
			</span>
		{:else}
			<IconButton
				icon="check"
				{label}
				variant="glass"
				size="lg"
				tooltip={false}
				aria-pressed={on}
				aria-busy={wait || undefined}
				aria-disabled={wait || undefined}
				onclick={press}
				data-testid="play-tick"
				data-kind={kind}
				data-season={season}
				data-episode={episode}
			/>
		{/if}
	</span>
{/if}

<style>
	.tick {
		position: absolute;
		inset-block-start: 6px;
		inset-inline-end: 6px;
		display: grid;
		place-items: center;
	}
	/* Unpressed is a quiet ring with a check, as the concept shows. The drop
	   shadow keeps the ring readable over a bright still. Pressed fills green
	   with a white check. */
	.tick :global(.ui-ibtn.glass) {
		background: var(--on-art-scrim-none);
		color: var(--on-art-soft);
		box-shadow:
			inset 0 0 0 2px var(--on-art-soft),
			0 1px 4px var(--on-art-scrim-mid);
	}
	.tick :global(.ui-ibtn.glass:hover) {
		background: var(--on-art-fill);
	}
	/* Pressed wins over the hover fill, so the tick stays green under the cursor. */
	.tick.on :global(.ui-ibtn),
	.tick.on :global(.ui-ibtn.glass:hover) {
		background: var(--ok);
		color: var(--on-art);
		box-shadow: inset 0 0 0 1px var(--ok);
	}
	.tick :global(.ui-ibtn:focus-visible) {
		box-shadow: var(--focus-ring);
	}
	.tick :global(.ui-ibtn[aria-disabled='true']) {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	/* Readonly draws the same ring without a press action. */
	.ro {
		display: grid;
		place-items: center;
		inline-size: var(--tap);
		block-size: var(--tap);
		border-radius: var(--r-pill);
		background: var(--on-art-scrim-none);
		box-shadow:
			inset 0 0 0 2px var(--on-art-soft),
			0 1px 4px var(--on-art-scrim-mid);
		color: var(--on-art-soft);
		-webkit-backdrop-filter: blur(14px) saturate(160%);
		backdrop-filter: blur(14px) saturate(160%);
	}
	.tick.on .ro {
		background: var(--ok);
		color: var(--on-art);
		box-shadow: inset 0 0 0 1px var(--ok);
	}
</style>
