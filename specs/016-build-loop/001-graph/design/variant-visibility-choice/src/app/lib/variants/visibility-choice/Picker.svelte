<!-- Picks the variant named in the address (?v= or ?variant=) and renders it. -->
<script lang="ts">
	import { page } from '$app/state';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import Now from './Now.svelte';
	import type { VisibilityChoiceProps } from './types.ts';

	let { param = 'v', ...props }: VisibilityChoiceProps & { param?: string } = $props();

	const key = $derived(page.url.searchParams.get(param) ?? 'now');
	const Variant = $derived(
		key === 'A' ? A : key === 'B' ? B : key === 'C' ? C : key === 'D' ? D : key === 'E' ? E : Now
	);
</script>

<Variant {...props} />
