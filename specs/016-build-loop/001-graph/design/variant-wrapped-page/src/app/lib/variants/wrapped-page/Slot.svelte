<script lang="ts">
	// The Wrapped slot of the page: the variant the address asks for, the
	// present card drawn inline when the part page asks for now, or the present
	// WrappedCard itself. Every form takes the same props.
	import WrappedCard from '#lib/mediaservers/WrappedCard.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import Now from './Now.svelte';
	import type { WrappedPageProps } from './types.ts';

	let { variant, inline = false, ...rest }: WrappedPageProps & { variant?: string | null } = $props();
</script>

{#if variant === 'A'}
	<A {...rest} {inline} />
{:else if variant === 'B'}
	<B {...rest} {inline} />
{:else if variant === 'C'}
	<C {...rest} {inline} />
{:else if variant === 'D'}
	<D {...rest} {inline} />
{:else if variant === 'E'}
	<E {...rest} {inline} />
{:else if inline}
	<Now {...rest} />
{:else}
	<WrappedCard {...rest} />
{/if}
