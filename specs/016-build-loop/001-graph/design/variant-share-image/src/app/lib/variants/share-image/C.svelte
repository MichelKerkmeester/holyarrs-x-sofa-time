<script lang="ts">
	// Form C, joined pair: Share and Save are two halves of one joined control
	// split by a hairline, with the promise line under the whole control.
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
	<div class="si-wrap" bind:this={s.root}>
		{#if s.shareFailed}<Fail kind="share" class="si-line" />{/if}
		{#if s.saveFailed}<Fail kind="save" class="si-line" />{/if}
		<div class="si-seg">
			{#if s.canShare}
				<Button variant="plain" icon="share" busy={s.busy} onclick={s.share} data-testid="wrapped-share" class="si-half si-main">
					{t('mediaservers.month.wrapped.actions.share')}
				</Button>
				<span class="si-div" aria-hidden="true"></span>
			{/if}
			<Button variant="plain" icon="download" busy={s.busy} onclick={s.save} data-testid="wrapped-save" class="si-half {s.canShare ? '' : 'si-main'}">
				{t('mediaservers.month.wrapped.actions.save')}
			</Button>
		</div>
		<Promise class="si-off" />
	</div>
{/if}

<style>
	.si-wrap {
		container-type: inline-size;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
	}
	.si-wrap :global(.si-line) {
		text-align: center;
	}
	.si-seg {
		display: flex;
		align-items: stretch;
		width: 100%;
		max-width: 26rem;
		background: var(--surface-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		overflow: hidden;
	}
	/* The halves are the real Button, quiet inside the one joined control. */
	.si-seg :global(.ui-btn.si-half) {
		flex: 1 1 0;
		min-width: 0;
		min-height: var(--tap);
		padding-inline: var(--s-3);
		border-radius: 0;
	}
	.si-seg :global(.ui-btn.si-half:hover:not(:disabled)) {
		background: var(--surface-3);
	}
	/* Red marks the one main action: Share while it is there, Save alone. */
	.si-seg :global(.ui-btn.si-main) {
		color: var(--accent-text);
	}
	.si-div {
		flex: none;
		width: var(--border-w);
		background: var(--line);
	}
	.si-wrap :global(.si-off) {
		justify-content: center;
		text-align: center;
	}
	@container (max-width: 20rem) {
		.si-seg {
			flex-direction: column;
		}
		.si-div {
			width: auto;
			height: var(--border-w);
		}
	}
</style>
