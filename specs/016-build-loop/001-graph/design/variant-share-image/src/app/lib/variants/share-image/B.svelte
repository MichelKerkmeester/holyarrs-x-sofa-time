<script lang="ts">
	// Form B, pill and whisper: Share is the one red pill, Save a quiet text
	// button directly under it, and the promise rides as a small seal above.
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
	<div class="si-col" bind:this={s.root}>
		<Promise class="si-seal" />
		{#if s.shareFailed}<Fail kind="share" class="si-line" />{/if}
		{#if s.saveFailed}<Fail kind="save" class="si-line" />{/if}
		{#if s.canShare}
			<Button variant="primary" size="lg" icon="share" busy={s.busy} onclick={s.share} data-testid="wrapped-share">
				{t('mediaservers.month.wrapped.actions.share')}
			</Button>
		{/if}
		<Button
			variant={s.canShare ? 'plain' : 'primary'}
			size={s.canShare ? 'md' : 'lg'}
			icon="download"
			busy={s.busy}
			onclick={s.save}
			data-testid="wrapped-save"
		>
			{t('mediaservers.month.wrapped.actions.save')}
		</Button>
	</div>
{/if}

<style>
	.si-col {
		align-self: stretch;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
	}
	/* The promise as a small seal above the one pill, not a footnote under it. */
	.si-col :global(.si-seal) {
		justify-content: center;
		padding: var(--s-1) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-2);
	}
	.si-col :global(.si-line) {
		text-align: center;
	}
</style>
