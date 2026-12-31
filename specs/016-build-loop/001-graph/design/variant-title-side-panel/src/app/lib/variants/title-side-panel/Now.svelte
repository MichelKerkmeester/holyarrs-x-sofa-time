<script lang="ts">
	// The present side panel, drawn from the same props as the five variants
	// so ?v=now and a missing ?variant show today's design beside them.
	import TitleSidePanel from '#lib/discover/TitleSidePanel.svelte';
	import type { TitleSidePanelProps } from './types.ts';

	let { part, streaming = [], cast = [], crew = [], links = [], onseeall }: TitleSidePanelProps = $props();
</script>

<TitleSidePanel {part} {streaming} {cast} {crew} {links} {onseeall} />
