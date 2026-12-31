<script lang="ts">
	// The round add control of the forms that put it on the artwork or beside a
	// name: a plus that becomes a spinner while the add runs and a check once
	// the title is on the list. No existing part carries all three states in a
	// round form, so the forms share this one. 'over' draws it on artwork with
	// the on-art tokens, so it reads on any poster in both themes.
	import Icon from '#lib/ui/Icon.svelte';

	let {
		label,
		added = false,
		busy = false,
		over = false,
		onclick
	}: { label: string; added?: boolean; busy?: boolean; over?: boolean; onclick?: () => void } = $props();
</script>

<button
	type="button"
	class="dot"
	class:over
	class:added
	aria-label={label}
	disabled={added || busy}
	aria-busy={busy || undefined}
	onclick={() => onclick?.()}
>
	{#if busy}<span class="spin" aria-hidden="true"></span>{:else}<Icon name={added ? 'check' : 'plus'} size={18} />{/if}
</button>

<style>
	.dot {
		display: grid;
		place-items: center;
		flex: none;
		width: var(--tap);
		height: var(--tap);
		padding: 0;
		border: var(--border-w) solid var(--line);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text);
		cursor: pointer;
		transition: background-color var(--dur-fast) var(--ease-out);
	}
	.dot:hover:not(:disabled) {
		background: var(--surface-3);
	}
	.dot:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.dot:disabled {
		cursor: default;
	}
	.dot.added {
		background: color-mix(in srgb, var(--ok) 14%, var(--surface-1));
		border-color: color-mix(in srgb, var(--ok) 35%, transparent);
		color: var(--ok-text);
	}
	/* On artwork: a dark glass circle that reads on any poster, with the blur
	   of the app's own over-art pill. */
	.dot.over {
		background: var(--on-art-scrim-mid);
		border-color: var(--on-art-ring);
		color: var(--on-art);
		-webkit-backdrop-filter: blur(14px) saturate(160%);
		backdrop-filter: blur(14px) saturate(160%);
	}
	.dot.over:hover:not(:disabled) {
		background: var(--on-art-scrim);
	}
	.dot.over.added {
		background: var(--mark-have);
		border-color: transparent;
		color: var(--mark-ink);
	}
	/* The ring and its pace are the app Button loader's own; loaders keep
	   their own pace, as the motion tokens allow. */
	.spin {
		width: var(--s-4);
		height: var(--s-4);
		border-radius: 50%;
		border: calc(var(--border-w) * 2) solid currentColor;
		border-inline-end-color: transparent;
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
		}
	}
</style>
