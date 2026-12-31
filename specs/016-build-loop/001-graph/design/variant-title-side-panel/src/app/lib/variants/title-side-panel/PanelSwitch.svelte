<script lang="ts">
	// Reads ?variant=A to E and renders that form of the side panel in its
	// real place on the title page. With no variant set, the present panel
	// shows, so the page keeps working as it does today.
	import { page } from '$app/state';
	import Now from '#lib/variants/title-side-panel/Now.svelte';
	import A from '#lib/variants/title-side-panel/A.svelte';
	import B from '#lib/variants/title-side-panel/B.svelte';
	import C from '#lib/variants/title-side-panel/C.svelte';
	import D from '#lib/variants/title-side-panel/D.svelte';
	import E from '#lib/variants/title-side-panel/E.svelte';
	import type { TitleSidePanelProps } from '#lib/variants/title-side-panel/types.ts';

	let props: TitleSidePanelProps = $props();

	const v = $derived(page.url.searchParams.get('variant') ?? '');
	const components: Record<string, unknown> = { now: Now, A, B, C, D, E };
	const Current = $derived(components[v] ?? Now);
</script>

<Current {...props} />
