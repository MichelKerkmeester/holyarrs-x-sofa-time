<!--
	The sheet drawn in the page flow, for the part page. It keeps the look of
	the real Sheet part: the surface, the modal corners, the shadow and the
	hairline, with its own header row (title and close button), a body area
	and a footer area like the real one.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let { title, onclose, children, foot }: { title: string; onclose?: () => void; children?: Snippet; foot?: Snippet } = $props();
</script>

<div class="frame">
	<header class="fhead">
		<h2>{title}</h2>
		<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => onclose?.()} />
	</header>
	{#if children}<div class="fbody">{@render children()}</div>{/if}
	{#if foot}<div class="ffoot">{@render foot()}</div>{/if}
</div>

<style>
	.frame {
		display: flex;
		flex-direction: column;
		width: 100%;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-modal);
		overflow: hidden;
	}
	.fhead {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-4) var(--s-4) var(--s-2) var(--s-5);
	}
	h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		padding-top: var(--s-1);
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		overflow-wrap: anywhere;
	}
	.fbody {
		display: flex;
		flex-direction: column;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.ffoot {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-5) var(--s-4);
		border-top: var(--border-w) solid var(--line);
	}
	/* The close button keeps a full touch target on a phone. */
	@media (pointer: coarse) {
		.fhead :global(.ui-ibtn) {
			width: var(--tap);
			height: var(--tap);
		}
	}
</style>
