<script lang="ts">
	// One interactive specimen of a form on the part page. It holds the picked
	// choice itself, so a click or an arrow key moves the pick the way the real
	// page does; the page stays a drawing, not a working sheet.
	import type { Component } from 'svelte';
	import type { MarkSheetProps } from './types.ts';

	let { props, form }: { props: MarkSheetProps; form: Component<MarkSheetProps> } = $props();

	let picked = $state(props.selectedId);
	const p = $derived<MarkSheetProps>({ ...props, selectedId: picked, onselect: (id: string) => (picked = id) });
	const Form = $derived(form);
</script>

<Form {...p} />
