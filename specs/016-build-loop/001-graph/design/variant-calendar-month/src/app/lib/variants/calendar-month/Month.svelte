<script lang="ts">
	// The month form the address asks for: ?variant=A to E puts that form in the real
	// place of the Month view. No parameter keeps the present grid. All six take the
	// same props, so the page never changes.
	import CalMonth from '#lib/discover/CalMonth.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import { variantKey } from './pick.ts';
	import type { CalendarMonthProps } from './types.ts';

	let props: CalendarMonthProps = $props();

	const k = $derived(variantKey());
</script>

{#if k === 'A'}
	<A {...props} />
{:else if k === 'B'}
	<B {...props} />
{:else if k === 'C'}
	<C {...props} />
{:else if k === 'D'}
	<D {...props} />
{:else if k === 'E'}
	<E {...props} />
{:else}
	<CalMonth {...props} />
{/if}
