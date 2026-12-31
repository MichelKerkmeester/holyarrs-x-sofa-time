<script lang="ts">
	// Form A, base band: the actions stand in one band flush with the bottom edge
	// of the dialog, so the card ends on its way out instead of on loose buttons.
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
	<div class="si-band" bind:this={s.root}>
		{#if s.shareFailed}<Fail kind="share" class="si-line" />{/if}
		{#if s.saveFailed}<Fail kind="save" class="si-line" />{/if}
		<div class="si-row">
			<div class="si-buttons">
				{#if s.canShare}
					<Button variant="primary" icon="share" busy={s.busy} onclick={s.share} data-testid="wrapped-share">
						{t('mediaservers.month.wrapped.actions.share')}
					</Button>
				{/if}
				<!-- On the band a secondary fill would vanish into the ground, so
				     Save stays a quiet sibling next to the one red action. -->
				<Button variant={s.canShare ? 'plain' : 'primary'} icon="download" busy={s.busy} onclick={s.save} data-testid="wrapped-save">
					{t('mediaservers.month.wrapped.actions.save')}
				</Button>
			</div>
			<Promise class="si-off" />
		</div>
	</div>
{/if}

<style>
	.si-band {
		container-type: inline-size;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		/* Full bleed: the band reaches the dialog's own edges and bottom, so it
		   reads as the card's base and not as a toolbar bolted under it. */
		margin-inline: calc(-1 * var(--s-4));
		margin-bottom: calc(-1 * var(--s-4));
		padding: var(--s-3) var(--s-4) calc(var(--s-3) + env(safe-area-inset-bottom));
		background: var(--surface-2);
		border-top: var(--border-w) solid var(--line);
	}
	.si-band :global(.si-line) {
		text-align: center;
	}
	.si-row {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
	}
	.si-buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--s-2);
		width: 100%;
	}
	.si-buttons :global(.ui-btn) {
		flex: 1 1 0;
	}
	/* A plain button's own hover matches the band, so it lifts one step. */
	.si-buttons :global(.ui-btn.plain:hover:not(:disabled)) {
		background: var(--surface-3);
	}
	.si-band :global(.si-off) {
		order: 2;
		justify-content: center;
		text-align: center;
	}
	@container (min-width: 30rem) {
		.si-row {
			flex-direction: row;
			flex-wrap: nowrap;
			align-items: center;
			justify-content: space-between;
			gap: var(--s-3);
		}
		.si-buttons {
			width: auto;
			flex: none;
			flex-wrap: nowrap;
		}
		.si-buttons :global(.ui-btn) {
			flex: 0 0 auto;
		}
		/* The promise takes the free room at the start and wraps inside itself,
		   on a measure that breaks the sentence evenly. */
		.si-band :global(.si-off) {
			order: -1;
			flex: 0 1 auto;
			min-width: 0;
			max-width: 10rem;
			justify-content: flex-start;
			text-align: start;
		}
	}
	/* On a narrow measure the buttons stack, so no label is cut beside free room. */
	@container (max-width: 20rem) {
		.si-buttons {
			flex-direction: column;
			flex-wrap: nowrap;
		}
		.si-buttons :global(.ui-btn) {
			flex: 1 1 auto;
			width: 100%;
		}
	}
</style>
