<script lang="ts">
	// The month grid slot of the page: the variant the address asks for, or the
	// present MonthGrid when it asks for none. Every form takes the same props.
	import MonthGrid from '#lib/mediaservers/MonthGrid.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { ActivityMonthProps } from './types.ts';

	let { variant, ...rest }: ActivityMonthProps & { variant?: string | null } = $props();
</script>

{#if variant === 'A'}
	<A {...rest} />
{:else if variant === 'B'}
	<B {...rest} />
{:else if variant === 'C'}
	<C {...rest} />
{:else if variant === 'D'}
	<D {...rest} />
{:else if variant === 'E'}
	<E {...rest} />
{:else}
	<MonthGrid {...rest} />
{/if}
