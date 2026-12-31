<!--
	The present day behind the same props type, for the ?v=now picture. It
	renders the present HistoryDay with the shared props unchanged, so the
	present form shows next to the variants with the same data.
-->
<script lang="ts">
	import HistoryDay from '#lib/mediafiles/HistoryDay.svelte';
	import type { HistoryDayProps } from './types.ts';

	let props: HistoryDayProps = $props();
</script>

<HistoryDay {...props} />
