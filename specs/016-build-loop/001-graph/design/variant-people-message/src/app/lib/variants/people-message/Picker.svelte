<!-- Picks the variant named in the address (?v= on the part page, ?variant= on
	 the real page) and renders it. Anything else draws the present form. -->
<script lang="ts">
	import { page } from '$app/state';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import Now from './Now.svelte';
	import type { PeopleMessageProps } from './types.ts';

	let { param = 'v', ...props }: PeopleMessageProps & { param?: string } = $props();

	const key = $derived(page.url.searchParams.get(param) ?? 'now');
	const Variant = $derived(key === 'A' ? A : key === 'B' ? B : key === 'C' ? C : key === 'D' ? D : key === 'E' ? E : Now);
</script>

<Variant {...props} />
