<script lang="ts">
	// The chosen form of the calendar details. All five share one props type, so
	// the page that uses them changes nothing when the form changes.
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { VariantKey } from './pick.ts';
	import type { CalendarDetailsProps } from './types.ts';

	// open is bound on its own: a spread does not carry a binding, and the page
	// that opens the sheet binds it here.
	let { k, open = $bindable(false), ...rest }: { k: VariantKey } & CalendarDetailsProps = $props();
</script>

{#if k === 'A'}
	<A {...rest} bind:open />
{:else if k === 'B'}
	<B {...rest} bind:open />
{:else if k === 'C'}
	<C {...rest} bind:open />
{:else if k === 'D'}
	<D {...rest} bind:open />
{:else}
	<E {...rest} bind:open />
{/if}
