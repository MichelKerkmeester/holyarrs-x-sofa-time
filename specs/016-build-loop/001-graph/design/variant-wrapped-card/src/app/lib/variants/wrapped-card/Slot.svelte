<script lang="ts">
	// The place of the Wrapped row on the viewing page. The page switch passes a
	// letter; with none, the present row stands. Every form takes the same props.
	import WrappedRow from '#lib/mediaservers/WrappedRow.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { WrappedRowProps } from './types.ts';

	let { variant, ...rest }: WrappedRowProps & { variant?: string | null } = $props();

	const Form = $derived(
		variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : WrappedRow
	);
</script>

<Form {...rest} />
