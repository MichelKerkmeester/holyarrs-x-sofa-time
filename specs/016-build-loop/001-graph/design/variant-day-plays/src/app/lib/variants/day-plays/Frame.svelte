<!-- The sheet around a day form. On the real page it is the app's Sheet; the part
     page draws the same box inline in the page flow, or only the body. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		open,
		title,
		description,
		onclose,
		draw = 'over',
		children,
		footer
	}: {
		open: boolean;
		title: string;
		description?: string;
		onclose: () => void;
		draw?: 'over' | 'inline' | 'body';
		children: Snippet;
		footer?: Snippet;
	} = $props();
</script>

{#if draw === 'body'}
	{@render children()}
{:else if draw === 'inline'}
	<div class="frame" role="dialog" aria-label={title}>
		<header class="head">
			<div class="titles">
				<h2>{title}</h2>
				{#if description}<p>{description}</p>{/if}
			</div>
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={onclose} />
		</header>
		<div class="body">{@render children()}</div>
		{#if footer}<footer class="foot">{@render footer()}</footer>{/if}
	</div>
{:else if footer}
	<Sheet {open} {title} {description} size="md" placement="auto" {onclose}>
		{@render children()}
		{#snippet footer()}
			{@render footer()}
		{/snippet}
	</Sheet>
{:else}
	<Sheet {open} {title} {description} size="md" placement="auto" {onclose}>
		{@render children()}
	</Sheet>
{/if}

<style>
	/* The inline drawing keeps the Sheet's look with tokens: one raised box, a
	   head that stays, a body and an optional foot bar over a hairline. */
	.frame {
		display: flex;
		flex-direction: column;
		background: var(--surface-1);
		color: var(--text);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		box-shadow: var(--shadow-modal);
		overflow: hidden;
	}
	.head {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding-block: var(--s-4) var(--s-2);
		padding-inline: var(--s-5) var(--s-4);
	}
	.titles {
		flex: 1;
		min-width: 0;
		padding-top: var(--s-1);
	}
	h2 {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.titles p {
		margin-top: var(--s-1);
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.body {
		padding-block: var(--s-2) var(--s-5);
		padding-inline: var(--s-5);
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: var(--s-2);
		padding-block: var(--s-3) var(--s-4);
		padding-inline: var(--s-5);
		border-top: var(--border-w) solid var(--line);
	}
</style>
