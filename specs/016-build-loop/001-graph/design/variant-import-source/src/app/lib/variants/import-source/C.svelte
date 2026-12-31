<script lang="ts">
	import Picker from './Picker.svelte';
	import type { ImportSourceProps } from './types.ts';
	import type { ImportSource } from '#lib/historyimport/historyimport.ts';

	let { selected = $bindable<ImportSource>('simkl'), signOpen = $bindable(false), ...props }: ImportSourceProps = $props();
</script>

<Picker layout="C" {...props} bind:selected bind:signOpen />
