<script lang="ts">
	// Form E, stacked slabs: the actions stack as two full-width slabs, Share on
	// top as the main one, with the promise line beneath both.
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
	<div class="si-stack" bind:this={s.root}>
		{#if s.shareFailed}<Fail kind="share" class="si-line" />{/if}
		{#if s.saveFailed}<Fail kind="save" class="si-line" />{/if}
		{#if s.canShare}
			<Button variant="primary" size="lg" full icon="share" busy={s.busy} onclick={s.share} data-testid="wrapped-share">
				{t('mediaservers.month.wrapped.actions.share')}
			</Button>
		{/if}
		<Button variant={s.canShare ? 'secondary' : 'primary'} size="lg" full icon="download" busy={s.busy} onclick={s.save} data-testid="wrapped-save">
			{t('mediaservers.month.wrapped.actions.save')}
		</Button>
		<Promise class="si-off" />
	</div>
{/if}

<style>
	.si-stack {
		align-self: stretch;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
		/* On a wide window the slabs keep a thumb-sized measure, centered. */
		max-width: 24rem;
		margin-inline: auto;
	}
	.si-stack :global(.si-line) {
		text-align: center;
	}
	.si-stack :global(.si-off) {
		justify-content: center;
		text-align: center;
		margin-top: var(--s-1);
	}
</style>
