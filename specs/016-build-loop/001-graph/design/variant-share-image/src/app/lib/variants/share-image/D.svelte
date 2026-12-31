<script lang="ts">
	// Form D, target sheet: the actions become two icon rows inside one raised
	// panel, like a share sheet, with the promise as the panel's last line.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { ShareImage } from './share.svelte.ts';
	import Promise from './Promise.svelte';
	import Fail from './Fail.svelte';
	import type { ShareImageProps } from './types.ts';

	let { source, demo }: ShareImageProps = $props();
	const s = new ShareImage(source, demo);
</script>

{#if s.model}
	<div class="si-sheet" bind:this={s.root}>
		{#if s.shareFailed}<Fail kind="share" class="si-line" />{/if}
		{#if s.saveFailed}<Fail kind="save" class="si-line" />{/if}
		<div class="si-rows">
			{#if s.canShare}
				<Button variant="plain" icon="share" busy={s.busy} onclick={s.share} data-testid="wrapped-share" class="si-rowbtn si-main">
					{t('mediaservers.month.wrapped.actions.share')}
				</Button>
			{/if}
			<Button variant="plain" icon="download" busy={s.busy} onclick={s.save} data-testid="wrapped-save" class="si-rowbtn {s.canShare ? '' : 'si-main'}">
				{t('mediaservers.month.wrapped.actions.save')}
			</Button>
		</div>
		<Promise class="si-off" />
	</div>
{/if}

<style>
	.si-sheet {
		align-self: stretch;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 26rem;
		margin-inline: auto;
		background: var(--surface-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
	}
	.si-sheet :global(.si-line) {
		padding: var(--s-2) var(--s-3);
		text-align: center;
		border-bottom: var(--border-w) solid var(--line);
	}
	.si-rows {
		display: flex;
		flex-direction: column;
	}
	/* Each row is the real Button, stretched into a target of the sheet. */
	.si-rows :global(.ui-btn.si-rowbtn) {
		justify-content: flex-start;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border-radius: 0;
		text-align: start;
	}
	.si-rows :global(.ui-btn.si-rowbtn:hover:not(:disabled)) {
		background: var(--surface-3);
	}
	.si-rows :global(.ui-btn.si-rowbtn + .ui-btn.si-rowbtn) {
		border-top: var(--border-w) solid var(--line);
	}
	.si-rows :global(.ui-btn.si-main) {
		color: var(--accent-text);
	}
	/* The promise as the sheet's last line, not a footnote under it. */
	.si-sheet :global(.si-off) {
		justify-content: center;
		padding: var(--s-2) var(--s-3);
		border-top: var(--border-w) solid var(--line);
	}
</style>
