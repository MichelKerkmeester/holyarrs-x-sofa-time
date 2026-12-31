<script lang="ts">
	// Reads ?variant=A to E and renders that form of the title action row.
	// When no variant is set, renders nothing so the page keeps its own
	// buttons. The items are built from the same facts the present buttons
	// show, so every variant tells the same story.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/title-actions/Now.svelte';
	import A from '#lib/variants/title-actions/A.svelte';
	import B from '#lib/variants/title-actions/B.svelte';
	import C from '#lib/variants/title-actions/C.svelte';
	import D from '#lib/variants/title-actions/D.svelte';
	import E from '#lib/variants/title-actions/E.svelte';
	import type { ActionItem } from '#lib/variants/title-actions/types.ts';

	let {
		items,
		phone = false
	}: {
		items: ActionItem[];
		phone?: boolean;
	} = $props();

	const v = $derived(page.url.searchParams.get('variant') ?? '');
	const components: Record<string, unknown> = { now: Now, A, B, C, D, E };
	const Current = $derived(components[v] ?? null);
	const moreLabel = $derived(t('discover.titlePage.more'));
</script>

{#if Current}
	<Current {items} {moreLabel} {phone} />
{/if}
