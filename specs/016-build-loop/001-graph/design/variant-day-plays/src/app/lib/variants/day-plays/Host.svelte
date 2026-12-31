<script lang="ts">
	// The day form the address asks for: ?variant=A to E puts that form in the real
	// place of the day sheet, ?variant=now draws the present form on the shared
	// props. No parameter keeps the present component. All forms take the same
	// props, so the page never changes.
	import { page } from '$app/state';
	import DayPlays from '#lib/mediaservers/DayPlays.svelte';
	import Now from './Now.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { DayPlaysProps } from './types.ts';

	let props: DayPlaysProps = $props();

	const k = $derived(page.url.searchParams.get('variant'));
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
{:else if k === 'now'}
	<Now {...props} />
{:else}
	<DayPlays {...props} />
{/if}
