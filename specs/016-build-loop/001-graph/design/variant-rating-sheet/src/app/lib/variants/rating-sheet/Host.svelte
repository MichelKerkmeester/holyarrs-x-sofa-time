<!--
	The rating sheet the pages draw. The ?variant= switch in the address picks
	the form: empty or now keeps the present sheet, A to E draw a variant. Every
	caller imports this host instead of the sheet itself, so one address puts the
	chosen form in its real place on every page.
-->
<script lang="ts">
	import { page } from '$app/state';
	import Now from './Now.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { RatingSheetProps } from './types.ts';

	let { open = $bindable(false), ...rest }: RatingSheetProps = $props();

	const variants = { now: Now, A, B, C, D, E } as const;
	const picked = $derived(page.url.searchParams.get('variant') ?? '');
	const Part = $derived(variants[picked as keyof typeof variants] ?? Now);
</script>

<Part bind:open {...rest} />
