<script lang="ts">
	import Row from './Row.svelte';
	import type { UpNextRowVariantProps } from './types.ts';

	let props: UpNextRowVariantProps = $props();
</script>

<Row form="B" {...props} />
