<script lang="ts">
	// The chosen form of the calendar entry. All five share one props type, so the
	// page that uses them changes nothing when the form changes.
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { VariantKey } from './pick.ts';
	import type { CalendarEntryProps } from './types.ts';

	let { k, ...rest }: { k: VariantKey } & CalendarEntryProps = $props();
</script>

{#if k === 'A'}
	<A {...rest} />
{:else if k === 'B'}
	<B {...rest} />
{:else if k === 'C'}
	<C {...rest} />
{:else if k === 'D'}
	<D {...rest} />
{:else}
	<E {...rest} />
{/if}
