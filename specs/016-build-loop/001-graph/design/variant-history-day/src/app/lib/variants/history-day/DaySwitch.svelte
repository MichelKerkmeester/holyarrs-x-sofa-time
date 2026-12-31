<!--
	Picks the day form of the real page. No variant keeps the present day,
	A to E put one variant in its place, so the page shows the chosen form in
	the real list of days.
-->
<script lang="ts">
	import Now from './Now.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { HistoryDayProps } from './types.ts';

	let { variant = '', ...props }: HistoryDayProps & { variant?: string } = $props();

	const variants = { now: Now, A, B, C, D, E } as const;
	const Day = $derived(variants[(variant || 'now') as keyof typeof variants] ?? Now);
</script>

<Day {...props} />
