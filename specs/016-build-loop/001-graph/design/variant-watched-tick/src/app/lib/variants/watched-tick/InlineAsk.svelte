<!--
	The inline question of an episode tick: earlier unwatched aired episodes
	ask first. Variants place this block where their form puts it. Closing it
	writes nothing.
-->
<script lang="ts">
	import Button from '#lib/ui/Button.svelte';
	import type { TickView } from './types.ts';

	let { view }: { view: TickView } = $props();

	function keys(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			view.closeInline();
		}
	}
</script>

<div class="ask" role="group" aria-label={view.question} onkeydown={keys}>
	<p>{view.question}</p>
	<div class="ask-buttons">
		<Button variant="secondary" size="sm" onclick={() => view.answerInline(false)}>{view.onlyThisLabel}</Button>
		<Button variant="primary" size="sm" busy={view.wait} onclick={() => view.answerInline(true)}>{view.markListLabel}</Button>
	</div>
</div>

<style>
	.ask {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-inline-size: 240px;
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--shadow-lift);
	}
	.ask p {
		margin: 0;
		font: var(--t-callout);
		font-weight: 600;
	}
	.ask-buttons {
		display: flex;
		gap: var(--s-2);
		justify-content: flex-end;
		flex-wrap: wrap;
	}
</style>
