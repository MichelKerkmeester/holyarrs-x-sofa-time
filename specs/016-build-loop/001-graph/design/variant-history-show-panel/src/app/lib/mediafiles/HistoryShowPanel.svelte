<!--
	The show panel of the Watched history page, on wide screens only. The page
	passes the variant it wants; empty keeps the present form. The reads, the
	facts and the actions live in the shell, so every variant draws the same
	panel in its own form.
-->
<script lang="ts">
	import PanelShell from '#lib/variants/history-show-panel/PanelShell.svelte';
	import type { HistoryPanelProps } from '#lib/variants/history-show-panel/types.ts';

	let { entry, onchanged, variant = '' }: HistoryPanelProps & { variant?: string } = $props();
</script>

<PanelShell {entry} {onchanged} {variant} />
