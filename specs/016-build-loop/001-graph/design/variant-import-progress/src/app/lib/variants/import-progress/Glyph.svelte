<script lang="ts">
	// The state glyph of one part: a tick when done, a soft breathing dot while running,
	// an alert when failed, a hollow ring while waiting. Words carry the state too, so
	// colour is never the only carrier.
	import Icon from '#lib/ui/Icon.svelte';
	import type { RowState } from './model.ts';

	let { state }: { state: RowState } = $props();
</script>

<span class="glyph {state}" aria-hidden="true">
	{#if state === 'done'}
		<Icon name="check" size={18} />
	{:else if state === 'failed'}
		<Icon name="alert" size={18} />
	{:else if state === 'running'}
		<span class="dot"></span>
	{:else}
		<span class="hollow"></span>
	{/if}
</span>

<style>
	.glyph {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: none;
		min-width: var(--s-4);
		min-height: var(--s-4);
	}
	.done {
		color: var(--ok-text);
	}
	.failed {
		color: var(--fail-text);
	}
	/* The dot and ring are small pictures; no token fits their size. */
	.dot {
		width: var(--s-2);
		height: var(--s-2);
		border-radius: var(--r-pill);
		background: var(--accent);
		animation: breathe var(--dur-hero) var(--ease-in-out) infinite alternate;
	}
	.hollow {
		width: var(--s-2);
		height: var(--s-2);
		border-radius: var(--r-pill);
		border: var(--border-w) solid var(--text-faint);
	}
	@keyframes breathe {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.dot {
			animation: none;
		}
	}
</style>
