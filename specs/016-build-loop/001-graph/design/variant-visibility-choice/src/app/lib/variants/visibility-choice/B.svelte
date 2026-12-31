<script lang="ts">
	import Options from './Options.svelte';
	import type { VisibilityChoiceProps } from './types.ts';

	let props: VisibilityChoiceProps = $props();
</script>

<Options {...props} layout="cards" />
