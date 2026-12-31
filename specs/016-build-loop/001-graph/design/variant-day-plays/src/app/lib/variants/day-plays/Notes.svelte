<!-- The quiet notes of the foot, in the order the day gives them. Each form
     places them its own way; the words never change. -->
<script lang="ts">
	import { noteWords } from './shared.ts';

	let { exactDays, historyEnabled }: { exactDays: boolean; historyEnabled: boolean } = $props();

	const words = $derived(noteWords(exactDays, historyEnabled));
</script>

{#each words as w (w)}
	<p class="note">{w}</p>
{/each}

<style>
	.note {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
