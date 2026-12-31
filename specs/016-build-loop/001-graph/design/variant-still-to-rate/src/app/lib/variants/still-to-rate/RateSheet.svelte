<script lang="ts">
	// The score sheet a narrow list opens with Rate. It stands outside the
	// list box, as the present list keeps it, and saves through the same store.
	import RatingSheet from '#lib/requests/RatingSheet.svelte';
	import type { StillController } from './controller.svelte.ts';

	let { c }: { c: StillController } = $props();
</script>

{#if c.s.sheetItem}
	<RatingSheet bind:open={c.s.sheetOpen} kind={c.s.sheetItem.kind} tmdb={c.s.sheetItem.tmdb_id} season={c.s.sheetItem.season} onchanged={(r) => c.sheetChanged(c.s.sheetItem!, r)} />
{/if}
