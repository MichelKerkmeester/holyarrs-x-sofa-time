<script lang="ts">
	// The panel stands in a row of buttons with words under them. Its own buttons have none.
	import type { Snippet } from 'svelte';
	import { noLabels } from '#lib/ui/ControlGroup.svelte';
	let { children }: { children: Snippet } = $props();
	noLabels();
</script>

{@render children()}
