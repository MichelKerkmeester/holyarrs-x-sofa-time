<script lang="ts">
	// The one tick of the app, owned by watched history. A round button that saves a watched mark.
	// Every page that marks something mounts this part and passes pressed, pending and ontick.
	import Icon from '#lib/ui/Icon.svelte';

	let {
		pressed = false,
		pending = false,
		partial = 0,
		label,
		ontick
	}: {
		pressed?: boolean;
		pending?: boolean;
		/** 0 to 1: the ring around the tick of a partly seen show. */
		partial?: number;
		label: string;
		ontick?: () => void;
	} = $props();
</script>

<button type="button" class="tick" class:pressed aria-pressed={pressed} aria-label={label} aria-busy={pending || undefined} onclick={() => ontick?.()} disabled={pending}>
	{#if partial > 0 && !pressed}
		<span class="ring" style={`--p:${Math.round(Math.min(1, partial) * 360)}deg`} aria-hidden="true"></span>
	{/if}
	<span class="circle" aria-hidden="true">
		{#if pending}
			<span class="spin"></span>
		{:else if pressed}
			<Icon name="check" size={15} stroke={2.5} />
		{/if}
	</span>
</button>

<style>
	.tick {
		position: relative;
		flex: none;
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		border-radius: 50%;
		color: var(--mark-ink);
	}
	.tick:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.circle {
		width: 26px;
		height: 26px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 2px solid var(--line-strong);
		transition:
			background var(--dur-fast),
			border-color var(--dur-fast);
	}
	.tick:hover .circle {
		border-color: var(--text-muted);
	}
	.pressed .circle {
		background: var(--mark-have);
		border-color: var(--mark-have);
	}
	/* The ring of a partly seen show: the seen share in the mark colour, the rest in the line colour. */
	.ring {
		position: absolute;
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: conic-gradient(var(--mark-have) var(--p), var(--line) 0);
		-webkit-mask: radial-gradient(circle, transparent 14px, #000 15px);
		mask: radial-gradient(circle, transparent 14px, #000 15px);
	}
	.spin {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		border: 2px solid var(--text-muted);
		border-right-color: transparent;
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
</style>
