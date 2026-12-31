<script lang="ts">
	import Season from './Season.svelte';
	import type { SeasonCardProps } from './types.ts';

	let props: SeasonCardProps = $props();
</script>

<Season {...props} form="E" />
