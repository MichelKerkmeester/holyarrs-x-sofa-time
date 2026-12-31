<!--
	The present component behind the same props type, for the ?v=now picture and
	the pages without a variant. It forwards every prop to the present
	RatingSheet, so the present form shows next to the variants with the same data.
-->
<script lang="ts">
	import RatingSheet from '#lib/requests/RatingSheet.svelte';
	import type { RatingSheetProps } from './types.ts';

	let { open = $bindable(false), ...rest }: RatingSheetProps = $props();
</script>

<RatingSheet bind:open {...rest} />
