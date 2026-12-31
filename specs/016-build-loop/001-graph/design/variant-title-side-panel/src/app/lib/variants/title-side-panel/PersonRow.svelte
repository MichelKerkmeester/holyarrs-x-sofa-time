<script lang="ts">
	// One person as a row: round photo at the start, name over role beside it.
	// The app PersonCircle draws its native column form, and this wrapper turns
	// it into a row. The name keeps the tile's own two-line limit, and the role
	// wraps fully, so a long role is never cut.
	import PersonCircle from '#lib/ui/PersonCircle.svelte';
	import type { PanelPerson } from './types.ts';

	let { person }: { person: PanelPerson } = $props();
</script>

<span class="prow"><PersonCircle name={person.name} role={person.role} image={person.image} href={person.href} size={44} /></span>

<style>
	.prow { display: block; min-width: 0; }
	.prow :global(.ui-person) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		grid-template-rows: auto auto;
		column-gap: var(--s-3);
		row-gap: var(--s-1);
		align-items: center;
		width: 100%;
		text-align: start;
		padding: var(--s-2);
		border-radius: var(--r-btn);
	}
	.prow :global(.ui-person:hover) { background: var(--surface-2); }
	.prow :global(.ui-person .ph) { grid-column: 1; grid-row: 1 / span 2; margin-bottom: 0; }
	.prow :global(.ui-person .n) { grid-column: 2; grid-row: 1; }
	.prow :global(.ui-person .r) { grid-column: 2; grid-row: 2; white-space: normal; overflow-wrap: break-word; }
</style>
