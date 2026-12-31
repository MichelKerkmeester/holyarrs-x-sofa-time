<script lang="ts">
	import Layout from './Layout.svelte';
	import type { CalendarEntryProps } from './types.ts';

	let props: CalendarEntryProps = $props();
</script>

<Layout form="E" {...props} />
