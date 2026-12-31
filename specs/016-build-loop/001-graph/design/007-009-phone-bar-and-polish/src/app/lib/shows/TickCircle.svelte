<script lang="ts">
	// The watched circle of a season card or an episode row. A stand-in for
	// the SeasonTick and PlayTick of feature 1, which this app does not have
	// yet: a full circle when all is watched, a partial ring when some is,
	// an empty ring when none is. Pressable mode stands in for the PlayTick of
	// an unwatched row the title page gives an ontick: the circle becomes a
	// button that asks. Feature 1 owns the real tick, its untick of a watched
	// row and the question itself.
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		watched = 0,
		total = 0,
		pressable = false,
		label = '',
		ontick
	}: {
		watched?: number;
		total?: number;
		/** The circle becomes a button that calls ontick. */
		pressable?: boolean;
		/** The accessible name of the button, when pressable. */
		label?: string;
		ontick?: () => void;
	} = $props();

	const state = $derived(total > 0 && watched >= total ? 'full' : watched > 0 ? 'partial' : 'empty');
	const percent = $derived(total > 0 ? Math.round((watched / total) * 100) : 0);
	const word = $derived(
		state === 'full' ? t('shows.seasonCard.watchedAll') : state === 'partial' ? t('shows.seasonCard.watchedSome', { n: watched, total }) : t('shows.seasonCard.watchedNone')
	);
</script>

{#if pressable}
	<button type="button" class="tickbtn" aria-label={label} onclick={() => ontick?.()}>
		<span class="tick {state}" aria-hidden="true" style="--p: {percent}">
			{#if state === 'full'}<Icon name="check" size={12} />{/if}
		</span>
	</button>
{:else}
	<span class="tick {state}" role="img" aria-label={word} style="--p: {percent}">
		{#if state === 'full'}<Icon name="check" size={12} />{/if}
	</span>
{/if}

<style>
	.tick { flex: none; display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line-strong); color: var(--text-on-red); }
	.tick.full { background: var(--ok); border-color: var(--ok); }
	.tick.partial {
		border: none;
		background: conic-gradient(var(--ok) calc(var(--p) * 1%), var(--line-strong) 0);
		-webkit-mask: radial-gradient(circle, transparent 54%, black 55%);
		mask: radial-gradient(circle, transparent 54%, black 55%);
	}
	/* The pressable circle keeps the same face inside a button; the button
	   grows to the touch target on a phone. */
	.tickbtn { display: inline-grid; place-items: center; padding: var(--s-1); border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
	.tickbtn:hover .tick { border-color: var(--ok); }
	.tickbtn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	@media (max-width: 767px) {
		.tickbtn { width: var(--tap); height: var(--tap); padding: 0; }
	}
</style>
