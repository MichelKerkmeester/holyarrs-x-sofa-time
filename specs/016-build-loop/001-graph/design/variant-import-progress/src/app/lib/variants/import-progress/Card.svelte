<script lang="ts">
	// One card in the Settings look, so a variant reads the same on its page and on the
	// variant page, over any backdrop.
	import type { Snippet } from 'svelte';
	let { children, class: cls = '' }: { children: Snippet; class?: string } = $props();
</script>

<section class="ipcard {cls}">{@render children()}</section>

<style>
	/* The Settings card look in tokens. The app's own hairline shadow has no token and
	   --shadow-card is heavier than its surroundings, so the card keeps its border only. */
	.ipcard {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		padding: var(--s-5);
	}
</style>
