<script lang="ts">
	// What all five forms share: the window (or the inline box), the header with
	// the close button, the scrolling middle and the fixed words and actions at
	// the bottom. The middle fades at its lower edge while more waits below.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import BrandMark from '#lib/ui/BrandMark.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';

	let {
		inline,
		onclose,
		labelledby,
		estimated,
		actions,
		onkeydown,
		backdrop,
		top,
		children
	}: {
		inline: boolean;
		onclose: () => void;
		labelledby: string;
		estimated: boolean;
		actions?: Snippet;
		onkeydown?: (e: KeyboardEvent) => void;
		/** Art behind the whole view. */
		backdrop?: Snippet;
		/** A line above the header. */
		top?: Snippet;
		children: Snippet;
	} = $props();

	let dialog = $state<HTMLDialogElement>();
	let body = $state<HTMLDivElement>();
	let scrolls = $state(false);
	let more = $state(false);

	$effect(() => {
		if (dialog && !dialog.open) dialog.showModal();
	});

	function measure() {
		if (!body) return;
		scrolls = body.scrollHeight - body.clientHeight > 1;
		more = body.scrollHeight - body.clientHeight - body.scrollTop > 1;
	}

	$effect(() => {
		if (!body) return;
		const seen = new ResizeObserver(measure);
		seen.observe(body);
		for (const child of body.children) seen.observe(child);
		return () => seen.disconnect();
	});

	const close = () => (dialog ? dialog.close() : onclose());
</script>

{#snippet view()}
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div class="root" class:inline role="document" aria-labelledby={labelledby} {onkeydown}>
		{@render backdrop?.()}
		{@render top?.()}
		<header>
			<BrandMark size={26} />
			<span class="word">{t('mediaservers.month.wrapped.title')}</span>
			<span class="grow"></span>
			<IconButton icon="x" label={t('mediaservers.month.wrapped.close')} onclick={close} />
		</header>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="body" class:more bind:this={body} onscroll={measure} tabindex={scrolls ? 0 : undefined}>
			{@render children()}
		</div>
		<footer>
			<p>
				<span>{t('mediaservers.month.wrapped.counted')}</span>
				{#if estimated}<span>{t('mediaservers.month.wrapped.hoursEstimated')}</span>{/if}
			</p>
			{@render actions?.()}
		</footer>
	</div>
{/snippet}

{#if inline}
	{@render view()}
{:else}
	<dialog
		bind:this={dialog}
		aria-labelledby={labelledby}
		{onclose}
		onclick={(e) => e.target === dialog && close()}
	>
		{@render view()}
	</dialog>
{/if}

<style>
	dialog {
		position: fixed;
		inset: 0;
		margin: auto;
		padding: 0;
		border: 0;
		width: min(calc(var(--s-16) * 8 + var(--s-12)), calc(100vw - var(--s-8) * 2));
		height: min(calc(var(--s-16) * 12), 90dvh);
		max-width: none;
		max-height: none;
		background: transparent;
		color: var(--text);
	}
	dialog::backdrop {
		background: var(--scrim);
	}
	.root {
		container-type: inline-size;
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
		background: var(--surface-1);
		color: var(--text);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		overflow: hidden;
	}
	.root.inline {
		height: auto;
		min-height: calc(var(--s-16) * 11);
	}
	header {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4);
	}
	.word {
		font: var(--t-headline);
	}
	.grow {
		flex: 1;
	}
	.body {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow-y: auto;
	}
	.inline .body {
		flex: 1 0 auto;
		overflow: visible;
	}
	.body.more {
		mask-image: linear-gradient(to bottom, #000 calc(100% - var(--s-12)), transparent);
	}
	footer {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4) var(--s-4);
		text-align: center;
	}
	footer p {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		column-gap: var(--s-1);
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	@media (max-width: 767px) {
		dialog {
			width: 100vw;
			height: 100dvh;
		}
		dialog .root {
			border: 0;
			border-radius: 0;
			padding-top: env(safe-area-inset-top);
			padding-bottom: env(safe-area-inset-bottom);
		}
	}
</style>
